from typing import Optional, List
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import AnyHttpUrl, validator

class Settings(BaseSettings):
    PROJECT_NAME: str = "SteelGuardian AI"
    API_V1_STR: str = "/api/v1"
    
    # Security
    SECRET_KEY: str = "INSECURE_DEV_KEY_CHANGE_IN_PROD"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 8  # 8 days
    
    # CORS
    BACKEND_CORS_ORIGINS: List[str] = ["http://localhost:3000", "http://localhost:8080"]

    # Postgres Database
    POSTGRES_USER: str = "user"
    POSTGRES_PASSWORD: str = "password"
    POSTGRES_DB: str = "steelguardian"
    DATABASE_URL: str = "postgresql+asyncpg://user:password@localhost:5432/steelguardian"

    # Redis / Celery
    REDIS_URL: str = "redis://localhost:6379/0"
    
    # Neo4j Knowledge Graph
    NEO4J_URI: str = "bolt://localhost:7687"
    NEO4J_USER: str = "neo4j"
    NEO4J_PASSWORD: str = "password"

    # ChromaDB Vector Database
    CHROMA_HOST: str = "localhost"
    CHROMA_PORT: str = "8000"

    # LLM integration
    OPENAI_API_KEY: Optional[str] = None

    # App Toggles
    ENABLE_SHAP_EXPLANATIONS: bool = True
    MODEL_VERSION_TAG: str = "v1.0.0"

    # Tell pydantic to optionally read from a .env file locally
    model_config = SettingsConfigDict(
        env_file=".env", 
        env_file_encoding="utf-8", 
        case_sensitive=True,
        extra="ignore"
    )

settings = Settings()
