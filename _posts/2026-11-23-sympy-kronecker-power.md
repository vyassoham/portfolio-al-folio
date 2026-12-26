---
layout: post
title: "Implementing _eval_power for KroneckerProduct in SymPy (#31284)"
short_title: "SymPy #31284: Kronecker Power"
seo_title: "Implementing _eval_power for KroneckerProduct in SymPy (#31284) | Soham Vyas"
description: "Distributing concrete and symbolic integer powers across square KroneckerProduct factors while guarding non-square shapes."
category: "SymPy"
track: "sympy.matrices.expressions.kronecker"
filter_cat: "sympy"
pr_status: "Merged"
source_url: "https://github.com/sympy/sympy/pull/31284"
source_label: "sympy/sympy#31284 on GitHub"
tags: [SymPy, KroneckerProduct, MatPow, Matrices]
date: 2026-11-23
read_time: "2 min read"
icon: "git"
og_type: article
image: /assets/og/og-sympy.png
citation: 'Vyas, S. (2026). "Implementing _eval_power for KroneckerProduct in SymPy (#31284)". Indian Institute of Technology (IIT) Jodhpur. Available at: https://www.soham.lol/blog/sympy-kronecker-power/'
bibtex: |
  @misc{vyas2026sympy31284,
    author       = {Vyas, Soham},
    title        = {Implementing \_eval\_power for KroneckerProduct in SymPy (\#31284)},
    year         = {2026},
    month        = {November},
    institution  = {Indian Institute of Technology Jodhpur},
    howpublished = {\url{https://www.soham.lol/blog/sympy-kronecker-power/}},
    note         = {Engineering note, soham.lol}
  }
---

PR [#31284](https://github.com/sympy/sympy/pull/31284) was merged into `sympy/sympy:master` on November 23, 2026, fixing issue #31272.

For square factors and an integer exponent `p` (negative exponents when factors are invertible), the mixed-product property gives:

<div class="formula-card">
  <p class="formula-card__eq">(A₁ ⊗ … ⊗ A_k)^p = A₁^p ⊗ … ⊗ A_k^p</p>
</div>

Previously, SymPy left expressions like `KroneckerProduct(A, B)**2` as unevaluated `MatPow` nodes. Another open PR (#31280) checked `exp.is_Integer`, which missed symbolic integer exponents such as `p = symbols('p', integer=True)`.

## The implementation

In `sympy/matrices/expressions/kronecker.py` (+64/-0 across source and tests):

```python
def _eval_power(self, exp):
    if exp == S.Zero:
        if self.is_square:
            return Identity(self.rows)
        return MatPow(self, exp)
    if exp == S.One:
        return self

    if not all(arg.is_square for arg in self.args):
        return super()._eval_power(exp)

    if exp.is_integer:
        return KroneckerProduct(*[arg**exp for arg in self.args])

    return super()._eval_power(exp)
```

Checking `exp.is_integer` handles both concrete integers (`2`, `5`, `-1`, `-2`) and symbolic integer symbols (`p`), while keeping non-integer exponents and Kronecker products with rectangular factors as unevaluated `MatPow` objects.
