from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List, Optional
from datetime import datetime

from app.core.database import get_db
from app.models.base import MaintenancePlan, Recommendation, Feedback, Equipment
from pydantic import BaseModel, ConfigDict
from typing import Dict, Any

router = APIRouter()

# --- Recommendations ---
class RecommendationResponse(BaseModel):
    id: str
    equipment_id: str
    agent_run_id: str
    priority: str
    action: str
    rationale: str
    estimated_cost: float
    estimated_downtime_hours: float
    status: str
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)

@router.get("/recommendations/{equipment_id}", response_model=List[RecommendationResponse])
async def get_recommendations(equipment_id: str, db: AsyncSession = Depends(get_db)):
    """Fetch AI-generated recommendations for specific equipment."""
    result = await db.execute(
        select(Recommendation)
        .where(Recommendation.equipment_id == equipment_id)
        .order_by(Recommendation.created_at.desc())
    )
    return result.scalars().all()

# --- Feedback ---
class FeedbackCreate(BaseModel):
    recommendation_id: str
    rating: int  # 1-5
    comment: Optional[str] = None
    outcome: str # "success", "failed", "pending_parts"

@router.post("/feedback", status_code=201)
async def submit_feedback(feedback: FeedbackCreate, db: AsyncSession = Depends(get_db)):
    """
    Submit engineer feedback for a specific recommendation.
    This endpoint would optionally trigger a background Celery task to run the learning_agent.
    """
    # Verify recommendation exists
    rec = await db.execute(select(Recommendation).where(Recommendation.id == feedback.recommendation_id))
    db_rec = rec.scalar_one_or_none()
    if not db_rec:
        raise HTTPException(status_code=404, detail="Recommendation not found")
        
    db_feedback = Feedback(**feedback.model_dump())
    db.add(db_feedback)
    
    # Update recommendation status based on outcome
    if feedback.outcome == "success":
        db_rec.status = "resolved"
        
    try:
        await db.commit()
        return {"status": "Feedback recorded. Learning Agent scheduled."}
    except Exception as e:
        await db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

# --- Maintenance Plans ---
class MaintenancePlanResponse(BaseModel):
    id: str
    equipment_id: str
    tasks_json: List[Dict[str, Any]]
    resources_json: Dict[str, Any]
    schedule_json: Dict[str, Any]
    estimated_duration_hours: float
    status: str
    model_config = ConfigDict(from_attributes=True)

@router.get("/plans", response_model=List[MaintenancePlanResponse])
async def get_all_plans(db: AsyncSession = Depends(get_db)):
    """Fetch all scheduled maintenance plans across the plant."""
    result = await db.execute(select(MaintenancePlan).order_by(MaintenancePlan.created_at.desc()))
    return result.scalars().all()
