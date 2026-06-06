import pandas as pd
import logging
from typing import Dict, Any
import os

logger = logging.getLogger(__name__)

async def equipment_health_agent(state: Dict[str, Any]) -> Dict[str, Any]:
    """
    Agent 1: Equipment Health Agent.
    Responsibilities:
    - Parses recent sensor readings from the state.
    - Runs the AnomalyDetector ML model.
    - Updates state with 'health_score' and 'anomalies_detected'.
    """
    logger.info(f"[{state['equipment_id']}] Running equipment_health_agent...")
    
    try:
        readings = state.get("sensor_readings", [])
        if not readings:
            logger.warning("No sensor readings found in state. Assigning default health.")
            return {
                **state, 
                "health_score": 100.0, 
                "anomalies_detected": [], 
                "current_phase": "equipment_health_checked"
            }
            
        # Convert readings to DataFrame for ML model
        df = pd.DataFrame(readings)
        
        # Load pre-trained AnomalyDetector
        from ml.models.anomaly_detector import AnomalyDetector
        
        detector_path = "ml/saved_models/anomaly_detector.pkl"
        
        # In a real environment with singleton models, we wouldn't load from disk every time.
        # But this aligns with the requirement to use the trained model cleanly.
        detector = AnomalyDetector()
        
        if os.path.exists(detector_path):
            detector.load(detector_path)
            
            # Predict anomalies for the latest reading (tail)
            latest_df = df.tail(1)
            preds = detector.predict(latest_df)
            
            # The model returns lists, we just need the single newest item
            is_anomaly = bool(preds["is_anomaly"][0])
            health_score = float(preds["health_score"][0])
            
            anomalies = []
            if is_anomaly:
                # If an anomaly is flagged, attach raw values to state
                latest_dict = latest_df.to_dict(orient="records")[0]
                anomalies.append({
                    "timestamp": latest_dict.get("timestamp"),
                    "sensor_values": latest_dict,
                    "z_anomaly": bool(preds["z_anomaly"][0]),
                    "if_anomaly": bool(preds["if_anomaly"][0])
                })
        else:
            logger.warning(f"Anomaly detector model not found at {detector_path}. Falling back to rules.")
            # Fallback rule-based heuristic
            latest = readings[-1]
            health_score = 100.0
            anomalies = []
            if latest.get("temperature", 0) > 180.0:
                health_score -= 40
                anomalies.append({"type": "temperature_spike", "value": latest.get("temperature")})
                
        # Update state
        return {
            **state,
            "health_score": health_score,
            "anomalies_detected": anomalies,
            "current_phase": "equipment_health_checked"
        }
        
    except Exception as e:
        logger.error(f"Error in equipment_health_agent: {e}")
        return {
            **state,
            "error_state": str(e),
            "current_phase": "error"
        }
