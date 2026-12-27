---
title: "Why did the server stay slow after the rush ended?"
description: "RampMeter protects an agent’s next turn by making new sessions wait. One H200 replay shows who pays for the recovery."
tags: ["inference", "agents", "kv-cache", "serving"]
publishDate: 2026-12-27T05:24:21Z
seriesOrder: 50
---

RampMeter has a startling pair of numbers in its appendix. After a burst of new agent sessions, roughly 90% of calls once again received their first token on time. Yet the median wait for a new session arriving during that burst was almost 47 minutes. How can both be true?

## The work left behind by a burst

Imagine a coding agent waiting for a test suite to finish. When it comes back with the results, nearly all of its previous prompt will appear again. A server that kept the corresponding keys and values can skip processing that text a second time.

A rush of new sessions can evict those entries from both GPU and host memory. Returning agents now have to rebuild their histories. Each call takes longer, so more sessions stay open together and compete for cache space. Even after arrivals settle down, the server can spend much of its time repeating old work.

A full cache gives little warning. In one FreeInference replay, both memory tiers were already more than 99% full while service was healthy.

## A queue for first calls

RampMeter estimates how much cache each open session will need as its prompt grows. For an idle session, it multiplies that estimate by the probability of a return within 24 hours. It learns those probabilities from separate days of traffic. If another session would push expected demand over budget, its first call waits. Later calls from admitted sessions bypass that queue.

Euijun Chung and colleagues replayed Azure Copilot sessions on one H200 running Qwen3-30B-A3B with vLLM. New sessions arrived at ten times the usual rate for 20 minutes. With immediate admission, the share of calls meeting the first-token deadline fell to zero and stayed there through the end of the run. With RampMeter, that share dipped to about 65% and recovered to around 90%.

## Count the people waiting

The deadline allowed five times the unloaded first-token latency, including queue time. Each session can contribute many calls to that statistic. Each session contributes just one first call to the count. For newcomers during the burst, the authors measured a median admission delay of 2,795 seconds.

The hardware replay used one random seed and fixed output lengths. Before adopting the policy, replay several arrival patterns and plot two curves together. Track the share of calls meeting their deadline and the share of new sessions receiving their first token within a minute. Which curve best represents the people using your service?
