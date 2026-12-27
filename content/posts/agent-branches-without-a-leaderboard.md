---
title: "Could a coding agent merge ideas before running a benchmark?"
description: "ELITE lets several edits grow from the same codebase, then combines compatible ideas without scoring each branch on tasks."
tags: ["rsi", "agents", "coding"]
publishDate: 2026-12-27
seriesOrder: 19
---

Explore-then-Integrate, or ELITE, takes a familiar problem from software development into recursive self-improvement. Imagine two branches of a coding agent. One keeps better notes on failed tests. The other changes when the agent reads those notes. Choosing just one branch might miss the point of both.

## A generation built from several branches

ELITE starts each proposal from the same parent program. Once the independent implementations exist, the agent inspects them for overlap, conflicts and complementary mechanisms. It then implements a compatible combination in a single descendant.

The distinction between kinds of evaluation matters here. Deterministic checks inside the loop establish whether the software is structurally and operationally valid. Results and execution histories from running candidate agents on downstream tasks stay outside that process.

## Where the score comes back in

With DeepSeek-V4-Flash, ELITE raised the solve rate from 60.0% to 85.6% on a 60-task subset of SWE-bench Pro. That endpoint says little about whether each intermediate merge helped.

An interesting audit would archive every generation before revealing any benchmark results. Once the final agent is frozen, run the whole family on fresh issues. A temporary decline followed by a large gain would give us a reason to inspect which changes needed one another.
