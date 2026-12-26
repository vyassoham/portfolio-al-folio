---
layout: post
title: "Handling Scalar probs in loo_influence (arviz-stats #624)"
short_title: "arviz-stats #624: scalar probs"
seo_title: "Handling Scalar probs in loo_influence (arviz-stats #624) | Soham Vyas"
description: "One-line np.atleast_1d(probs) fix in arviz-devs/arviz-stats so scalar quantile probabilities match list inputs."
category: "Scientific Python"
track: "arviz-devs/arviz-stats"
filter_cat: "ecosystem"
pr_status: "Merged"
source_url: "https://github.com/arviz-devs/arviz-stats/pull/624"
source_label: "arviz-devs/arviz-stats#624 on GitHub"
tags: [ArviZ, LOO, xarray, Python]
date: 2026-12-10
read_time: "2 min read"
icon: "git"
og_type: article
image: /assets/og/og-opensource.png
citation: 'Vyas, S. (2026). "Handling Scalar probs in loo_influence (arviz-stats #624)". Indian Institute of Technology (IIT) Jodhpur. Available at: https://www.soham.lol/blog/arviz-loo-influence-scalar-probs/'
bibtex: |
  @misc{vyas2026arviz624,
    author       = {Vyas, Soham},
    title        = {Handling Scalar probs in loo\_influence (arviz-stats \#624)},
    year         = {2026},
    month        = {December},
    institution  = {Indian Institute of Technology Jodhpur},
    howpublished = {\url{https://www.soham.lol/blog/arviz-loo-influence-scalar-probs/}},
    note         = {Engineering note, soham.lol}
  }
---

PR [#624](https://github.com/arviz-devs/arviz-stats/pull/624) was merged into `arviz-devs/arviz-stats` on December 10, 2026, fixing issue #621 (+9/-0 across `src/arviz_stats/loo/loo_influence.py` and `tests/loo/test_loo_influence.py`).

## Root cause

When `kind="quantile"` and `probs` was passed as a scalar float (e.g. `probs=0.5`), `group_data.quantile(probs, dim=sample_dims)` did not create a `quantile` dimension, so `.mean("quantile")` raised `ValueError`.

## The merged diff

The final merged diff added one line before calling `group_data.quantile`:

```python
probs = np.atleast_1d(probs)
shift = np.abs(loo_expec - group_data.quantile(probs, dim=sample_dims)).mean("quantile")
```

Coercing `probs` with `np.atleast_1d` ensures the output matches `probs=[0.5]` identically, verified by `test_loo_influential_quantile_scalar_probs` (`26 passed` in `tests/loo/test_loo_influence.py`). Note that the earlier PR description text described conditional dim reduction from an earlier revision; the merged diff itself is this single `np.atleast_1d(probs)` line.
