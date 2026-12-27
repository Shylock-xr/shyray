---
title: "Why touch the CPU clock when the model runs on an NPU?"
description: "PowerBench follows the work that stays on the CPU during accelerated inference, including time spent waiting for results."
tags: ["on-device", "npu", "energy", "profiling"]
publishDate: 2026-12-27
seriesOrder: 44
---

PowerBench turns a tempting assumption into a measurable question. Once a language model has been handed to a phone's neural processor, how much can changing the CPU clock still matter?

## Someone has to check for results

The CPU can stay busy coordinating requests and checking whether the accelerator has finished. Poll too eagerly and the host spends energy waiting. Check too late and the next operation may have to wait as well. The time it takes the accelerator to wake up adds another wrinkle.

Guanyu Cai and colleagues measured five inference frameworks across CPU, GPU and NPU backends. On the NPU, performance differences between frameworks reached a factor of ten. Which operations moved to the accelerator and how activations were quantized both mattered. During NPU decoding with Qwen2.5-1.5B, adjusting the CPU frequency cut energy per token by up to 39.7% relative to default frequency scaling.

## Put a latency limit on the experiment

That maximum saving gives a reason to profile the host. It leaves the best frequency for a particular app unresolved.

Run a fixed workload at several supported CPU frequencies while keeping accelerator settings constant. Plot joules per reply against the slowest few percent of token intervals. Cross out the configurations that produce visible pauses. The remaining points show what energy savings the interface can afford.
