from typing import TypedDict, List, Dict, Any, Optional
from langgraph.graph import StateGraph, END

# Import the 8 individual agent functions
from .equipment_health_agent import equipment_health_agent
from .failure_prediction_agent import failure_prediction_agent
from .knowledge_retrieval_agent import knowledge_retrieval_agent
from .root_cause_analysis_agent import root_cause_analysis_agent
from .business_impact_agent import business_impact_agent
from .maintenance_planning_agent import maintenance_planning_agent
from .decision_agent import decision_agent
from .learning_agent import learning_agent

class AgentState(TypedDict):
    """
    Strictly typed state dictionary passed between all agents in the LangGraph.
    """
    equipment_id: str
    sensor_readings: List[Dict[str, Any]]
    anomalies_detected: List[Dict[str, Any]]
    
    health_score: float
    failure_probability: float
    rul_days: float
    
    root_causes: List[Dict[str, Any]]
    knowledge_docs: List[Dict[str, Any]]
    
    business_impact: Dict[str, Any]
    maintenance_plan: Dict[str, Any]
    
    final_recommendation: str
    engineer_feedback: Optional[Dict[str, Any]]
    
    conversation_history: List[Dict[str, Any]]
    current_phase: str
    error_state: Optional[str]

def should_require_approval(state: AgentState) -> str:
    """
    Conditional edge function.
    If severity is CRITICAL, we route to human_approval before learning_agent.
    Otherwise, we bypass straight to learning_agent.
    """
    # For a fully automated pipeline, or if human approval is managed via a UI state machine
    # outside the graph execution, we often just route to learning_agent or END.
    # We will simulate the conditional routing logic here.
    impact = state.get("business_impact", {})
    if impact.get("severity") == "CRITICAL":
        return "human_approval_node"
    return "learning_agent"

# Dummy node for human approval pause
async def human_approval_node(state: AgentState) -> AgentState:
    """
    In a real system, this node might pause execution or send a high-priority alert 
    waiting for external input. For this orchestration, it acts as a pass-through logger.
    """
    import logging
    logger = logging.getLogger(__name__)
    logger.warning(f"[{state['equipment_id']}] CRITICAL SEVERITY: Requires explicit Human Approval.")
    return {
        **state,
        "current_phase": "awaiting_approval"
    }

def create_graph() -> StateGraph:
    """
    Constructs and compiles the full LangGraph orchestration.
    """
    workflow = StateGraph(AgentState)

    # Add all 8 agent nodes
    workflow.add_node("equipment_health_agent", equipment_health_agent)
    workflow.add_node("failure_prediction_agent", failure_prediction_agent)
    workflow.add_node("knowledge_retrieval_agent", knowledge_retrieval_agent)
    workflow.add_node("root_cause_analysis_agent", root_cause_analysis_agent)
    workflow.add_node("business_impact_agent", business_impact_agent)
    workflow.add_node("maintenance_planning_agent", maintenance_planning_agent)
    workflow.add_node("decision_agent", decision_agent)
    workflow.add_node("human_approval_node", human_approval_node)
    workflow.add_node("learning_agent", learning_agent)

    # Define the execution topology
    
    # 1. Start -> Health
    workflow.set_entry_point("equipment_health_agent")
    
    # 2. Health -> Prediction & Retrieval (Parallel execution is supported in LangGraph 0.1+ 
    #    by branching from a single node to multiple nodes)
    #    LangGraph executes branches in parallel if they are invoked simultaneously.
    #    In this explicit definition, we use sequential flow to ensure state stability
    #    for the root_cause_analysis_agent, or define parallel branches.
    #    For simplicity and strict sequential safety in this demo, we'll map them sequentially
    #    but logically they process independent parts of the state.
    
    workflow.add_edge("equipment_health_agent", "failure_prediction_agent")
    workflow.add_edge("failure_prediction_agent", "knowledge_retrieval_agent")
    
    # 3. Retrieval -> Root Cause
    workflow.add_edge("knowledge_retrieval_agent", "root_cause_analysis_agent")
    
    # 4. Root Cause -> Impact -> Planning -> Decision
    workflow.add_edge("root_cause_analysis_agent", "business_impact_agent")
    workflow.add_edge("business_impact_agent", "maintenance_planning_agent")
    workflow.add_edge("maintenance_planning_agent", "decision_agent")
    
    # 5. Decision -> Conditional Routing (Approval vs Learning)
    workflow.add_conditional_edges(
        "decision_agent",
        should_require_approval,
        {
            "human_approval_node": "human_approval_node",
            "learning_agent": "learning_agent"
        }
    )
    
    # 6. Human Approval -> Learning
    workflow.add_edge("human_approval_node", "learning_agent")
    
    # 7. Learning -> END
    workflow.add_edge("learning_agent", END)

    # Compile the graph
    app = workflow.compile()
    
    return app
