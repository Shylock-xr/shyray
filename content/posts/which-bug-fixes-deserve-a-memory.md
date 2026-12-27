---
title: "Which bug fixes deserve a place in memory?"
description: "S-Code follows a failed check through a repair and a passing rerun, then asks who else can benefit from the lesson."
tags: ["rsi", "agents", "memory", "coding"]
publishDate: 2026-12-27
seriesOrder: 12
---

S-Code starts a memory with a small event that many programmers already produce. A check fails, an edit lands, and the check passes. That sequence gives a future coding agent something specific to look for when the same error returns.

## From one session to a team

The system distills the repair into a short candidate called an Experience. Approval makes it available to later sessions. Sharing a published Skill with other agents requires qualifying results from two evaluators other than its publisher. All this happens while the model weights and agent code stay fixed.

The authors also built a memory of summaries from the very same runs. That comparison helps isolate the value of how the experience gets recorded.

## How far does a repair travel?

On recurring coding and terminal tasks, Experiences improved success over an agent without memory by 10.6 and 12.0 percentage points at two different call budgets. They also beat the summaries at both budgets. The advantage shrank on adapted subsets of nine public benchmarks.

Before saving a fix, try writing down the observation that would rule it out. A missing module might mean a dependency was never installed. It might also mean the test runner used the wrong environment. The first check should distinguish those possibilities.
