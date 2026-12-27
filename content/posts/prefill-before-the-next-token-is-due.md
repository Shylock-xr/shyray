---
title: "How much prompt fits before the next token is due?"
description: "SLOWeave chooses a fresh prefill chunk size at every step using the nearest deadline among active generation streams."
tags: ["inference", "prefill", "scheduling"]
publishDate: 2026-12-27
seriesOrder: 40
---

SLOWeave turns prefill chunk size into a question the server can answer again at every iteration. How much of a new document can it process before anyone waiting for a generated token notices a delay?

## Start from the nearest deadline

Small chunks leave frequent opportunities to resume decoding, at the cost of launching more work. Large chunks process a prompt efficiently but can hold up every active stream. The useful compromise changes as requests join and finish.

The scheduler finds the earliest next-token deadline and estimates the cost of an iteration with different amounts of prefill. Assuming cost increases with chunk size, a logarithmic search finds the largest chunk predicted to fit.

There are two important conditions behind that local decision. The cost estimate must be accurate, and a step containing only decode work must already be feasible. Shrinking a prompt cannot rescue an overloaded decode queue.

## Change the time budget

The study uses simulation and an iteration-level GPU runtime. In simulations averaged over five seeds at a 25 ms target per output token, goodput beat the strongest fixed-size baseline by 39% on mixed requests and 38% on long-context requests.

For a replay, save predicted and actual step durations. Check whether misses cluster just after sudden changes in batch composition. That is where a safety margin might earn its cost.
