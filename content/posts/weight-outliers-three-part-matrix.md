---
title: "Can a few unusual rows justify their own weight format?"
description: "A four-bit matrix can share the job with a low-rank correction and a sparse set of rows. The interesting cost is in the extras."
tags: ["quantization", "weights", "on-device", "inference"]
publishDate: 2026-12-27
seriesOrder: 26
---

In *Quantization of Large Models with Weight Outliers and Sparsity*, Leonidas Tsigkounakis and colleagues give an unusually large row of weights somewhere else to go. That choice changes what it means to call a layer four-bit.

## Three pieces of one layer

The largest piece is a conventional quantized matrix. A low-rank term can repair errors shared across many entries. A sparse term handles outlier rows that would otherwise be expensive to approximate well.

There are many ways to divide the work. Changing which rows get special treatment can also change what the low-rank part should learn. The authors search with simulated annealing, which can temporarily accept a worse candidate to explore a different arrangement.

Their generation experiments include Llama 3.2 at one and three billion parameters, Llama 3.1 8B and Qwen2.5 7B. With four-bit NF4 and FP4 formats in the evaluation, the paper reports quality gains over directly rounding the weights.

## Count what travels to the chip

For a device comparison, start with an equal byte budget. Include the sparse indices, the extra row values and both low-rank factors. Then time one layer at batch size one. A small correction in storage could still require a separate kernel launch, and even a successful quality recovery leaves that cost open.
