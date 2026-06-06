from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import Dict, Any, AsyncGenerator
import json
import logging

from app.core.database import get_db
from app.models.base import Equipment, SensorReading
from pydantic import BaseModel

logger = logging.getLogger(__name__)

router = APIRouter()

class ChatRequest(BaseModel):
    message: str
    equipment_id: str

async def execute_graph(message: str, equipment_id: str, db: AsyncSession) -> AsyncGenerator[str, None]:
    """
    Executes the LangGraph orchestrator and yields streaming state updates using SSE.
    """
    from app.agents.graph import create_graph, AgentState
    
    # 1. Verify equipment and fetch recent sensor readings
    eq = await db.execute(select(Equipment.id, Equipment.type).where(Equipment.id == equipment_id))
    eq_record = eq.first()
    if not eq_record:
        yield f"data: {json.dumps({'error': 'Equipment not found'})}\n\n"
        return
        
    eq_type = eq_record.type
    
    readings_query = await db.execute(
        select(SensorReading)
        .where(SensorReading.equipment_id == equipment_id)
        .order_by(SensorReading.timestamp.desc())
        .limit(60) # Fetch last hour assuming 1/min
    )
    readings = [
        {
            "timestamp": r.timestamp.isoformat() if r.timestamp else None,
            "temperature": r.temperature,
            "vibration": r.vibration,
            "pressure": r.pressure,
            "rpm": r.rpm,
            "current": r.current,
            "power_kw": r.power_kw
        } for r in readings_query.scalars().all()
    ]
    readings.reverse() # chronological
    
    # 2. Initialize State
    initial_state: AgentState = {
        "equipment_id": equipment_id,
        "equipment_type": eq_type, # Passing type to help root cause queries
        "sensor_readings": readings,
        "anomalies_detected": [],
        "health_score": 100.0,
        "failure_probability": 0.0,
        "rul_days": 999.0,
        "root_causes": [],
        "knowledge_docs": [],
        "business_impact": {},
        "maintenance_plan": {},
        "final_recommendation": "",
        "engineer_feedback": None,
        "conversation_history": [{"role": "user", "content": message}],
        "current_phase": "start",
        "error_state": None
    }
    
    app = create_graph()
    
    # 3. Stream graph execution steps via Server-Sent Events (SSE)
    try:
        # astream returns an async generator of state updates
        async for output in app.astream(initial_state):
            # Output is a dict with the node name as key and the state update as value
            for node_name, state_update in output.items():
                payload = {
                    "node": node_name,
                    "phase": state_update.get("current_phase"),
                    "final_recommendation": state_update.get("final_recommendation"),
                    "error": state_update.get("error_state")
                }
                yield f"data: {json.dumps(payload)}\n\n"
    except Exception as e:
        logger.error(f"Graph execution failed: {e}")
        yield f"data: {json.dumps({'error': str(e)})}\n\n"

@router.post("/")
async def chat_endpoint(request: ChatRequest, db: AsyncSession = Depends(get_db)):
    """
    Main entry point for the AI Copilot. 
    Accepts a user query, fetches DB context, triggers the 8-agent LangGraph, 
    and returns a Server-Sent Events (SSE) streaming response.
    """
    return StreamingResponse(
        execute_graph(request.message, request.equipment_id, db),
        media_type="text/event-stream"
    )
