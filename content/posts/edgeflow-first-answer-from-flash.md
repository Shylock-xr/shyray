---
title: "The first answer starts in flash storage"
description: "EdgeFlow gives important weights more room on disk and unpacks them for a phone’s neural processor as the model starts."
tags: ["on-device", "inference", "quantization", "npu"]
publishDate: 2026-12-27
seriesOrder: 47
---

EdgeFlow tackles an experience that vanishes from a benchmark after the first run. Open a local assistant after a long day of using other apps and the model may have to travel from flash storage back into memory before it can answer.

## Which bytes deserve a ride?

Yongsheng Yan and colleagues identify a cost in reading less important parameters at unnecessarily high precision. Their solution assigns different numbers of bits to weights according to their importance and the constraints of the phone's neural processor.

That creates a format problem. The processor expects fixed sizes, while the compact file contains weights of varying precision. EdgeFlow arranges the bits so the CPU can unpack several values at once using vector instructions. A pipeline coordinates that work with computation on the accelerator.

The authors report cold starts up to 4.07× faster in comparisons with llama.cpp, MNN and llm.npu at comparable model accuracy.

## Keep the first run

For a practical test, record whether the model is already resident before each request. Group the times to first token by that state and track storage reads as well. A fresh app process may still benefit from files held in the operating system's cache.

Users who open an assistant for one quick question will feel a startup improvement every time the weights have to come back from storage.
