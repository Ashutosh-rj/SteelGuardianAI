import numpy as np
import pandas as pd
import shap

class SHAPExplainer:
    """
    Provides explainability for ML models using SHAP (SHapley Additive exPlanations).
    Specifically uses TreeExplainer for XGBoost/LightGBM.
    """
    def __init__(self, model, features: list[str]):
        """
        Initialize with a trained tree-based model (e.g., XGBoost or LightGBM base model)
        and the list of feature names.
        """
        self.model = model
        self.features = features
        # TreeExplainer is highly optimized for XGBoost and LightGBM
        self.explainer = shap.TreeExplainer(self.model)

    def explain_prediction(self, X: np.ndarray) -> dict:
        """
        Calculates SHAP values for a given instance or batch of instances.
        Returns the top contributing features and their SHAP values.
        """
        # Ensure 2D array
        if len(X.shape) == 1:
            X = X.reshape(1, -1)
            
        # Calculate SHAP values
        shap_values = self.explainer.shap_values(X)
        
        # If binary classification, shap_values might be a list of arrays. 
        # For XGBoost binary, it's usually just an array of shape (n_samples, n_features)
        if isinstance(shap_values, list):
            shap_values = shap_values[1] # Take positive class
            
        results = []
        for i in range(X.shape[0]):
            instance_shap = shap_values[i]
            instance_values = X[i]
            
            # Map features to their SHAP values and actual values
            feature_contributions = []
            for j, feature in enumerate(self.features):
                feature_contributions.append({
                    "feature": feature,
                    "value": float(instance_values[j]),
                    "contribution": float(instance_shap[j])
                })
                
            # Sort by absolute contribution (highest impact first)
            feature_contributions.sort(key=lambda x: abs(x["contribution"]), reverse=True)
            
            # Generate natural language explanation
            top_features = feature_contributions[:3]
            explanation = "Prediction is primarily driven by: "
            explanation += ", ".join([
                f"{f['feature']} ({'high' if f['contribution'] > 0 else 'low'} impact)"
                for f in top_features
            ])
            
            results.append({
                "base_value": float(self.explainer.expected_value[1] if isinstance(self.explainer.expected_value, (list, np.ndarray)) else self.explainer.expected_value),
                "contributions": feature_contributions,
                "natural_language_explanation": explanation
            })
            
        return results[0] if len(results) == 1 else results
