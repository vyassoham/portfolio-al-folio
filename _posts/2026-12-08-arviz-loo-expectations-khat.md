---
layout: post
title: "Using Raw Log-Likelihood Ratios for loo_expectations k-hat (arviz-stats #616)"
short_title: "arviz-stats #616: k-hat ratios"
seo_title: "Using Raw Log-Likelihood Ratios for loo_expectations k-hat (arviz-stats #616) | Soham Vyas"
description: "Merged fix in arviz-devs/arviz-stats passing -log_likelihood instead of smoothed log_weights when computing k-hat with pre-computed weights."
category: "Scientific Python"
track: "arviz-devs/arviz-stats"
filter_cat: "ecosystem"
pr_status: "Merged"
source_url: "https://github.com/arviz-devs/arviz-stats/pull/616"
source_label: "arviz-devs/arviz-stats#616 on GitHub"
tags: [ArviZ, PSIS-LOO, Bayesian, Python]
date: 2026-12-08
read_time: "2 min read"
icon: "git"
og_type: article
image: /assets/og/og-opensource.png
citation: 'Vyas, S. (2026). "Using Raw Log-Likelihood Ratios for loo_expectations k-hat (arviz-stats #616)". Indian Institute of Technology (IIT) Jodhpur. Available at: https://www.soham.lol/blog/arviz-loo-expectations-khat/'
bibtex: |
  @misc{vyas2026arviz616,
    author       = {Vyas, Soham},
    title        = {Using Raw Log-Likelihood Ratios for loo\_expectations k-hat (arviz-stats \#616)},
    year         = {2026},
    month        = {December},
    institution  = {Indian Institute of Technology Jodhpur},
    howpublished = {\url{https://www.soham.lol/blog/arviz-loo-expectations-khat/}},
    note         = {Engineering note, soham.lol}
  }
---

PR [#616](https://github.com/arviz-devs/arviz-stats/pull/616) was merged into `arviz-devs/arviz-stats` on December 8, 2026, fixing issue #615 (+9/-8).

## Root cause

Inside `src/arviz_stats/loo/loo_expectations.py`, when a caller supplied pre-computed `log_weights` and `pareto_k`, the code assigned `raw_weights = log_weights` and passed those already-smoothed weights into `_get_function_khat`. Without pre-computed weights, it passed `-log_likelihood`.

That caused `khat` to differ between the auto and pre-computed paths on the same data.

## The merged diff

```python
log_ratios = -log_likelihood
if log_weights is not None:
    psis_kwargs = {"log_weights": log_weights, "pareto_k": pareto_k}
else:
    psis_kwargs = {"log_ratios": log_ratios}
...
weights = _broadcast_to_h_draws(log_ratios)
```

Tests in `tests/loo/test_loo_expectations.py` (`test_loo_expectations_precomputed_weights` and `test_loo_expectations_quantile_precomputed_weights`) were updated to assert that `khat` matches across both paths.
