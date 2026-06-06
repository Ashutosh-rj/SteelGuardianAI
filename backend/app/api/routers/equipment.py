from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List
from datetime import datetime

from app.core.database import get_db
from app.models.base import Equipment
from pydantic import BaseModel, ConfigDict
from typing import Optional, Dict, Any

router = APIRouter()

# Pydantic Schemas
class EquipmentBase(BaseModel):
    name: str
    type: str
    location: str
    specs_json: Optional[Dict[str, Any]] = {}
    status: str = "active"

class EquipmentCreate(EquipmentBase):
    install_date: datetime

class EquipmentResponse(EquipmentBase):
    id: str
    install_date: datetime
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)

@router.get("/", response_model=List[EquipmentResponse])
async def list_equipment(skip: int = 0, limit: int = 100, db: AsyncSession = Depends(get_db)):
    """
    Retrieve a list of all physical equipment registered in the system.
    """
    result = await db.execute(select(Equipment).offset(skip).limit(limit))
    items = result.scalars().all()
    return items

@router.post("/", response_model=EquipmentResponse)
async def create_equipment(equipment: EquipmentCreate, db: AsyncSession = Depends(get_db)):
    """
    Register a new piece of equipment.
    """
    db_item = Equipment(**equipment.model_dump())
    db.add(db_item)
    try:
        await db.commit()
        await db.refresh(db_item)
        return db_item
    except Exception as e:
        await db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/{equipment_id}", response_model=EquipmentResponse)
async def get_equipment(equipment_id: str, db: AsyncSession = Depends(get_db)):
    """
    Fetch a single equipment profile by its UUID.
    """
    result = await db.execute(select(Equipment).where(Equipment.id == equipment_id))
    item = result.scalar_one_or_none()
    if item is None:
        raise HTTPException(status_code=404, detail="Equipment not found")
    return item

@router.put("/{equipment_id}", response_model=EquipmentResponse)
async def update_equipment(equipment_id: str, equipment_update: EquipmentBase, db: AsyncSession = Depends(get_db)):
    """
    Update equipment status or specs.
    """
    result = await db.execute(select(Equipment).where(Equipment.id == equipment_id))
    item = result.scalar_one_or_none()
    if item is None:
        raise HTTPException(status_code=404, detail="Equipment not found")
        
    for key, value in equipment_update.model_dump(exclude_unset=True).items():
        setattr(item, key, value)
        
    await db.commit()
    await db.refresh(item)
    return item
