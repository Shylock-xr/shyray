---
title: "Why can a better weight reconstruction produce worse answers?"
description: "DRQ revisits the integers inside a quantized layer and tests how much their errors depend on the calibration inputs."
tags: ["quantization", "weights", "inference"]
publishDate: 2026-12-27
seriesOrder: 34
---

Distributionally Robust Quantization (DRQ) begins with a puzzle that makes a useful debugging exercise. Two sets of low-bit weights fit the same calibration examples. The one with the smaller layer reconstruction error gives worse model predictions, even on those examples. Yanlong Zhao and colleagues observed exactly this reversal.

## A direction the calibration set barely uses

Imagine that a layer sees two input features. One is active almost constantly, while the other lights up on rare words. A rounding decision that improves the first feature can look excellent on average, even if it damages the second. Change the mix of words and the ranking can flip.

DRQ evaluates candidate integer codes against the worst reconstruction error within a bounded family of activation distributions. The allowed weight values stay fixed. This lets the deployed model keep its existing operators.

## A diagnostic before deployment

The paper reports improvements after refining six quantization methods, including AWQ, GPTQ and ParoQuant, across dense models and mixtures of experts. A particular application can still have its own vulnerable inputs.

Try calibrating on ordinary prose, then score the result separately on prose, code and strings of numbers. Keep a table of layer error and answer quality for each group. A disagreement between the columns is a good reason to inspect the rounding choices.
