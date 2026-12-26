---
layout: post
title: "Allowing log_lik_fun in SamplingWrapper Validation (arviz-stats #622)"
short_title: "arviz-stats #622: SamplingWrapper"
seo_title: "Allowing log_lik_fun in SamplingWrapper Validation (arviz-stats #622) | Soham Vyas"
description: "Merged fix in arviz-devs/arviz-stats letting log_lik_fun pass check_implemented_methods, deprecating is_ufunc, and validating posterior_vars."
category: "Scientific Python"
track: "arviz-devs/arviz-stats"
filter_cat: "ecosystem"
pr_status: "Merged"
source_url: "https://github.com/arviz-devs/arviz-stats/pull/622"
source_label: "arviz-devs/arviz-stats#622 on GitHub"
tags: [ArviZ, SamplingWrapper, reloo, Python]
date: 2026-12-09
read_time: "2 min read"
icon: "git"
og_type: article
image: /assets/og/og-opensource.png
citation: 'Vyas, S. (2026). "Allowing log_lik_fun in SamplingWrapper Validation (arviz-stats #622)". Indian Institute of Technology (IIT) Jodhpur. Available at: https://www.soham.lol/blog/arviz-sampling-wrapper-log-lik-fun/'
bibtex: |
  @misc{vyas2026arviz622,
    author       = {Vyas, Soham},
    title        = {Allowing log\_lik\_fun in SamplingWrapper Validation (arviz-stats \#622)},
    year         = {2026},
    month        = {December},
    institution  = {Indian Institute of Technology Jodhpur},
    howpublished = {\url{https://www.soham.lol/blog/arviz-sampling-wrapper-log-lik-fun/}},
    note         = {Engineering note, soham.lol}
  }
---

PR [#622](https://github.com/arviz-devs/arviz-stats/pull/622) was merged into `arviz-devs/arviz-stats` on December 9, 2026, fixing issue #619 (+94/-10 across `src/arviz_stats/loo/wrapper.py` and `tests/loo/test_reloo.py`).

## What changed

- **Validation:** `SamplingWrapper.check_implemented_methods` now skips checking `log_likelihood__i` when `self.log_lik_fun` is set, so wrappers passing `log_lik_fun` work with `reloo`, `loo_kfold`, `lfo_cv`, and `lfo_score`.
- **`is_ufunc` deprecation:** Defaulted `is_ufunc` to `None` in `SamplingWrapper.__init__` and emitted a `DeprecationWarning` only when callers pass it explicitly.
- **`posterior_vars` check:** Raised `ValueError` if `log_lik_fun` is given with `posterior_vars=None`, while still accepting `posterior_vars=[]`.
- **Docstrings and typos:** Fixed `log_like_fun` typos in exception messages and removed outdated `point_log_likelihood` / `wrap_xarray_ufunc` references from the `SamplingWrapper` docstring.

Added `test_sampling_wrapper_log_lik_fun_init` and `test_reloo_with_log_lik_fun`, and kept the negative validation test verifying a wrapper with neither `log_likelihood__i` nor `log_lik_fun` still fails. Verified locally with `pytest tests/loo/` (`555 passed, 3 skipped`).
