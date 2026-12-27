---
title: "What should a phone agent remember when the screen fills up?"
description: "DroidPrefill tackles a mismatch between changing app screens and the fixed amount of context a mobile NPU can accept."
tags: ["on-device", "mobile", "npu", "agents"]
publishDate: 2026-12-27
seriesOrder: 20
---

DroidPrefill has to fit an unpredictable app into a predictable piece of hardware. The settings screen might have five buttons. Open the list of available networks and the same app could suddenly offer fifty choices. The compiled model on the phone may have room for exactly the same amount of input on both screens.

## Why the shape of the request matters

A phone agent reads a lot and usually does one small thing next. Mobile neural processors can handle the initial pass over that input efficiently. Asking the model to generate a lengthy explanation adds a chain of much smaller, sequential operations.

DroidPrefill shifts more of the decision into the initial pass. A separate context management step keeps information needed for the action within the input size the processor was compiled to handle.

## Try a crowded menu

In controlled phone experiments against the autoregressive T3A+ agent, the authors report reductions in inference time per step of up to 85%. The upper end of that comparison says little about how often a particular menu will cause trouble.

One way to find out is to keep the intended network fixed and add distractors above it. Track both the time to choose and the first list length at which the agent taps the wrong row.
