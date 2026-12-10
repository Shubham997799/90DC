package com.ninetydays.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.concurrent.ThreadLocalRandom;
import java.util.function.Supplier;

@Service
public class CacheService {

    private final RedisTemplate<String, Object> redisTemplate;

    public CacheService(@Autowired(required = false) RedisTemplate<String, Object> redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    @SuppressWarnings("unchecked")
    public <T> T getOrLoad(String key, long baseTtlSeconds, Supplier<T> loader) {
        if (redisTemplate != null) {
            try {
                Object cached = redisTemplate.opsForValue().get(key);
                if (cached != null) {
                    return (T) cached;
                }
            } catch (Exception ignored) {
                // Graceful fallback when Redis is unavailable
            }
        }

        T fresh = loader.get();
        if (redisTemplate != null && fresh != null) {
            try {
                long jitter = ThreadLocalRandom.current().nextLong(0, Math.max(2, baseTtlSeconds / 5));
                redisTemplate.opsForValue().set(key, fresh, Duration.ofSeconds(baseTtlSeconds + jitter));
            } catch (Exception ignored) {
                // Graceful fallback when Redis is unavailable
            }
        }
        return fresh;
    }

    public void evict(String key) {
        if (redisTemplate != null) {
            try {
                redisTemplate.delete(key);
            } catch (Exception ignored) {
            }
        }
    }

    public boolean isRedisHealthy() {
        if (redisTemplate == null || redisTemplate.getConnectionFactory() == null) return false;
        try {
            String pong = redisTemplate.getConnectionFactory().getConnection().ping();
            return "PONG".equalsIgnoreCase(pong);
        } catch (Exception e) {
            return false;
        }
    }
}
