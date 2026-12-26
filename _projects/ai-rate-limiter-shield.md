---
layout: project
title: "AI Rate Limiter Shield"
headline: "AI Rate Limiter Shield: Atomic Redis Lua & Sliding-Window Architecture"
seo_title: "AI Rate Limiter Shield: Atomic Redis Lua Architecture | Soham Vyas"
description: "A high-throughput API gateway middleware designed to prevent race conditions during concurrent request surges, protect LLM endpoints from token exhaustion, and detect distributed botnets using Isolation Forest machine learning."
image: /assets/og/og-rate-limiter.png
og_type: article
og_title: "AI Rate Limiter Shield: Atomic Redis Lua & Sliding-Window Architecture"
og_description: "Atomic Redis Lua sliding windows, Isolation Forest anomaly detection and 0.62 ms p99 latency at 5,200+ req/sec."
og_image_alt: "AI Rate Limiter Shield — Atomic Redis Lua Architecture by Soham Vyas"
twitter_title: "AI Rate Limiter Shield — Atomic Redis Lua Architecture"
twitter_description: "Zero race-condition breaches with a single atomic Redis Lua sliding window and Isolation Forest anomaly detection."
breadcrumb: "AI Rate Limiter Shield"
stars: 1
stack: "FastAPI · Redis · Lua · Scikit-Learn"
repo: "https://github.com/vyassoham/ai-rate-limiter-shield"
lab_url: "/labs/#ratelimit"
lab_label: "Test Live Simulator in Labs"
blog_url: "/blog/redis-lua-rate-limiter/"
blog_label: "Read Atomic Lua Technical Deep-Dive"
lede: >-
  A high-throughput API gateway middleware designed to prevent race conditions
  during concurrent request surges, protect LLM endpoints from token exhaustion,
  and detect distributed botnets using Isolation Forest machine learning.
summary: >-
  The AI Rate Limiter Shield enforces strict rate limits by encapsulating timestamp
  eviction (ZREMRANGEBYSCORE), cardinality checks (ZCARD), and request insertions
  (ZADD) into a single, atomic Redis Lua script. This eliminates network round-trips
  and guarantees that concurrent API threads never exceed rate thresholds due to
  read-modify-write race conditions.
related:
  - kicker: "Engineering Publication"
    title: "High-Throughput Distributed Rate Limiting with Atomic Redis Lua Scripts"
    url: "/blog/redis-lua-rate-limiter/"
    cta: "Read Publication →"
  - kicker: "Companion Project"
    title: "Cybersecurity Risk Analyzer: Shannon Entropy Engine"
    url: "/projects/cybersecurity-risk-analyzer/"
    cta: "View Project Architecture →"
next_title: "SocialLogger: Multi-Platform SaaS Architecture"
next_url: "/projects/sociallogger/"
---

## 1. The Concurrency Problem: Why Naive Redis Fails

In high-traffic distributed applications, multiple API gateway workers serve incoming requests simultaneously. If a rate limiter executes separate commands—reading a counter, validating the limit, and incrementing—a classic **Time-of-Check to Time-of-Use (TOCTOU)** race condition occurs:

```text
Thread A: Reads Count = 99 (Threshold = 100) → Allowed
Thread B: Reads Count = 99 (Threshold = 100) → Allowed
Both execute write: Count becomes 101 → Rate limit breached!
```

Under heavy automated traffic or distributed DDoS attacks, thousands of requests can slip through during this race condition window, leading to backend database saturation and massive third-party API billing overages (especially on paid LLM token endpoints).

## 2. The Atomic Lua Solution

Redis executes Lua scripts as a single atomic operation. No other script or Redis command can execute while a script is running, completely eliminating concurrency race conditions.

```lua
-- Atomic Sliding Window in Redis Lua
local key = KEYS[1]
local now = tonumber(ARGV[1])
local window = tonumber(ARGV[2])
local limit = tonumber(ARGV[3])
local clear_before = now - window

redis.call('ZREMRANGEBYSCORE', key, 0, clear_before)
local current_requests = redis.call('ZCARD', key)

if current_requests < limit then
  redis.call('ZADD', key, now, now .. '-' .. math.random(100000))
  redis.call('EXPIRE', key, math.ceil(window / 1000))
  return 1 -- Request Allowed
else
  return 0 -- HTTP 429 Too Many Requests
end
```

## 3. Anomaly Detection via Isolation Forest

In addition to strict sliding-window thresholds, the system incorporates an asynchronous anomaly detection pipeline built with Scikit-Learn's **Isolation Forest** algorithm. It models three feature vectors per client identifier:

- **Inter-Arrival Time Variance:** Automated scrapers exhibit near-zero variance in request timing compared to human browsing jitter.
- **Endpoint Distribution Entropy:** Crawlers systematically traverse directory structures, generating abnormally high entropy across path access patterns.
- **Payload Size Deviations:** Sudden spikes in POST payload size indicate potential token stuffing or buffer exploit probes.

## 4. Performance & Benchmarks

Benchmarked on a local workstation environment (Redis 7 localhost loopback) with a 4-worker FastAPI setup using `locust` load generator under concurrent synthetic client requests:

<div class="bench-grid">
  <div class="bench-card">
    <strong>0.62 ms</strong>
    <span>p99 Latency</span>
  </div>
  <div class="bench-card">
    <strong>5,200+</strong>
    <span>Req / Sec (Single Redis)</span>
  </div>
  <div class="bench-card">
    <strong>0.00%</strong>
    <span>Race Condition Breaches</span>
  </div>
</div>
