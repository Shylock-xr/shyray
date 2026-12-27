---
title: "What if the draft model knew the next random draw?"
description: "A fixed stream of random bits gives a speculative decoder an extra clue while leaving the target model in charge."
tags: ["inference", "speculative-decoding", "sampling"]
publishDate: 2026-12-27
seriesOrder: 9
---

Zero Entropy Speculative Decoding starts with a detail that usually belongs in a reproducibility checklist. Once you fix the random bits used by a sampler, the next token is determined by the prefix, the model and those bits. Could a smaller model use that information before verification?

## Give the draft tree a clue

Imagine two plausible continuations with almost equal probabilities. A drafter that knows which part of the probability interval the sampler will visit has a reason to favor one branch. Its own probabilities may still differ from the target's, so verification remains essential.

The paper's exact method, ZE, uses the fixed randomness when building the tree. On a single H100 with Muse Glimmer 30B, it delivered 1.15× the decoding throughput of DFlash-2 on the ten benchmarks from that model release.

## Two ways to check the result

The paper also explores MZE. At each returned prefix it permits a different token if the target assigns it at least as much probability as the draw that would otherwise occur there.

That distinction matters when debugging. Log the prefix, random draw and target probabilities together. Once two runs diverge, comparing tokens at the same index can quietly compare answers to different questions.
