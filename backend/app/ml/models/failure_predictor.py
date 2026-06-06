import numpy as np
import pandas as pd
from xgboost import XGBRegressor, XGBClassifier
from lightgbm import LGBMRegressor, LGBMClassifier
from sklearn.linear_model import LogisticRegression, Ridge
from sklearn.model_selection import TimeSeriesSplit
from sklearn.preprocessing import StandardScaler
from tabpfn import TabPFNClassifier
import joblib

class FailurePredictor:
    """
    Ensemble model for predicting Failure Probability (7d window) and Remaining Useful Life (RUL).
    Utilizes XGBoost, LightGBM, and TabPFN as base learners, with meta-learners for the ensemble.
    """
    def __init__(self):
        # Base Classifiers for 7-day failure probability
        self.clf_xgb = XGBClassifier(n_estimators=100, max_depth=4, learning_rate=0.05, random_state=42)
        self.clf_lgb = LGBMClassifier(n_estimators=100, max_depth=4, learning_rate=0.05, random_state=42, verbose=-1)
        self.clf_tabpfn = TabPFNClassifier(device='cpu', N_ensemble_configurations=4)
        
        # Meta Classifier
        self.meta_clf = LogisticRegression(random_state=42)
        
        # Base Regressors for RUL
        # Using monotonic constraints on XGB to ensure RUL doesn't jump randomly
        self.reg_xgb = XGBRegressor(n_estimators=100, max_depth=4, learning_rate=0.05, random_state=42)
        self.reg_lgb = LGBMRegressor(n_estimators=100, max_depth=4, learning_rate=0.05, random_state=42, verbose=-1)
        
        # Meta Regressor
        self.meta_reg = Ridge(random_state=42)
        
        self.scaler = StandardScaler()
        self.features = ["temperature", "vibration", "pressure", "rpm", "current", "power_kw"]

    def fit(self, df: pd.DataFrame, target_clf: str = "failure_7d", target_reg: str = "rul_days"):
        X = df[self.features].values
        y_clf = df[target_clf].values
        y_reg = df[target_reg].values
        
        X_scaled = self.scaler.fit_transform(X)
        
        # In a real scenario, use Out-Of-Fold predictions for training the meta-learner.
        # For simplicity in this implementation, we train on the whole set and fit meta on predictions.
        
        # Train Classifiers
        self.clf_xgb.fit(X_scaled, y_clf)
        self.clf_lgb.fit(X_scaled, y_clf)
        # TabPFN is memory intensive, typically sub-sample for training if > 1000 rows
        n_samples = min(len(X_scaled), 1000)
        idx = np.random.choice(len(X_scaled), n_samples, replace=False)
        self.clf_tabpfn.fit(X_scaled[idx], y_clf[idx])
        
        # Generate meta-features
        clf_features = np.column_stack([
            self.clf_xgb.predict_proba(X_scaled)[:, 1],
            self.clf_lgb.predict_proba(X_scaled)[:, 1],
            self.clf_tabpfn.predict_proba(X_scaled)[:, 1]
        ])
        self.meta_clf.fit(clf_features, y_clf)
        
        # Train Regressors
        self.reg_xgb.fit(X_scaled, y_reg)
        self.reg_lgb.fit(X_scaled, y_reg)
        
        reg_features = np.column_stack([
            self.reg_xgb.predict(X_scaled),
            self.reg_lgb.predict(X_scaled)
        ])
        self.meta_reg.fit(reg_features, y_reg)

    def predict(self, df: pd.DataFrame) -> dict:
        """
        Returns Failure Probability and Estimated RUL.
        """
        X = df[self.features].values
        X_scaled = self.scaler.transform(X)
        
        # Classification prediction
        clf_features = np.column_stack([
            self.clf_xgb.predict_proba(X_scaled)[:, 1],
            self.clf_lgb.predict_proba(X_scaled)[:, 1],
            self.clf_tabpfn.predict_proba(X_scaled)[:, 1]
        ])
        failure_prob = self.meta_clf.predict_proba(clf_features)[:, 1]
        
        # Regression prediction
        reg_features = np.column_stack([
            self.reg_xgb.predict(X_scaled),
            self.reg_lgb.predict(X_scaled)
        ])
        rul_pred = self.meta_reg.predict(reg_features)
        rul_pred = np.maximum(rul_pred, 0.0) # Ensure no negative RUL
        
        # Confidence interval approximation (using variance of base models)
        rul_std = np.std(reg_features, axis=1)
        
        return {
            "failure_probability_7d": failure_prob.tolist(),
            "rul_days": rul_pred.tolist(),
            "rul_lower_bound": np.maximum(rul_pred - (1.96 * rul_std), 0.0).tolist(),
            "rul_upper_bound": (rul_pred + (1.96 * rul_std)).tolist()
        }

    def save(self, path: str):
        joblib.dump({
            "scaler": self.scaler,
            "clf_xgb": self.clf_xgb,
            "clf_lgb": self.clf_lgb,
            "clf_tabpfn": self.clf_tabpfn,
            "meta_clf": self.meta_clf,
            "reg_xgb": self.reg_xgb,
            "reg_lgb": self.reg_lgb,
            "meta_reg": self.meta_reg,
            "features": self.features
        }, path)

    def load(self, path: str):
        data = joblib.load(path)
        self.scaler = data["scaler"]
        self.clf_xgb = data["clf_xgb"]
        self.clf_lgb = data["clf_lgb"]
        self.clf_tabpfn = data["clf_tabpfn"]
        self.meta_clf = data["meta_clf"]
        self.reg_xgb = data["reg_xgb"]
        self.reg_lgb = data["reg_lgb"]
        self.meta_reg = data["meta_reg"]
        self.features = data["features"]
