---
title: "When should an agent forget a popular skill?"
description: "A skill can collect wins while quietly making tasks harder. Randomly withholding it gives the library a way to notice."
tags: ["rsi", "agents", "skills", "evaluation"]
publishDate: 2026-12-27
seriesOrder: 5
---

In *Skill Lock-In*, an agent keeps taking bad advice because the library sees it alongside successful work. Imagine a coding assistant that loads a long checklist for every spelling fix. Most fixes pass. How many would have passed without the checklist?

## Popularity survives a change of audience

Dividing wins by uses seems like an obvious repair. The problem is that the agent also decides when to consult the checklist. A shift toward easier jobs could improve its apparent record even as its contribution gets worse.

PAWL intervenes after that routing decision. It randomly withholds a selected skill on some occasions, creating a comparison group drawn from similar work. The system can inspect its confidence bounds repeatedly as evidence accumulates.

## A retirement test

Under one matched condition with overly positive feedback, PAWL removed 16 of 18 deliberately harmful skills. A rule based on success counts removed two. Those planted examples give the experiment a known answer. A live library rarely has that luxury.

For a small experiment, pick one optional hint in a puzzle agent. Randomize its availability only when the agent requests it. Keep a count of requests alongside both groups’ outcomes. If the hint barely gets requested, the most useful finding may be how little evidence you have for any decision.
