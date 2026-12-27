---
title: "A grammar checker already has a pretty good draft"
description: "When most of a sentence survives an edit, finding the right occurrence of a repeated phrase can save decoding steps."
tags: ["inference", "speculative-decoding", "editing"]
publishDate: 2026-12-27
seriesOrder: 15
---

PAN-SD makes a surprisingly practical distinction between two appearances of the words “the meeting.” A document might mention the meeting on Monday near the top and the meeting on Thursday near the bottom. A grammar checker editing the final paragraph has a good clue about which continuation to try.

## Borrow the unchanged words

For correction tasks, long stretches of the expected answer are sitting in the input. A decoder can match the words it just produced against the source, propose the following span and let the target model verify several tokens together.

A repeated phrase creates a tie. PAN-SD resolves equally long matches using the likely source position. Picking the earliest match could send the draft back to Monday every time.

## Check what happens in a batch

The study covers English, German and Ukrainian documents with batches as large as 128. Prompt-based drafting reached a peak speedup of 12.24× at batch size one. A separate draft-model baseline ran slower than ordinary autoregressive decoding in 53 of 60 configurations.

Position-aware matching improved acceptance throughout the experiments and throughput in most settings. For a useful stress test, compare a form full of repeated headings with free prose at the same edit density. Count how often competing matches occur before measuring speed.
