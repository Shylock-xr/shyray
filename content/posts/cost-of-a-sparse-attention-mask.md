---
title: "How much attention can you afford to spend choosing what to skip?"
description: "Dual-Band Attention makes a quick estimate before long-context prefill. The useful timing includes the cost of that decision."
tags: ["inference", "attention", "prefill"]
publishDate: 2026-12-27
seriesOrder: 14
---

Dual-Band Attention faces a circular problem. Computing every attention score would make it easy to pick the most important blocks. By then the model would have paid for much of the work it hoped to skip.

## Make a cheap map first

The method samples two bands and folds tensors to estimate which blocks deserve a full calculation. A compact mask records that decision. The sparse kernel uses the mask to avoid loading and processing blocks outside the selection.

The most useful measurement here covers prefill across the whole model. At 128K tokens with Llama-3.1-8B-Instruct, the authors report a 2.07× speedup over FlashAttention 2 on an A100 and 1.82× over FlashAttention 3 on an H20. Both the hardware and the baseline change between those figures.

## Move one fact around

Across six input lengths, the average RULER score fell half a point relative to dense attention. That average leaves an interesting question open. Does a detail become harder to retrieve near the edge of a block?

Place a single reference number at successive offsets in an otherwise identical document. Record exact retrieval and total prefill time, including mask construction. A positional pattern in the errors would be far more informative than another aggregate score.
