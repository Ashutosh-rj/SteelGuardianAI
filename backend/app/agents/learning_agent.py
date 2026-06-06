import logging
from typing import Dict, Any
from neo4j import AsyncGraphDatabase
from app.core.config import settings

logger = logging.getLogger(__name__)

async def learning_agent(state: Dict[str, Any]) -> Dict[str, Any]:
    """
    Agent 8: Learning Agent.
    Responsibilities:
    - Ingests engineer feedback (e.g., 'rating', 'outcome').
    - Updates the Neo4j Knowledge Graph to refine future recommendations.
    - (Future) Triggers ML model retraining pipelines via MLflow/Celery.
    """
    logger.info(f"[{state['equipment_id']}] Running learning_agent...")
    
    try:
        feedback_data = state.get("engineer_feedback")
        
        # If there's no feedback yet (which is normal at the initial recommendation stage),
        # we simply return the state. Learning happens asynchronously when feedback is submitted later.
        if not feedback_data:
            logger.info("No explicit feedback provided in this cycle. Skipping graph updates.")
            return {
                **state,
                "current_phase": "learning_completed"
            }
            
        # Example feedback payload:
        # { "rating": 5, "outcome": "success", "recommendation_id": "rec-123", "failure_mode": "FM-001", "solution": "SOL-001" }
        
        rating = feedback_data.get("rating", 3)
        outcome = feedback_data.get("outcome", "unknown")
        failure_mode = feedback_data.get("failure_mode")
        solution_name = feedback_data.get("solution")
        
        if failure_mode and solution_name and rating >= 4:
            # Positive reinforcement: strengthen the relationship in the graph
            logger.info(f"Positive feedback ({rating}/5). Strengthening {solution_name} -> {failure_mode} in Knowledge Graph.")
            
            try:
                driver = AsyncGraphDatabase.driver(
                    settings.NEO4J_URI, 
                    auth=(settings.NEO4J_USER, settings.NEO4J_PASSWORD)
                )
                
                query = """
                MATCH (sol:Solution {name: $solution_name})-[r:MITIGATES]->(fm:FailureMode {name: $failure_mode})
                SET r.confidence_score = coalesce(r.confidence_score, 1.0) + 0.1
                RETURN r.confidence_score
                """
                
                async with driver.session() as session:
                    await session.run(query, solution_name=solution_name, failure_mode=failure_mode)
                
                await driver.close()
                logger.info("Knowledge Graph confidence score updated.")
                
            except Exception as e:
                logger.error(f"Failed to update Knowledge Graph with feedback: {e}")
                
        elif rating <= 2:
            # Negative reinforcement: this solution didn't work well
            logger.info(f"Negative feedback ({rating}/5). This could trigger an alert for SOP review.")
            # In a real scenario, this might decrease the confidence score or alert an admin
        
        return {
            **state,
            "current_phase": "learning_completed"
        }
        
    except Exception as e:
        logger.error(f"Error in learning_agent: {e}")
        return {
            **state,
            "error_state": str(e),
            "current_phase": "error"
        }
