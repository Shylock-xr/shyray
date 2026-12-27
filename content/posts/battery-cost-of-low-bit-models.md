---
title: "Does a smaller model file buy more answers per charge?"
description: "On two phones, the lowest bit width did not always give the lowest energy cost. A plot of accuracy against joules helps."
tags: ["on-device", "quantization", "energy", "mobile"]
publishDate: 2026-12-27
seriesOrder: 43
---

*The Battery Price of edge AI* gives a reason to keep several quantized copies of a model around during device testing. The smallest download can lose on a measure that matters once the app is installed. How much energy does the phone spend producing each token?

## Where the curve bends

Édouard Guégain and colleagues evaluate 18 model configurations on two smartphones and a server. On both phones, the relationship between bit width and energy per generated token changed direction. Continuing to reduce precision could push energy use back up.

The study also places eight of the 18 configurations on the frontier of accuracy and energy efficiency. In a plot of those two quantities, a point belongs on the frontier when no alternative improves one measure while matching or beating the other. That leaves several defensible choices for different jobs.

## A battery budget for actual replies

Take a set of questions with short, verifiable answers. For each model, count the correct replies and divide the energy spent on all attempts by that count. Include the energy of reading the prompts.

Now compare the ranking with joules per generated token. A cheap token can be part of a very long answer. A second attempt after a wrong answer can cost even more.
