import os
import pickle
import numpy as np

class AnomalyDetector:
    def __init__(self, model_path="models/iso_forest.pkl"):
        self.model_path = model_path
        self.model = None
        
        self.load_model()
        
    def load_model(self):
        if os.path.exists(self.model_path):
            with open(self.model_path, 'rb') as f:
                self.model = pickle.load(f)
            print("Loaded Isolation Forest successfully.")
        else:
            print("Isolation Forest model not found. Using untrained heuristic fallback.")
            
    def predict(self, current_telemetry):
        """
        current_telemetry: dict containing cpu_utilization, temperature, power_draw
        Returns: Dict {"is_anomaly": bool, "score": float, "reason": str}
        """
        features = np.array([[
            current_telemetry.get("cpu_utilization", 0.0),
            current_telemetry.get("temperature", 0.0),
            current_telemetry.get("power_draw", 0.0)
        ]])
        
        if self.model is None:
            # Fallback heuristic
            score = 0.1
            is_anomaly = False
            reason = "Normal operation"
            
            # Strange behaviors that don't fit just thermal risk bounds
            if current_telemetry.get("temperature", 0.0) > 85.0 and current_telemetry.get("cpu_utilization", 0.0) < 15.0:
                is_anomaly = True
                score = 0.95
                reason = "High temp with low CPU - unusual thermal pattern"
            elif current_telemetry.get("power_draw", 0.0) > 400.0 and current_telemetry.get("cpu_utilization", 0.0) < 20.0:
                is_anomaly = True
                score = 0.88
                reason = "High power draw with low CPU - potential power leak"
            elif current_telemetry.get("temperature", 0.0) < 30.0 and current_telemetry.get("power_draw", 0.0) > 300.0:
                is_anomaly = True
                score = 0.91
                reason = "Low temp with high power - cooling system over-provisioned locally"
                
            return {"is_anomaly": is_anomaly, "score": score, "reason": reason}
            
        pred = self.model.predict(features)[0] # 1 for normal, -1 for anomaly
        score_val = float(self.model.decision_function(features)[0])
        
        is_anomaly = bool(pred == -1)
        # Normalize score loosely
        normalized_score = min(max(abs(score_val), 0.0), 1.0)
        
        reason = "Normal"
        if is_anomaly:
            reason = "Statistically anomalous pattern detected by Isolation Forest"
            
        return {"is_anomaly": is_anomaly, "score": normalized_score, "reason": reason}
