package com.ninetydays.security;

import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import javax.servlet.FilterChain;
import javax.servlet.ServletException;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

@Component
public class RateLimitFilter extends OncePerRequestFilter {

    private static final int MAX_AUTH_ATTEMPTS_PER_MIN = 30;
    private final Map<String, WindowCounter> counters = new ConcurrentHashMap<>();

    private static class WindowCounter {
        long windowStartMs = System.currentTimeMillis();
        final AtomicInteger count = new AtomicInteger(0);
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        String path = request.getRequestURI();
        if (path != null && (path.equals("/api/auth/login") || path.equals("/api/auth/register") || path.equals("/api/auth/forgot-password"))) {
            String key = request.getRemoteAddr() + ":" + path;
            long now = System.currentTimeMillis();
            WindowCounter wc = counters.computeIfAbsent(key, k -> new WindowCounter());
            synchronized (wc) {
                if (now - wc.windowStartMs > 60_000L) {
                    wc.windowStartMs = now;
                    wc.count.set(0);
                }
                if (wc.count.incrementAndGet() > MAX_AUTH_ATTEMPTS_PER_MIN) {
                    response.setStatus(429);
                    response.setContentType("application/json");
                    response.getWriter().write("{\"success\":false,\"message\":\"Too many requests. Please wait a minute and try again.\"}");
                    return;
                }
            }
        }
        filterChain.doFilter(request, response);
    }
}
