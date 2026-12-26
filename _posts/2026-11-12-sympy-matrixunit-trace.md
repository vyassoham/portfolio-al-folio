---
layout: post
title: "Fixing MatrixUnit._eval_trace and is_square in SymPy (#31010)"
short_title: "SymPy #31010: MatrixUnit"
seo_title: "Fixing MatrixUnit._eval_trace and is_square in SymPy (#31010) | Soham Vyas"
description: "Why MatrixUnit.trace() returned 0 for diagonal units larger than 1×1 and why its custom is_square property broke MatrixExpr's contract."
category: "SymPy"
track: "sympy.matrices.expressions.special"
filter_cat: "sympy"
pr_status: "Merged"
source_url: "https://github.com/sympy/sympy/pull/31010"
source_label: "sympy/sympy#31010 on GitHub"
tags: [SymPy, MatrixUnit, Trace, Matrices]
date: 2026-11-12
read_time: "2 min read"
icon: "git"
og_type: article
image: /assets/og/og-sympy.png
citation: 'Vyas, S. (2026). "Fixing MatrixUnit._eval_trace and is_square in SymPy (#31010)". Indian Institute of Technology (IIT) Jodhpur. Available at: https://www.soham.lol/blog/sympy-matrixunit-trace/'
bibtex: |
  @misc{vyas2026sympy31010,
    author       = {Vyas, Soham},
    title        = {Fixing MatrixUnit.\_eval\_trace and is\_square in SymPy (\#31010)},
    year         = {2026},
    month        = {November},
    institution  = {Indian Institute of Technology Jodhpur},
    howpublished = {\url{https://www.soham.lol/blog/sympy-matrixunit-trace/}},
    note         = {Engineering note, soham.lol}
  }
---

PR [#31010](https://github.com/sympy/sympy/pull/31010) was merged into `sympy/sympy:master` on November 12, 2026 (addressing defect E3-6 in issue #30900). It fixed two small bugs in `MatrixUnit` inside `sympy/matrices/expressions/special.py`.

## 1. Wrong trace for n × n matrix units (n > 1)

A matrix unit E_{i,j} ∈ ℝ^(n×n) has trace δ_{i,j} for 0 ≤ i < n. Previously, `MatrixUnit._eval_trace` only returned `1` for shape `(1, 1)` and returned `S.Zero` for every larger square shape:

```python
# Before
def _eval_trace(self):
    if (self.rows == self.cols) == True:
        if self.shape == (1, 1):
            return S.One
        return S.Zero
```

So `Trace(MatrixUnit(3, 3, 1, 1)).doit()` returned `0` instead of `1`.

## 2. Custom `is_square` property

`MatrixUnit` also overrode `is_square` to return `Eq(self.rows, self.cols)` instead of inheriting `MatrixExpr.is_square`, which returns a Python boolean or `None`. Removing the override restores the standard `MatrixExpr.is_square` contract and lets `_eval_trace` check `if self.is_square:` directly.

## The merged diff

```python
# After (sympy/matrices/expressions/special.py)
def _eval_trace(self):
    if self.is_square:
        return KroneckerDelta(self._i, self._j, (0, self.rows-1))
```

Using `KroneckerDelta(self._i, self._j, (0, self.rows-1))` handles diagonal units (`1`), off-diagonal units (`0`), out-of-bounds indices (`0`), and symbolic indices or dimensions in one line.
