"""Train and evaluate the synthetic irrigation-depth regression prototype."""

import json
import os

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import ExtraTreesRegressor, RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import train_test_split

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATASET_PATH = os.path.join(BASE_DIR, "training", "data", "irrigation_dataset.csv")
MODELS_DIR = os.path.join(BASE_DIR, "models")
FEATURES = ["soil_moisture", "temperature", "humidity"]
TARGET = "irrigation_need_mm"


def train():
    if not os.path.exists(DATASET_PATH):
        raise FileNotFoundError(
            "Irrigation dataset not found. Run "
            "`python training/generate_irrigation_dataset.py` first."
        )

    dataset = pd.read_csv(DATASET_PATH)
    if dataset.empty or not set(FEATURES + [TARGET]).issubset(dataset.columns):
        raise ValueError("Irrigation dataset is empty or missing required columns.")

    x_train, x_test, y_train, y_test = train_test_split(
        dataset[FEATURES].to_numpy(),
        dataset[TARGET].to_numpy(),
        test_size=0.2,
        random_state=42,
    )

    candidates = {
        "RandomForestRegressor": RandomForestRegressor(
            n_estimators=200, max_depth=12, min_samples_leaf=2, random_state=42, n_jobs=-1
        ),
        "ExtraTreesRegressor": ExtraTreesRegressor(
            n_estimators=200, max_depth=12, min_samples_leaf=2, random_state=42, n_jobs=-1
        ),
    }

    results = {}
    best_model = None
    best_name = ""
    best_mae = float("inf")

    for name, candidate in candidates.items():
        candidate.fit(x_train, y_train)
        predictions = candidate.predict(x_test)
        mae = mean_absolute_error(y_test, predictions)
        rmse = float(np.sqrt(mean_squared_error(y_test, predictions)))
        results[name] = {
            "mae_mm": float(mae),
            "rmse_mm": rmse,
            "r2": float(r2_score(y_test, predictions)),
        }
        print(f"{name}: MAE={mae:.3f} mm, RMSE={rmse:.3f} mm, R2={results[name]['r2']:.4f}")
        if mae < best_mae:
            best_model = candidate
            best_name = name
            best_mae = mae

    os.makedirs(MODELS_DIR, exist_ok=True)
    model_path = os.path.join(MODELS_DIR, "irrigation_model.pkl")
    metadata_path = os.path.join(MODELS_DIR, "irrigation_metadata.json")
    joblib.dump(best_model, model_path)

    metadata = {
        "features": FEATURES,
        "target": TARGET,
        "model_type": best_name,
        "training_samples": int(len(dataset)),
        "evaluation": results[best_name],
        "model_comparison": results,
        "target_source": "synthetic_rule_based_estimate",
        "assumptions": {
            "target_soil_moisture_percent": 35,
            "effective_root_depth_cm": 20,
            "maximum_irrigation_depth_mm": 40,
            "volume_conversion": "1 mm over 1 m^2 equals 1 liter",
        },
        "limitation": (
            "Targets are generated from a simplified heuristic, not measured field data. "
            "Metrics describe fit to that heuristic and are not evidence of field accuracy."
        ),
    }
    with open(metadata_path, "w", encoding="utf-8") as metadata_file:
        json.dump(metadata, metadata_file, indent=2)

    print(f"Selected model: {best_name}")
    print(f"Saved model: {model_path}")
    print(f"Saved evaluation: {metadata_path}")
    return best_model, metadata


if __name__ == "__main__":
    train()
