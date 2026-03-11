import pandas as pd
import numpy as np
import xgboost as xgb
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report
import os

def train():
    df = pd.read_csv("../cold_source_control_dataset.csv")
    
    # Features
    features = [
        'Server_Workload(%)', 
        'Inlet_Temperature(°C)', 
        'Outlet_Temperature(°C)', 
        'Ambient_Temperature(°C)', 
        'Cooling_Unit_Power_Consumption(kW)', 
        'Chiller_Usage(%)', 
        'AHU_Usage(%)', 
        'Total_Energy_Cost($)', 
        'Temperature_Deviation(°C)'
    ]
    
    X = df[features]
    y = df['Output'] # 0 to 4
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    model = xgb.XGBClassifier(objective="multi:softmax", num_class=5, n_estimators=100, max_depth=5)
    model.fit(X_train, y_train)
    
    preds = model.predict(X_test)
    print("Accuracy:", accuracy_score(y_test, preds))
    print(classification_report(y_test, preds))
    
    os.makedirs("models", exist_ok=True)
    model.save_model("models/cold_source_model.json")
    print("Model saved to models/cold_source_model.json")

if __name__ == "__main__":
    train()
