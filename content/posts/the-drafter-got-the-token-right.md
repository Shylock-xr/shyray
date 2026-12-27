---
title: "Both models favor the same word. Why do some drafts fail?"
description: "A two-token example shows how confidence changes speculative acceptance even when both models agree on the likely winner."
tags: ["inference", "speculative-decoding", "sampling"]
publishDate: 2026-12-27
seriesOrder: 18
---

Draft Calibration for Speculative Decoding looks at a failure that top-token accuracy misses. A draft model can agree with the target about the most likely word and still put too much probability on the alternatives.

## A two-word vocabulary

Suppose the target assigns “yes” and “no” probabilities of 0.8 and 0.2. The draft assigns 0.6 and 0.4. For a single proposal under standard speculative sampling, expected acceptance equals the overlap between the distributions. Take the smaller probability for each word and add them. Here that gives 0.6 + 0.2 = 0.8.

Now sharpen the draft to 0.75 and 0.25. The same word still wins. Acceptance rises to 0.95. The target probabilities have stayed fixed throughout.

## Adjust one temperature

The paper finds a tendency toward underconfidence in the draft models examined. Scaling the draft temperature improved the length of accepted runs by up to roughly 10%. Converting that improvement into tokens per second depends on what drafting and verification each cost.

A practical calibration check is to save paired distributions at identical prefixes. Choose a temperature on one set of prompts and measure overlap on another. Include several task types so a gain on predictable code completions cannot hide a regression on open-ended text.
