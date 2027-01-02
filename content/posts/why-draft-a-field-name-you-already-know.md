---
title: "Why draft a field name you already know?"
description: "DChord lets a state machine fill in the fixed parts of a JSON response. The speedup depends on how often the model can reuse a familiar schema."
tags: ["inference", "speculative-decoding", "structured-output"]
publishDate: 2027-01-02T03:48:51Z
seriesOrder: 3
---

A product extractor has decided that a shirt is dark blue. Before it can say whether the shirt is in stock, it has to emit a closing quote, a comma and the next field name. In a fixed JSON format, the application already knows those characters.

A small draft model gets a limited number of guesses before a larger model checks its work. How many of those guesses should it spend spelling out `"in_stock"`?

## Draft the values and mark where they end

DChord gives the draft model a narrower job. It proposes the contents of each field and marks where each value ends. A state machine keeps track of the current field and inserts the required syntax. A value like `dark blue` can occupy several tokens, so predicting where it ends is part of the task.

The larger model still processes the reconstructed sequence. An incorrect value can cut the accepted prefix short, and the state machine advances only as far as the committed output.

That leaves a second decision when several requests share a batch. How much of each draft should the server check? DChord’s PairCut treats the known syntax as certain when it estimates how far a draft might survive. Those tokens still take up space in verification. The scheduler can spend its remaining budget crossing a stretch of known text or extending a draft through the next value.

## What changed at 16 concurrent requests?

Yushan Huang and colleagues used vLLM on two GPUs with 80 GB each. In Table 1, they ran 512 requests per dataset under continuous batching. For Qwen3.6-35B-A3B with greedy decoding, the seven product attributes in KAGL made a particularly interesting case.

Relative to ordinary autoregressive decoding under the same format constraints, MTP delivered **0.92×** the aggregate output throughput, DFlash **0.85×** and DChord **1.50×**. All three handled the same output format. DChord’s drafter had also been trained on examples from the four benchmark tasks, with the target model frozen. The test inputs were new. The schemas were familiar.

## The first day with a new schema

Table 2 switches to Qwen3.5-4B and a single request at a time. On an unfamiliar five-field meme classification task, DChord averaged 4.281 accepted tokens per round against DFlash’s 5.911. After both drafters trained on 4,000 examples, DChord reached 11.766 against 9.765 at the same verification width of 16.

These counts measure how far verification gets in one round. I’d time the entire request again after each schema change and count how many requests it takes to earn back the training time. That is the number I’d want before adopting this approach for a frequently changing catalog.
