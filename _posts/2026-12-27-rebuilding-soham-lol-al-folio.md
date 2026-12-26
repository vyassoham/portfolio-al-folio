---
layout: post
title: "Rebuilding soham.lol on al-folio: SEO, GEO, Performance, and Fact Checks"
short_title: "Rebuilding soham.lol"
seo_title: "Rebuilding soham.lol on al-folio: SEO, GEO & Performance | Soham Vyas"
description: "What actually changed when moving soham.lol to Jekyll / al-folio: Lighthouse scores, PurgeCSS safelisting, fact verification, and eliminating flash/contrast bugs."
category: "Site Engineering"
track: "Jekyll & al-folio"
filter_cat: "projects"
source_url: "https://github.com/vyassoham/portfolio-al-folio"
source_label: "vyassoham/portfolio-al-folio on GitHub"
tags: [Jekyll, al-folio, SEO, Performance]
date: 2026-12-27
read_time: "4 min read"
icon: "shield"
og_type: article
image: /assets/og-image.png
citation: 'Vyas, S. (2026). "Rebuilding soham.lol on al-folio: SEO, GEO, Performance, and Fact Checks". Indian Institute of Technology (IIT) Jodhpur. Available at: https://www.soham.lol/blog/rebuilding-soham-lol-al-folio/'
bibtex: |
  @misc{vyas2026sohamlolrebuild,
    author       = {Vyas, Soham},
    title        = {Rebuilding soham.lol on al-folio: SEO, GEO, Performance, and Fact Checks},
    year         = {2026},
    month        = {December},
    institution  = {Indian Institute of Technology Jodhpur},
    howpublished = {\url{https://www.soham.lol/blog/rebuilding-soham-lol-al-folio/}},
    note         = {Engineering note, soham.lol}
  }
---

This site runs on Jekyll (`al-folio`), deployed from `vyassoham/portfolio-al-folio` through GitHub Actions (`deploy.yml`) to `gh-pages` and served at `https://www.soham.lol/`. Here is a plain summary of what broke, what was verified, and what changed during the rebuild and audit pass.

## 1. Performance (Lighthouse before / after)

After removing ambient blur layers, switching font loading to avoid blocking/swaps, fixing forced reflows, and checking the shared layout across inner pages, local Lighthouse scores moved to:

- `/` Performance: `53` → `97` (`CLS 0`, Accessibility `100`, Best Practices `100`, SEO `100`)
- `/about/`: `97–100` / `100` / `100` / `100`
- `/projects/`: `99` / `100` / `100` / `100`
- `/opensource/`: `99` / `100` / `100` / `100`
- `/blog/sympy-kronecker-trace/`: `100` / `100` / `100` / `100` (after updating `.author-chip__avatar` and `.author-box__avatar` from `var(--accent)` to `var(--accent-btn)` for contrast, and replacing bare GitHub reference URLs with descriptive link text)

## 2. Technical SEO & GEO

- Deduplicated `#webpage` and `mainEntity` JSON-LD `@id`s across pages (including `about.html`).
- Removed the non-standard `Host:` directive from `robots.txt` and deprecated `<image:title>` / `<image:caption>` tags from `sitemap.xml`.
- Converted `sitemap.xml`, `llms.txt`, and `llms-full.txt` into Jekyll Liquid templates so every new blog post and project page is indexed automatically at build time.
- Added `Location: Jodhpur, Rajasthan, India` to `llms-full.txt` and verified identity links and PR records with `scripts/verify_seo_geo.py`.

## 3. Fact-checking primary sources

Two discrepancies came up during the audit and were fixed directly from GitHub:

- **LinkedIn handle:** Confirmed via GitHub profile metadata as `https://www.linkedin.com/in/vyassoham` and updated across every template and `llms*.txt` file.
- **SymPy PR #31011:** Reading the merged commit (`3fbb2fa41e0fd1f91d8304a35748f172b1e93ea1`) showed it was a two-line squareness guard in existing `_eval_trace`, not a rewrite of dense expansion; the blog post was corrected to state that plainly.
- **SymPy PR #31232 & additional PRs:** While expanding this blog from 3 posts to every verified PR, live `gh` checks showed `#31232` was closed unmerged on Dec 23, 2026 (moved out of open PRs), and confirmed newer open PRs (`sympy#31992`, `arviz-plots#619`, `cpython#162261`).

## 4. CI, PurgeCSS, and small UX fixes

- Bumped `ruby-version` from `"3.3.5"` to `"3.3"` in `.github/workflows/deploy.yml` after the pinned patch version 404'd on GitHub runners (`8dd4f7b3`).
- Safelisted JS-toggled state classes (`is-active`, `is-selected`, `is-scrolled`, etc.) in `purgecss.config.js` so production builds do not strip interactive styles.
- Added an inline critical `<style>html,body{background:#04050a;color:#f3f4fb;color-scheme:dark}</style>` before `soham.css` in `_includes/head.liquid` to eliminate white flashes during multi-page navigation (`fb36a345`).
- Added CSS-only `#dc2626` arrow cursors (`cursor-default.svg` / `cursor-pointer.svg` with PNG fallbacks) while preserving native text cursors inside inputs and textareas.
- Added client-side topic filtering (`All` / `SymPy` / `Scientific Python` / `Projects & Site`), tags, PR status badges, and prev/next navigation to `/blog/`.
