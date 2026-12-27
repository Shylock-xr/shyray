---
title: "How many pixels does a phone need to read a receipt?"
description: "Image size, tensor layout and softmax can all change the best way to run a vision-language model on a mobile processor."
tags: ["on-device", "vlm", "npu", "profiling"]
publishDate: 2026-12-27
seriesOrder: 28
---

*How Far Are We From On-Device VLM Inference?* offers a practical reason to keep several sizes of the same test image. Recognizing a receipt and reading the last digit of the total ask very different things of a camera app.

## The matrix engine has to wait

Huan Yang and colleagues studied six vision-language models across three edge platforms and ten multimodal benchmarks. Their traces point to softmax as the dominant cost within attention. Even a faster lookup table implementation left gaps in the work reaching the matrix units.

Linear attention ran into a different problem. Moving tensor elements into the right arrangement consumed the savings expected from doing less arithmetic. A list of operation counts would miss that traffic entirely.

## Two questions for the same photo

The authors found that some tasks gained meaningful accuracy from a modest increase in resolution at relatively little extra latency. The useful resolution depended on the task.

For a camera app, try giving each receipt two labels, its document type and its exact total. Resize each image several times, then plot both scores against time to the first answer token. If document recognition levels off early, the app could reserve a more expensive pass for requests that actually need the small print.
