from celery import Celery
from app.core.config import settings

celery_app = Celery(
    "steelguardian_worker",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL
)

# Configuration overrides
celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    # Route ML tasks to a specific queue so they don't block general operations
    task_routes={
        "app.ml.*": {"queue": "ml_tasks"},
        "app.agents.background.*": {"queue": "agent_tasks"}
    },
    # Ensure long-running ML training jobs don't die prematurely
    task_time_limit=3600,
    task_soft_time_limit=3500,
)
