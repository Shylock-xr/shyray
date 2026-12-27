---
title: "Where does a 45× vision speedup go by the end of a caption?"
description: "A Snapdragon study separates vision from language and shows why a fast image encoder can still leave a long wait for words."
tags: ["on-device", "vlm", "npu", "inference"]
publishDate: 2026-12-27
seriesOrder: 45
---

*Phase Matters* tells a useful story about a camera app through three very different speed ratios. First the app turns a photo into visual features. Next the language model reads those features alongside a question. Finally it generates words, one after another.

## Three clocks on one chip

Aryama V Murthy and colleagues profiled a Snapdragon 8 Elite. Across four families of vision encoders, running the encoder on the neural processor gave them 20× to 45× the speed of the CPU. Their FastVLM-0.5B case study showed more modest gains for the language stages. Prompt processing sped up by 1.64× and decoding by 1.18×.

Those encoder measurements cover multiple architectures. Applying the largest ratio to a whole FastVLM request would mix different experiments and ignore the time spent on language.

## Change only the length of the caption

Imagine a camera that offers two buttons. One asks for the name of an object and the other asks for a detailed description of the room. Both start with the same photo.

Time the encoder, the first word and the complete response separately. As the description grows, more of the wait will accumulate in the stage with the smaller speedup. The object label and the room description may deserve different latency targets.
