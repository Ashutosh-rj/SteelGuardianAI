import json
import logging
from typing import Any, Optional
import redis.asyncio as redis
from app.core.config import settings

logger = logging.getLogger(__name__)

class RedisManager:
    """
    Singleton wrapper for managing async Redis connections.
    Handles caching, rate-limiting counters, and Pub/Sub mechanics.
    """
    def __init__(self):
        self.redis_pool = redis.ConnectionPool.from_url(
            settings.REDIS_URL,
            max_connections=10,
            decode_responses=True
        )
        self.client = redis.Redis(connection_pool=self.redis_pool)

    async def get_cache(self, key: str) -> Optional[Any]:
        try:
            val = await self.client.get(key)
            if val:
                return json.loads(val)
        except Exception as e:
            logger.warning(f"Redis get failed for key {key}: {e}")
        return None

    async def set_cache(self, key: str, value: Any, expire_seconds: int = 3600) -> bool:
        try:
            await self.client.set(key, json.dumps(value), ex=expire_seconds)
            return True
        except Exception as e:
            logger.warning(f"Redis set failed for key {key}: {e}")
            return False

    async def publish_event(self, channel: str, message: dict) -> None:
        """Publish JSON payload to a Redis Pub/Sub channel"""
        try:
            await self.client.publish(channel, json.dumps(message))
        except Exception as e:
            logger.error(f"Failed to publish to channel {channel}: {e}")

    async def close(self):
        await self.client.aclose()
        await self.redis_pool.disconnect()

# Global singleton instance
redis_manager = RedisManager()

async def get_redis() -> RedisManager:
    return redis_manager
