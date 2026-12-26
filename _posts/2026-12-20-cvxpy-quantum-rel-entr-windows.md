---
layout: post
title: "Re-Enabling TestQuantumRelEntr.test_1 on Windows in CVXPY (#3804)"
short_title: "CVXPY #3804: Windows test"
seo_title: "Re-Enabling TestQuantumRelEntr.test_1 on Windows in CVXPY (#3804) | Soham Vyas"
description: "Open PR removing a stale Windows skipif decorator, leftover debug print statements, and unused platform/sys imports in CVXPY."
category: "Scientific Python"
track: "cvxpy/cvxpy"
filter_cat: "ecosystem"
pr_status: "Open"
source_url: "https://github.com/cvxpy/cvxpy/pull/3804"
source_label: "cvxpy/cvxpy#3804 on GitHub"
tags: [CVXPY, Windows, pytest, Clarabel]
date: 2026-12-20
read_time: "1 min read"
icon: "git"
og_type: article
image: /assets/og/og-opensource.png
citation: 'Vyas, S. (2026). "Re-Enabling TestQuantumRelEntr.test_1 on Windows in CVXPY (#3804)". Indian Institute of Technology (IIT) Jodhpur. Available at: https://www.soham.lol/blog/cvxpy-quantum-rel-entr-windows/'
bibtex: |
  @misc{vyas2026cvxpy3804,
    author       = {Vyas, Soham},
    title        = {Re-Enabling TestQuantumRelEntr.test\_1 on Windows in CVXPY (\#3804)},
    year         = {2026},
    month        = {December},
    institution  = {Indian Institute of Technology Jodhpur},
    howpublished = {\url{https://www.soham.lol/blog/cvxpy-quantum-rel-entr-windows/}},
    note         = {Engineering note (open PR), soham.lol}
  }
---

*Status: Open / under review as of December 27, 2026.*

PR [#3804](https://github.com/cvxpy/cvxpy/pull/3804) targets issue #2677 (+0/-11 in `cvxpy/tests/test_quantum_rel_entr.py`).

## What it removes

- The `@pytest.mark.skipif(platform.system() == "Windows", ...)` decorator on `TestQuantumRelEntr.test_1`.
- Four leftover debug `print(...)` calls printing `platform.system()` and `sys.version_info`.
- The now-unused `platform` and `sys` imports.

Verified locally on Windows with Python 3.13.13 and Clarabel 0.11.1: `test_1` solves to `optimal` in ~2.5 s and passes `verify_objective(places=3)` and `verify_primal_values`.
