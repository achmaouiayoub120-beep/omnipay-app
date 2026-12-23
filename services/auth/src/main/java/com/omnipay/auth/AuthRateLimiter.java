package com.omnipay.auth;

import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

/**
 * Protection anti-abus en memoire sur les endpoints d'authentification (/login, /register).
 */
@Component
public class AuthRateLimiter {

    private static final long WINDOW_SECONDS = 60;

    private static final class Bucket {
        volatile long windowStartEpoch;
        final AtomicInteger count = new AtomicInteger(0);

        Bucket(long windowStartEpoch) {
            this.windowStartEpoch = windowStartEpoch;
        }
    }

    private final int maxRequestsPerWindow;
    private final Map<String, Bucket> buckets = new ConcurrentHashMap<>();

    public AuthRateLimiter(@Value("${omnipay.security.rate-limit.max-requests:40}") int maxRequestsPerWindow) {
        this.maxRequestsPerWindow = Math.max(5, maxRequestsPerWindow);
    }

    public void checkAllowed(String key) {
        long now = Instant.now().getEpochSecond();
        if (buckets.size() > 2000) {
            buckets.entrySet().removeIf(e -> now - e.getValue().windowStartEpoch >= WINDOW_SECONDS);
        }

        String safeKey = (key == null || key.isBlank()) ? "unknown" : key.trim();
        Bucket bucket = buckets.computeIfAbsent(safeKey, k -> new Bucket(now));
        synchronized (bucket) {
            if (now - bucket.windowStartEpoch >= WINDOW_SECONDS) {
                bucket.windowStartEpoch = now;
                bucket.count.set(0);
            }
            if (bucket.count.incrementAndGet() > maxRequestsPerWindow) {
                throw new ResponseStatusException(
                        HttpStatus.TOO_MANY_REQUESTS,
                        "Trop de tentatives. Veuillez patienter une minute avant de réessayer.");
            }
        }
    }
}
