---
title: "Which warnings did the agent throw away?"
description: "In a study of 50 alerts, precision and recall both reached 95.5%. Counting the warnings behind each number reveals the cost of a shorter review queue."
tags: ["agents", "evaluation", "software-engineering"]
publishDate: 2026-12-29T11:05:38Z
seriesOrder: 1
---

A reviewer opens a queue of 50 warnings. An AI agent suggests setting 22 aside. If the review stops there, how many real issues disappear from view?

That question makes Table 5 the most interesting part of [Yunpeng Xiong and Ting Zhang’s ISSTA 2026 paper](https://dl.acm.org/doi/epdf/10.1145/3832100). The authors compare three coding agents on Java benchmarks, then take one configuration into a smaller C/C++ study. For that last test, they pair SWE-agent with Claude Sonnet 4.

## Why 95.5% appears twice

Two reviewers independently labelled 50 CodeQL alerts sampled from five C/C++ projects in OSS-Fuzz. They agreed on 43 and discussed the other seven. Their final count was 22 false alarms and 28 genuine findings.

The paper treats a **false alarm** as the thing the agent is trying to find. Converting the percentages in Table 5 back to counts gives two ways to read the result.

- **Recall.** Of the 22 false alarms, the agent recognised 21. One unnecessary warning stayed in the queue.
- **Precision.** Of the 22 warnings the agent wanted to dismiss, 21 were false alarms. One genuine finding went into the discard pile.

Both fractions happen to be 21 out of 22. The denominators count different sets of warnings. A reviewer who sees only what remains will still have to check 28 alerts, and the missing finding will be invisible.

## What did the extra turns buy?

With a single prompt, the same model recognised eight of the 22 false alarms. The authors also tried giving it the files the agent had consulted in successful runs. It still recognised eight. The files alone didn’t reproduce the gain. The result suggests that how the agent used them over several turns mattered here.

The sample is small enough that a single extra miss would move recall by about 4.5 percentage points. I’d want to know how stable the ranking is across projects. For a follow-up, I’d ask a second reviewer to audit a random sample of the proposed dismissals without seeing the agent’s verdict. I’d report the review time saved alongside the number of genuine findings that audit recovered.
