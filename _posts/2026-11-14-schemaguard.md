---
layout: post
title: "SchemaGuard: Multi-Format Schema and Drift Validation in Python"
short_title: "SchemaGuard"
seo_title: "SchemaGuard: Multi-Format Schema and Drift Validation | Soham Vyas"
description: "How SchemaGuard normalizes CSV, Excel, JSON, and PDF inputs into one schema model for type, regex, missing-value, and drift checks."
category: "Projects"
track: "Data Engineering"
filter_cat: "projects"
source_url: "https://github.com/vyassoham/SchemaGuard"
source_label: "vyassoham/SchemaGuard on GitHub"
tags: [Python, Pandas, Data Quality, pytest]
date: 2026-11-14
read_time: "2 min read"
icon: "shield"
og_type: article
image: /assets/og/og-projects.png
citation: 'Vyas, S. (2026). "SchemaGuard: Multi-Format Schema and Drift Validation in Python". Indian Institute of Technology (IIT) Jodhpur. Available at: https://www.soham.lol/blog/schemaguard/'
bibtex: |
  @misc{vyas2026schemaguard,
    author       = {Vyas, Soham},
    title        = {SchemaGuard: Multi-Format Schema and Drift Validation in Python},
    year         = {2026},
    month        = {November},
    institution  = {Indian Institute of Technology Jodhpur},
    howpublished = {\url{https://www.soham.lol/blog/schemaguard/}},
    note         = {Project note, soham.lol}
  }
---

[SchemaGuard](https://github.com/vyassoham/SchemaGuard) is a schema and data-quality validation tool built in Python for heterogeneous tabular files: CSV, Excel, JSON, and PDF.

## Design

Rather than writing separate validation rules per file type, parser backends (using Pandas and OpenPyXL among others) normalize each input into one internal schema model. From there, a single validation pass checks:

- Column types
- Regex pattern rules
- Missing values
- Structural anomalies and schema drift across dataset revisions

It exposes both a CLI (`schemaguard validate --dataset input.xlsx --detect-drift`) and a Python API so the same checks work interactively or inside automated ingestion pipelines.

## Testing

The repository carries 25/25 passing unit tests covering multi-format parsing and drift checks.
