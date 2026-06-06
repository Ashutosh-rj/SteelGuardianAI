from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Dict, Any, List
import pandas as pd
import os

from app.ml.models.failure_predictor import FailurePredictor
from app.ml.explainability.shap_explainer import SHAPExplainer

router = APIRouter()

class ExplainabilityRequest(BaseModel):
    equipment_id: str
    sensor_values: Dict[str, float]

class ExplainabilityResponse(BaseModel):
    equipment_id: str
    failure_probability: float
    rul_days: float
    base_value: float
    contributions: List[Dict[str, Any]]
    natural_language_explanation: str

@router.post("/explain", response_model=ExplainabilityResponse)
async def get_model_explanation(request: ExplainabilityRequest):
    """
    Stand-alone endpoint to retrieve SHAP explanations for a specific array of sensor readings.
    Used by the frontend to render the SHAP Waterfall chart on the /predictions page.
    """
    predictor_path = "ml/saved_models/failure_predictor.pkl"
    
    if not os.path.exists(predictor_path):
        raise HTTPException(status_code=503, detail="Failure Predictor model not found. Has it been trained?")
        
    try:
        # Load Predictor
        predictor = FailurePredictor()
        predictor.load(predictor_path)
        
        # Prepare DataFrame
        df = pd.DataFrame([request.sensor_values])
        
        # We need all required features
        for feature in predictor.features:
            if feature not in df.columns:
                raise HTTPException(status_code=400, detail=f"Missing required feature: {feature}")
                
        # 1. Get prediction metrics
        preds = predictor.predict(df)
        failure_prob = float(preds["failure_probability_7d"][0])
        rul_days = float(preds["rul_days"][0])
        
        # 2. Get SHAP explanation
        explainer = SHAPExplainer(predictor.clf_xgb, predictor.features)
        X_scaled = predictor.scaler.transform(df[predictor.features].values)
        explanation = explainer.explain_prediction(X_scaled)
        
        return ExplainabilityResponse(
            equipment_id=request.equipment_id,
            failure_probability=failure_prob,
            rul_days=rul_days,
            base_value=explanation["base_value"],
            contributions=explanation["contributions"],
            natural_language_explanation=explanation["natural_language_explanation"]
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
