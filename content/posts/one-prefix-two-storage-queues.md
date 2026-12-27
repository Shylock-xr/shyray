---
title: "Why leave a second storage path idle during a prompt burst?"
description: "KVStream lets local and shared storage divide prefix reads as they finish work. The biggest payoff can appear in the queue."
tags: ["inference", "kv-cache", "storage"]
publishDate: 2026-12-27
seriesOrder: 30
---

KVStream examines a cache hit that spills beyond both GPU and host memory. A long prefix is available on storage, yet new requests pile up behind one busy local drive while a shared file system has bandwidth to spare.

## Let the next free reader choose

Suppose a step needs twelve chunks of cached keys and values. A fixed split might hand six to each storage tier. If another job begins using the shared file system halfway through, the local drive can finish early and sit idle.

KVStream replicates chunks across the tiers. Each tier takes more unread chunks as it becomes free. The engine batches reads for a step and postpones writes behind the forward pass. The flexibility has a cost in storage capacity because multiple copies must exist.

## Measure the queue as well as the disk

Across four models and six datasets, the authors report up to 1.49× the offline throughput of LMCache. During bursts, mean time to first token improved by as much as a factor of 6.1.

Replay the same requests twice, first grouped by prefix and then shuffled. If grouping keeps hot prefixes in RAM, the second storage path may barely matter. Track how often requests actually reach storage before comparing latency.
