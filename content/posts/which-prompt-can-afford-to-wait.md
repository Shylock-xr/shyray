---
title: "Which prompt can afford to wait?"
description: "Two requests have different deadlines and very different costs. The one due later might already be in trouble."
tags: ["inference", "scheduling", "latency"]
publishDate: 2026-12-27
seriesOrder: 6
---

Urgency offers a useful puzzle for anyone staring at a queue of prompts. One request needs its first token in 90 milliseconds and takes 25 milliseconds to process. A second request has 110 milliseconds left and needs 100 milliseconds of work. Which should go first?

## Subtract the work

In this simplified example the second request can afford only 10 milliseconds of waiting. The first has 65. This margin is called slack. An earlier deadline can hide a surprisingly comfortable margin.

The authors estimate the work left using information already visible to the serving engine. A first-token objective mostly concerns prompt processing. A deadline for a complete tool call also depends on the remaining generation. The scheduler favors requests it can still help, gradually raising the priority of overdue work so it gets another turn.

## Look at the requests near zero

On mixed workloads in vLLM, the paper reports an improvement of up to 12 percentage points in the average share meeting first-token deadlines over the strongest baseline.

For a replay experiment, sort decisions by predicted slack and inspect the bucket closest to zero. How often would a small cost error have changed the order? A predictor can look quite accurate across the whole queue while getting those particular calls wrong.
