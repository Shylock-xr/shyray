---
title: "Can a server predict answer length while reading the question?"
description: "LEAP reuses hidden states from prefill to order requests and adapts when the traffic changes from one task to another."
tags: ["inference", "scheduling", "prefill"]
publishDate: 2026-12-27
seriesOrder: 27
---

LEAP uses a signal the serving model has already computed to answer a scheduling question. Which request is likely to finish first? A rough ordering can help short jobs avoid waiting behind a long generation, provided the prediction itself costs very little.

## Read a signal already on hand

During prefill the model builds hidden representations of the input. LEAP applies a linear readout to these states. The CPU can predict lengths and begin sorting while the GPU continues processing the prompt.

Once an answer finishes, its actual length supplies a training example. Recursive least squares updates the readout without replaying old requests or running a gradient step. That makes it practical to adapt as traffic changes from short factual questions to detailed programming help.

## The labels arrive out of order

The paper reports a 15.9–40.8% reduction in average latency per token compared with the other length predictors evaluated. One detail worth testing is how quickly a new traffic pattern becomes visible.

Switch abruptly from short answers to a mixture of short and long ones. Plot ranking accuracy by arrival time and mark the point when each answer finishes. Early feedback will come mostly from short jobs. Watch how long the scheduler takes to recognize the longer ones.
