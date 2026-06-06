import pandas as pd
import logging
import os
from typing import Dict, Any

logger = logging.getLogger(__name__)

async def failure_prediction_agent(state: Dict[str, Any]) -> Dict[str, Any]:
    """
    Agent 2: Failure Prediction Agent.
    Runs in parallel with Knowledge Retrieval Agent.
    Responsibilities:
    - Analyzes recent sensor readings.
    - Runs the XGB/LGB/TabPFN ensemble ML model.
    - Calculates Failure Probability (7d window) and Remaining Useful Life (RUL).
    - Generates SHAP explainability if failure probability is high.
    """
    logger.info(f"[{state['equipment_id']}] Running failure_prediction_agent...")
    
    try:
        readings = state.get("sensor_readings", [])
        if not readings:
            logger.warning("No sensor readings found. Cannot predict failure.")
            return {
                **state, 
                "failure_probability": 0.0, 
                "rul_days": 999.0,
                "current_phase": "failure_prediction_completed"
            }
            
        df = pd.DataFrame(readings)
        latest_df = df.tail(1)
        
        # Paths to serialized models
        predictor_path = "ml/saved_models/failure_predictor.pkl"
        
        failure_prob = 0.0
        rul_days = 999.0
        
        if os.path.exists(predictor_path):
            from app.ml.models.failure_predictor import FailurePredictor
            predictor = FailurePredictor()
            predictor.load(predictor_path)
            
            preds = predictor.predict(latest_df)
            
            failure_prob = float(preds["failure_probability_7d"][0])
            rul_days = float(preds["rul_days"][0])
            
            # If failure probability is high (>0.5), run SHAP explainability
            if failure_prob > 0.5:
                from ml.explainability.shap_explainer import SHAPExplainer
                # Using the XGBoost base classifier for tree explainability
                explainer = SHAPExplainer(predictor.clf_xgb, predictor.features)
                
                # We need the scaled data since the model was trained on scaled features
                X_scaled = predictor.scaler.transform(latest_df[predictor.features].values)
                explanation = explainer.explain_prediction(X_scaled)
                
                logger.info(f"High failure probability ({failure_prob:.2f}). SHAP explanation generated.")
                
                # Append explainability to anomalies or root causes if needed
                state["root_causes"] = state.get("root_causes", [])
                state["root_causes"].append({
                    "source": "ml_shap_explainer",
                    "explanation": explanation.get("natural_language_explanation"),
                    "feature_contributions": explanation.get("contributions")
                })
        else:
            logger.warning("Failure predictor model missing. Using basic heuristics.")
            # Basic heuristic fallback
            latest = readings[-1]
            if latest.get("vibration", 0) > 2.0 or latest.get("temperature", 0) > 180.0:
                failure_prob = 0.85
                rul_days = 2.5
                
        return {
            **state,
            "failure_probability": failure_prob,
            "rul_days": rul_days,
            "current_phase": "failure_prediction_completed"
        }
        
    except Exception as e:
        logger.error(f"Error in failure_prediction_agent: {e}")
        return {
            **state,
            "error_state": str(e),
            "current_phase": "error"
        }
