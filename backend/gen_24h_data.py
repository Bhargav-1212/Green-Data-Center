import pandas as pd
import numpy as np
from datetime import datetime, timedelta

def generate_data():
    np.random.seed(42)
    start_time = datetime.strptime("2025-01-01 00:00:00", "%Y-%m-%d %H:%M:%S")
    
    # Generate exactly 34 days of HOURLY data (816 rows) to match user's requested timeframe
    rows = []
    
    for i in range(816):
        current_time = start_time + timedelta(hours=i)
        
        # Base daily sinusiodal pattern (peaks at hour 14)
        hour = current_time.hour
        daily_variation = np.sin((hour - 8)/24.0 * np.pi) 
        
        # Workload varies from 20% to 90%
        workload = 40.0 + (30.0 * daily_variation) + np.random.normal(0, 5)
        workload = np.clip(workload, 10.0, 95.0)
        
        # Inlet Temp varies with workload
        inlet_temp = 20.0 + (workload / 20.0) + np.random.normal(0, 1.0)
        outlet_temp = inlet_temp + 4.0 + (workload / 30.0)
        
        # Power matches workload
        cooling_power = 0.5 + (workload / 100.0) + np.random.normal(0, 0.05)
        chiller_usage = workload * 0.9 + np.random.normal(0, 2)
        ahu_usage = 40.0 + (workload * 0.4) + np.random.normal(0, 2)
        
        energy_cost = cooling_power * 0.12 # mock
        deviation = outlet_temp - inlet_temp
        
        action = "Maintain"
        if rand := np.random.random() > 0.8:
            action = "Eco Mode" if workload < 40 else "Boost All"
            
        rows.append({
            "Timestamp": current_time.strftime("%Y-%m-%d %H:%M:%S"),
            "Server_Workload(%)": round(workload, 2),
            "Inlet_Temperature(°C)": round(inlet_temp, 2),
            "Outlet_Temperature(°C)": round(outlet_temp, 2),
            "Ambient_Temperature(°C)": 21.5,
            "Cooling_Unit_Power_Consumption(kW)": round(cooling_power, 3),
            "Chiller_Usage(%)": round(chiller_usage, 1),
            "AHU_Usage(%)": round(ahu_usage, 1),
            "Total_Energy_Cost($)": round(energy_cost, 3),
            "Temperature_Deviation(°C)": round(deviation, 2),
            "Cooling_Strategy_Action": action,
            "Output": 1
        })
        
    df = pd.DataFrame(rows)
    df.to_csv("data/training_data.csv", index=False)
    print("Successfully generated 816 rows of hourly 34-day data in data/training_data.csv")

if __name__ == "__main__":
    generate_data()
