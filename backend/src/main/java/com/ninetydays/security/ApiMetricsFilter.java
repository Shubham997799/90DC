package com.ninetydays.security;

import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import javax.servlet.FilterChain;
import javax.servlet.ServletException;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Arrays;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.atomic.AtomicLong;

@Component
public class ApiMetricsFilter extends OncePerRequestFilter {

    private static final int WINDOW = 200;
    private final long[] latenciesMs = new long[WINDOW];
    private int idx = 0;
    private int count = 0;
    private final AtomicLong totalRequests = new AtomicLong(0);
    private final AtomicLong serverErrors = new AtomicLong(0);

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        long start = System.nanoTime();
        try {
            filterChain.doFilter(request, response);
        } finally {
            long elapsedMs = (System.nanoTime() - start) / 1_000_000L;
            totalRequests.incrementAndGet();
            if (response.getStatus() >= 500) {
                serverErrors.incrementAndGet();
            }
            synchronized (latenciesMs) {
                latenciesMs[idx] = elapsedMs;
                idx = (idx + 1) % WINDOW;
                if (count < WINDOW) count++;
            }
        }
    }

    public Map<String, Object> getSnapshot() {
        long[] copy;
        synchronized (latenciesMs) {
            copy = Arrays.copyOf(latenciesMs, count);
        }
        Arrays.sort(copy);
        long p50 = copy.length > 0 ? copy[(int) (copy.length * 0.50)] : 0;
        long p95 = copy.length > 0 ? copy[Math.min(copy.length - 1, (int) (copy.length * 0.95))] : 0;
        long p99 = copy.length > 0 ? copy[Math.min(copy.length - 1, (int) (copy.length * 0.99))] : 0;

        long total = totalRequests.get();
        long errs = serverErrors.get();
        double errRate = total > 0 ? Math.round((errs * 1000.0) / total) / 10.0 : 0.0;

        Map<String, Object> m = new HashMap<>();
        m.put("totalRequests", total);
        m.put("serverErrors", errs);
        m.put("errorRatePct", errRate);
        m.put("p50Ms", p50);
        m.put("p95Ms", p95);
        m.put("p99Ms", p99);
        return m;
    }
}
