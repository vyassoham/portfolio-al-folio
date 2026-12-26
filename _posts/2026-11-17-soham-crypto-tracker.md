---
layout: post
title: "Soham Crypto Tracker: Surviving CoinGecko HTTP 429 Limits"
short_title: "Soham Crypto Tracker"
seo_title: "Soham Crypto Tracker: TTL Caching, Jitter Retries & AppTest | Soham Vyas"
description: "Cutting outbound CoinGecko API calls by 84% with a 60-second TTL cache, jittered exponential backoff, and headless Streamlit AppTest checks."
category: "Projects"
track: "Market Data"
filter_cat: "projects"
source_url: "https://github.com/vyassoham/soham-crypto-tracker"
source_label: "vyassoham/soham-crypto-tracker on GitHub"
tags: [Python, Streamlit, Plotly, REST API]
date: 2026-11-17
read_time: "2 min read"
icon: "zap"
og_type: article
image: /assets/og/og-crypto-tracker.png
citation: 'Vyas, S. (2026). "Soham Crypto Tracker: Surviving CoinGecko HTTP 429 Limits". Indian Institute of Technology (IIT) Jodhpur. Available at: https://www.soham.lol/blog/soham-crypto-tracker/'
bibtex: |
  @misc{vyas2026cryptotracker,
    author       = {Vyas, Soham},
    title        = {Soham Crypto Tracker: Surviving CoinGecko HTTP 429 Limits},
    year         = {2026},
    month        = {November},
    institution  = {Indian Institute of Technology Jodhpur},
    howpublished = {\url{https://www.soham.lol/blog/soham-crypto-tracker/}},
    note         = {Project note, soham.lol}
  }
---

[Soham Crypto Tracker](https://github.com/vyassoham/soham-crypto-tracker) (see also the [project page](/projects/soham-crypto-tracker/)) is a Streamlit and Plotly dashboard backed by CoinGecko market feeds.

## Why naive dashboards break

Public CoinGecko tiers allow roughly 10 to 30 requests per minute. Switching pairs or timeframes quickly triggers HTTP 429 responses unless calls are cached and retried cleanly.

## Two defensive layers

1. **TTL-bounded in-memory cache:** Holds historical OHLCV dataframes with a 60-second sliding TTL so repeated queries for recent tickers do not hit the API again.
2. **Exponential backoff with jitter:** Intercepts HTTP 429 and timeout responses and retries with `T = min(M, B * 2^i) + jitter` before degrading gracefully to a warning banner.

Together these cut outbound CoinGecko calls by 84% while keeping charts responsive.

## Automated checks

Unlike typical standalone Streamlit scripts, the repository uses headless **Streamlit AppTest** to simulate dropdown and timeframe switches, verify mock API errors render warning banners instead of tracebacks, and confirm Plotly series contain non-null values.
