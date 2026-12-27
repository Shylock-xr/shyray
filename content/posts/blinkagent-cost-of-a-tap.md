---
title: "Why should a phone write a sentence to tap a button?"
description: "BlinkAgent turns a screen into groups of controls and predicts taps directly. Typing still gets its own decoding path."
tags: ["on-device", "vlm", "inference", "mobile"]
publishDate: 2026-12-27
seriesOrder: 8
---

BlinkAgent asks a lovely question about the cost of a tap. When the next action is to press Save, how much language does a phone actually need to generate?

## What the screen already knows

A phone has two descriptions of an app. One is a grid of pixels. The other is the accessibility tree, which can identify the rectangle occupied by a particular button. BlinkAgent uses that structure to group visual tokens and selects a handful to represent each control.

The model can predict an action during the pass that reads this input. It generates text when the action calls for typing. Even the history changes shape, with a few dozen learned tokens standing in for each previous step.

## Two different finish lines

Across three benchmarks on a Galaxy S26 Ultra, the authors report an average of 2.05 seconds of inference per step. Their 2.2× speed comparison uses the fastest baseline. The 10.7 percentage point gain in task success uses the most accurate one.

A useful follow-up would be to time two versions of the same form. Give one a prefilled address and require typing in the other. Record the time from opening the form to seeing confirmation, including app transitions. That gap would help explain how a faster tap translates into a shorter errand.
