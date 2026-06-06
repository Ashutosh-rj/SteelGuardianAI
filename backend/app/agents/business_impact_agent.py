import logging
from typing import Dict, Any

logger = logging.getLogger(__name__)

async def business_impact_agent(state: Dict[str, Any]) -> Dict[str, Any]:
    """
    Agent 5: Business Impact Agent.
    Responsibilities:
    - Calculates the financial and operational risk of the predicted failure.
    - Estimates downtime cost vs. preventative maintenance cost.
    - Uses Remaining Useful Life (RUL) to determine urgency.
    """
    logger.info(f"[{state['equipment_id']}] Running business_impact_agent...")
    
    try:
        # Base assumed hourly downtime cost for primary equipment
        # In reality, this would be fetched from an ERP or DB schema
        DOWNTIME_COST_PER_HOUR = 5000.0  
        
        rul_days = state.get("rul_days", 999.0)
        failure_prob = state.get("failure_probability", 0.0)
        
        # Determine Severity
        if rul_days < 1.0 or failure_prob > 0.90:
            severity = "CRITICAL"
            urgency_multiplier = 1.5
        elif rul_days < 7.0 or failure_prob > 0.60:
            severity = "HIGH"
            urgency_multiplier = 1.2
        elif rul_days < 30.0 or failure_prob > 0.30:
            severity = "MEDIUM"
            urgency_multiplier = 1.0
        else:
            severity = "LOW"
            urgency_multiplier = 0.5
            
        # Estimate expected downtime hours based on severity if failure occurs
        # A catastrophic failure (CRITICAL) usually takes longer to fix than catching it early
        expected_downtime_hours = 24.0 * urgency_multiplier
        
        # Financial Risk = Probability of Failure * (Cost of Downtime + Cost of catastrophic repair)
        # Simplified model:
        potential_loss = expected_downtime_hours * DOWNTIME_COST_PER_HOUR
        risk_exposure = potential_loss * failure_prob
        
        impact_assessment = {
            "severity": severity,
            "estimated_downtime_hours_if_failed": round(expected_downtime_hours, 1),
            "potential_downtime_cost": round(potential_loss, 2),
            "risk_exposure_usd": round(risk_exposure, 2),
            "urgency_days": round(rul_days, 1)
        }
        
        logger.info(f"Calculated Impact - Severity: {severity}, Risk Exposure: ${risk_exposure:,.2f}")
        
        return {
            **state,
            "business_impact": impact_assessment,
            "current_phase": "impact_assessed"
        }
        
    except Exception as e:
        logger.error(f"Error in business_impact_agent: {e}")
        return {
            **state,
            "error_state": str(e),
            "current_phase": "error"
        }
