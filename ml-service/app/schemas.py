from pydantic import BaseModel, Field
from typing import Optional

class PredictRequest(BaseModel):
    soil_moisture: float = Field(..., ge=0, le=100, description="Soil moisture percentage (0-100)")
    temperature: float = Field(..., ge=-10, le=60, description="Temperature in Celsius")
    humidity: float = Field(..., ge=0, le=100, description="Humidity percentage (0-100)")
    area_m2: Optional[float] = Field(None, gt=0, le=100000, description="Plot area in square meters")
    source: Optional[str] = Field("manual", description="Input source: 'iot' or 'manual'")

class PredictResponse(BaseModel):
    water_stress_risk: str
    irrigation_recommendation: str
    confidence: float
    explanation: str
    irrigation_need_mm: float
    irrigation_volume_liters: Optional[float] = None
    source: str
    input_values: dict


class ModelPrediction(BaseModel):
    model: str
    water_stress_risk: str
    irrigation_recommendation: str
    confidence: float
    explanation: str


class CompareResponse(BaseModel):
    random_forest: ModelPrediction
    mlp: ModelPrediction
    agreement: bool
    source: str
    input_values: dict
