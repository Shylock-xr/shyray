---
title: "Which GPU is keeping the next token waiting?"
description: "LiquidCP follows the dependencies between attention tiles and reductions to find delays that even work splits can miss."
tags: ["inference", "attention", "parallelism"]
publishDate: 2026-12-27
seriesOrder: 24
---

LiquidCP starts from a frustrating distributed trace. One GPU is busy with the end of a long attention task. Another has finished its share, yet the operation that combines their results still has to wait. Dividing the sequence evenly can leave plenty of idle time.

## Follow the dependencies

The system describes work as transfers, computations and reductions linked at the level of small tiles. A persistent GPU engine can pick up ready work without treating every communication step as a boundary for the entire computation.

For decoding and mixed batches, the component called MegaDCP chooses how to divide historical keys and values. The decision accounts for when each attention result becomes available and how much time the dependent reduction will take. Finishing the last reduction is what lets the next operation move.

## Read a mixed-batch trace

On eight H100 GPUs, the reported geometric mean speedup for core attention was 1.20× for decode alone and 1.35× for mixed batches against the fastest baseline in each configuration.

Try holding the total history length constant while concentrating more tokens in one request. Record when each GPU finishes attention and when its first dependent reduction starts. Those timestamps reveal whether a slow tile or a delayed handoff is lengthening the step.
