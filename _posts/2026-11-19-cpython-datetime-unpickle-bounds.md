---
layout: post
title: "Validating Year and Day Bounds When Unpickling date/datetime in CPython (#162261)"
short_title: "CPython #162261: datetime unpickle"
seo_title: "Validating date/datetime Bounds on Unpickle in CPython (#162261) | Soham Vyas"
description: "Open PR checking MINYEAR/MAXYEAR, month, and days-in-month when unpickling 4-byte date/datetime payloads in _pydatetime.py and _datetimemodule.c."
category: "Scientific Python"
track: "python/cpython"
filter_cat: "ecosystem"
pr_status: "Open"
source_url: "https://github.com/python/cpython/pull/162261"
source_label: "python/cpython#162261 on GitHub"
tags: [CPython, datetime, pickle, C]
date: 2026-11-19
read_time: "2 min read"
icon: "git"
og_type: article
image: /assets/og/og-opensource.png
citation: 'Vyas, S. (2026). "Validating Year and Day Bounds When Unpickling date/datetime in CPython (#162261)". Indian Institute of Technology (IIT) Jodhpur. Available at: https://www.soham.lol/blog/cpython-datetime-unpickle-bounds/'
bibtex: |
  @misc{vyas2026cpython162261,
    author       = {Vyas, Soham},
    title        = {Validating Year and Day Bounds When Unpickling date/datetime in CPython (\#162261)},
    year         = {2026},
    month        = {November},
    institution  = {Indian Institute of Technology Jodhpur},
    howpublished = {\url{https://www.soham.lol/blog/cpython-datetime-unpickle-bounds/}},
    note         = {Engineering note (open PR), soham.lol}
  }
---

*Status: Open / under review as of December 27, 2026.*

PR [#162261](https://github.com/python/cpython/pull/162261) addresses `gh-160358` (+133/-61 across `Lib/_pydatetime.py`, `Modules/_datetimemodule.c`, `Lib/test/datetimetester.py`, and a `Misc/NEWS.d` entry).

## Problem

When `date.__new__` (and `datetime.__new__`) took the 4-byte pickle fast path, it only checked `1 <= ord(year[2:3]) <= 12` (the month byte) before passing the raw bytes straight to `__setstate`. Out-of-range year or day bytes could therefore construct invalid `date` / `datetime` objects during unpickling.

## Proposed change

Decode `(yhi, ylo, m, d)` and validate all three calendar bounds before taking the pickle fast path:

```python
yhi, ylo, m, d = raw
y = yhi * 256 + ylo
if MINYEAR <= y <= MAXYEAR and 1 <= m <= 12 and 1 <= d <= _days_in_month(y, m):
    self = object.__new__(cls)
    self.__setstate(raw)
    self._hashcode = -1
    return self
```

The same validation is applied in `Modules/_datetimemodule.c` alongside tests in `Lib/test/datetimetester.py`.
