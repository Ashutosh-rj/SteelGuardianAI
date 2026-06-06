import logging
import json
from typing import Dict, Any
from langchain_openai import ChatOpenAI
from langchain_core.prompts import PromptTemplate
from app.core.config import settings

logger = logging.getLogger(__name__)

async def decision_agent(state: Dict[str, Any]) -> Dict[str, Any]:
    """
    Agent 7: Decision Agent.
    Responsibilities:
    - Ingests all previous agent states (Health, ML, Root Cause, RAG, Impact, Plan).
    - Synthesizes the data using an LLM.
    - Generates a final, coherent 'final_recommendation' string for the human engineer.
    """
    logger.info(f"[{state['equipment_id']}] Running decision_agent...")
    
    try:
        # If no API key, we construct a deterministic recommendation
        if not settings.OPENAI_API_KEY or settings.OPENAI_API_KEY == "sk-dummy":
            logger.info("No OpenAI API key found. Generating deterministic recommendation.")
            rec = _generate_deterministic_recommendation(state)
            return {
                **state,
                "final_recommendation": rec,
                "current_phase": "decision_made"
            }
            
        # 1. Gather Context
        context_data = {
            "equipment_id": state.get("equipment_id"),
            "health_score": state.get("health_score"),
            "failure_probability": state.get("failure_probability"),
            "rul_days": state.get("rul_days"),
            "anomalies": json.dumps([a for a in state.get("anomalies_detected", []) if "sensor_values" not in a]), # Omit raw arrays to save tokens
            "root_causes": json.dumps(state.get("root_causes", [])),
            "business_impact": json.dumps(state.get("business_impact", {})),
            "maintenance_plan": json.dumps(state.get("maintenance_plan", {}))
        }
        
        # We only pass a snippet of the RAG docs to avoid token blowouts
        docs = state.get("knowledge_docs", [])
        rag_context = "\n".join([d.get("content", "") for d in docs])[:1000]
        
        # 2. LLM Synthesis
        llm = ChatOpenAI(temperature=0.2, model="gpt-4o", api_key=settings.OPENAI_API_KEY)
        
        prompt = PromptTemplate.from_template(
            """You are SteelGuardian AI, an expert industrial maintenance copilot.
            Synthesize the following diagnostics into a clear, professional, and actionable recommendation for the maintenance engineer.
            
            Equipment ID: {equipment_id}
            Health Score: {health_score}/100
            Failure Probability (7-day): {failure_probability}
            Estimated Remaining Useful Life: {rul_days} days
            
            Anomalies/ML Findings:
            {anomalies}
            
            Identified Root Causes:
            {root_causes}
            
            Business & Risk Impact:
            {business_impact}
            
            Proposed Maintenance Plan:
            {maintenance_plan}
            
            Reference Knowledge (SOPs):
            {rag_context}
            
            FORMAT REQUIREMENTS:
            - Write in Markdown.
            - Start with a bold 1-sentence Executive Summary.
            - Provide a brief 'Diagnostics' section explaining *why* this is happening (incorporate SHAP/Root Cause if available).
            - Provide a 'Recommended Action' section detailing exact steps, parts, and costs.
            - Be concise, direct, and authoritative. Do not include pleasantries.
            """
        )
        
        chain = prompt | llm
        
        logger.info("Invoking LLM for final synthesis...")
        response = await chain.ainvoke({
            **context_data,
            "rag_context": rag_context
        })
        
        return {
            **state,
            "final_recommendation": response.content,
            "current_phase": "decision_made"
        }
        
    except Exception as e:
        logger.error(f"Error in decision_agent: {e}")
        return {
            **state,
            "error_state": str(e),
            "current_phase": "error"
        }

def _generate_deterministic_recommendation(state: Dict[str, Any]) -> str:
    """Fallback generator if LLM is unavailable."""
    impact = state.get("business_impact", {})
    severity = impact.get("severity", "UNKNOWN")
    plan = state.get("maintenance_plan", {})
    cost = plan.get("total_estimated_cost", 0)
    
    parts = ", ".join([p.get("part_name", "Unknown Part") for p in plan.get("required_parts", [])])
    if not parts:
        parts = "None specified"
        
    rec = f"**Executive Summary:** Equipment {state.get('equipment_id')} requires attention due to a {severity} risk level.\n\n"
    rec += "### Diagnostics\n"
    rec += f"- Failure Probability (7d): {state.get('failure_probability', 0)*100:.1f}%\n"
    rec += f"- Estimated RUL: {state.get('rul_days', 0):.1f} days\n\n"
    rec += "### Recommended Action\n"
    
    if plan.get("solutions"):
        for sol in plan["solutions"]:
            rec += f"- **{sol.get('action', 'Inspect')}**: Estimated downtime {sol.get('downtime', 0)}h.\n"
    
    rec += f"\n**Total Cost:** ${cost:,.2f}\n"
    rec += f"**Required Parts:** {parts}"
    
    return rec
