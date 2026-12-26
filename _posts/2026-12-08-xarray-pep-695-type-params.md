---
layout: post
title: "PEP 695 Type Parameters in xarray Backends and Rolling (#12001)"
short_title: "xarray #12001: PEP 695"
seo_title: "PEP 695 Type Parameters in xarray (#12001) | Soham Vyas"
description: "Merged typing cleanup migrating TypeVar definitions to PEP 695 syntax in file_manager, lru_cache, and rolling, and removing an unused TypeVar in missing.py."
category: "Scientific Python"
track: "pydata/xarray"
filter_cat: "ecosystem"
pr_status: "Merged"
source_url: "https://github.com/pydata/xarray/pull/12001"
source_label: "pydata/xarray#12001 on GitHub"
tags: [xarray, Python, Typing, PEP 695]
date: 2026-12-08
read_time: "2 min read"
icon: "git"
og_type: article
image: /assets/og/og-opensource.png
citation: 'Vyas, S. (2026). "PEP 695 Type Parameters in xarray Backends and Rolling (#12001)". Indian Institute of Technology (IIT) Jodhpur. Available at: https://www.soham.lol/blog/xarray-pep-695-type-params/'
bibtex: |
  @misc{vyas2026xarray12001,
    author       = {Vyas, Soham},
    title        = {PEP 695 Type Parameters in xarray Backends and Rolling (\#12001)},
    year         = {2026},
    month        = {December},
    institution  = {Indian Institute of Technology Jodhpur},
    howpublished = {\url{https://www.soham.lol/blog/xarray-pep-695-type-params/}},
    note         = {Engineering note, soham.lol}
  }
---

PR [#12001](https://github.com/pydata/xarray/pull/12001) was merged into `pydata/xarray` on December 8, 2026 as part of tracking issue #11730 (+12/-20 across 4 files).

## What changed

- Migrated module-level `TypeVar` definitions (`T_File = TypeVar("T_File", bound=Closable)`, etc.) to PEP 695 type parameter syntax directly on class/function definitions:
  - `xarray/backends/file_manager.py` (e.g. `class CachingFileManager[T_File: Closable](FileManager[T_File]):`, `PickleableFileManager`, `DummyFileManager`)
  - `xarray/backends/lru_cache.py`
  - `xarray/computation/rolling.py`
- Removed an unused `TypeVar` `T` from `xarray/core/missing.py`.

A small, mechanical typing modernization with zero runtime behavior changes.
