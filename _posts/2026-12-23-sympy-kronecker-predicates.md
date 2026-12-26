---
layout: post
title: "Note on Closed PR: Registering KroneckerProduct Matrix Predicates (#31232)"
short_title: "SymPy #31232 (Closed)"
seo_title: "Closed SymPy PR #31232: KroneckerProduct Matrix Predicates | Soham Vyas"
description: "Record of an unmerged PR (closed Dec 23, 2026) that proposed fuzzy_and predicate handlers for KroneckerProduct."
category: "SymPy"
track: "sympy.assumptions.handlers.matrices"
filter_cat: "sympy"
pr_status: "Closed"
source_url: "https://github.com/sympy/sympy/pull/31232"
source_label: "sympy/sympy#31232 on GitHub"
tags: [SymPy, KroneckerProduct, Assumptions]
date: 2026-12-23
read_time: "2 min read"
icon: "git"
og_type: article
image: /assets/og/og-sympy.png
citation: 'Vyas, S. (2026). "Note on Closed PR: Registering KroneckerProduct Matrix Predicates (#31232)". Indian Institute of Technology (IIT) Jodhpur. Available at: https://www.soham.lol/blog/sympy-kronecker-predicates/'
bibtex: |
  @misc{vyas2026sympy31232,
    author       = {Vyas, Soham},
    title        = {Note on Closed PR: Registering KroneckerProduct Matrix Predicates (\#31232)},
    year         = {2026},
    month        = {December},
    institution  = {Indian Institute of Technology Jodhpur},
    howpublished = {\url{https://www.soham.lol/blog/sympy-kronecker-predicates/}},
    note         = {Engineering note (closed unmerged PR), soham.lol}
  }
---

*Status: Closed without merging on December 23, 2026.*

I am keeping this short note for accuracy because PR [#31232](https://github.com/sympy/sympy/pull/31232) was previously listed as open in my site's data file. It was closed unmerged on December 23, 2026, and I have removed it from the active open-PR list.

## What the PR proposed

The patch (+73/-4 across `sympy/assumptions/handlers/matrices.py` and `test_matrices.py`) registered `KroneckerProduct` under matrix assumption predicates including `SymmetricPredicate`, `InvertiblePredicate`, `OrthogonalPredicate`, `UnitaryPredicate`, and `FullRankPredicate`, returning:

```python
return fuzzy_and(_ask_recursive(Q.<predicate>(arg), assumptions) for arg in expr.args)
```

I include it here only as an accurate record of what was submitted and closed — it is not part of `sympy/sympy:master`.
