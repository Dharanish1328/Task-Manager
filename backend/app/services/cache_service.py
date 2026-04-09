from typing import Optional, Any, Dict
import json
import redis
import hashlib
from datetime import timedelta
import logging
from app.core.config import settings

logger = logging.getLogger(__name__)

class CacheService:
    def __init__(self):
        self.redis_client = None
        self.enabled = False
        self._init_redis()
    
    def _init_redis(self):
        """Initialize Redis connection"""
        try:
            self.redis_client = redis.Redis(
                host=settings.REDIS_HOST,
                port=settings.REDIS_PORT,
                password=settings.REDIS_PASSWORD,
                db=settings.REDIS_DB,
                decode_responses=True,
                socket_connect_timeout=2
            )
            # Test connection
            self.redis_client.ping()
            self.enabled = True
            logger.info("Redis cache enabled")
        except Exception as e:
            logger.warning(f"Redis not available, using in-memory fallback: {e}")
            self.enabled = False
            self._memory_cache = {}
    
    def get(self, key: str) -> Optional[Any]:
        """Get value from cache"""
        if self.enabled:
            try:
                value = self.redis_client.get(key)
                return json.loads(value) if value else None
            except Exception as e:
                logger.error(f"Redis get error: {e}")
                return None
        else:
            return self._memory_cache.get(key)
    
    def set(self, key: str, value: Any, ttl: int = 300):
        """Set value in cache with TTL (seconds)"""
        if self.enabled:
            try:
                self.redis_client.setex(key, ttl, json.dumps(value))
            except Exception as e:
                logger.error(f"Redis set error: {e}")
        else:
            self._memory_cache[key] = value
    
    def delete(self, key: str):
        """Delete key from cache"""
        if self.enabled:
            try:
                self.redis_client.delete(key)
            except Exception as e:
                logger.error(f"Redis delete error: {e}")
        else:
            self._memory_cache.pop(key, None)
    
    def clear_pattern(self, pattern: str):
        """Clear all keys matching pattern"""
        if self.enabled:
            try:
                keys = self.redis_client.keys(pattern)
                if keys:
                    self.redis_client.delete(*keys)
            except Exception as e:
                logger.error(f"Redis clear pattern error: {e}")
        else:
            self._memory_cache.clear()
    
    def generate_key(self, prefix: str, *args) -> str:
        """Generate cache key from prefix and args"""
        key_string = f"{prefix}:{':'.join(str(arg) for arg in args)}"
        return hashlib.md5(key_string.encode()).hexdigest()

# Singleton instance
cache_service = CacheService()