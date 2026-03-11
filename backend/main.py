import threading
import time
import random
import pandas as pd
from datetime import datetime, timedelta
from fastapi import FastAPI, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# Internal imports
from database import engine, Base, save_snapshot, SessionLocal, ServerMetric
from simulator import DataCenterSimulator
from lstm_forecaster import LSTMForecaster
from risk_classifier import RiskClassifier
from optimization_agent import OptimizationAgent
from cold_source_agent import ColdSourceAgent

##################
# INIT & STATE
##################
Base.metadata.create_all(bind=engine)

app = FastAPI(title="GreenDC-AI Complete Backend")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global State
sim = DataCenterSimulator(num_servers=20)
lstm = LSTMForecaster()
risk_clf = RiskClassifier()
rl_agent = OptimizationAgent()
cold_agent = ColdSourceAgent()

# In-memory arrays to serve fast
latest_status = []
latest_forecasts = {}
action_log = []
historical_ts = pd.DataFrame()

# Background lock
state_lock = threading.Lock()

##################
# THREAD LOGIC
##################
def background_simulator_loop():
    global latest_status, latest_forecasts, action_log, historical_ts
    while True:
        with state_lock:
            # 1) Advance Simulation
            snapshot = sim.step()
            
            # 2) Save to DB
            save_snapshot(snapshot)
            db = SessionLocal()
            try:
                # 3) Load recent history for each server for ML inference
                recent_data = [] # we will just use current snapshot as a mock for the last 20 steps if DB is empty, but we'll try to fetch gracefully.
                
                new_status = []
                for idx, row in enumerate(snapshot):
                    svid = row["server_id"]
                    # Fetch last 20 for this server
                    query_hist = db.query(ServerMetric).filter(ServerMetric.server_id == svid).order_by(ServerMetric.timestamp.desc()).limit(20).all()
                    
                    df = pd.DataFrame([{
                        "cpu_utilization": h.cpu_utilization,
                        "temperature": h.temperature,
                        "power_draw": h.power_draw
                    } for h in query_hist[::-1]])
                    
                    if len(df) == 0:
                        df = pd.DataFrame([row]) # fallback

                    # Inference: LSTM
                    forecasts = lstm.predict(df)
                    latest_forecasts[svid] = forecasts
                    
                    # Inference: XGBoost
                    risk_label = risk_clf.predict(row, forecasts)
                    row["risk_level"] = risk_label
                    new_status.append(row)
                
                # Inference: RL Agent
                # Flatten the state: [cpu, temp, risk...]*20
                state_vec = []
                for row in new_status:
                    state_vec.append(row["cpu_utilization"] / 100.0)
                    state_vec.append(row["temperature"] / 100.0) # normalizer
                    risk_val = 2 if row["risk_level"] == "Critical" else (1 if row["risk_level"] == "Warning" else 0)
                    state_vec.append(risk_val / 2.0)
                
                rl_actions = rl_agent.get_action(state_vec)
                
                # Apply actions to simulator state and log them
                for idx, action_int in enumerate(rl_actions):
                    action_str = rl_agent.translate_action(action_int)
                    if action_str != "No Action":
                        svid = new_status[idx]["server_id"]
                        
                        # Fake RL interaction effect
                        if action_str == "Cool":
                            sim.servers[idx]["temperature"] -= 2.0
                        elif action_str == "Migrate":
                            sim.servers[idx]["cpu_utilization"] -= 10.0
                            sim.servers[idx]["base_load"] -= 10.0
                        elif action_str == "Suspend":
                            sim.servers[idx]["cpu_utilization"] = 5.0
                            sim.servers[idx]["base_load"] = 5.0

                        action_log.insert(0, {
                            "timestamp": datetime.now().strftime("%H:%M:%S"),
                            "agent": "RL Optimization Engine",
                            "actionType": action_str,
                            "target": svid,
                            "impact": "Stable",
                            "status": "Success"
                        })
                
                # FACILITY LEVEL COLD SOURCE OPTIMIZATION
                avg_cpu = sum(r["cpu_utilization"] for r in new_status) / len(new_status)
                avg_temp = sum(r["temperature"] for r in new_status) / len(new_status)
                total_power = sum(r["power_draw"] for r in new_status)
                
                cs_features = [
                    avg_cpu, # Server_Workload(%)
                    avg_temp - 4.0, # Inlet_Temperature(°C) approx
                    avg_temp, # Outlet_Temperature(°C)
                    22.5, # Ambient_Temperature(°C) approx
                    (total_power / 1000) * 0.3, # Cooling_Unit_Power_Consumption(kW)
                    60.0 + random.uniform(-10, 10), # Chiller_Usage(%) approx
                    50.0 + random.uniform(-10, 10), # AHU_Usage(%) approx
                    (total_power / 1000) * 0.1, # Total_Energy_Cost($) approx
                    2.0 # Temperature_Deviation(°C) approx
                ]
                
                cs_action_idx = cold_agent.get_action(cs_features)
                cs_action_str = cold_agent.translate_action(cs_action_idx)
                
                action_log.insert(0, {
                    "timestamp": datetime.now().strftime("%H:%M:%S"),
                    "agent": "Cold Source AI",
                    "actionType": cs_action_str,
                    "target": "Facility",
                    "impact": "Cooling Optimized",
                    "status": "Success"
                })

                # Cap log size
                action_log = action_log[:50]
                latest_status = new_status
                
            finally:
                db.close()
                
        time.sleep(30) # Wait for next cycle

# Start background thread
bg_thread = threading.Thread(target=background_simulator_loop, daemon=True)
bg_thread.start()

##################
# REST ENDPOINTS
##################

@app.get("/api/status")
def get_status():
    with state_lock:
        return {"servers": latest_status}

@app.get("/api/forecast")
def get_forecast():
    with state_lock:
        data = []
        for server in latest_status:
            svid = server["server_id"]
            fc = latest_forecasts.get(svid, {"T_5m": server["temperature"], "T_10m": server["temperature"], "T_15m": server["temperature"]})
            data.append({
                "server_id": svid,
                "current": server["temperature"],
                "m5": fc["T_5m"],
                "m10": fc["T_10m"],
                "m15": fc["T_15m"],
                "status": server["risk_level"]
            })
        return {"forecasts": data}

@app.get("/api/actions")
def get_actions():
    with state_lock:
        return {"logs": action_log}

@app.get("/api/metrics")
def get_metrics():
    # Mocking aggregated calculated metrics
    with state_lock:
        total_p = sum(s["power_draw"] for s in latest_status) if latest_status else 0
        return {
            "pue": 1.14,
            "total_power": round(total_p, 2),
            "co2_avoided": 42.5
        }

@app.get("/api/history")
def get_history():
    db = SessionLocal()
    try:
        now = datetime.now()
        sixty_m_ago = now - timedelta(minutes=60)

        # Fetch all rows from the last 60 minutes
        rows = db.query(ServerMetric).filter(
            ServerMetric.timestamp >= sixty_m_ago
        ).order_by(ServerMetric.timestamp.asc()).all()

        if not rows:
            # Fallback: use current sim state to generate a plausible curve
            base = sum(s["power_draw"] for s in sim.servers) if latest_status else 2000
            import math
            timestamps = [(sixty_m_ago + timedelta(minutes=i*4)).strftime("%H:%M") for i in range(16)]
            power_curve = [round(base + math.sin(i * 0.5) * 150 + (i * 5), 1) for i in range(16)]
            return {"timestamps": timestamps, "power_curve": power_curve}

        # Group by rounded 4-minute window and sum power across all servers
        from collections import defaultdict
        buckets = defaultdict(float)
        counts = defaultdict(int)
        for r in rows:
            # Round timestamp to nearest 4 minutes
            mins = (r.timestamp.minute // 4) * 4
            key = r.timestamp.replace(minute=mins, second=0, microsecond=0).strftime("%H:%M")
            buckets[key] += r.power_draw
            counts[key] += 1

        # Average power per bucket (sum across 20 servers already, so keep sum)
        sorted_keys = sorted(buckets.keys())
        # Keep at most 16 points
        sorted_keys = sorted_keys[-16:]
        
        timestamps = sorted_keys
        power_curve = [round(buckets[k], 1) for k in sorted_keys]

        return {"timestamps": timestamps, "power_curve": power_curve}
    finally:
        db.close()

@app.get("/api/alerts")
def get_alerts():
    with state_lock:
        alerts = [s for s in latest_status if s["risk_level"] in ["Critical", "Warning"]]
        return {"alerts": alerts}

class OverrideRequest(BaseModel):
    server_id: str
    action: str

@app.post("/api/override")
def post_override(req: OverrideRequest):
    with state_lock:
        found = False
        for s in sim.servers:
            if s["server_id"] == req.server_id:
                found = True
                if req.action == "Force Cool":
                    s["temperature"] -= 5.0
                elif req.action == "Inject Hotspot":
                    s["is_hotspot"] = True
                    s["cycles_since_hotspot"] = 0
                break
        
        if found:
            action_log.insert(0, {
                "timestamp": datetime.now().strftime("%H:%M:%S"),
                "agent": "Manual Admin Override",
                "actionType": req.action,
                "target": req.server_id,
                "impact": "Override",
                "status": "Success"
            })
            return {"status": "success", "message": f"Applied {req.action} to {req.server_id}"}
        else:
            return {"status": "error", "message": "Server not found"}

