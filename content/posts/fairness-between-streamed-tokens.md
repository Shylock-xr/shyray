---
title: "A fair share of tokens can still leave a reader waiting"
description: "FairInference measures the delay a neighboring workload adds to each token, including delays from sharing the KV cache."
tags: ["inference", "scheduling", "latency"]
publishDate: 2026-12-27
seriesOrder: 39
---

FairInference asks what fairness feels like to someone reading a streamed answer. Two clients can receive the same number of tokens over a minute even if one watches the cursor freeze for several seconds and then sees an entire paragraph arrive at once.

## Give each token a reference time

The paper defines a latency allowance relative to what a qualifying client would experience in isolation. Suppose a particular token would arrive after 95 milliseconds on its own. With an allowance of 20 milliseconds, the shared execution should deliver it by 115 milliseconds. These numbers illustrate the rule.

The scheduler tracks deadlines for individual tokens. It must bound how long another client's GPU computation can get in the way and account for the cost of sharing memory occupied by cached keys and values. The guarantee depends on clients staying within the workload conditions of the service.

## Replay a noisy neighbor

The authors report smaller token latency spikes for well-behaved clients while improving overall throughput against the systems they evaluated.

To see what that captures, record one stream alone, then replay it beside a client sending bursts of long prompts. Align the two traces by token index. Plot the added delay for every token and circle consecutive misses. An average throughput figure hides exactly those interruptions.
