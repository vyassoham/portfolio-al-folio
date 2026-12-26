---
layout: post
title: "Guarding Squareness in MatrixBase Hermitian Predicates (#31303)"
short_title: "SymPy #31303: Hermitian Guard"
seo_title: "Guarding Squareness in MatrixBase Hermitian Predicates (#31303) | Soham Vyas"
description: "A two-line squareness check per handler stopped ask(Q.hermitian(mat)) from returning True on tall matrices and crashing on wide ones."
category: "SymPy"
track: "sympy.assumptions.handlers.sets"
filter_cat: "sympy"
pr_status: "Merged"
source_url: "https://github.com/sympy/sympy/pull/31303"
source_label: "sympy/sympy#31303 on GitHub"
tags: [SymPy, Assumptions, Hermitian, Matrices]
date: 2026-11-24
read_time: "2 min read"
icon: "git"
og_type: article
image: /assets/og/og-sympy.png
citation: 'Vyas, S. (2026). "Guarding Squareness in MatrixBase Hermitian Predicates (#31303)". Indian Institute of Technology (IIT) Jodhpur. Available at: https://www.soham.lol/blog/sympy-hermitian-squareness/'
bibtex: |
  @misc{vyas2026sympy31303,
    author       = {Vyas, Soham},
    title        = {Guarding Squareness in MatrixBase Hermitian Predicates (\#31303)},
    year         = {2026},
    month        = {November},
    institution  = {Indian Institute of Technology Jodhpur},
    howpublished = {\url{https://www.soham.lol/blog/sympy-hermitian-squareness/}},
    note         = {Engineering note, soham.lol}
  }
---

PR [#31303](https://github.com/sympy/sympy/pull/31303) was merged into `sympy/sympy:master` on November 24, 2026, fixing item H13 in issue #31291.

In `sympy/assumptions/handlers/sets.py`, both `HermitianPredicate.register(MatrixBase)` and `AntihermitianPredicate.register(MatrixBase)` entered the conjugate-equality loop without checking whether `mat` was square:

- For tall rectangular matrices (e.g. 3 × 2), the loop only checked indices within the smaller dimension and could return `True`.
- For wide rectangular matrices (e.g. 2 × 3), indexing `mat[j, i]` raised `IndexError`.

## The fix

A matrix must be square to be Hermitian or skew-Hermitian. The merged diff (+16/-0 including regression tests) adds two lines at the top of each handler:

```python
@HermitianPredicate.register(MatrixBase) # type:ignore
def _(mat, assumptions):
    if not mat.is_square:
        return False
    rows, cols = mat.shape
    ...
```

The same guard was added to `AntihermitianPredicate.register(MatrixBase)`. Tests in `sympy/assumptions/tests/test_query.py` cover tall and wide instances for both dense `Matrix` and `SparseMatrix`.
