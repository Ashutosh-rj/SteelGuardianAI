from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.redis_client import redis_manager

from app.api.routers import alerts, equipment, maintenance, sensors, chat, ml, auth

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup actions
    print(f"Starting {settings.PROJECT_NAME} in {settings.MODEL_VERSION_TAG} mode...")
    
    # Initialize connection pools, load ML models into memory, etc.
    # e.g., await redis_manager.ping()
    
    yield
    
    # Shutdown actions
    print("Shutting down SteelGuardian AI...")
    await redis_manager.close()

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    lifespan=lifespan
)

# Configure CORS
origins = settings.BACKEND_CORS_ORIGINS + ["http://localhost:5173"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=[str(origin) for origin in origins],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/v1/health")
async def health_check():
    """
    Kubernetes Liveness/Readiness probe endpoint.
    """
    return {"status": "healthy", "version": settings.MODEL_VERSION_TAG}

# Register Routers
app.include_router(alerts.router, prefix=settings.API_V1_STR + "/alerts", tags=["Alerts"])
app.include_router(equipment.router, prefix=settings.API_V1_STR + "/equipment", tags=["Equipment"])
app.include_router(maintenance.router, prefix=settings.API_V1_STR + "/maintenance", tags=["Maintenance"])
app.include_router(sensors.router, prefix=settings.API_V1_STR + "/sensors", tags=["Sensors"])
app.include_router(chat.router, prefix=settings.API_V1_STR + "/chat", tags=["Chat"])
app.include_router(ml.router, prefix=settings.API_V1_STR + "/ml", tags=["ML Predictions"])
app.include_router(auth.router, prefix=settings.API_V1_STR + "/auth", tags=["Auth"])
