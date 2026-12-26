---
layout: post
title: "SocialLogger: Decoupling Gemini Caption Generation from HTTP Requests"
short_title: "SocialLogger"
seo_title: "SocialLogger: FastAPI Queues & Gemini API | Soham Vyas"
description: "Notes on adapting release notes for X/Twitter, LinkedIn, and Instagram via background workers and OAuth2 token refresh in SocialLogger."
category: "Projects"
track: "AI Product Engineering"
filter_cat: "projects"
source_url: "https://github.com/vyassoham/SocialLogger"
source_label: "vyassoham/SocialLogger on GitHub"
tags: [Python, FastAPI, Gemini API, SaaS]
date: 2026-11-18
read_time: "2 min read"
icon: "zap"
og_type: article
image: /assets/og/og-sociallogger.png
citation: 'Vyas, S. (2026). "SocialLogger: Decoupling Gemini Caption Generation from HTTP Requests". Indian Institute of Technology (IIT) Jodhpur. Available at: https://www.soham.lol/blog/sociallogger/'
bibtex: |
  @misc{vyas2026sociallogger,
    author       = {Vyas, Soham},
    title        = {SocialLogger: Decoupling Gemini Caption Generation from HTTP Requests},
    year         = {2026},
    month        = {November},
    institution  = {Indian Institute of Technology Jodhpur},
    howpublished = {\url{https://www.soham.lol/blog/sociallogger/}},
    note         = {Project note, soham.lol}
  }
---

[SocialLogger](https://github.com/vyassoham/SocialLogger) (see also the [project page](/projects/sociallogger/)) is a Python and FastAPI scheduling dashboard that uses Google Gemini to adapt one message across Twitter/X, LinkedIn, and Instagram.

## Request flow

Calling an LLM synchronously inside a publish endpoint ties up HTTP workers. SocialLogger splits publishing into four steps:

1. `POST /publish` validates the JWT and pushes a job to a background queue.
2. A worker pulls the job and calls the Gemini API with structured system prompts and few-shot examples per target platform (concise threads for X/Twitter, structured summaries for LinkedIn, bulleted captions for Instagram).
3. The dispatcher posts to platform APIs using encrypted OAuth2 refresh tokens.
4. A webhook updates the frontend with confirmation and engagement URLs.
