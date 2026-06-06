import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler
import joblib

class AnomalyDetector:
    """
    Combined Anomaly Detection model using Isolation Forest and Z-Score statistics.
    """
    def __init__(self, contamination: float = 0.05, z_threshold: float = 3.5):
        self.contamination = contamination
        self.z_threshold = z_threshold
        self.model = IsolationForest(
            n_estimators=200, 
            contamination=self.contamination, 
            random_state=42
        )
        self.scaler = StandardScaler()
        self.feature_means = None
        self.feature_stds = None
        self.features = ["temperature", "vibration", "pressure", "rpm", "current", "power_kw"]

    def fit(self, df: pd.DataFrame):
        """Fit the scaler and IsolationForest model."""
        X = df[self.features].values
        X_scaled = self.scaler.fit_transform(X)
        self.model.fit(X_scaled)
        
        # Store distribution stats for Z-score calculation
        self.feature_means = np.mean(X, axis=0)
        self.feature_stds = np.std(X, axis=0)
        
    def predict(self, df: pd.DataFrame) -> dict:
        """
        Predict anomalies using both IsolationForest and Z-Score.
        Returns a dictionary with anomaly flags and a combined health score.
        """
        X = df[self.features].values
        X_scaled = self.scaler.transform(X)
        
        # Isolation Forest Prediction (-1 is anomaly, 1 is normal)
        # We convert to: 1 is anomaly, 0 is normal
        if_preds = self.model.predict(X_scaled)
        if_anomalies = (if_preds == -1).astype(int)
        
        # Isolation Forest score (lower is more anomalous)
        if_scores = self.model.score_samples(X_scaled)
        
        # Z-Score Calculation
        z_scores = np.abs((X - self.feature_means) / (self.feature_stds + 1e-9))
        max_z_scores = np.max(z_scores, axis=1)
        z_anomalies = (max_z_scores > self.z_threshold).astype(int)
        
        # Combined anomalies (if either model flags it)
        combined_anomalies = np.logical_or(if_anomalies, z_anomalies).astype(int)
        
        # Calculate Health Score (0-100)
        # Normalize IF score to 0-1 range (roughly)
        norm_if = (if_scores - if_scores.min()) / (if_scores.max() - if_scores.min() + 1e-9)
        # Penalty based on max Z-score
        z_penalty = np.clip(max_z_scores / (self.z_threshold * 2), 0, 1)
        
        health_scores = np.clip(100 * (norm_if * 0.6 + (1 - z_penalty) * 0.4), 0, 100)
        
        return {
            "is_anomaly": combined_anomalies.tolist(),
            "if_anomaly": if_anomalies.tolist(),
            "z_anomaly": z_anomalies.tolist(),
            "health_score": health_scores.tolist(),
            "max_z_score": max_z_scores.tolist()
        }

    def save(self, path: str):
        joblib.dump({
            "model": self.model,
            "scaler": self.scaler,
            "feature_means": self.feature_means,
            "feature_stds": self.feature_stds,
            "features": self.features
        }, path)
        
    def load(self, path: str):
        data = joblib.load(path)
        self.model = data["model"]
        self.scaler = data["scaler"]
        self.feature_means = data["feature_means"]
        self.feature_stds = data["feature_stds"]
        self.features = data["features"]
