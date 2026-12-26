---
layout: post
title: "Skipping test_conditional_deseasonalization Without statsmodels (sktime #12431)"
short_title: "sktime #12431: statsmodels skip"
seo_title: "Skipping test_conditional_deseasonalization Without statsmodels (sktime #12431) | Soham Vyas"
description: "Open PR adding a _check_soft_dependencies('statsmodels') guard to @pytest.mark.skipif in sktime/transformations/tests/test_transformif.py."
category: "Scientific Python"
track: "sktime/sktime"
filter_cat: "ecosystem"
pr_status: "Open"
source_url: "https://github.com/sktime/sktime/pull/12431"
source_label: "sktime/sktime#12431 on GitHub"
tags: [sktime, pytest, statsmodels, Python]
date: 2026-12-21
read_time: "2 min read"
icon: "git"
og_type: article
image: /assets/og/og-opensource.png
citation: 'Vyas, S. (2026). "Skipping test_conditional_deseasonalization Without statsmodels (sktime #12431)". Indian Institute of Technology (IIT) Jodhpur. Available at: https://www.soham.lol/blog/sktime-transformif-statsmodels-skip/'
bibtex: |
  @misc{vyas2026sktime12431,
    author       = {Vyas, Soham},
    title        = {Skipping test\_conditional\_deseasonalization Without statsmodels (sktime \#12431)},
    year         = {2026},
    month        = {December},
    institution  = {Indian Institute of Technology Jodhpur},
    howpublished = {\url{https://www.soham.lol/blog/sktime-transformif-statsmodels-skip/}},
    note         = {Engineering note (open PR), soham.lol}
  }
---

*Status: Open / under review as of December 27, 2026.*

PR [#12431](https://github.com/sktime/sktime/pull/12431) is a follow-up to #11213 in `sktime/sktime` (+6/-2 in `sktime/transformations/tests/test_transformif.py`).

## Root cause

After #11213 moved `SeasonalityACF` to a local import inside `test_conditional_deseasonalization` and removed it from `run_test_for_class([Deseasonalizer, TransformIf])`, running the file in a core-only environment without `statsmodels` failed with `ModuleNotFoundError` because neither `Deseasonalizer` nor `TransformIf` declares `statsmodels` as a soft dependency.

## Proposed diff

```python
@pytest.mark.skipif(
    not _check_soft_dependencies("statsmodels", severity="none")
    or (
        not run_test_for_class([Deseasonalizer, TransformIf])
        and not run_test_module_changed("sktime.param_est.seasonality")
    ),
    reason="skip test only if softdeps are present and incrementally (if requested)",
)
```

Verified locally in Python 3.13 without `statsmodels`: went from `1 failed, 8 passed` to `8 passed, 1 skipped`.
