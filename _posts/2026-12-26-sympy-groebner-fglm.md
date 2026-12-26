---
layout: post
title: "Guarded grevlex-to-FGLM Path in SymPy's groebner for lex Order (#31992)"
short_title: "SymPy #31992: groebner FGLM"
seo_title: "Guarded grevlex-to-FGLM Path in SymPy groebner (#31992) | Soham Vyas"
description: "Open PR adding a guarded grevlex -> matrix_fglm conversion for coupled zero-dimensional systems with order='lex', cutting #30609 f5b from 20.46 s to 0.09 s."
category: "SymPy"
track: "sympy.polys.groebnertools"
filter_cat: "sympy"
pr_status: "Open"
source_url: "https://github.com/sympy/sympy/pull/31992"
source_label: "sympy/sympy#31992 on GitHub"
tags: [SymPy, Groebner, FGLM, Polynomials]
date: 2026-12-26
read_time: "3 min read"
icon: "git"
og_type: article
image: /assets/og/og-sympy.png
citation: 'Vyas, S. (2026). "Guarded grevlex-to-FGLM Path in SymPy''s groebner for lex Order (#31992)". Indian Institute of Technology (IIT) Jodhpur. Available at: https://www.soham.lol/blog/sympy-groebner-fglm/'
bibtex: |
  @misc{vyas2026sympy31992,
    author       = {Vyas, Soham},
    title        = {Guarded grevlex-to-FGLM Path in SymPy's groebner for lex Order (\#31992)},
    year         = {2026},
    month        = {December},
    institution  = {Indian Institute of Technology Jodhpur},
    howpublished = {\url{https://www.soham.lol/blog/sympy-groebner-fglm/}},
    note         = {Engineering note (open PR), soham.lol}
  }
---

*Status: Open / under review as of December 27, 2026.*

PR [#31992](https://github.com/sympy/sympy/pull/31992) targets issue #30609 (+196/-5 across `sympy/polys/groebnertools.py` and `test_groebnertools.py`). It adds a guarded `grevlex -> matrix_fglm` path inside `groebnertools.py` when computing a `lex` Gröbner basis, without changing the public API.

## Why two guards are necessary

Computing `grevlex` first and converting to `lex` with `matrix_fglm` helps on coupled zero-dimensional systems, but hurts on decoupled systems, positive-dimensional ideals, or huge quotient dimensions:

1. **Pre-check (`_is_coupled_system`):** Only runs when `ring.order == lex`, `3 <= ring.ngens <= 6`, `ring.domain.is_Field` (after existing field promotion), `ngens <= nonzero <= 2 * ngens`, and the non-constant generators couple at least 3 variables in one connected component. Univariate and decoupled systems such as `[x**50 - 1, y**50 - 1, z**2 - 1]` skip `grevlex` entirely.
2. **Method preservation:** Computes the `grevlex` basis using the user-selected `_groebner` (`buchberger` or `f5b`).
3. **Post-check (`_is_fglm_suitable`):** Checks that the `grevlex` basis is zero-dimensional (pure-power leading monomial in every variable) and counts standard monomials with an early exit once `max_dim=64` is exceeded. Otherwise it falls back to the direct `lex` path.

## Benchmarks (master @ `21556d58`)

For the 5 fast non-#30609 cases below, "Before" measures direct `_buchberger` on the promoted field ring and "After" measures full public `groebner(..., order="lex")`, as reported in the PR:

| Case | Before | After | Output |
| :--- | ---: | ---: | :--- |
| `#30609` `lex` (default `buchberger`) | TIMEOUT (>15 s) | `1.30235 s` | `len=3`, `ZZ[b,c]`, identical |
| `#30609` `lex` (`method='f5b'`) | `20.4550 s` | `0.09345 s` (219× faster) | `len=3`, `ZZ[b,c]`, identical |
| Twisted cubic (pos-dim 3-var) | `0.00062 s` | `0.00217 s` | `len=4`, clean fallback |
| Decoupled `[x**50-1, y**50-1, z**2-1]` | `0.00022 s` | `0.00183 s` | `len=3`, FGLM skipped |
| Small 2-var `[x*y-2*y, 2*y**2-x**2]` | `0.00040 s` | `0.00217 s` | `len=3`, FGLM skipped |
| Small 3-var cyclic-3 | `0.00037 s` | `0.00586 s` | `len=3`, identical |
| Small 3-var symmetric | `0.00036 s` | `0.00450 s` | `len=3`, identical |

Local test results reported on the PR: `pytest sympy/polys/tests/test_groebnertools.py sympy/polys/tests/test_polytools.py -q` (`205 passed, 3 deselected`) and `pytest sympy/solvers/tests/test_polysys.py -q` (`10 passed`).
