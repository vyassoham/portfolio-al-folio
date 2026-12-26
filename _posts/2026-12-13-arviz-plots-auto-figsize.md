---
layout: post
title: "Auto-Scaling Default figsize in init_plotting_grid (arviz-plots #619)"
short_title: "arviz-plots #619: auto figsize"
seo_title: "Auto-Scaling Default figsize in init_plotting_grid (arviz-plots #619) | Soham Vyas"
description: "Open draft PR centralizing default figsize scaling in init_plotting_grid and removing duplicate set_wrap_layout / set_grid_layout helpers."
category: "Scientific Python"
track: "arviz-devs/arviz-plots"
filter_cat: "ecosystem"
pr_status: "Open"
source_url: "https://github.com/arviz-devs/arviz-plots/pull/619"
source_label: "arviz-devs/arviz-plots#619 on GitHub"
tags: [ArviZ, Plotting, Refactor, Python]
date: 2026-12-13
read_time: "2 min read"
icon: "git"
og_type: article
image: /assets/og/og-opensource.png
citation: 'Vyas, S. (2026). "Auto-Scaling Default figsize in init_plotting_grid (arviz-plots #619)". Indian Institute of Technology (IIT) Jodhpur. Available at: https://www.soham.lol/blog/arviz-plots-auto-figsize/'
bibtex: |
  @misc{vyas2026arvizplots619,
    author       = {Vyas, Soham},
    title        = {Auto-Scaling Default figsize in init\_plotting\_grid (arviz-plots \#619)},
    year         = {2026},
    month        = {December},
    institution  = {Indian Institute of Technology Jodhpur},
    howpublished = {\url{https://www.soham.lol/blog/arviz-plots-auto-figsize/}},
    note         = {Engineering note (open draft PR), soham.lol}
  }
---

*Status: Open draft PR as of December 27, 2026.*

PR [#619](https://github.com/arviz-devs/arviz-plots/pull/619) addresses issue #284 (+74/-260 across 37 files in `arviz-devs/arviz-plots`).

## Summary of the draft change

1. Moves default `figsize` scaling into `init_plotting_grid` so `PlotCollection.wrap`, `PlotCollection.grid`, and `PlotMatrix` automatically call the backend's `scale_fig_size` when `figsize` is omitted from `figure_kwargs` and `axes` is `None`.
2. Copies `figure_kwargs` inside `init_plotting_grid` before setting scaled `figsize` and `figsize_units="dots"` so the caller's dict is not mutated.
3. Removes `set_wrap_layout` and `set_grid_layout` helpers from `src/arviz_plots/plots/utils.py` along with their call sites and unused locals across plot modules, and updates `docs/source/contributing/new_plot.md`.
4. Replaces obsolete tests in `tests/test_utils.py` with parametrized tests (`TestAutoFigsize`) in `tests/test_plot_collection.py`.

Opened as a draft with two questions for maintainers: whether scaling belongs in `init_plotting_grid` vs separately inside `.wrap` / `.grid`, and whether `set_wrap_layout` / `set_grid_layout` should go through a deprecation cycle instead of direct removal.
