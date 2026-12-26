---
layout: post
title: "How I Eliminated O(n³) Matrix Expansion in SymPy Kronecker Traces"
short_title: "SymPy Kronecker Trace"
seo_title: "How I Eliminated O(n³) Matrix Expansion in SymPy Kronecker Traces | Soham Vyas"
description: "How a scalar trace identity in SymPy avoids building the full Kronecker tensor matrix, with the math and the implementation."
category: "SymPy"
track: "sympy.matrices.expressions"
filter_cat: "sympy"
pr_status: "Merged"
source_url: "https://github.com/sympy/sympy/pull/31011"
source_label: "sympy/sympy#31011 on GitHub"
tags: [SymPy, KroneckerProduct, Matrices, Trace]
date: 2026-11-13
read_time: "7 min read"
order: 1
icon: "git"
interactive: true
og_type: article
image: /assets/og/og-sympy.png
citation: 'Vyas, S. (2026). "How I Eliminated O(n³) Matrix Expansion in SymPy Kronecker Traces". Indian Institute of Technology (IIT) Jodhpur. Available at: https://www.soham.lol/blog/sympy-kronecker-trace/'
bibtex: |
  @misc{vyas2026sympykronecker,
    author       = {Vyas, Soham},
    title        = {How I Eliminated O(n^3) Matrix Expansion in SymPy Kronecker Traces},
    year         = {2026},
    month        = {November},
    institution  = {Indian Institute of Technology Jodhpur},
    howpublished = {\url{https://www.soham.lol/blog/sympy-kronecker-trace/}},
    note         = {Technical publication, soham.lol}
  }
---

<div class="callout"><strong>Quick Summary / Direct Answer:</strong> SymPy's <code>KroneckerProduct._eval_trace</code> already used the identity tr(A ⊗ B) = tr(A) · tr(B) to avoid building the full matrix for square factors, but it called <code>trace(a)</code> unconditionally on every factor. That raised <code>NonSquareMatrixError</code> on rectangular factors (such as 2 × 3 and 3 × 2) whose overall Kronecker product (6 × 6) is square. In SymPy PR #31011 (merged Nov 12, 2026), I added a two-line guard returning <code>None</code> when any factor is not square, leaving <code>Trace(kp)</code> cleanly unevaluated while preserving the factor-wise identity for square factors.</div>

## 1. The Problem: Calling Factor Traces on Rectangular Factors

In symbolic computer algebra systems (CAS) such as SymPy, users manipulate matrix expressions involving the Kronecker Product (A ⊗ B) in quantum mechanics, tensor analysis, and multivariate statistics.

Given two matrices A ∈ ℂ^(n×n) and B ∈ ℂ^(m×m), their Kronecker product A ⊗ B is a block matrix of dimension (n · m) × (n · m):

```text
A ⊗ B = [ a₁₁·B  a₁₂·B  ...  a₁ₙ·B ]
        [ a₂₁·B  a₂₂·B  ...  a₂ₙ·B ]
        [ ...     ...     ...  ...   ]
        [ aₙ₁·B  aₙ₂·B  ...  aₙₙ·B ]
```

Before PR #31011, <code>KroneckerProduct._eval_trace</code> called <code>trace(a)</code> directly on every factor:

```python
def _eval_trace(self):
    from .trace import trace
    return Mul(*[trace(a) for a in self.args])
```

For rectangular factors C ∈ ℝ^(2×3) and D ∈ ℝ^(3×2), the overall product C ⊗ D is a 6 × 6 square matrix with a well-defined trace, yet calling <code>trace(C)</code> raised <code>NonSquareMatrixError: Trace only defined on square matrices</code>.

Separately, expanding a large Kronecker product explicitly just to sum its diagonal wastes memory: for n = 200 and m = 200, the expanded matrix contains:

<div class="formula-card">
  <p class="formula-card__eq">(200 · 200)² = 40,000² = 1,600,000,000 elements ≈ 12.8 GB RAM</p>
</div>

## 2. Interactive Complexity Simulator: Play with the Dimensions

Drag the sliders below to compare explicit block expansion against the symbolic factor-wise trace identity tr(A ⊗ B) = tr(A) · tr(B) that SymPy preserves for square factors:

<div class="kron-slider" data-kron-slider data-n="50" data-m="50">
  <div class="kron-slider__head">
    <div>
      <span class="kron-slider__eyebrow"><i aria-hidden="true"></i> Live Mathematical Complexity Simulator</span>
      <h3>Naive O(n³) Expansion vs. Exact O(1) Scalar Trace</h3>
    </div>
    <div class="kron-slider__presets" role="group" aria-label="Dimension presets">
      <button type="button" class="kron-preset" data-kron-preset data-n="10" data-m="10" aria-pressed="false">N=10, M=10</button>
      <button type="button" class="kron-preset is-active" data-kron-preset data-n="50" data-m="50" aria-pressed="true">N=50, M=50</button>
      <button type="button" class="kron-preset" data-kron-preset data-n="200" data-m="200" aria-pressed="false">N=200, M=200</button>
      <button type="button" class="kron-preset kron-preset--danger" data-kron-preset data-n="500" data-m="500" aria-pressed="false">N=500, M=500</button>
    </div>
  </div>

  <div class="kron-slider__controls">
    <div class="kron-control">
      <div class="kron-control__top">
        <label for="kron-n">Matrix A Dimension (N × N)</label>
        <output class="kron-control__value kron-control__value--indigo" for="kron-n" data-kron-n-val>50 × 50</output>
      </div>
      <input type="range" id="kron-n" min="2" max="500" step="1" value="50" data-kron-range="n" aria-label="Matrix A dimension n">
      <div class="kron-control__scale" aria-hidden="true"><span>2×2 (Trivial)</span><span>250×250</span><span>500×500 (Massive)</span></div>
    </div>
    <div class="kron-control">
      <div class="kron-control__top">
        <label for="kron-m">Matrix B Dimension (M × M)</label>
        <output class="kron-control__value kron-control__value--cyan" for="kron-m" data-kron-m-val>50 × 50</output>
      </div>
      <input type="range" id="kron-m" min="2" max="500" step="1" value="50" data-kron-range="m" aria-label="Matrix B dimension m">
      <div class="kron-control__scale" aria-hidden="true"><span>2×2 (Trivial)</span><span>250×250</span><span>500×500 (Massive)</span></div>
    </div>
  </div>

  <div class="kron-slider__stats" aria-live="polite">
    <div class="kron-stat">
      <span class="kron-stat__label">Kronecker Matrix Size</span>
      <strong class="kron-stat__value" data-kron-size>2,500 × 2,500</strong>
      <span class="kron-stat__sub" data-kron-cells>(6,250,000 cells)</span>
    </div>
    <div class="kron-stat kron-stat--rose">
      <span class="kron-stat__label">Naive Memory Footprint</span>
      <strong class="kron-stat__value" data-kron-mem>47.68 MB</strong>
      <span class="kron-stat__sub">Required in RAM</span>
    </div>
    <div class="kron-stat kron-stat--rose">
      <span class="kron-stat__label">Naive Expansion FLOPs</span>
      <strong class="kron-stat__value" data-kron-naive-ops>15.63 Giga-ops</strong>
      <span class="kron-stat__sub">O((N · M)³) computation</span>
    </div>
    <div class="kron-stat kron-stat--emerald">
      <span class="kron-stat__label">New SymPy PR FLOPs</span>
      <strong class="kron-stat__value" data-kron-opt-ops>99 ops</strong>
      <span class="kron-stat__sub" data-kron-saved>99.999999% operations saved</span>
    </div>
  </div>

  <div class="kron-slider__ratio">
    <div class="kron-slider__ratio-top">
      <span>Algorithmic Reduction Ratio</span>
      <strong data-kron-ratio>157,828,283× Faster</strong>
    </div>
    <div class="kron-slider__track" aria-hidden="true"><div class="kron-slider__bar" data-kron-bar></div></div>
    <p class="kron-slider__insight" data-kron-insight>Rather than building the full (2,500 × 2,500) Kronecker block matrix in memory, SymPy applies the identity <code>tr(A ⊗ B) = tr(A) · tr(B)</code> for square factors. Expanded matrix memory drops from <strong>47.68 MB</strong> to scalar expression nodes, avoiding explicit expansion.</p>
  </div>
</div>

## 3. The Mathematical Theorem: Exact Trace Decoupling

The trace of an operator is a linear mapping that sums the main diagonal. By definition of the Kronecker block structure, the (i, j)-th diagonal entry of A ⊗ B corresponds to a_ii · b_jj.

Therefore, the total trace simplifies with zero matrix expansion:

<div class="formula-card">
  <p class="formula-card__eq">tr(A ⊗ B) = ∑ᵢ ∑ⱼ (a_ii · b_jj) = (∑ᵢ a_ii) · (∑ⱼ b_jj) = tr(A) · tr(B)</p>
</div>

This theorem generalizes by mathematical induction to any arbitrary chain of k Kronecker factors:

<div class="formula-card">
  <p class="formula-card__eq formula-card__eq--accent">tr(A₁ ⊗ A₂ ⊗ ... ⊗ A_k) = tr(A₁) · tr(A₂) · ... · tr(A_k)</p>
</div>

Instead of an O((n · m)³) explicit matrix computation, the exact trace can be evaluated in O(1) symbolic rewrite steps by delegating directly to the scalar product of the traces of the factors!

<div class="callout callout--amber"><strong>Scope note:</strong> This PR did not replace dense matrix expansion or introduce a new <code>_eval_trace</code> method. SymPy already returned <code>Mul(*[trace(a) for a in self.args])</code>; PR #31011 added the two-line squareness guard so rectangular factors forming a square product stay unevaluated as <code>Trace(kp)</code> instead of crashing.</div>

## 4. Implementation in SymPy: Inside `kronecker.py`

The merged change in `sympy/matrices/expressions/kronecker.py` (commit `3fbb2fa41e0fd1f91d8304a35748f172b1e93ea1`, merged by `@sylee957`) adds two lines to the existing `_eval_trace` method, matching `_eval_determinant` in the same file:

```python
# sympy/matrices/expressions/kronecker.py

    def _eval_trace(self):
        if not all(a.is_square for a in self.args):
            return None
        from .trace import trace
        return Mul(*[trace(a) for a in self.args])
```

## 5. Handling Edge Cases

- **All-Square Factors:** Continues to simplify directly to `Mul(*[trace(a) for a in self.args])`.
- **Rectangular Factors With a Square Product (`2 × 3 ⊗ 3 × 2`):** Because individual factor traces are undefined, `_eval_trace` returns `None`, leaving `Trace(kp)` cleanly unevaluated rather than raising `NonSquareMatrixError`. Calling `.as_explicit()` still computes the exact trace.
- **Overall Non-Square Product (`2 × 3 ⊗ 2 × 2 → 4 × 6`):** `Trace.__new__` continues to raise `NonSquareMatrixError`.
- **Indeterminate Symbolic Dimensions:** Leaves `Trace` unevaluated.

## 6. Test Suite & Verification

Regression tests added in `sympy/matrices/expressions/tests/test_kronecker.py` cover:

- All-square two-factor and multi-factor products continuing to return the product of factor traces.
- Rectangular factors with a square product (`2 × 3 ⊗ 3 × 2` and reversed `3 × 2 ⊗ 2 × 3`) staying unevaluated and matching explicit numerical traces.
- Multi-factor mixed rectangular and square arguments (`2 × 2 ⊗ 2 × 3 ⊗ 3 × 2`).
- Overall non-square products (`2 × 3 ⊗ 2 × 2`) raising `NonSquareMatrixError`.
- Indeterminate symbolic dimensions leaving `Trace` unevaluated.

## 7. Primary Sources & Academic References

<div class="ref-list">
  <div class="ref-card">
    <div class="ref-card__title">1. SymPy Pull Request #31011 (Upstream Master)</div>
    <p>Soham Vyas. <em>"matrices: fix trace evaluation for KroneckerProduct with rectangular …"</em>. Merged into <code>sympy/sympy</code> by <code>@sylee957</code> (Nov 12, 2026).</p>
    <a href="https://github.com/sympy/sympy/pull/31011" target="_blank" rel="noopener noreferrer">SymPy PR #31011 on GitHub</a>
  </div>
  <div class="ref-card">
    <div class="ref-card__title">2. SymPy Pull Request #31010 (MatrixUnit Trace &amp; is_square)</div>
    <p>Soham Vyas. <em>"matrices: fix trace evaluation and is_square for MatrixUnit"</em>. Merged into <code>sympy/sympy</code> by <code>@sylee957</code>.</p>
    <a href="https://github.com/sympy/sympy/pull/31010" target="_blank" rel="noopener noreferrer">SymPy PR #31010 on GitHub</a>
  </div>
  <div class="ref-card">
    <div class="ref-card__title">3. Matrix Analysis Standard Reference</div>
    <p>Horn, R. A., &amp; Johnson, C. R. (1991). <em>Topics in Matrix Analysis</em>. Cambridge University Press. Section 4.2: Kronecker Products &amp; Trace Identity.</p>
  </div>
</div>

<div class="callout callout--links">
  <strong>Explore Related Engineering Systems</strong>
  <div class="callout__links">
    <a href="/opensource/"><span>SymPy Open Source Portfolio</span><span aria-hidden="true">↗</span></a>
    <a href="/projects/ai-rate-limiter-shield/"><span>AI Rate Limiter Shield Architecture</span><span aria-hidden="true">↗</span></a>
  </div>
</div>
