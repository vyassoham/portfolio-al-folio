---
layout: post
title: "Fixing Integer fh TypeError Assertions in test_arar.py (sktime #12439)"
short_title: "sktime #12439: test_arar fh"
seo_title: "Fixing Integer fh TypeError in sktime test_arar.py (#12439) | Soham Vyas"
description: "Open PR changing len(fh) to fh in 5 assertions in sktime/forecasting/tests/test_arar.py where fh is an integer."
category: "Scientific Python"
track: "sktime/sktime"
filter_cat: "ecosystem"
pr_status: "Open"
source_url: "https://github.com/sktime/sktime/pull/12439"
source_label: "sktime/sktime#12439 on GitHub"
tags: [sktime, pytest, Forecasting, Python]
date: 2026-12-22
read_time: "2 min read"
icon: "git"
og_type: article
image: /assets/og/og-opensource.png
citation: 'Vyas, S. (2026). "Fixing Integer fh TypeError Assertions in test_arar.py (sktime #12439)". Indian Institute of Technology (IIT) Jodhpur. Available at: https://www.soham.lol/blog/sktime-test-arar-fh-len/'
bibtex: |
  @misc{vyas2026sktime12439,
    author       = {Vyas, Soham},
    title        = {Fixing Integer fh TypeError Assertions in test\_arar.py (sktime \#12439)},
    year         = {2026},
    month        = {December},
    institution  = {Indian Institute of Technology Jodhpur},
    howpublished = {\url{https://www.soham.lol/blog/sktime-test-arar-fh-len/}},
    note         = {Engineering note (open PR), soham.lol}
  }
---

*Status: Open / under review as of December 27, 2026.*

PR [#12439](https://github.com/sktime/sktime/pull/12439) fixes 5 failing tests in `sktime/forecasting/tests/test_arar.py` (+5/-5).

## What the tests were doing

Five tests (`test_arar_forecaster_simple`, `test_arar_forecaster_with_params`, `test_arar_forecaster_prediction_intervals`, `test_arar_forecaster_quantiles`, and `test_arar_forecaster_short_series`) set `fh` to an integer and then called `len(fh)`, raising `TypeError: object of type 'int' has no len()`.

## What the actual diff changes

The diff on the PR replaces `len(fh)` with `fh` in those 5 assertions:

```python
- assert len(y_pred) == len(fh)
+ assert len(y_pred) == fh
```

(and similarly for `pred_int.shape[0]` and `quantiles.shape[0]`). Note a discrepancy to reconcile during review: the PR description mentions replacing `fh = 5` with `[1, 2, 3, 4, 5]`, whereas the committed diff changes `len(fh)` to `fh` directly. Locally, `pytest sktime/forecasting/tests/test_arar.py -o addopts="" -v` went from `5 failed, 1 passed` to `6 passed in 1.90s`.
