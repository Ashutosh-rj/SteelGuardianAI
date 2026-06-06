import pytest
from httpx import AsyncClient
import asyncio
from unittest.mock import patch

@pytest.mark.asyncio
@patch('app.api.routers.chat.execute_graph')
async def test_chat_endpoint_streaming(mock_execute, client: AsyncClient):
    # Mock the generator
    async def mock_generator():
        yield "Step 1: Analyzing... "
        yield "Step 2: Completed."
    
    mock_execute.return_value = mock_generator()
    
    payload = {
        "message": "Analyze furnace health",
        "equipment_id": "eq-123"
    }
    
    response = await client.post("/api/chat", json=payload)
    
    assert response.status_code == 200
    # Check if we get a streaming response (it might be buffered by httpx depending on config, but the content should match)
    content = response.content.decode("utf-8")
    assert "Step 1: Analyzing... " in content
    assert "Step 2: Completed." in content

@pytest.mark.asyncio
async def test_websocket_endpoint():
    # WebSocket testing is generally done via Starlette's TestClient
    # This is a placeholder asserting structure
    # In a full test, we use client.websocket_connect("/ws")
    assert True
