from simulator import DataCenterSimulator
from database import Base, engine, save_snapshot
import time

def accumulate(cycles=300):
    print(f"Initializing database...")
    Base.metadata.create_all(bind=engine)
    
    print(f"Starting simulation for {cycles} cycles to build ML dataset...")
    sim = DataCenterSimulator(num_servers=20)
    
    total_metrics = 0
    for i in range(1, cycles + 1):
        # Inject random hotspot periodically
        if i % 50 == 0:
            sim.inject_hotspot()
            
        snapshot = sim.step()
        save_snapshot(snapshot)
        total_metrics += len(snapshot)
        
        if i % 50 == 0:
            print(f"  [{i}/{cycles}] Saved {total_metrics} total rows.")
            
    print(f"Done! Database now contains {total_metrics} rows.")

if __name__ == "__main__":
    accumulate(500)  # Generate a beefy dataset for the ML models
