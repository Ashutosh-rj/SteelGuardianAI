from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List, Optional
from datetime import datetime

from app.core.database import get_db
from app.models.base import Alert
from pydantic import BaseModel, ConfigDict
from typing import Dict, Any

router = APIRouter()

class AlertBase(BaseModel):
    equipment_id: str
    severity: str
    type: str
    message: str
    agent_data_json: Optional[Dict[str, Any]] = {}

class AlertCreate(AlertBase):
    pass

class AlertResponse(AlertBase):
    id: str
    triggered_at: datetime
    acknowledged_at: Optional[datetime] = None
    resolved_at: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)

@router.get("/", response_model=List[AlertResponse])
async def get_active_alerts(
    equipment_id: Optional[str] = None, 
    limit: int = 50, 
    db: AsyncSession = Depends(get_db)
):
    """
    Retrieve active (unresolved) alerts. Optionally filter by equipment_id.
    """
    query = select(Alert).where(Alert.resolved_at == None).order_by(Alert.triggered_at.desc()).limit(limit)
    if equipment_id:
        query = query.where(Alert.equipment_id == equipment_id)
        
    result = await db.execute(query)
    return result.scalars().all()

@router.post("/", response_model=AlertResponse)
async def create_alert(alert: AlertCreate, db: AsyncSession = Depends(get_db)):
    """
    Create a new system alert (usually triggered internally by Celery or Agents).
    """
    db_alert = Alert(**alert.model_dump())
    db.add(db_alert)
    try:
        await db.commit()
        await db.refresh(db_alert)
        return db_alert
    except Exception as e:
        await db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

@router.put("/{alert_id}/acknowledge", response_model=AlertResponse)
async def acknowledge_alert(alert_id: str, db: AsyncSession = Depends(get_db)):
    """
    Mark an alert as acknowledged by an operator.
    """
    result = await db.execute(select(Alert).where(Alert.id == alert_id))
    alert = result.scalar_one_or_none()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
        
    alert.acknowledged_at = datetime.utcnow()
    await db.commit()
    await db.refresh(alert)
    return alert

@router.put("/{alert_id}/resolve", response_model=AlertResponse)
async def resolve_alert(alert_id: str, db: AsyncSession = Depends(get_db)):
    """
    Mark an alert as fully resolved.
    """
    result = await db.execute(select(Alert).where(Alert.id == alert_id))
    alert = result.scalar_one_or_none()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
        
    alert.resolved_at = datetime.utcnow()
    # If it wasn't acknowledged, acknowledge it now
    if not alert.acknowledged_at:
        alert.acknowledged_at = alert.resolved_at
        
    await db.commit()
    await db.refresh(alert)
    return alert
