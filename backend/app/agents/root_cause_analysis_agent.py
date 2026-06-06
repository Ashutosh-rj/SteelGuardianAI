import logging
from typing import Dict, Any
from app.graph.cypher_queries import KnowledgeGraphClient
from neo4j import AsyncGraphDatabase
from app.core.config import settings

logger = logging.getLogger(__name__)

async def root_cause_analysis_agent(state: Dict[str, Any]) -> Dict[str, Any]:
    """
    Agent 4: Root Cause Analysis Agent.
    Responsibilities:
    - Synthesizes ML anomalies and SHAP explanations.
    - Queries the Neo4j Knowledge Graph to map symptoms -> failure modes -> components.
    - Updates state with precise, physically grounded root causes.
    """
    logger.info(f"[{state['equipment_id']}] Running root_cause_analysis_agent...")
    
    try:
        # 1. Identify symptoms from state
        symptoms = set()
        
        # Check rule-based or threshold anomalies
        for anomaly in state.get("anomalies_detected", []):
            if "type" in anomaly:
                # E.g., 'temperature_spike' -> 'temperature'
                symptoms.add(anomaly["type"].split("_")[0])
            
            # If there's raw sensor data from ML anomaly, we infer symptom by looking at highest deviation
            # (In a full implementation, we'd compare against standard bounds here, but we simplify for now)
            if "sensor_values" in anomaly:
                pass 
                
        # Look at SHAP feature contributions if failure prediction ran
        for rc in state.get("root_causes", []):
            if rc.get("source") == "ml_shap_explainer":
                contribs = rc.get("feature_contributions", [])
                # Add the top 2 driving features as symptoms
                for feature in contribs[:2]:
                    symptoms.add(feature["feature"])
                    
        # Extract equipment type from DB or State
        # Assume state gives us equipment_type or we default to 'Furnace' for the demo
        equipment_type = state.get("equipment_type", "Furnace")
        
        identified_root_causes = list(state.get("root_causes", []))
        
        # 2. Query Knowledge Graph
        if symptoms:
            logger.info(f"Querying graph for symptoms: {list(symptoms)}")
            try:
                driver = AsyncGraphDatabase.driver(
                    settings.NEO4J_URI, 
                    auth=(settings.NEO4J_USER, settings.NEO4J_PASSWORD)
                )
                kg_client = KnowledgeGraphClient(driver)
                
                graph_results = await kg_client.get_root_causes_by_symptoms(equipment_type, list(symptoms))
                
                await kg_client.close()
                
                if graph_results:
                    # Append the top graph-derived root cause
                    best_match = graph_results[0]
                    identified_root_causes.append({
                        "source": "knowledge_graph",
                        "component": best_match["component"],
                        "failure_mode": best_match["failure_mode"],
                        "description": best_match["description"],
                        "matched_symptoms": best_match["matched_symptoms"]
                    })
                    logger.info(f"Graph found root cause: {best_match['failure_mode']} on {best_match['component']}")
                else:
                    logger.info("Graph traversal yielded no matches for given symptoms.")
                    
            except Exception as e:
                logger.error(f"Neo4j connection or query failed: {e}")
        else:
            logger.info("No symptoms identified to query the graph.")
            
        return {
            **state,
            "root_causes": identified_root_causes,
            "current_phase": "root_causes_analyzed"
        }
        
    except Exception as e:
        logger.error(f"Error in root_cause_analysis_agent: {e}")
        return {
            **state,
            "error_state": str(e),
            "current_phase": "error"
        }
