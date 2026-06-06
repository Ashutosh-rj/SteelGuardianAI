import pytest
import pytest_asyncio
from unittest.mock import AsyncMock, MagicMock
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from app.api.main import app
from httpx import AsyncClient
from app.models.base import Base

# Mock database
SQLALCHEMY_DATABASE_URL = "sqlite+aiosqlite:///:memory:"

@pytest_asyncio.fixture(scope="session")
async def async_engine():
    engine = create_async_engine(SQLALCHEMY_DATABASE_URL, echo=False)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)
    yield engine
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)

@pytest_asyncio.fixture
async def async_session(async_engine):
    async_session_maker = sessionmaker(
        async_engine, class_=AsyncSession, expire_on_commit=False
    )
    async with async_session_maker() as session:
        yield session

@pytest_asyncio.fixture
async def client():
    async with AsyncClient(app=app, base_url="http://test") as ac:
        yield ac

@pytest.fixture
def mock_neo4j():
    mock_driver = MagicMock()
    mock_session = MagicMock()
    mock_driver.session.return_value.__enter__.return_value = mock_session
    mock_session.run.return_value = [
        {"n": {"name": "SOP-123", "content": "Sample SOP content"}}
    ]
    return mock_driver

@pytest.fixture
def mock_llm():
    mock = AsyncMock()
    mock.ainvoke.return_value = MagicMock(content="Mocked LLM Response")
    return mock

@pytest.fixture
def mock_redis():
    return AsyncMock()

@pytest.fixture
def sample_state():
    return {
        "equipment_id": "test-equipment-1",
        "sensor_readings": [],
        "anomalies_detected": [],
        "health_score": 100,
        "failure_probability": 0.0,
        "rul_days": 100,
        "root_causes": [],
        "knowledge_docs": [],
        "business_impact": {},
        "maintenance_plan": {},
        "final_recommendation": "",
        "engineer_feedback": "",
        "conversation_history": [],
        "current_phase": "start",
        "error_state": None
    }
