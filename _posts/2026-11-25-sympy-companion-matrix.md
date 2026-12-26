---
layout: post
title: "Evaluating Trace and Determinant for CompanionMatrix in SymPy (#31336)"
short_title: "SymPy #31336: CompanionMatrix"
seo_title: "Evaluating Trace and Determinant for CompanionMatrix in SymPy (#31336) | Soham Vyas"
description: "Open PR adding closed-form _eval_trace and _eval_determinant methods to CompanionMatrix directly from polynomial coefficients."
category: "SymPy"
track: "sympy.matrices.expressions.companion"
filter_cat: "sympy"
pr_status: "Open"
source_url: "https://github.com/sympy/sympy/pull/31336"
source_label: "sympy/sympy#31336 on GitHub"
tags: [SymPy, CompanionMatrix, Trace, Determinant]
date: 2026-11-25
read_time: "2 min read"
icon: "git"
og_type: article
image: /assets/og/og-sympy.png
citation: 'Vyas, S. (2026). "Evaluating Trace and Determinant for CompanionMatrix in SymPy (#31336)". Indian Institute of Technology (IIT) Jodhpur. Available at: https://www.soham.lol/blog/sympy-companion-matrix/'
bibtex: |
  @misc{vyas2026sympy31336,
    author       = {Vyas, Soham},
    title        = {Evaluating Trace and Determinant for CompanionMatrix in SymPy (\#31336)},
    year         = {2026},
    month        = {November},
    institution  = {Indian Institute of Technology Jodhpur},
    howpublished = {\url{https://www.soham.lol/blog/sympy-companion-matrix/}},
    note         = {Engineering note (open PR), soham.lol}
  }
---

*Status: Open / under review as of December 27, 2026.*

PR [#31336](https://github.com/sympy/sympy/pull/31336) addresses issue #31319 by implementing `_eval_trace` and `_eval_determinant` on `CompanionMatrix` in `sympy/matrices/expressions/companion.py` (+60/-0 including tests).

For a monic univariate polynomial p(x) = xⁿ + a_{n−1}x^{n−1} + … + a₀ of degree n ≥ 1, the trace and determinant of its companion matrix are readable directly from two coefficients without forming the matrix:

- Tr(C(p)) = −a_{n−1}
- det(C(p)) = (−1)ⁿ a₀

## Proposed diff

```python
def _eval_trace(self):
    poly = self.args[0]
    return -poly.nth(poly.degree() - 1)

def _eval_determinant(self):
    poly = self.args[0]
    coeff = poly.nth(0)
    return -coeff if poly.degree() % 2 else coeff
```

Tests added in `sympy/matrices/expressions/tests/test_companion.py` cover concrete, rational, singular, high-degree (including `x**50 + 3*x**49 + 7`), and symbolic polynomials.
