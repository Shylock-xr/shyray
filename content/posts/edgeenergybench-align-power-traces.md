---
title: "Which part of an answer drained the battery?"
description: "A power spike means more when you can line it up with a model operation. EdgeEnergyBench gives both traces a shared clock."
tags: ["on-device", "energy", "profiling", "npu"]
publishDate: 2026-12-27
seriesOrder: 41
---

EdgeEnergyBench starts with an awkward measurement problem. A power meter can tell you exactly when a phone drew more current. Ask it which operation was running at that instant and it has very little to say.

## Give the meter some context

The companion profiler, EEProfiler, lines up external power readings with records of accelerator activity. Those records include the kernels that ran and counters from the chip. Now a peak in the electrical trace can be examined alongside the work the device was doing.

Across three mobile and edge platforms, the team found that the effect of quantization and clock management varied across stages of language model inference. The traces also exposed individual kernels worth investigating. A conclusion about one runtime can travel poorly to another, even on identical silicon, because the two may support different sets of operations.

## A small experiment with two stopwatches

Take a fixed prompt and request a fixed number of output tokens. Mark the start of inference, the first token and the last token on a power trace. Integrate the power separately over the two intervals.

Repeat with a lower precision model. If the energy savings cluster before the first token, someone writing long replies could see a very different gain from someone classifying short messages.
