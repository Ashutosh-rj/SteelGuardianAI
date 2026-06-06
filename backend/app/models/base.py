import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Float, Integer, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.dialects.postgresql import JSONB, ARRAY
from sqlalchemy.orm import declarative_base, relationship

Base = declarative_base()

def generate_uuid():
    return str(uuid.uuid4())

def utc_now():
    return datetime.now(timezone.utc)

class User(Base):
    __tablename__ = "users"
    id = Column(String, primary_key=True, default=generate_uuid)
    email = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(String, default="viewer")
    department = Column(String)
    created_at = Column(DateTime(timezone=True), default=utc_now)
    last_login = Column(DateTime(timezone=True), nullable=True)

class Equipment(Base):
    __tablename__ = "equipment"
    id = Column(String, primary_key=True, default=generate_uuid)
    name = Column(String, nullable=False, index=True)
    type = Column(String, nullable=False, index=True)
    location = Column(String, nullable=False)
    install_date = Column(DateTime(timezone=True), nullable=False)
    specs_json = Column(JSONB, default=dict)
    status = Column(String, default="active")
    created_at = Column(DateTime(timezone=True), default=utc_now)
    
    sensor_readings = relationship("SensorReading", back_populates="equipment", cascade="all, delete-orphan")
    maintenance_logs = relationship("MaintenanceLog", back_populates="equipment", cascade="all, delete-orphan")
    alerts = relationship("Alert", back_populates="equipment", cascade="all, delete-orphan")
    recommendations = relationship("Recommendation", back_populates="equipment", cascade="all, delete-orphan")
    maintenance_plans = relationship("MaintenancePlan", back_populates="equipment", cascade="all, delete-orphan")

class SensorReading(Base):
    __tablename__ = "sensor_readings"
    id = Column(String, primary_key=True, default=generate_uuid)
    equipment_id = Column(String, ForeignKey("equipment.id", ondelete="CASCADE"), nullable=False, index=True)
    timestamp = Column(DateTime(timezone=True), default=utc_now, index=True)
    temperature = Column(Float, nullable=False)
    vibration = Column(Float, nullable=False)
    pressure = Column(Float, nullable=False)
    rpm = Column(Float, nullable=False)
    current = Column(Float, nullable=False)
    power_kw = Column(Float, nullable=False)
    health_score = Column(Float, nullable=True)
    
    equipment = relationship("Equipment", back_populates="sensor_readings")

class MaintenanceLog(Base):
    __tablename__ = "maintenance_logs"
    id = Column(String, primary_key=True, default=generate_uuid)
    equipment_id = Column(String, ForeignKey("equipment.id", ondelete="CASCADE"), nullable=False, index=True)
    date = Column(DateTime(timezone=True), default=utc_now)
    type = Column(String, nullable=False)
    technician = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    parts_replaced = Column(ARRAY(String), default=list)
    cost_usd = Column(Float, nullable=False)
    duration_hours = Column(Float, nullable=False)
    
    equipment = relationship("Equipment", back_populates="maintenance_logs")

class Alert(Base):
    __tablename__ = "alerts"
    id = Column(String, primary_key=True, default=generate_uuid)
    equipment_id = Column(String, ForeignKey("equipment.id", ondelete="CASCADE"), nullable=False, index=True)
    severity = Column(String, nullable=False, index=True)
    type = Column(String, nullable=False)
    message = Column(Text, nullable=False)
    triggered_at = Column(DateTime(timezone=True), default=utc_now)
    acknowledged_at = Column(DateTime(timezone=True), nullable=True)
    resolved_at = Column(DateTime(timezone=True), nullable=True)
    agent_data_json = Column(JSONB, default=dict)
    
    equipment = relationship("Equipment", back_populates="alerts")

class Recommendation(Base):
    __tablename__ = "recommendations"
    id = Column(String, primary_key=True, default=generate_uuid)
    equipment_id = Column(String, ForeignKey("equipment.id", ondelete="CASCADE"), nullable=False, index=True)
    agent_run_id = Column(String, nullable=False, index=True)
    priority = Column(String, nullable=False)
    action = Column(Text, nullable=False)
    rationale = Column(Text, nullable=False)
    estimated_cost = Column(Float, nullable=False)
    estimated_downtime_hours = Column(Float, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now)
    status = Column(String, default="pending")
    engineer_feedback = Column(Text, nullable=True)
    
    equipment = relationship("Equipment", back_populates="recommendations")
    feedbacks = relationship("Feedback", back_populates="recommendation", cascade="all, delete-orphan")

class Feedback(Base):
    __tablename__ = "feedback"
    id = Column(String, primary_key=True, default=generate_uuid)
    recommendation_id = Column(String, ForeignKey("recommendations.id", ondelete="CASCADE"), nullable=False, index=True)
    engineer_id = Column(String, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    rating = Column(Integer, nullable=False)
    comment = Column(Text, nullable=True)
    outcome = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now)
    
    recommendation = relationship("Recommendation", back_populates="feedbacks")
    engineer = relationship("User")

class MaintenancePlan(Base):
    __tablename__ = "maintenance_plans"
    id = Column(String, primary_key=True, default=generate_uuid)
    equipment_id = Column(String, ForeignKey("equipment.id", ondelete="CASCADE"), nullable=False, index=True)
    tasks_json = Column(JSONB, default=list)
    resources_json = Column(JSONB, default=dict)
    schedule_json = Column(JSONB, default=dict)
    estimated_duration_hours = Column(Float, nullable=False)
    status = Column(String, default="draft")
    created_at = Column(DateTime(timezone=True), default=utc_now)
    
    equipment = relationship("Equipment", back_populates="maintenance_plans")
