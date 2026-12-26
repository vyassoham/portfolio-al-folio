---
layout: post
title: "Adding Algebraic Calculus for Diagonal Matrices in SymPy (#31317)"
short_title: "SymPy #31317: Diagonal Matrices"
seo_title: "Adding Algebraic Calculus for Diagonal Matrices in SymPy (#31317) | Soham Vyas"
description: "Implementing trace, determinant, power, inverse, conjugate, adjoint, and matrix predicate handlers for DiagMatrix and DiagonalMatrix."
category: "SymPy"
track: "sympy.matrices.expressions.diagonal"
filter_cat: "sympy"
pr_status: "Merged"
source_url: "https://github.com/sympy/sympy/pull/31317"
source_label: "sympy/sympy#31317 on GitHub"
tags: [SymPy, DiagMatrix, DiagonalMatrix, Assumptions]
date: 2026-11-25
read_time: "3 min read"
icon: "git"
og_type: article
image: /assets/og/og-sympy.png
citation: 'Vyas, S. (2026). "Adding Algebraic Calculus for Diagonal Matrices in SymPy (#31317)". Indian Institute of Technology (IIT) Jodhpur. Available at: https://www.soham.lol/blog/sympy-diagonal-matrix-calculus/'
bibtex: |
  @misc{vyas2026sympy31317,
    author       = {Vyas, Soham},
    title        = {Adding Algebraic Calculus for Diagonal Matrices in SymPy (\#31317)},
    year         = {2026},
    month        = {November},
    institution  = {Indian Institute of Technology Jodhpur},
    howpublished = {\url{https://www.soham.lol/blog/sympy-diagonal-matrix-calculus/}},
    note         = {Engineering note, soham.lol}
  }
---

PR [#31317](https://github.com/sympy/sympy/pull/31317) was merged into `sympy/sympy:master` on November 25, 2026 (+284/-11 across `diagonal.py`, `assumptions/handlers/matrices.py`, and `test_diagonal.py`).

## What changed

1. **Evaluation hooks in `sympy/matrices/expressions/diagonal.py`:** Implemented `_eval_trace`, `_eval_determinant`, `_eval_power`, `_eval_inverse`, `_eval_conjugate`, and `_eval_adjoint` for `DiagMatrix` and `DiagonalMatrix`.
2. **Matrix assumptions in `sympy/assumptions/handlers/matrices.py`:** Registered `DiagMatrix` and `DiagonalMatrix` under:
   - `SymmetricPredicate` (delegates to `_ask_recursive(Q.square(expr), assumptions)`)
   - `UpperTriangularPredicate` and `LowerTriangularPredicate` (returns `True`)
   - `IntegerElementsPredicate`, `RealElementsPredicate`, and `ComplexElementsPredicate` (delegates to `expr.args[0]`)
3. **Dimension and empty-vector fixes:** Handled Python `int` dimensions from concrete `MatrixBase` objects in `DiagonalMatrix.diagonal_length` and `DiagonalOf.shape` with `isinstance(..., (int, Integer))` to avoid `AttributeError`, and fixed `DiagMatrix.doit()` crashing with `IndexError` on empty `(0, 1)` vectors by sizing with `self.shape[0]`.

All tests in `sympy/matrices/expressions/tests/`, `sympy/assumptions/tests/test_matrices.py`, and `sympy/testing/tests/test_code_quality.py` passed locally before merge.
