---
title: "Sort filenames before sampling"
publishDate: 2026-12-20
---

A fixed random seed still depends on the order of the input. For a small directory of examples, start with `sorted(path.glob("*.json"))` and save the selected filenames alongside the seed.
