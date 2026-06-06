import os
import pandas as pd
import mlflow
import mlflow.sklearn
from sklearn.model_selection import train_test_split
from sklearn.metrics import roc_auc_score, mean_squared_error, accuracy_score
import joblib

# Adjust paths assuming this runs from backend/
import sys
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')))
from app.core.config import settings
from ml.data.synthetic_generator import generate_synthetic_data
from ml.models.anomaly_detector import AnomalyDetector
from ml.models.failure_predictor import FailurePredictor

def train_and_log():
    # Set MLflow tracking URI
    mlflow.set_tracking_uri(settings.MLFLOW_TRACKING_URI)
    
    # 1. Generate or load data
    print("Generating synthetic data...")
    df = generate_synthetic_data(n_samples=10000, n_equipment=10)
    
    # Split for validation
    train_df, test_df = train_test_split(df, test_size=0.2, random_state=42)
    
    os.makedirs("ml/saved_models", exist_ok=True)
    
    # --- Train Anomaly Detector ---
    print("Training Anomaly Detector...")
    mlflow.set_experiment("Anomaly_Detection")
    with mlflow.start_run(run_name="IsolationForest_ZScore_Pipeline"):
        detector = AnomalyDetector(contamination=0.05, z_threshold=3.5)
        
        # Fit model
        detector.fit(train_df)
        
        # Log params
        mlflow.log_params({
            "contamination": 0.05,
            "z_threshold": 3.5,
            "features": detector.features
        })
        
        # We don't have true anomaly labels to score against in this synthetic block,
        # but we can save the model artifact.
        detector_path = "ml/saved_models/anomaly_detector.pkl"
        detector.save(detector_path)
        mlflow.log_artifact(detector_path, "models")
        
    # --- Train Failure Predictor ---
    print("Training Failure Predictor Ensemble...")
    mlflow.set_experiment("Failure_Prediction")
    with mlflow.start_run(run_name="XGB_LGB_TabPFN_Ensemble"):
        predictor = FailurePredictor()
        
        # Fit model
        predictor.fit(train_df, target_clf="failure_7d", target_reg="rul_days")
        
        # Evaluate on test set
        preds = predictor.predict(test_df)
        
        y_test_clf = test_df["failure_7d"].values
        y_test_reg = test_df["rul_days"].values
        
        auc = roc_auc_score(y_test_clf, preds["failure_probability_7d"])
        rmse = mean_squared_error(y_test_reg, preds["rul_days"], squared=False)
        
        print(f"Validation AUC: {auc:.4f}")
        print(f"Validation RUL RMSE: {rmse:.4f}")
        
        # Log metrics and params
        mlflow.log_metrics({
            "auc": auc,
            "rmse": rmse
        })
        mlflow.log_params({
            "ensemble_members": "XGB, LGB, TabPFN",
            "meta_learners": "LogisticRegression, Ridge"
        })
        
        # Save model
        predictor_path = "ml/saved_models/failure_predictor.pkl"
        predictor.save(predictor_path)
        mlflow.log_artifact(predictor_path, "models")
        
    print("Training complete and logged to MLflow.")

if __name__ == "__main__":
    train_and_log()
