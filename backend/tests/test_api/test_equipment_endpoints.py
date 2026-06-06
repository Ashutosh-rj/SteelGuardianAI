import pytest
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_get_equipment_list(client: AsyncClient, async_session):
    # Depending on DB state, this might be empty, but it should return 200
    response = await client.get("/api/equipment")
    assert response.status_code == 200
    assert isinstance(response.json(), list)

@pytest.mark.asyncio
async def test_create_equipment(client: AsyncClient):
    payload = {
        "name": "Test Furnace",
        "type": "furnace",
        "location": "Sector 7G",
        "install_date": "2020-01-01T00:00:00Z",
        "specs_json": {"capacity": "500T"},
        "status": "active"
    }
    response = await client.post("/api/equipment", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "Test Furnace"
    assert "id" in data

@pytest.mark.asyncio
async def test_get_equipment_by_id(client: AsyncClient):
    # First create one
    payload = {
        "name": "Test Conveyor",
        "type": "conveyor",
        "location": "Sector 4",
        "status": "active"
    }
    create_res = await client.post("/api/equipment", json=payload)
    eq_id = create_res.json()["id"]
    
    # Then fetch it
    response = await client.get(f"/api/equipment/{eq_id}")
    assert response.status_code == 200
    assert response.json()["name"] == "Test Conveyor"

@pytest.mark.asyncio
async def test_validation_error(client: AsyncClient):
    payload = {
        "name": "Invalid",
        "status": "not-a-valid-status"
    }
    response = await client.post("/api/equipment", json=payload)
    assert response.status_code == 422  # Pydantic validation error
