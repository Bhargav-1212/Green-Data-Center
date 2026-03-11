import os
import xgboost as xgb
import numpy as np
import pandas as pd
import pickle

class RiskClassifier:
    def __init__(self, model_path="models/xgb_model.json"):
        self.model_path = model_path
        self.model = None
        
        self.load_model()
        
    def load_model(self):
        if os.path.exists(self.model_path):
            self.model = xgb.XGBClassifier()
            self.model.load_model(self.model_path)
            print("Loaded XGBoost Risk Classifier successfully.")
        else:
            print("XGBoost model not found. Train models first.")
            
    def predict(self, current_telemetry, lstm_forecasts):
        """
        current_telemetry: dict containing cpu_utilization, temperature, power_draw
        lstm_forecasts: dict containing T_5m, T_10m, T_15m
        
        Returns: String "Safe", "Warning", or "Critical"
        """
        if self.model is None:
            # Fallback dumb heuristic if model isn't active
            if current_telemetry["temperature"] >= 75.0: return "Critical"
            if current_telemetry["temperature"] >= 65.0: return "Warning"
            return "Safe"
            
        features = np.array([[
            current_telemetry["cpu_utilization"],
            current_telemetry["temperature"],
            current_telemetry["power_draw"],
            lstm_forecasts["T_5m"],
            lstm_forecasts["T_10m"],
            lstm_forecasts["T_15m"]
        ]])
        
        # XGBoost prediction
        pred = self.model.predict(features)[0]
        
        # Mapping: 0=Safe, 1=Warning, 2=Critical
        mapping = {0: "Safe", 1: "Warning", 2: "Critical"}
        return mapping.get(pred, "Safe")
