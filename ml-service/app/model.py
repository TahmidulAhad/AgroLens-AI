"""
Model loader and prediction logic with SHAP explainability.

Owner: Abdur Rahman (230241117)
"""

import os
import json
import joblib
import numpy as np
from typing import Optional

# Paths
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODELS_DIR = os.path.join(BASE_DIR, "models")

_model = None
_encoder = None
_metadata = None
_irrigation_model = None
_irrigation_metadata = None
_mlp_model = None

RECOMMENDATION_MAP = {
    "High":   "Irrigation Needed",
    "Medium": "Monitor",
    "Low":    "No Action"
}

def load_model():
    global _model, _encoder, _metadata, _irrigation_model, _irrigation_metadata

    model_path   = os.path.join(MODELS_DIR, "agrosense_model.pkl")
    encoder_path = os.path.join(MODELS_DIR, "label_encoder.pkl")
    meta_path    = os.path.join(MODELS_DIR, "metadata.json")
    irrigation_model_path = os.path.join(MODELS_DIR, "irrigation_model.pkl")
    irrigation_meta_path = os.path.join(MODELS_DIR, "irrigation_metadata.json")

    missing_models = [
        path for path in (model_path, encoder_path, irrigation_model_path)
        if not os.path.exists(path)
    ]
    if missing_models:
        raise FileNotFoundError(
            "One or more models are missing. Run the existing classifier training and "
            "`python training/train_irrigation.py` first."
        )

    _model   = joblib.load(model_path)
    _encoder = joblib.load(encoder_path)
    _irrigation_model = joblib.load(irrigation_model_path)

    if os.path.exists(meta_path):
        with open(meta_path) as f:
            _metadata = json.load(f)

    if os.path.exists(irrigation_meta_path):
        with open(irrigation_meta_path, encoding="utf-8") as f:
            _irrigation_metadata = json.load(f)

    print("[OK] Model loaded successfully.")


def get_model():
    if _model is None:
        load_model()
    return _model, _encoder, _metadata


def get_irrigation_metadata():
    if _irrigation_model is None:
        load_model()
    return _irrigation_metadata


def load_mlp_model():
    """Load the MLP (deep learning) model. Optional at startup: warns if missing."""
    global _mlp_model

    mlp_path = os.path.join(MODELS_DIR, "mlp_model.pkl")

    if not os.path.exists(mlp_path):
        raise FileNotFoundError(
            "MLP model not found. Place mlp_model.pkl in models/ (trained separately)."
        )

    _mlp_model = joblib.load(mlp_path)

    print("[OK] MLP model loaded successfully.")


def get_mlp_model():
    if _mlp_model is None:
        load_mlp_model()
    return _mlp_model
def build_explanation(feature_importances: dict, soil_moisture: float,
                      temperature: float, humidity: float, risk: str) -> str:
    """Build a human-readable explanation string."""
    top_feature = max(feature_importances, key=feature_importances.get)
    top_weight  = feature_importances[top_feature]

    values = {
        "soil_moisture": soil_moisture,
        "temperature":   temperature,
        "humidity":      humidity
    }

    readable = {
        "soil_moisture": f"Soil Moisture ({soil_moisture:.1f}%)",
        "temperature":   f"Temperature ({temperature:.1f}°C)",
        "humidity":      f"Humidity ({humidity:.1f}%)"
    }

    explanation = (
        f"{readable[top_feature]} is the primary factor "
        f"(importance: {top_weight:.0%}). "
    )

    if risk == "High":
        explanation += "Immediate irrigation is recommended."
    elif risk == "Medium":
        explanation += "Continue monitoring conditions."
    else:
        explanation += "Soil conditions are adequate."

    return explanation


def predict(
    soil_moisture: float,
    temperature: float,
    humidity: float,
    source: str = "manual",
    area_m2: Optional[float] = None,
) -> dict:
    model, encoder, metadata = get_model()

    X = np.array([[soil_moisture, temperature, humidity]])
    pred_idx    = model.predict(X)[0]
    pred_proba  = model.predict_proba(X)[0]

    risk_label  = encoder.inverse_transform([pred_idx])[0]
    confidence  = float(pred_proba[pred_idx])
    recommendation = RECOMMENDATION_MAP.get(risk_label, "Monitor")

    # Feature importance explanation
    feature_importances = {}
    if metadata and "feature_importances" in metadata:
        feature_importances = metadata["feature_importances"]
    else:
        fi = model.feature_importances_
        feature_importances = {
            "soil_moisture": float(fi[0]),
            "temperature":   float(fi[1]),
            "humidity":      float(fi[2])
        }

    explanation = build_explanation(feature_importances, soil_moisture, temperature, humidity, risk_label)
    irrigation_need_mm = float(_irrigation_model.predict(X)[0])
    irrigation_need_mm = round(min(40.0, max(0.0, irrigation_need_mm)), 2)
    irrigation_volume_liters = (
        round(irrigation_need_mm * area_m2, 2) if area_m2 is not None else None
    )

    return {
        "water_stress_risk":       risk_label,
        "irrigation_recommendation": recommendation,
        "confidence":              round(confidence, 4),
        "explanation":             explanation,
        "irrigation_need_mm":       irrigation_need_mm,
        "irrigation_volume_liters": irrigation_volume_liters,
        "source":                  source,
        "input_values": {
            "soil_moisture": soil_moisture,
            "temperature":   temperature,
            "humidity":      humidity
        }
    }


def predict_compare(soil_moisture: float, temperature: float, humidity: float, source: str = "manual") -> dict:
    """Run BOTH models on the same inputs and return the results side by side.

    Random Forest is the served model (predict() above, unchanged).
    MLP is the deep-learning model in models/mlp_model.pkl.

    The delivered mlp_model.pkl is a sklearn Pipeline(StandardScaler +
    MLPClassifier) on the SAME three raw features in the SAME order, with
    the SAME label classes as label_encoder.pkl — so pass RAW features;
    the pipeline scales internally. Do NOT uncomment the SCALER HOOK
    below: a separate scaler transform would double-scale the inputs
    and silently corrupt the MLP predictions.
    """
    rf = predict(soil_moisture, temperature, humidity, source)

    mlp = get_mlp_model()
    _, encoder, _ = get_model()

    X = np.array([[soil_moisture, temperature, humidity]])
    # NOTE: the delivered mlp_model.pkl is a Pipeline that scales internally.
    # Do NOT transform X here — a separate scaler would double-scale it.
    # (SCALER HOOK — only for a bare MLPClassifier trained on scaled inputs:
    #   X = _mlp_scaler.transform(X))
    mlp_idx = mlp.predict(X)[0]
    mlp_proba = mlp.predict_proba(X)[0]

    mlp_risk = encoder.inverse_transform([mlp_idx])[0]
    mlp_confidence = float(mlp_proba[mlp_idx])

    rf_entry = {
        "model": "Random Forest (ML)",
        "water_stress_risk": rf["water_stress_risk"],
        "irrigation_recommendation": rf["irrigation_recommendation"],
        "confidence": rf["confidence"],
        "explanation": rf["explanation"],
    }

    mlp_entry = {
        "model": "MLP (Deep Learning)",
        "water_stress_risk": mlp_risk,
        "irrigation_recommendation": RECOMMENDATION_MAP.get(mlp_risk, "Monitor"),
        "confidence": round(mlp_confidence, 4),
        "explanation": ("MLP (deep learning) prediction from the same three inputs "
                        "(soil moisture, temperature, humidity)."),
    }

    return {
        "random_forest": rf_entry,
        "mlp": mlp_entry,
        "agreement": rf_entry["water_stress_risk"] == mlp_entry["water_stress_risk"],
        "source": source,
        "input_values": {
            "soil_moisture": soil_moisture,
            "temperature": temperature,
            "humidity": humidity
        }
    }
