"""
AgroSense AI — FastAPI ML Inference Service
Owner: Abdur Rahman (230241117)

Endpoints:
  POST /predict     — Run prediction
  GET  /health      — Health check
  GET  /model-info  — Model metadata
  POST /predict/compare — RF vs MLP side by side
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.schemas import PredictRequest, PredictResponse, CompareResponse
from app import model as ml_model
import os

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Load model on startup
    try:
        ml_model.load_model()
    except FileNotFoundError as e:
        print(f"⚠️  Warning: {e}")
        print("   Run `python training/train.py` to train the model first.")
    # MLP is optional at startup: RF keeps serving if mlp_model.pkl is not placed yet.
    try:
        ml_model.load_mlp_model()
    except FileNotFoundError as e:
        print(f"⚠️  Warning (MLP not loaded): {e}")
        print("   POST /predict/compare will return 503 until mlp_model.pkl is placed in models/.")
    yield


app = FastAPI(
    title="AgroSense AI — ML Service",
    description="Crop Water-Stress Risk Prediction API",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check():
    model_loaded = ml_model._model is not None
    mlp_loaded = ml_model._mlp_model is not None
    return {
        "status": "ok" if model_loaded else "model_not_loaded",
        "model_loaded": model_loaded,
        "mlp_loaded": mlp_loaded
    }


@app.get("/model-info")
def model_info():
    _, _, metadata = ml_model.get_model()
    return {
        **(metadata or {}),
        "irrigation_model": ml_model.get_irrigation_metadata(),
    }


@app.post("/predict", response_model=PredictResponse)
def predict(request: PredictRequest):
    try:
        result = ml_model.predict(
            soil_moisture=request.soil_moisture,
            temperature=request.temperature,
            humidity=request.humidity,
            source=request.source or "manual",
            area_m2=request.area_m2,
        )
        return result
    except FileNotFoundError as e:
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")


@app.post("/predict/compare", response_model=CompareResponse)
def predict_compare(request: PredictRequest):
    """Run Random Forest AND MLP on the same inputs, side by side."""
    try:
        result = ml_model.predict_compare(
            soil_moisture=request.soil_moisture,
            temperature=request.temperature,
            humidity=request.humidity,
            source=request.source or "manual"
        )
        return result
    except FileNotFoundError as e:
        # RF missing, or mlp_model.pkl not placed yet.
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Compare error: {str(e)}")
