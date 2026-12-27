---
title: "The first column to check in a mobile benchmark"
description: "Two throughput numbers look easy to compare until you read how many examples each run actually processed."
tags: ["on-device", "inference", "benchmarks", "profiling"]
publishDate: 2026-12-27
seriesOrder: 42
---

MobiBench puts a surprisingly useful column between the dataset name and the speed numbers in its performance tables. It tells you how many examples went through each run. Before calculating a speedup, follow that column down the page.

## Two rows worth reading together

Arya Hariharan and colleagues keep the runtime fixed to llama.cpp and report separate rates for processing a prompt and generating a reply. Table I gives a clean starting point for Gemma 1B on SciQ. Both rows list 1,000 examples. The reported decoding rates are 22.66 tokens per second on the CPU and 166.31 on the GPU.

Now look at RepLiQA. The CPU row contains 638 examples and the GPU row has 1,000. That difference leaves room for the mix of questions and passage lengths to influence the comparison. Even equal counts alone would leave the identity of the examples open.

## Make a tiny manifest

For a local benchmark, save the example ID, prompt token count, requested output limit and completion status for every run. Join the results by ID before comparing latency.

Keep the unmatched rows in a separate list. If the longest passages are all there, that list may tell you more about whether the model will work on a phone than the median speed of the successful runs.
