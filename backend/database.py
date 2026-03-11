from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime
from sqlalchemy.orm import declarative_base, sessionmaker
from datetime import datetime
import os

DB_PATH = "sqlite:///./datacenter.db"
engine = create_engine(DB_PATH, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class ServerMetric(Base):
    __tablename__ = "server_metrics"
    
    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, index=True)
    server_id = Column(String, index=True)
    cpu_utilization = Column(Float)
    temperature = Column(Float)
    power_draw = Column(Float)
    # Risk label will be added in phase 3, but we can add the column now or later
    risk_label = Column(String, nullable=True)

Base.metadata.create_all(bind=engine)

def save_snapshot(snapshot_data):
    db = SessionLocal()
    try:
        metrics = []
        for row in snapshot_data:
            metric = ServerMetric(
                timestamp=datetime.fromisoformat(row["timestamp"]),
                server_id=row["server_id"],
                cpu_utilization=row["cpu_utilization"],
                temperature=row["temperature"],
                power_draw=row["power_draw"]
            )
            metrics.append(metric)
        db.add_all(metrics)
        db.commit()
    finally:
        db.close()
