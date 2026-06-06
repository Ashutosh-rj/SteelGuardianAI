import pytest
from app.agents.health_agent import equipment_health_agent

@pytest.mark.asyncio
async def test_equipment_health_agent(sample_state):
    # Mock sensor data
    sample_state["sensor_readings"] = [
        {"timestamp": "2026-06-06T10:00:00Z", "temperature": 150.0, "vibration": 1.2, "pressure": 5.0, "rpm": 1200, "current": 45, "power_kw": 200},
        {"timestamp": "2026-06-06T10:01:00Z", "temperature": 155.0, "vibration": 1.5, "pressure": 5.2, "rpm": 1210, "current": 46, "power_kw": 205}
    ]
    
    new_state = await equipment_health_agent(sample_state)
    
    assert "health_score" in new_state
    assert 0 <= new_state["health_score"] <= 100
    assert "anomalies_detected" in new_state
    assert isinstance(new_state["anomalies_detected"], list)
    assert new_state["current_phase"] == "equipment_health_checked"
