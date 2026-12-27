---
title: "A better score can hide ten lost tasks"
description: "Repeated runs reveal two ways an agent can improve. It can solve more kinds of problems or repeat familiar wins more often."
tags: ["rsi", "agents", "evaluation"]
publishDate: 2026-12-27
seriesOrder: 23
---

*Beneath the Surface* reports a curious result from a general-purpose agent. Its reliability rose by 5.2 points after evolution. Ten tasks it had previously covered disappeared from its repertoire in the evaluation.

## Count the rows and the wins

Picture a grid where each row is a task and each column is another attempt. Color a square whenever the agent succeeds. A row with one colored square contributes to coverage. Filling the rest of that row makes success more dependable without adding another task.

Now imagine an update that fills in several nearly empty rows while erasing a few others. An average over attempts could look excellent. Someone who depends on one of the erased rows would see a very different product.

## Keep the names of lost tasks

Across four methods, all sixteen evolved agents in the study gained coverage on some tasks and lost it on others. A blank row after a finite number of attempts still leaves open the possibility of a rare success.

For a release review, save the grid for both versions. Give the lost rows another round of attempts with the same budget on each version. If the losses persist, read those traces together. A single instruction change might explain several of them.
