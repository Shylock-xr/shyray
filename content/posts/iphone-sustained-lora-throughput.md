---
title: "How much training speed survives a hot phone?"
description: "A full adapter training run on an iPhone reveals what short benchmarks miss about heat, energy and the backward pass."
tags: ["on-device", "training", "lora", "energy"]
publishDate: 2026-12-27
seriesOrder: 36
---

*Fine-Tuning a 3B-Parameter LLM on a Smartphone* follows an adapter through an entire training job. That simple choice changes the answer to a familiar planning question. Can a phone finish personalizing a model before the battery runs out?

## The second half of the run

Andrew Geyko and colleagues report that an iPhone 17 Pro could complete their typical user workload within a charge. The resulting adapters achieved personalization gains comparable to those trained on a server.

Along the way, sustained throughput fell to roughly half its starting value as the phone heated up. None of the pause or burst schedules the authors tried restored that early rate. A time estimate built from the first few steps would therefore be optimistic for a long job.

## The backward pass gets a second look

Most of the work was in the frozen model, particularly its backward pass. The team found a faulty kernel in Apple's MLX that the runtime was also failing to select. Their repair made adapter training 1.47× as fast while consuming about a third less energy.

For a repeatable test, plot completed examples against elapsed time and mark each thermal state change. The slope late in the run is the number to use when budgeting an overnight job on that device.
