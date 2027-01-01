---
title: "When should an agent claim a fix?"
description: "An edit can earn its place even when the agent has solved the same question before. EviMap uses repeat trials to decide what the next editor should remember."
tags: ["rsi", "agents", "evaluation", "memory"]
publishDate: 2027-01-01T04:52:11Z
seriesOrder: 1
---

The agent gave the right answer twice. Its new instructions passed the review. Why would a system for self-improvement refuse to record the question as fixed?

Question 0195 in the EviMap preprint has a useful history. Before the edit, the agent had already answered it correctly five times in nine attempts. The researchers estimated a baseline success probability of 0.55. Each new success added 0.45 to the score for keeping the edit. Neither earned it credit for solving a previously unsolved problem.

That distinction matters when a future agent will read the record and decide what to change next.

## Two decisions from the same runs

Yan Zhan and colleagues keep the model doing the work fixed. A separate model edits the harness around it, including the prompts and the way it uses tools. For a question with both good and bad runs, the editor can inspect where the tool calls first diverged.

The team screens competing edits on a shared set of tasks. If the leader shows a gain, they run it again. Its second gain must stay positive and its average gain must clear a threshold before it goes on to a separate selection set.

The rule for claiming a fix is stricter in a different way. It requires a consistent record of failure with at least two prior observations, followed by success on both runs. An edit that makes an unreliable answer much more dependable can still leave the fix count unchanged.

## Give the old version another chance

OfficeQA asks questions about US Treasury Bulletins. In Table 4 the authors revisit 63 pairs of edits and questions that looked like fixes. They give each version six fresh attempts per pair.

In 23 pairs, every earlier attempt had failed. On the rerun, the old versions averaged **31.9%** correct and the edited versions averaged **50.0%**. The edit won outright in 12 of those 23 comparisons. Among the other 40 pairs, where the earlier record was mixed, the edits still won 18 times.

These are selected cases. A separate comparison in Table 1 puts mean OfficeQA test accuracy at 64.8% for EviMap and 58.5% for Meta-Harness over three searches each. Several parts of the search changed together, so that gap tells us little about the credit rule on its own.

## What should the next editor remember?

I would give two editors the same evidence and budget. One gets the list of confirmed fixes. The other also sees how often each version succeeded on the mixed cases. I’d track how often they repeat an unhelpful edit and how well their next change transfers to unseen questions.
