---
title: "When should a decoder reserve memory?"
description: "MemStretch waits until a prompt is nearly ready before reserving space on the decode GPU. A queue of long and short prompts shows why timing matters."
tags: ["inference", "kv-cache", "serving", "scheduling"]
publishDate: 2026-12-29T11:05:38Z
seriesOrder: 3
---

A GPU has 21% of its key-value cache free. Consider the first two prompts in line. The first needs 25% of the pool and the second just 7%. How much work can the GPU admit?

Under the first-in, first-out policy in Figure 2 of the MemStretch preprint, both prompts wait. The scheduler stops looking as soon as the 177,000-token prompt at the front fails to fit. The 53,000-token prompt behind it never gets a turn during that interval.

## What the occupancy chart misses

In this system, one set of GPUs reads the prompt during prefill. A separate set generates the reply during decoding. The first group has to send the keys and values it computed to the second group.

That transfer needs a destination. The vLLM-Push baseline reserves space on the decode GPU as soon as it admits a request. A prompt can hold that space while it sits in the prefill queue. During that blocking interval, requests that had yet to start decoding occupied the other 79% of the pool. On that decode rank, no request was generating a token.

## A limit on jumping the queue

MemStretch estimates when each request will be ready to decode. ReadyFirst lets a smaller request that fits move ahead of a blocked one. It counts the cache blocks granted to requests that jump ahead. If the next grant would exceed the skipped request’s own block requirement, the scheduler stops allowing bypasses so free space can accumulate.

FlexPush delays the reservation until the remaining prompt work can overlap with the transfer. RailGather spreads the incoming data across several network interfaces and uses NVLink to collect the pieces on the destination GPU.

## What changed the throughput?

Qize Yang and colleagues tested Qwen3-30B-A3B on NVIDIA H20 GPUs using a workload based on a coding agent’s request lengths. They report a rise from 2.069 to 2.675 completed requests per second over vLLM-Push. Figure 11 shows what each step contributed in this configuration. ReadyFirst alone reached 1.09 times baseline throughput. Adding FlexPush brought that to 1.28 times, and RailGather took it to 1.29 times.

There’s a cost to check for interactive use. Across all eight workloads, the authors’ average of the median times per output token rose from 56.5 to 59.7 milliseconds. I’d replay the same prompts with different arrival times and track the longest pauses in each reply alongside completions per second.
