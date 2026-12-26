---
layout: post
title: "Exact Polynomial Remainder in checksol for ComplexRootOf (#31746)"
short_title: "SymPy #31746: checksol CRootOf"
seo_title: "Exact Polynomial Remainder in checksol for ComplexRootOf (#31746) | Soham Vyas"
description: "Open PR using QQ polynomial remainder inside checksol to avoid ~90s of numerical interval refinement on ComplexRootOf checks."
category: "SymPy"
track: "sympy.solvers"
filter_cat: "sympy"
pr_status: "Open"
source_url: "https://github.com/sympy/sympy/pull/31746"
source_label: "sympy/sympy#31746 on GitHub"
tags: [SymPy, Solvers, ComplexRootOf, Polynomials]
date: 2026-12-13
read_time: "2 min read"
icon: "git"
og_type: article
image: /assets/og/og-sympy.png
citation: 'Vyas, S. (2026). "Exact Polynomial Remainder in checksol for ComplexRootOf (#31746)". Indian Institute of Technology (IIT) Jodhpur. Available at: https://www.soham.lol/blog/sympy-checksol-crootof/'
bibtex: |
  @misc{vyas2026sympy31746,
    author       = {Vyas, Soham},
    title        = {Exact Polynomial Remainder in checksol for ComplexRootOf (\#31746)},
    year         = {2026},
    month        = {December},
    institution  = {Indian Institute of Technology Jodhpur},
    howpublished = {\url{https://www.soham.lol/blog/sympy-checksol-crootof/}},
    note         = {Engineering note (open PR), soham.lol}
  }
---

*Status: Open / under review as of December 27, 2026.*

PR [#31746](https://github.com/sympy/sympy/pull/31746) targets issue #6383 (+42/-1 across `sympy/solvers/solvers.py` and `test_solvers.py`).

## What profiling showed

Profiling `solve(M.to_DM().det().as_expr())` from #6383 showed that `_solve` finds all 14 `CRootOf` roots quickly via `all_roots()`, but denominator verification calls `checksol(x, {x: CRootOf(P, k)})`. Falling through to `val.n(18)` triggered `ComplexInterval.refine_size` and repeated `dup_isolate_real_roots_list` / `dup_zz_zassenhaus` calls (~9–13 seconds per complex root, ~90 seconds total) just to test whether a `CRootOf` equals zero.

## Proposed fast path

Because a `ComplexRootOf` stores an irreducible minimal polynomial over ℚ, a univariate polynomial over ℤ or ℚ vanishes at that root if and only if its remainder modulo the minimal polynomial is zero:

```python
if len(sol) == 1:
    (sym, val), = sol.items()
    if (isinstance(sym, Symbol) and isinstance(val, ComplexRootOf) and
            isinstance(f, Expr) and f.is_polynomial(sym) and
            f.free_symbols <= {sym}):
        try:
            p_f = Poly(f, sym)
            if p_f.domain.is_ZZ or p_f.domain.is_QQ:
                p_min = Poly(val.poly.all_coeffs(), sym, domain='QQ')
                return p_f.set_domain('QQ').rem(p_min).is_zero
        except BasePolynomialError:
            pass
```

With this patch, `test_issue_6383` completes in a few seconds instead of ~90 seconds, using exact arithmetic instead of numerical refinement.
