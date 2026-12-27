---
title: "When a longer draft slows decoding down"
description: "At 70% acceptance, two draft tokens help and four lose time in a simple cost model. The difference is in the work per round."
publishDate: 2026-12-27
tags: [inference, speculative-decoding, latency]
experiment: draft
seriesOrder: 4
---

A draft model proposes four tokens. The target accepts the first two and rejects the third. The decoder keeps the accepted prefix, emits a correction and discards the rest of the draft. That round produced three usable tokens. Was it a win?

The answer depends on how long three ordinary target steps would have taken. The draft model had to produce all four guesses before the target could check them.

## Count what survives verification

In the [speculative decoding algorithm by Leviathan, Kalman and Matias](https://proceedings.mlr.press/v202/leviathan23a.html), a round can produce one more token than the length of the accepted prefix. At a rejection the algorithm draws a correction from an adjusted distribution. If all guesses pass, it draws an extra token from the target. The sampling rule matters for preserving the target distribution.

For a simple estimate, suppose each successive proposed token has the same conditional probability **p** of acceptance given that all earlier ones passed. Ignore end-of-sequence events and output limits. With a draft of length **k**, the expected number of emitted tokens is the sum of the chances of reaching each position.

```python
def expected_tokens(p, k):
    return sum(p ** i for i in range(k + 1))

assert round(expected_tokens(0.7, 4), 4) == 2.7731
```

At 70% acceptance, a two-token draft yields 1 + 0.7 + 0.49 = 2.19 tokens per round on average. Proposing a third and fourth token adds only 0.343 + 0.2401 = 0.5831 expected tokens. A rejection early in the sequence wipes out the value of both later guesses.

## Put a price on the extra guesses

Use an illustrative baseline of 20 ms per target step and 7 ms per draft step. Let verification, including the work of handing the draft back to the target, cost more for longer drafts. Assume drafting and verification run one after the other. These timings are **hypothetical**.

| Draft length | Draft + verify | Tokens per round | Speed ratio |
| ---: | ---: | ---: | ---: |
| 2 | 14 + 23 ms | 2.1900 | 1.18× |
| 4 | 28 + 29 ms | 2.7731 | 0.97× |
| 8 | 56 + 39 ms | 3.1988 | 0.67× |

For two guesses, a round costs 37 ms and replaces about 43.8 ms of baseline work. For four guesses it costs 57 ms and replaces about 55.5 ms. The extra two proposals cost 20 ms to save about 11.7 ms. That is where the apparent advantage disappears.

The ratio compares long-run decode throughput. It says little about [how quickly the first words appear](/posts/first-token-latency/), especially on a short response.

## What I would log before tuning

I would save the proposed length, accepted prefix length, number of emitted tokens and elapsed time for each round. I would also record the prompt length, current context length and whether the round hit a stopping condition. For a whole trace, divide total emitted tokens by total time. Averaging individual round speeds gives too much influence to short rounds.

Real proposals have patterns. A draft model might predict an entire boilerplate phrase and then miss the first token of a name. I would replace the constant-probability estimate with the fraction of rounds that actually reached each prefix length, grouping similar tasks together.

On a memory-constrained device, I would also check the draft model’s weights and [its own KV cache](/posts/on-device-kv-cache/). A strategy that saves decode time at a short context may leave too little room for the document the user wants to read.
