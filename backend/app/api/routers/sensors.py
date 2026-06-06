from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List, Optional
from datetime import datetime

from app.core.database import get_db
from app.models.base import SensorReading, Equipment
from pydantic import BaseModel, ConfigDict

router = APIRouter()

# Pydantic Schemas
class SensorReadingBase(BaseModel):
    equipment_id: str
    timestamp: Optional[datetime] = None
    temperature: float
    vibration: float
    pressure: float
    rpm: float
    current: float
    power_kw: float
    health_score: Optional[float] = None

class SensorReadingResponse(SensorReadingBase):
    id: str
    model_config = ConfigDict(from_attributes=True)

@router.get("/{equipment_id}", response_model=List[SensorReadingResponse])
async def get_sensor_readings(
    equipment_id: str, 
    limit: int = 100, 
    db: AsyncSession = Depends(get_db)
):
    """
    Retrieve recent sensor readings for a specific piece of equipment.
    Ordered by most recent first.
    """
    result = await db.execute(
        select(SensorReading)
        .where(SensorReading.equipment_id == equipment_id)
        .order_by(SensorReading.timestamp.desc())
        .limit(limit)
    )
    items = result.scalars().all()
    return items

@router.post("/", response_model=SensorReadingResponse)
async def ingest_sensor_reading(reading: SensorReadingBase, db: AsyncSession = Depends(get_db)):
    """
    Ingest a new sensor telemetry frame. 
    In production, this might be handled via Kafka/MQTT and bulk-inserted,
    but this endpoint allows for direct HTTP injection.
    """
    # Verify equipment exists
    eq = await db.execute(select(Equipment.id).where(Equipment.id == reading.equipment_id))
    if eq.scalar_one_or_none() is None:
        raise HTTPException(status_code=404, detail="Equipment not found")
        
    db_item = SensorReading(**reading.model_dump(exclude_unset=True))
    db.add(db_item)
    try:
        await db.commit()
        await db.refresh(db_item)
        return db_item
    except Exception as e:
        await db.rollback()
        raise HTTPException(status_code=400, detail=str(e))
