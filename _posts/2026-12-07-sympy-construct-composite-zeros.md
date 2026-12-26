---
layout: post
title: "Handling Expanded Constants in _construct_composite and Zero Filtering in linsolve (#31593)"
short_title: "SymPy #31593: _construct_composite"
seo_title: "Handling Expanded Constants in _construct_composite (#31593) | Soham Vyas"
description: "Open PR fixing {(nan,)} in linsolve when generators cancel out during domain construction and filtering zeros from SDM rows."
category: "SymPy"
track: "sympy.polys"
filter_cat: "sympy"
pr_status: "Open"
source_url: "https://github.com/sympy/sympy/pull/31593"
source_label: "sympy/sympy#31593 on GitHub"
tags: [SymPy, polys, linsolve, Domain]
date: 2026-12-07
read_time: "2 min read"
icon: "git"
og_type: article
image: /assets/og/og-sympy.png
citation: 'Vyas, S. (2026). "Handling Expanded Constants in _construct_composite and Zero Filtering in linsolve (#31593)". Indian Institute of Technology (IIT) Jodhpur. Available at: https://www.soham.lol/blog/sympy-construct-composite-zeros/'
bibtex: |
  @misc{vyas2026sympy31593,
    author       = {Vyas, Soham},
    title        = {Handling Expanded Constants in \_construct\_composite and Zero Filtering in linsolve (\#31593)},
    year         = {2026},
    month        = {December},
    institution  = {Indian Institute of Technology Jodhpur},
    howpublished = {\url{https://www.soham.lol/blog/sympy-construct-composite-zeros/}},
    note         = {Engineering note (open PR), soham.lol}
  }
---

*Status: Open / under review as of December 27, 2026.*

PR [#31593](https://github.com/sympy/sympy/pull/31593) fixes issue #23775 and addresses item M1 in #31289 (+37/-5 across `constructor.py`, `polys/matrices/linsolve.py`, and their test files).

## Root cause

When expressions passed to `construct_domain` cancel all symbolic generators after expansion — for example `-y**2 + (y - 1)*(y + 1) + 1` — `_construct_composite` returned `None` when `not gens`. That caused `construct_domain` to fall back to `EX` with unexpanded coefficients. `linsolve` then treated the unexpanded zero as a pivot and returned `{(nan,)}`.

## Proposed changes

1. **`sympy/polys/constructor.py`:** When `not gens` (and `opt.expand is not False`), reconstruct each simplified scalar constant `numer.get((), S.Zero) / denom[()]` (returning `None` if a denominator is missing) and delegate to `_construct_simple`.
2. **`sympy/polys/matrices/linsolve.py`:** In `sympy_dict_to_dm`, skip zero domain elements for both matrix coefficients (`if ec:`) and right-hand-side entries (`if erhs:`) so the sparse domain matrix (`SDM`) does not store explicit zeros.
