---
title: "Can prefill and decode share a GPU without queuing for the same cores?"
description: "SiblingAttention assigns the two phases to different execution units, then lets idle workers help with the remaining tiles."
tags: ["inference", "attention", "gpu"]
publishDate: 2026-12-27
seriesOrder: 13
---

SiblingAttention tackles an awkward outcome of batching prompt processing with ongoing generation. Both jobs can be resident on the same GPU multiprocessor and still take turns at the same hardware while other execution units sit idle.

## Split the arithmetic

The authors trace contention in POD-Attention to the tensor cores. Their alternative assigns groups of GPU threads different roles. Prefill uses the tensor units for its main calculations. Decode sends much of its arithmetic to the vector units.

Getting both groups to fit takes care. They share a limited supply of registers and on-chip memory, and their requirements differ. The kernel allocates those resources unevenly. When prefill work runs out, its workers can claim unfinished decode tiles.

## Read the serving measurements separately

In the Hopper evaluation, integrating the kernel into vLLM improved serving throughput by up to 15.4% over POD-Attention. The largest reported reduction in 95th-percentile time to first token was 27.7%. Those maxima can come from different workloads.

A revealing benchmark would hold the total token budget steady and gradually trade prompt tokens for active streams. Plot the time each group finishes. The gap between the two curves shows where switching roles has room to help.
