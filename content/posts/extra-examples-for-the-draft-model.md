---
title: "Who should get the worked examples?"
description: "AsymSpec gives examples to the smaller model alone. The first few verification rounds are where the idea gets interesting."
tags: ["inference", "speculative-decoding", "prompting"]
publishDate: 2026-12-27
seriesOrder: 17
---

AsymSpec gives the small draft model a privilege the larger target model never gets. It sees worked examples of the task before proposing an answer. The target keeps the original prompt.

## Why the beginning is difficult

The authors noticed that more draft tokens tended to pass verification as generation progressed. A plausible explanation is that later tokens are easier. Another is that the verified answer itself teaches the drafter how the target writes. Experiments varying the available context support the second explanation.

That suggests a way to help before much of the answer exists. Supply the drafter with relevant solutions from the start. It can pick up habits such as the order of steps in a derivation or the layout of a code response. Verification still preserves the target sampling distribution.

## Recover the cost of reading

Across reasoning, code generation and summarization tasks, the study reports speedups ranging from 2.29× to 4.95× against ordinary autoregressive decoding. Standard speculative decoding is a separate comparison.

To see when examples earn their keep, chart accepted tokens by verification round and charge the drafter for reading the extra context. A short answer could finish before the initial investment pays off. Repeat with longer outputs and locate the crossover.
