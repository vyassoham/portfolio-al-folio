---
layout: post
title: "Simplifying KroneckerProduct with a ZeroMatrix Factor in SymPy (#31207)"
short_title: "SymPy #31207: ZeroMatrix"
seo_title: "Simplifying KroneckerProduct with ZeroMatrix in SymPy (#31207) | Soham Vyas"
description: "Adding a fuzzy-bool is_zero_matrix property and an extract_zeromatrix canonicalization rule to sympy.matrices.expressions.kronecker."
category: "SymPy"
track: "sympy.matrices.expressions.kronecker"
filter_cat: "sympy"
pr_status: "Merged"
source_url: "https://github.com/sympy/sympy/pull/31207"
source_label: "sympy/sympy#31207 on GitHub"
tags: [SymPy, KroneckerProduct, ZeroMatrix, Matrices]
date: 2026-11-20
read_time: "2 min read"
icon: "git"
og_type: article
image: /assets/og/og-sympy.png
citation: 'Vyas, S. (2026). "Simplifying KroneckerProduct with a ZeroMatrix Factor in SymPy (#31207)". Indian Institute of Technology (IIT) Jodhpur. Available at: https://www.soham.lol/blog/sympy-kronecker-zeromatrix/'
bibtex: |
  @misc{vyas2026sympy31207,
    author       = {Vyas, Soham},
    title        = {Simplifying KroneckerProduct with a ZeroMatrix Factor in SymPy (\#31207)},
    year         = {2026},
    month        = {November},
    institution  = {Indian Institute of Technology Jodhpur},
    howpublished = {\url{https://www.soham.lol/blog/sympy-kronecker-zeromatrix/}},
    note         = {Engineering note, soham.lol}
  }
---

PR [#31207](https://github.com/sympy/sympy/pull/31207) was merged into `sympy/sympy:master` on November 20, 2026. If any factor in a Kronecker product is zero, the product is zero with the combined shape:

<div class="formula-card">
  <p class="formula-card__eq">A_(n×m) ⊗ 0_(p×q) = 0_(np×mq)</p>
</div>

Before this change, `KroneckerProduct` containing a `ZeroMatrix` stayed unevaluated after `.doit()` and did not report its zero status.

## What changed

In `sympy/matrices/expressions/kronecker.py` (+76/-0 including tests in `test_kronecker.py`):

1. Added a helper `_is_zero_mat(m)` following SymPy's fuzzy-bool convention (`True`, `False`, or `None`): for explicit `MatrixBase` instances it returns `m.is_zero_matrix`; for `MatrixExpr` subclasses it returns `True` if `m.is_ZeroMatrix` is set and `None` otherwise.
2. Added `@property def is_zero_matrix(self)` on `KroneckerProduct` returning `True` if any factor is known zero, `None` if any factor is unknown, and `False` if every factor is known non-zero.
3. Added `extract_zeromatrix(kron)` to the rule pipeline after `flatten`. When any leaf factor is known zero, it returns `ZeroMatrix(*kron.shape)`, or `ret.as_explicit()` when every argument is an explicit `MatrixBase` matrix.

```python
def extract_zeromatrix(kron):
    if any(_is_zero_mat(arg) is True for arg in kron.args):
        from sympy.matrices.expressions.special import ZeroMatrix
        ret = ZeroMatrix(*kron.shape)
        if all(isinstance(m, MatrixBase) for m in kron.args):
            return ret.as_explicit()
        return ret
    return kron
```

Note that the added property is lowercase `is_zero_matrix` (matching `MatrixBase.is_zero_matrix`), even though the original PR description mentioned `is_ZeroMatrix`.
