---
layout: project
title: "Cybersecurity Risk Analyzer"
headline: "Cybersecurity Risk Analyzer: Architecture & Shannon Entropy Engine"
seo_title: "Cybersecurity Risk Analyzer: Shannon Entropy Engine | Soham Vyas"
description: "A test-backed Python risk evaluation utility that audits credentials and habits using Claude Shannon's 1948 mathematical information theory, NIST SP 800-63B guidelines, and simulated 100 GH/s GPU brute-force modeling."
image: /assets/og/og-entropy.png
og_type: article
og_title: "Cybersecurity Risk Analyzer: Architecture & Shannon Entropy Engine"
og_description: "How a Python risk evaluation engine combines Shannon entropy, NIST SP 800-63B compliance and 100 GH/s GPU brute-force modeling."
og_image_alt: "Cybersecurity Risk Analyzer — Shannon Entropy Engine by Soham Vyas"
twitter_title: "Cybersecurity Risk Analyzer — Shannon Entropy Engine"
twitter_description: "Shannon entropy, NIST 800-63B auditing and GPU brute-force modeling in a Streamlit risk evaluator."
breadcrumb: "Cybersecurity Risk Analyzer"
stars: 31
stack: "Python · Streamlit · Cryptography"
repo: "https://github.com/vyassoham/Cybersecurity-Risk-Analyzer"
lab_url: "/labs/#security"
lab_label: "Launch Interactive In-Browser Demo"
blog_url: "/blog/shannon-entropy-cybersecurity/"
blog_label: "Read Technical Mathematical Deep-Dive"
lede: >-
  A test-backed Python risk evaluation utility that audits credentials and habits
  using Claude Shannon's 1948 mathematical information theory, NIST SP 800-63B
  guidelines, and simulated 100 GH/s GPU brute-force modeling.
summary: >-
  The Cybersecurity Risk Analyzer evaluates credential security through a two-pass
  algorithm: first calculating Shannon information entropy (E = L · log₂ R) against
  character pool cardinalities, and second checking NIST SP 800-63B compliance
  (repetitive sequences, dictionary substrings, length penalties) to estimate
  realistic resistance against dedicated GPU cracking clusters.
related:
  - kicker: "Engineering Publication"
    title: "Quantifying Cryptographic Strength: Shannon Entropy & NIST 800-63B"
    url: "/blog/shannon-entropy-cybersecurity/"
    cta: "Read Publication →"
  - kicker: "Next Project"
    title: "AI Rate Limiter Shield: Distributed Sliding Windows"
    url: "/projects/ai-rate-limiter-shield/"
    cta: "View Project Architecture →"
next_title: "AI Rate Limiter Shield: Distributed Sliding Windows"
next_url: "/projects/ai-rate-limiter-shield/"
---

## 1. Problem Statement & Threat Model

Traditional password strength meters rely on superficial heuristic rules—such as requiring one uppercase letter, one digit, and one symbol. These simplistic rules create a false sense of security while encouraging predictable patterns like `P@ssword1!`.

Modern adversaries utilize dedicated GPU hash cracking rigs (e.g. 8x NVIDIA RTX 4090 clusters) capable of computing upwards of **100 Billion NTLM/MD5 hashes per second (~100 GH/s, based on published Hashcat benchmark figures)**. To accurately assess resistance against such attacks, software must model true **information-theoretic entropy** rather than arbitrary heuristic checklists.

## 2. System Architecture & Component Breakdown

<div class="module-grid">
  <div class="module-card">
    <span class="module-card__eyebrow">Module 1</span>
    <h3>Entropy Engine</h3>
    <p>Calculates pool cardinality <code>R</code> and theoretical bits <code>E = L · log₂(R)</code> with character frequency penalties.</p>
  </div>
  <div class="module-card">
    <span class="module-card__eyebrow">Module 2</span>
    <h3>NIST 800-63B Auditor</h3>
    <p>Enforces modern NIST digital identity guidelines, flagging common patterns and truncation traps.</p>
  </div>
  <div class="module-card">
    <span class="module-card__eyebrow">Module 3</span>
    <h3>GPU Cluster Simulator</h3>
    <p>Projects brute-force duration across hash rates from 10k/s (online) to 100 GH/s (offline cluster).</p>
  </div>
</div>

## 3. Mathematical Formulation

Claude Shannon's fundamental theorem of information entropy establishes the average information content per symbol:

<div class="formula-card">
  <p class="formula-card__label">Shannon Entropy</p>
  <p class="formula-card__eq">H(X) = - ∑ P(xᵢ) · log₂(P(xᵢ))</p>
  <p>For a password of length <code>L</code> drawn from an effective character pool of size <code>R</code>:</p>
  <p class="formula-card__eq formula-card__eq--accent">E = L · log₂(R) bits</p>
</div>

Where **R** is determined dynamically by analyzing character classes: lowercase (`26`), uppercase (`26`), digits (`10`), and ASCII punctuation (`32`), giving a maximum pool size of **R = 94**.

## 4. Testing Methodology & Benchmarks

The repository is backed by automated unit tests validating edge cases:

- **Null and Single-Character Strings:** Asserts graceful zero-entropy fallbacks without divide-by-zero exceptions.
- **Repetitive Patterns (e.g. "aaaaaaaa"):** Asserts penalty application reducing theoretical 38-bit entropy to near-zero practical resistance.
- **Execution Latency:** Benchmarked on local workstation under Python 3.12 at **<0.45 milliseconds** per single-string evaluation, enabling real-time keystroke reactivity in Streamlit forms.

## 5. Limitations & Production Mitigations

While Shannon entropy provides a rigorous upper bound on brute-force difficulty, human-generated passwords frequently exhibit grammatical biases not captured by naive uniform distribution models. In production environments, this analyzer is intended to complement—not replace—multi-factor authentication (MFA) and salted key-derivation functions (Argon2id, bcrypt).
