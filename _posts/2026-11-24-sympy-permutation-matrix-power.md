---
layout: post
title: "Fixing PermutationMatrix._eval_power for Non-Integer Exponents (#31311)"
short_title: "SymPy #31311: Permutation Power"
seo_title: "Fixing PermutationMatrix._eval_power in SymPy (#31311) | Soham Vyas"
description: "Why P**S.Half silently evaluated to Identity and P**n raised TypeError in SymPy, and the two-line exp.is_Integer fix."
category: "SymPy"
track: "sympy.matrices.expressions.permutation"
filter_cat: "sympy"
pr_status: "Merged"
source_url: "https://github.com/sympy/sympy/pull/31311"
source_label: "sympy/sympy#31311 on GitHub"
tags: [SymPy, PermutationMatrix, MatPow, Matrices]
date: 2026-11-24
read_time: "2 min read"
icon: "git"
og_type: article
image: /assets/og/og-sympy.png
citation: 'Vyas, S. (2026). "Fixing PermutationMatrix._eval_power for Non-Integer Exponents (#31311)". Indian Institute of Technology (IIT) Jodhpur. Available at: https://www.soham.lol/blog/sympy-permutation-matrix-power/'
bibtex: |
  @misc{vyas2026sympy31311,
    author       = {Vyas, Soham},
    title        = {Fixing PermutationMatrix.\_eval\_power for Non-Integer Exponents (\#31311)},
    year         = {2026},
    month        = {November},
    institution  = {Indian Institute of Technology Jodhpur},
    howpublished = {\url{https://www.soham.lol/blog/sympy-permutation-matrix-power/}},
    note         = {Engineering note, soham.lol}
  }
---

PR [#31311](https://github.com/sympy/sympy/pull/31311) was merged into `sympy/sympy:master` on November 24, 2026, addressing defect E3-9 in issue #30900.

Previously, `PermutationMatrix._eval_power` forwarded `exp` directly to `Permutation.__pow__`:

```python
# Before
def _eval_power(self, exp):
    return PermutationMatrix(self.args[0] ** exp).doit()
```

That caused two failures:

1. **Fractional exponents (`P**S.Half`):** `Permutation.__pow__` called `int(exp)`, truncating `int(S.Half)` to `0` and silently returning `Identity(self.rows)`.
2. **Symbolic exponents (`P**n`):** `Permutation.__pow__` raised `TypeError: Cannot convert symbols to int`.

## The merged diff

```python
# After (sympy/matrices/expressions/permutation.py)
def _eval_power(self, exp):
    if exp.is_Integer:
        return PermutationMatrix(self.args[0] ** int(exp)).doit()
    return super()._eval_power(exp)
```

In SymPy's matrix power dispatch, `exp` is already sympified when entering `_eval_power`, so the merged diff checks `exp.is_Integer` directly and delegates anything else (fractional or symbolic exponents, including `Symbol('n', integer=True)`) to `super()._eval_power(exp)`. Regression tests in `test_permutation.py` cover `P**-1`, `P**-2`, `P**-3`, `P**S.Half`, `P**n`, and `P**n_int`.
