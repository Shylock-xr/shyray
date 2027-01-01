---
title: "What survives a rejected draft token?"
description: "GGUFlash keeps a record of temporary state changes during speculative decoding. One rejected token shows exactly which updates the engine needs to replay."
tags: ["inference", "speculative-decoding", "gpu", "quantization"]
publishDate: 2027-01-01T04:52:11Z
seriesOrder: 3
---

A decoder proposes three tokens. The larger model accepts the first two and supplies a replacement for the third. The reader sees three new tokens. Which three should go into the model’s saved state?

Figure 1 of the GGUFlash preprint gives a surprising answer. Save the last token the reader saw **before** this round, followed by the two accepted guesses. The replacement waits until the next round.

## Why the decoder stays one token behind

When a model produces a token, that token still has to go back through the model as input. GGUFlash calls the most recent output the anchor. It checks the anchor and the three proposed continuations in one pass, sharing reads of the quantized weights across four rows.

In an attention layer, the engine can shorten the usable key-value cache to forget the rejected guess. A recurrent layer creates a harder problem. Each row updates the same running state. If the fourth row has already overwritten that state, moving an index back by one will leave traces of a token the reader never saw.

GGUFlash records temporary updates for each row while leaving the starting state intact. Once the verifier decides how many guesses to keep, the engine replays just the three valid inputs. The replacement becomes the next anchor. For sampling, the engine also ties each random draw to a seed and an output position, so a rejected guess cannot consume the next draw.

## Two ways to time the same workload

Chi Liu and colleagues report that all 5,040 greedy comparisons between plain and speculative GGUFlash produced matching token IDs across three GPU types. That checks agreement within the engine under matched settings.

For speed, consider the dense Qwen3-8B model on an 80 GB H100. The authors ran each of 80 MT-Bench prompts three times. They checked all 256 generated tokens and timed the 255 after prefill. Two summaries of those same runs answer different questions.

- **2.36×** in Table 3 is the average of the speedup calculated for each prompt.
- **1.95×** in Table 7 is the speedup for finishing the whole queue. Total decode time went from 178.49 seconds to 91.45 seconds.

A slow prompt gets one vote in the first calculation. It can occupy a large fraction of the clock in the second.

## A test for the rejected row

The timing example uses a dense model. To exercise the rollback path, I’d use the hybrid 27B model and deliberately supply a wrong third guess at a known position. I’d compare the next hundred token IDs with plain decoding. Checking only the replacement would miss an error that surfaces a few steps later.
