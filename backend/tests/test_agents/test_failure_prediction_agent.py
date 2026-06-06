import pytest
from unittest.mock import patch
from app.agents.prediction_agent import failure_prediction_agent

@pytest.mark.asyncio
@patch('app.ml.inference.predict_failure')
async def test_failure_prediction_agent(mock_predict, sample_state):
    # Mock the ML model response
    mock_predict.return_value = {
        "failure_probability": 0.85,
        "rul_days": 12.5,
        "confidence_interval": [10.0, 15.0]
    }
    
    sample_state["health_score"] = 45.0
    sample_state["anomalies_detected"] = [{"sensor": "temperature", "value": 155.0}]
    
    new_state = await failure_prediction_agent(sample_state)
    
    assert new_state["failure_probability"] == 0.85
    assert new_state["rul_days"] == 12.5
    assert 0.0 <= new_state["failure_probability"] <= 1.0
    assert new_state["current_phase"] == "failure_prediction_completed"
    mock_predict.assert_called_once()
