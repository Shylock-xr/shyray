---
title: "The retry worked. Which part of the skill should change?"
description: "SPIRE learns from the difference between choosing the wrong procedure and making a mistake with the right one."
tags: ["rsi", "agents", "skills", "learning"]
publishDate: 2026-12-27T05:24:21Z
seriesOrder: 48
---

SPIRE gives an agent two ways to respond when a verifier rejects its answer. It can keep the procedure and change how it applies it, or switch to a different procedure. Both paths can end in a correct answer. Only one gives the agent a reason to reconsider how it picked the procedure.

## The lesson hidden in a wrong sum

In an example from Wenhao Dong and colleagues, the agent needs to add up all the positive integers below 196 that are coprime to 98. It chooses a divisibility routine, uses the wrong range and gets 8,037. On a second attempt it notices that the pattern repeats every 98 numbers. Switching to a skill for Euler’s totient function helps it find the correct sum of 8,232.

Now imagine editing the skill library. The agent already knows how to use the second routine once it finds it. The useful change in this case goes into the short description it reads while deciding what to use. A repeated error while applying the correct routine would justify changing the instructions inside it.

During training, SPIRE also saves summaries of past attempts and assigns credit separately to the initial choice, the diagnosis and each execution. A successful retry leaves the failed first attempt visible to the learner.

## Finding the right skill only gets you so far

The researchers froze the libraries for evaluation. On held-out examples from four familiar task families, adding case memory and skill revision to SPIRE raised final accuracy from 90.8% to 92.2% with Qwen3-4B. With Llama-3.1-8B, the chance of initially choosing at least one relevant skill rose from 87.81% to 93.11%, yet final accuracy fell from 75.62% to 69.96%.

Those experiments gave each agent a catalog of 16 skills containing the annotated choices. The agent knew how many to pick. A real search might omit the best option entirely.

Try removing the relevant entry from a small fraction of practice queries. Log the first selection, the decision to switch and the outcome of each attempt. If the agent keeps rewriting instructions whenever retrieval fails, improving the search step may save a library full of unnecessary edits.
