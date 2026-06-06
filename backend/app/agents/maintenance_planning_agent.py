import logging
from typing import Dict, Any
from app.graph.cypher_queries import KnowledgeGraphClient
from neo4j import AsyncGraphDatabase
from app.core.config import settings
from datetime import datetime, timedelta, timezone

logger = logging.getLogger(__name__)

async def maintenance_planning_agent(state: Dict[str, Any]) -> Dict[str, Any]:
    """
    Agent 6: Maintenance Planning Agent.
    Responsibilities:
    - Based on identified root causes, fetches exact solutions from the Knowledge Graph.
    - Estimates labor, parts, and total repair cost.
    - Schedules a maintenance window based on RUL and urgency.
    """
    logger.info(f"[{state['equipment_id']}] Running maintenance_planning_agent...")
    
    try:
        root_causes = state.get("root_causes", [])
        business_impact = state.get("business_impact", {})
        
        maintenance_plan = {
            "solutions": [],
            "total_estimated_cost": 0.0,
            "total_estimated_downtime": 0.0,
            "required_parts": [],
            "proposed_schedule": None
        }
        
        if not root_causes:
            logger.info("No root causes identified. Generating standard inspection plan.")
            maintenance_plan["solutions"].append({"action": "Standard Inspection", "cost": 200.0, "downtime": 1.0})
            maintenance_plan["total_estimated_cost"] = 200.0
            maintenance_plan["total_estimated_downtime"] = 1.0
            maintenance_plan["proposed_schedule"] = (datetime.now(timezone.utc) + timedelta(days=7)).isoformat()
            
            return {
                **state,
                "maintenance_plan": maintenance_plan,
                "current_phase": "maintenance_planned"
            }
            
        # Extract the primary failure mode from the knowledge graph root cause if available
        kg_cause = next((rc for rc in root_causes if rc.get("source") == "knowledge_graph"), None)
        
        if kg_cause and "failure_mode" in kg_cause:
            failure_mode = kg_cause["failure_mode"]
            logger.info(f"Fetching solutions for failure mode: {failure_mode}")
            
            try:
                driver = AsyncGraphDatabase.driver(
                    settings.NEO4J_URI, 
                    auth=(settings.NEO4J_USER, settings.NEO4J_PASSWORD)
                )
                kg_client = KnowledgeGraphClient(driver)
                
                solutions = await kg_client.get_solutions_for_failure_mode(failure_mode)
                await kg_client.close()
                
                if solutions:
                    # Pick the best solution (simplification: we just take the first/primary one)
                    sol = solutions[0]
                    
                    maintenance_plan["solutions"].append({
                        "action": sol["solution"],
                        "cost": sol["cost"],
                        "downtime": sol["downtime"]
                    })
                    
                    maintenance_plan["total_estimated_cost"] += sol.get("cost", 0)
                    maintenance_plan["total_estimated_downtime"] += sol.get("downtime", 0)
                    
                    parts = sol.get("required_parts", [])
                    maintenance_plan["required_parts"].extend(parts)
                    
            except Exception as e:
                logger.error(f"Failed to query solutions from Neo4j: {e}")
        
        # If no specific solution found in graph, use heuristics
        if not maintenance_plan["solutions"]:
            estimated_cost = 1000.0 if business_impact.get("severity") in ["CRITICAL", "HIGH"] else 300.0
            estimated_downtime = 8.0 if business_impact.get("severity") in ["CRITICAL", "HIGH"] else 2.0
            
            maintenance_plan["solutions"].append({
                "action": "Investigative Maintenance and Component Replacement",
                "cost": estimated_cost,
                "downtime": estimated_downtime
            })
            maintenance_plan["total_estimated_cost"] = estimated_cost
            maintenance_plan["total_estimated_downtime"] = estimated_downtime

        # Propose Schedule based on Urgency
        urgency_days = business_impact.get("urgency_days", 7.0)
        # Schedule maintenance half-way to failure, but at least 1 day out if possible, unless critical
        schedule_days = max(urgency_days * 0.5, 0.5) 
        if business_impact.get("severity") == "CRITICAL":
            schedule_days = 0.1 # AS SOON AS POSSIBLE (2.4 hours)
            
        proposed_date = datetime.now(timezone.utc) + timedelta(days=schedule_days)
        maintenance_plan["proposed_schedule"] = proposed_date.isoformat()
        
        return {
            **state,
            "maintenance_plan": maintenance_plan,
            "current_phase": "maintenance_planned"
        }
        
    except Exception as e:
        logger.error(f"Error in maintenance_planning_agent: {e}")
        return {
            **state,
            "error_state": str(e),
            "current_phase": "error"
        }
