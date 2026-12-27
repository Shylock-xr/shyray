---
title: "Which block of the KV cache can an average replace?"
description: "CompKV estimates what an approximation would lose before spending the budget for exact attention on a block of tokens."
tags: ["inference", "kv-cache", "attention"]
publishDate: 2026-12-27
seriesOrder: 38
---

CompKV poses a choice between two blocks of past tokens. Each receives the same total attention. In one block the weight is evenly distributed. In the other almost all of it lands on a single token. Which block deserves an exact calculation?

## Think about the replacement

Imagine replacing the values of an omitted block with their average and weighting that average by the block's attention mass. For perfectly uniform attention, this reproduces the weighted sum. In the concentrated case, an unusual value at the favored token could disappear into the average.

That difference motivates CompKV. It estimates how much error would remain after approximating a block, using compact statistics that account for both total attention mass and variation in the scores before softmax. The selector can then spend its limited exact calculations where the approximation is likely to struggle.

## Hold the budget steady

The authors evaluated the method on RULER and LongBench-Pro and report up to 6.85× faster self-attention than full attention. Other model layers still contribute to total generation time.

A small comparison can isolate the selection rule. Fix the number of exact blocks and use identical compensation for both runs. Compare ranking by attention mass against ranking by estimated residual, especially on heads where a few tokens dominate.
