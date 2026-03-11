import os
import numpy as np
import xgboost as xgb

class ColdSourceAgent:
    def __init__(self, model_path="models/cold_source_model.json"):
        self.model_path = model_path
        self.model = None
        self.load_model()
        
    def load_model(self):
        if os.path.exists(self.model_path):
            self.model = xgb.XGBClassifier()
            self.model.load_model(self.model_path)
            print("Loaded Cold Source Optimization Agent successfully.")
        else:
            print("Cold Source model not found. Using fallback.")
            
    def get_action(self, features):
        """
        Features must be in order:
        'Server_Workload(%)', 'Inlet_Temperature(°C)', 'Outlet_Temperature(°C)',
        'Ambient_Temperature(°C)', 'Cooling_Unit_Power_Consumption(kW)',
        'Chiller_Usage(%)', 'AHU_Usage(%)', 'Total_Energy_Cost($)', 'Temperature_Deviation(°C)'
        
        Returns an integer representing the action index (0 to 4)
        """
        if self.model is None:
            return 2 # Maintain
            
        import pandas as pd
        df = pd.DataFrame([features], columns=[
            'Server_Workload(%)', 'Inlet_Temperature(°C)', 'Outlet_Temperature(°C)', 
            'Ambient_Temperature(°C)', 'Cooling_Unit_Power_Consumption(kW)', 
            'Chiller_Usage(%)', 'AHU_Usage(%)', 'Total_Energy_Cost($)', 'Temperature_Deviation(°C)'
        ])
        
        preds = self.model.predict(df)
        return int(preds[0])
        
    def translate_action(self, action_idx):
        mapping = {
            0: "Increase Chiller",
            1: "Reduce AHU",
            2: "Maintain",
            3: "Boost All",
            4: "Eco Mode"
        }
        return mapping.get(action_idx, "Maintain")
