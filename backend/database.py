from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime
from sqlalchemy.orm import declarative_base, sessionmaker
from datetime import datetime
import os

# Handle Vercel DB path (ephemeral /tmp)
is_vercel = os.environ.get("VERCEL") == "1"
if is_vercel:
    DB_PATH = "sqlite:////tmp/datacenter.db"
else:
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

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, index=True, default=datetime.utcnow)
    action_type = Column(String, index=True) # e.g., "AI Decision", "Manual Override", "System Event"
    trigger_reason = Column(String)
    model_confidence = Column(Float, nullable=True)
    outcome = Column(String)
    target = Column(String, nullable=True)

class BaselineMetric(Base):
    __tablename__ = "baseline_metrics"

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, index=True, default=datetime.utcnow)
    total_power = Column(Float)
    pue = Column(Float)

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

def log_audit_event(action_type: str, trigger_reason: str, outcome: str, target: str = None, model_confidence: float = None):
    db = SessionLocal()
    try:
        log_entry = AuditLog(
            timestamp=datetime.now(),
            action_type=action_type,
            trigger_reason=trigger_reason,
            model_confidence=model_confidence,
            outcome=outcome,
            target=target
        )
        db.add(log_entry)
        db.commit()
    finally:
        db.close()
