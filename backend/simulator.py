import time
import random
from datetime import datetime, timedelta

class DataCenterSimulator:
    def __init__(self, num_servers=20):
        self.num_servers = num_servers
        self.servers = []
        for i in range(1, num_servers + 1):
            self.servers.append({
                "server_id": f"SVR-{i:02d}",
                "cpu_utilization": random.uniform(5.0, 20.0), # Initial low load
                "temperature": random.uniform(20.0, 25.0), # Initial cool temp
                "power_draw": random.uniform(50.0, 100.0), # Initial idle power
                "base_load": random.uniform(10.0, 40.0),
                "is_hotspot": False,
                "cycles_since_hotspot": 0
            })
        
        self.current_time = datetime.now()
        
    def step(self):
        """Advances the simulation by one time step (e.g., 30 seconds)."""
        self.current_time += timedelta(seconds=30)
        snapshot = []
        
        for server in self.servers:
            # 1. CPU fluctuations (random walk around a base load)
            if server["is_hotspot"]:
                target_cpu = random.uniform(85.0, 99.0)
                server["cycles_since_hotspot"] += 1
                if server["cycles_since_hotspot"] > 10: # Hotspot lasts 5 mins
                    server["is_hotspot"] = False
            else:
                # Normal fluctuation
                server["base_load"] += random.uniform(-5.0, 5.0)
                server["base_load"] = max(5.0, min(server["base_load"], 80.0))
                target_cpu = server["base_load"] + random.uniform(-10.0, 10.0)
                
            # Smooth CPU change
            server["cpu_utilization"] += (target_cpu - server["cpu_utilization"]) * 0.3
            server["cpu_utilization"] = max(1.0, min(server["cpu_utilization"], 100.0))
            
            # 2. Temperature lags behind CPU
            # Cooling base is around 22C. Temp increases with CPU with some inertia.
            target_temp = 22.0 + (server["cpu_utilization"] * 0.5) 
            server["temperature"] += (target_temp - server["temperature"]) * 0.15 # Lag factor
            
            # 3. Power naturally correlates with load
            # Idle power ~50W, Peak power ~400W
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
