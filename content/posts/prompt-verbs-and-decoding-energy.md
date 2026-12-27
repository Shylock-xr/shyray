---
title: "Can one verb change the energy cost of a reply?"
description: "The words “create” and “craft” make a useful test of how prompt wording changes generation on a small device."
tags: ["on-device", "prompting", "energy", "inference"]
publishDate: 2026-12-27
seriesOrder: 46
---

*Keyword Matters* treats an ordinary editing choice as an experiment in device power. Ask a small model to “create” a short introduction. Then ask it to “craft” one. The instructions sound close enough to a human reader, yet the model has considerable freedom to change the length and style of its reply.

## Watch the denominator

Ruiyi Tao and colleagues tested variations in the imperative verb. In their text generation experiment on an Orange Pi 5 Pro, “create” came in 18.5% below the mean decoding energy for Qwen2.5-0.5B. For the larger Qwen2.5-1.5B, “craft” came in 26.5% above that model's mean.

Those percentages have different baselines. Subtracting them would tell us little about the saving from swapping two verbs on any one device. The measurements also cover the portion of the request spent generating tokens.

## Give both prompts a fair chance

Pick a single model and ask for the same introduction with several different verbs. Randomize the order of the requests and save the output lengths. Have a reader judge whether each reply covers the required details without seeing the prompt.

Repeat with a strict word limit. If the energy spread narrows, the freedom to elaborate deserves a closer look before anyone makes a list of supposedly efficient verbs.
