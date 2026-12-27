---
title: "A frozen weight still has three jobs on a phone"
description: "An inference chip already holds the largest matrices in a LoRA training run. Reusing them for gradients takes a little care."
tags: ["on-device", "lora", "npu", "training"]
publishDate: 2026-12-27
seriesOrder: 33
---

*First-Order LoRA Training with Phone NPUs* makes the word “frozen” sound a little misleading. A base weight can stay perfectly still throughout personalization and still account for much of the work.

## Follow one matrix

With activation checkpointing, a layer uses its weights once to produce an output and again to reconstruct intermediate values during training. A third multiplication sends gradients back to the input. The last one reads the matrix in the opposite orientation.

Xu Zheng and colleagues get all three products out of the weights already resident on a phone's neural processor. Their backward kernels reuse the forward dequantization machinery, saving a second copy of the matrix. The CPU manages the small adapters and their updates.

## A surprisingly sensitive group of weights

Figure 2 shows why a working inference configuration deserves a second look. In an arithmetic simulation for Qwen3.5-4B, eight-bit weights produced 18.8% relative error in the adapter gradients against a single-precision reference. Keeping the recurrent projections in half precision brought that figure down to 9.6%.

That measurement concerns gradients. To find out what it means for personalization, try training two adapters from identical starting weights with the same examples in the same order. Compare held-out predictions alongside gradient error, especially during the first few updates.
