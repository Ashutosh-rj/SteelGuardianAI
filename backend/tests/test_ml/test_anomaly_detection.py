import pytest
import numpy as np
from app.ml.anomaly_detector import AnomalyDetector

def test_anomaly_detection_model():
    detector = AnomalyDetector()
    
    # Generate normal synthetic data
    normal_data = np.random.normal(loc=150, scale=5, size=(1000, 6))
    
    # Generate anomalous data
    anomalous_data = np.random.normal(loc=200, scale=20, size=(100, 6))
    
    # Fit model
    detector.fit(normal_data)
    
    # Predict
    normal_preds = detector.predict(normal_data)
    anomalous_preds = detector.predict(anomalous_data)
    
    # Assert detection rate > 0.9
    normal_accuracy = sum(normal_preds == 0) / len(normal_preds)
    anomaly_detection_rate = sum(anomalous_preds == 1) / len(anomalous_preds)
    
    assert anomaly_detection_rate > 0.9, f"Detection rate too low: {anomaly_detection_rate}"
    assert normal_accuracy > 0.9, f"False positive rate too high: {1 - normal_accuracy}"
