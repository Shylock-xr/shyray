---
title: "Does this token need a trip to host memory?"
description: "VerKV checks the estimated error of a compact GPU cache before deciding how much of the full history to fetch."
tags: ["inference", "kv-cache", "attention"]
publishDate: 2026-12-27
seriesOrder: 21
---

VerKV treats a compressed cache as a first attempt at answering an attention query. The next token might follow a familiar phrase, or it might depend on a single detail buried deep in the conversation. Those cases can justify very different amounts of data movement.

## Keep a way back to the full history

The complete keys and values stay in host memory. On the GPU, a sampling procedure called PoissonComp keeps a small set of pivotal tokens alongside a compact sketch of the history.

For each query, KVFetch uses that sketch to estimate the relative error in attention. If the estimate passes the chosen tolerance, computation can proceed locally. Otherwise the system retrieves additional entries tailored to the query. The probabilistic guarantee concerns attention error. A final answer can still be wrong.

## Find the expensive tokens

At 32K context, the authors report 90–100% of dense quality averaged over RULER and LOFT. Across the three models tested, transfers per generated token ranged from 2% to 23% of the cache.

For a streaming application, inspect the distribution behind those averages. Plot bytes fetched against the gap since the previous token. Clusters of expensive queries could make a smooth answer suddenly hesitate even when average traffic looks excellent.
