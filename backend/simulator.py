import time
import random
import os
import pandas as pd
from datetime import datetime, timedelta

class DataCenterSimulator:
    def __init__(self, num_servers=20, data_path="data/training_data.csv"):
        self.num_servers = num_servers
        self.data_path = data_path
        self.use_csv = os.path.exists(data_path)
        self.df = None
        self.current_idx = 0
        self.current_facility_data = None
        
        if self.use_csv:
            try:
                self.df = pd.read_csv(self.data_path, sep='\t')
                if len(self.df.columns) < 5:
                    self.df = pd.read_csv(self.data_path) # fallback to comma
                print(f"Loaded {len(self.df)} real records for simulation replay.")
            except Exception as e:
                print(f"Failed to load CSV: {e}. Falling back to random simulation.")
                self.use_csv = False

        self.servers = []
        for i in range(1, num_servers + 1):
            self.servers.append({
                "server_id": f"SVR-{i:02d}",
                "cpu_utilization": random.uniform(5.0, 20.0), # Initial low load
                "temperature": random.uniform(20.0, 25.0), # Initial cool temp
                "power_draw": random.uniform(50.0, 100.0), # Initial idle power
                "base_load": random.uniform(10.0, 40.0),
                "is_hotspot": False,
                "cycles_since_hotspot": 0,
                "steps_since_temp_update": random.randint(0, 5) # Stagger updates
            })
        
        self.current_time = datetime.now()
        
    def step(self):
        """Advances the simulation by one time step."""
        self.current_time += timedelta(seconds=30)
        snapshot = []
        
        if self.use_csv and self.df is not None and not self.df.empty:
            # Replay line by line from CSV, treat as facility average and add noise for 20 servers
            row = self.df.iloc[self.current_idx]
            
            self.current_facility_data = {
                "Timestamp": str(row.get('Timestamp', '')),
                "Server_Workload": float(row.get('Server_Workload(%)', 50.0)),
                "Inlet_Temperature": float(row.get('Inlet_Temperature(°C)', 24.0)),
                "Outlet_Temperature": float(row.get('Outlet_Temperature(°C)', 28.0)),
                "Ambient_Temperature": float(row.get('Ambient_Temperature(°C)', 21.0)),
                "Cooling_Unit_Power_kW": float(row.get('Cooling_Unit_Power_Consumption(kW)', 1.0)),
                "Chiller_Usage": float(row.get('Chiller_Usage(%)', 90.0)),
                "AHU_Usage": float(row.get('AHU_Usage(%)', 50.0)),
                "Total_Energy_Cost": float(row.get('Total_Energy_Cost($)', 0.1)),
                "Temperature_Deviation": float(row.get('Temperature_Deviation(°C)', 2.0))
            }
            
            base_cpu = self.current_facility_data["Server_Workload"]
            base_temp = self.current_facility_data["Inlet_Temperature"]
            # Power in kW -> Convert to Watts per server approx (1kW total facility? that's low, assume kW per rack, let's just make it proportional to CPU)
            # Actually looking at the data, it says 0.98 kW etc. Let's scale it to watts roughly 50-400W per server.
            base_power_w = 100 + (base_cpu * 2.5) 
            
            for server in self.servers:
                if server["is_hotspot"]:
                    target_cpu = random.uniform(85.0, 99.0)
                    target_temp = base_temp + random.uniform(10.0, 15.0)
                    server["cycles_since_hotspot"] += 1
                    if server["cycles_since_hotspot"] > 10:
                        server["is_hotspot"] = False
                else:
                    # add small noise to represent individual server variation vs average
                    target_cpu = max(1.0, min(base_cpu + random.uniform(-15.0, 15.0), 100.0))
                    target_temp = base_temp + random.uniform(-2.0, 3.0)
                
                target_power = base_power_w + random.uniform(-20.0, 20.0)
                
                # Smooth transitions
                server["cpu_utilization"] += (target_cpu - server["cpu_utilization"]) * 0.4
                
                # Temperature update logic: Only update every 6 cycles (3 minutes)
                server["steps_since_temp_update"] += 1
                if server["steps_since_temp_update"] >= 6:
                    server["temperature"] += (target_temp - server["temperature"]) * 0.4
                    server["steps_since_temp_update"] = 0
                
                server["power_draw"] += (target_power - server["power_draw"]) * 0.4
                
                snapshot.append({
                    "timestamp": self.current_time.isoformat(),
                    "server_id": server["server_id"],
                    "cpu_utilization": round(server["cpu_utilization"], 2),
                    "temperature": round(server["temperature"], 2),
                    "power_draw": round(server["power_draw"], 2)
                })
            
            # Loop dataset
            self.current_idx += 1
            if self.current_idx >= len(self.df):
                self.current_idx = 0
                
            return snapshot
        
        # Original Random Walk Fallback
        self.current_facility_data = None
        for server in self.servers:
            if server["is_hotspot"]:
                target_cpu = random.uniform(85.0, 99.0)
                server["cycles_since_hotspot"] += 1
                if server["cycles_since_hotspot"] > 10: # Hotspot lasts 5 mins
                    server["is_hotspot"] = False
            else:
                server["base_load"] += random.uniform(-5.0, 5.0)
                server["base_load"] = max(5.0, min(server["base_load"], 80.0))
                target_cpu = server["base_load"] + random.uniform(-10.0, 10.0)
                
            server["cpu_utilization"] += (target_cpu - server["cpu_utilization"]) * 0.3
            server["cpu_utilization"] = max(1.0, min(server["cpu_utilization"], 100.0))
            
            # Temperature update logic: Only update every 6 cycles (3 minutes)
            server["steps_since_temp_update"] += 1
            if server["steps_since_temp_update"] >= 6:
                target_temp = 22.0 + (server["cpu_utilization"] * 0.5) 
                server["temperature"] += (target_temp - server["temperature"]) * 0.15
                server["steps_since_temp_update"] = 0
                
            target_power = 50.0 + (server["cpu_utilization"] * 3.5)
            server["power_draw"] += (target_power - server["power_draw"]) * 0.5
            
            snapshot.append({
                "timestamp": self.current_time.isoformat(),
                "server_id": server["server_id"],
                "cpu_utilization": round(server["cpu_utilization"], 2),
                "temperature": round(server["temperature"], 2),
                "power_draw": round(server["power_draw"], 2)
            })
            
        return snapshot

    def get_forecast(self, server_id):
        """
        Looks ahead in the dataset to provide 5m, 10m, and 15m forecasts.
        30s steps: 5m=10 steps, 10m=20 steps, 15m=30 steps.
        """
        if not self.use_csv or self.df is None or self.df.empty:
            # Fallback for random walk: just use current temp + slight drift
            server = next((s for s in self.servers if s["server_id"] == server_id), None)
            if not server: return {"T_5m": 25.0, "T_10m": 25.0, "T_15m": 25.0}
            curr = server["temperature"]
            return {
                "T_5m": round(curr + random.uniform(-0.5, 1.0), 2),
                "T_10m": round(curr + random.uniform(-1.0, 2.0), 2),
                "T_15m": round(curr + random.uniform(-1.5, 3.0), 2)
            }
        
        # CSV Replay: Look ahead
        indices = [
            (self.current_idx + 10) % len(self.df),
            (self.current_idx + 20) % len(self.df),
            (self.current_idx + 30) % len(self.df)
        ]
        
        forecasts = []
        for idx in indices:
            future_row = self.df.iloc[idx]
            future_base_temp = float(future_row.get('Inlet_Temperature(°C)', 24.0))
            # Match the noise scale used in step() for consistency
            forecasts.append(future_base_temp + 1.0) # Assume +1C offset for typical server
            
        return {
            "T_5m": round(forecasts[0], 2),
            "T_10m": round(forecasts[1], 2),
            "T_15m": round(forecasts[2], 2)
        }
        
    def inject_hotspot(self):
        """Injects a sudden hotspot event on 2 or 3 random servers."""
        num_hotspots = random.randint(2, 3)
        hotspot_servers = random.sample(self.servers, num_hotspots)
        for s in hotspot_servers:
            s["is_hotspot"] = True
            s["cycles_since_hotspot"] = 0
            print(f"[*] Injected hotspot on {s['server_id']}")

if __name__ == "__main__":
    print("Initializing DataCenterSimulator...")
    sim = DataCenterSimulator(num_servers=20)
    
    # Run for 10 snapshots to confirm it looks real
    for i in range(10):
        if i == 5:
            print("\n--- INJECTING HOTSPOT EVENT ---")
            sim.inject_hotspot()
            
        snapshot = sim.step()
        
        print(f"\nSnapshot {i+1} Time: {snapshot[0]['timestamp']}")
        # Print just 3 servers for brevity
        for row in snapshot[:3]:
            print(f"{row['server_id']} | CPU: {row['cpu_utilization']:>5.1f}% | Temp: {row['temperature']:>5.1f}C | Power: {row['power_draw']:>5.1f}W")
        
        time.sleep(0.1) # Fast simulation for output
