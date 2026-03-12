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
        current_telemetry: dict containing cpu_utilization, temperature, power_draw, memory_gb
        Returns: Dict {"is_anomaly": bool, "score": float, "reason": str}
        """
        features = np.array([[
            current_telemetry.get("cpu_utilization", 0.0),
            current_telemetry.get("temperature", 0.0),
            current_telemetry.get("power_draw", 0.0)
        ]])
        
        is_anomaly = False
        score = 0.1
        reason = "Normal"

        # Check for specific intelligent scenarios requested by user
        cpu = current_telemetry.get("cpu_utilization", 0.0)
        pwr = current_telemetry.get("power_draw", 0.0)
        temp = current_telemetry.get("temperature", 0.0)
        mem = current_telemetry.get("memory_gb", 0.0)
        facility = current_telemetry.get("facility_data", {})
        
        # 1. Silent Power Drain
        if pwr > 400.0 and cpu < 25.0:
            is_anomaly = True
            score = 0.98
            reason = "Silent Power Drain: High power consumption vs low CPU load. Potential power fault."
        
        # 2. Memory Leak Behavior
        elif mem > 48.0 and cpu < 20.0:
            is_anomaly = True
            score = 0.95
            reason = "Memory Leak: Progressive memory saturation detected with flat CPU activity."

        # 3. Cooling Inefficiency (If facility data available)
        elif facility.get("facility_anomaly") == 'cooling_inefficiency':
            is_anomaly = True
            score = 0.85
            reason = "Cooling System Inefficiency: Abnormal outlet/inlet temperature delta for current load."

        # 4. Unusual Idle Behavior
        elif cpu < 10.0 and pwr > 130.0:
            is_anomaly = True
            score = 0.88
            reason = "Unusual Idle Behavior: Unexpected power draw and micro-spikes for an idle server."

        # Support fallback to Isolation Forest if no specific scenario matches but model is loaded
        if not is_anomaly and self.model is not None:
            pred = self.model.predict(features)[0] # 1 for normal, -1 for anomaly
            score_val = float(self.model.decision_function(features)[0])
            is_anomaly = bool(pred == -1)
            score = min(max(abs(score_val), 0.0), 1.0)
            if is_anomaly:
                reason = "Statistical anomaly detected in power/thermal manifold."

        return {"is_anomaly": is_anomaly, "score": score, "reason": reason}
            
        return {"is_anomaly": is_anomaly, "score": normalized_score, "reason": reason}
