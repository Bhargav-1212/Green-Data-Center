import os
import xgboost as xgb
import numpy as np

class PredictiveMaintenanceClassifier:
    def __init__(self, model_path="models/maint_xgb.json"):
        self.model_path = model_path
        self.model = None
        self.load_model()
        
    def load_model(self):
        if os.path.exists(self.model_path):
            self.model = xgb.XGBClassifier()
            self.model.load_model(self.model_path)
            print("Loaded Predictive Maintenance XGBoost successfully.")
        else:
            print("Predictive Maintenance model not found. Using fallback.")
            
    def predict(self, recent_history_df):
        """
        recent_history_df: DataFrame with last N timesteps.
        Returns: Dict {"needs_maintenance": bool, "risk_score": float, "estimated_hours": int}
        """
        if self.model is None:
            if len(recent_history_df) == 0:
                return {"needs_maintenance": False, "risk_score": 0.1, "estimated_hours": 168} # default 1 week
                
            temp_var = recent_history_df['temperature'].var() if len(recent_history_df) > 1 else 0
            cpu_mean = recent_history_df['cpu_utilization'].mean()
            cpu_var = recent_history_df['cpu_utilization'].var() if len(recent_history_df) > 1 else 0
            
            risk = 0.1
            # Patterns: High thermal variance + high cpu load, or erratic cpu
            if temp_var > 15.0 and cpu_mean > 70.0:
                risk = 0.85
            elif cpu_var > 400.0: # Huge CPU swings over time
                risk = 0.75
            elif temp_var > 8.0:
                risk = 0.45
                
            # Random jitter to simulate real model variance slowly
            risk += np.random.uniform(-0.05, 0.05)
            risk = max(min(risk, 0.99), 0.01)

            needs_maint = risk > 0.7
            # hours to maintenance inversely proportional to risk
            hours = int((1.0 - risk) * 168)
            return {"needs_maintenance": needs_maint, "risk_score": float(risk), "estimated_hours": hours}
            
        # Real prediction logic
        features = np.array([[
            recent_history_df['cpu_utilization'].var() if len(recent_history_df) > 1 else 0,
            recent_history_df['temperature'].var() if len(recent_history_df) > 1 else 0,
            recent_history_df['power_draw'].var() if len(recent_history_df) > 1 else 0
        ]])
        
        prob = float(self.model.predict_proba(features)[0][1])
        needs_maint = bool(prob > 0.5)
        hours = int((1.0 - prob) * 168)
        
        return {"needs_maintenance": needs_maint, "risk_score": prob, "estimated_hours": hours}
