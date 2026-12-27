---
title: "Rename the column and try the skill again"
description: "A polished checklist can memorize a training dataset. One small change to a table can expose the assumptions it carries."
tags: ["rsi", "agents", "skills", "evaluation"]
publishDate: 2026-12-27
seriesOrder: 37
---

*Do Self-Evolving Skills Generalize to Held-Out Tasks?* suggests a quick way to inspect an agent’s carefully polished procedure. Look for a filename. If the procedure always saves a result to the same path, whose requirement was that?

## What survives a new task?

The study compares five methods that repeatedly revise skills with a method that writes a skill once. The researchers held the model, agent and data split constant across methods on six benchmarks.

Of the 21 skills that improved during practice, five kept the whole gain on test tasks. Thirteen kept some of it. Three lost the entire gain. Reading the procedures exposed details such as fixed column names and rules that took one unusual failure as a precedent for every future job.

## A tiny test for a brittle instruction

Take a table with a column called `sale_date`. Rename it to `purchased_on`, update the request accordingly and leave the values alone. Run the same skill on both versions. Does it inspect the schema each time?

A model judge agreed with the test ranking in 86% of comparisons between finished skills. Its predictions for individual edits were much weaker. That makes the renamed table particularly useful just after someone changes a single line.
