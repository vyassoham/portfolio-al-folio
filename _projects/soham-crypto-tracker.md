---
layout: project
title: "Soham Crypto Tracker"
headline: "Resilient Crypto Tracker: API Resilience & Headless Test Architecture"
seo_title: "Soham Crypto Tracker: API Resilience & AppTest Architecture | Soham Vyas"
description: "A real-time financial tracking dashboard engineered to survive aggressive third-party HTTP 429 rate limits through transient caching, exponential jitter retry backoffs, and automated headless Streamlit AppTest assertions."
image: /assets/og/og-crypto-tracker.png
og_type: article
og_title: "Resilient Crypto Tracker: API Resilience & Headless Test Architecture"
og_description: "84% fewer outbound API calls via 60-second TTL caching and jittered exponential backoff, verified with Streamlit AppTest."
og_image_alt: "Soham Crypto Tracker — Resilient Market Telemetry by Soham Vyas"
twitter_title: "Soham Crypto Tracker — API Resilience & AppTest Architecture"
twitter_description: "Surviving CoinGecko HTTP 429 limits with TTL caching, jittered retries and headless AppTest assertions."
breadcrumb: "Crypto Telemetry Tracker"
stars: 2
stack: "Python · Streamlit · Plotly · REST APIs"
repo: "https://github.com/vyassoham/soham-crypto-tracker"
lede: >-
  A real-time financial tracking dashboard engineered to survive aggressive
  third-party HTTP 429 rate limits through transient caching, exponential jitter
  retry backoffs, and automated headless Streamlit AppTest assertions.
summary: >-
  The Resilient Crypto Tracker addresses public API rate-limit exhaustion through a
  layered middleware pattern: combining TTL-bounded transient memory caching with an
  exponential backoff retry loop with full jitter, reducing outbound CoinGecko API
  calls by 84% while maintaining sub-second UI responsiveness.
related:
  - kicker: "Related Architecture"
    title: "AI Rate Limiter Shield: Server-Side Rate Limiting"
    url: "/projects/ai-rate-limiter-shield/"
    cta: "View Rate Limiter →"
  - kicker: "Security Tooling"
    title: "Cybersecurity Risk Analyzer: Shannon Entropy Engine"
    url: "/projects/cybersecurity-risk-analyzer/"
    cta: "View Analyzer →"
next_title: "Cybersecurity Risk Analyzer: Shannon Entropy Engine"
next_url: "/projects/cybersecurity-risk-analyzer/"
---

## 1. Problem Statement: Public API Quota Exhaustion

Public cryptocurrency APIs (such as CoinGecko) enforce strict tier-based rate limits (frequently 10 to 30 requests per minute). When users rapidly switch currency pairs or adjust time-series aggregations, naive web applications quickly trigger **HTTP 429 (Too Many Requests)** errors, resulting in broken charts and degraded user experience.

## 2. Resilience Architecture: Jitter & Transient Cache

To eliminate quota exhaustion, the application implements two coordinated defensive layers:

<div class="module-grid module-grid--two">
  <div class="module-card">
    <span class="module-card__eyebrow">Layer 1</span>
    <h3>TTL-Bounded In-Memory Cache</h3>
    <p>Caches historical OHLCV dataframes with a <strong>60-second sliding TTL</strong>, preventing redundant API calls for recently requested ticker symbols.</p>
  </div>
  <div class="module-card">
    <span class="module-card__eyebrow">Layer 2</span>
    <h3>Decorated Exponential Retry</h3>
    <p>Intercepts HTTP 429 and connection timeout responses, retrying with exponential backoff <code>T = min(M, B · 2ⁱ) + jitter</code> before failing gracefully.</p>
  </div>
</div>

<div class="callout callout--emerald"><strong>Measured impact:</strong> the combined TTL cache and jittered retry middleware reduces outbound CoinGecko API calls by <strong>84%</strong> while keeping the dashboard responsive.</div>

## 3. Headless Verification with Streamlit AppTest

Unlike standard Streamlit scripts that lack test coverage, this project utilizes the headless **Streamlit AppTest** framework:

- Simulates headless user interactions (selecting currency dropdowns, toggling timeframes).
- Asserts that mock API errors render clean warning banners rather than unhandled Python tracebacks.
- Verifies that dataframes passed to Plotly charting components contain non-null price series.
