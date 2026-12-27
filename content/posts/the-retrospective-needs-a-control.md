---
title: "Did that new coding rule prevent any repeated work?"
description: "A review of 125 suggestions for a coding agent shows why it helps to check what would have happened without a change."
tags: ["rsi", "agents", "coding", "evaluation"]
publishDate: 2026-12-27
seriesOrder: 29
---

*How Do Coding-Agent Harnesses Self-Evolve?* starts at the end of a coding session. A retrospective asks the agent what it would change about its own tools or instructions. It turns out that getting suggestions is the easy part.

## Follow the suggestion into another issue

Claude Code worked on 30 SWE-bench Verified issues and produced 125 proposals. The researchers implemented 24 changes and evaluated 12 on later issues in the same repositories. Each comparison used fresh sessions with and without the change.

Think about a rule intended to stop the agent from repeating an expensive lint command. If the original agent would never have run the command twice on this issue, both sessions can look equally good. We have learned very little about prevention.

## Seven chances to see a difference

In seven comparisons, the control session actually encountered the targeted problem. Two changes eliminated the action, one reduced it and four showed no reduction. Some edits also created work on unrelated issues.

Those seven cases are too few to estimate a general success rate. They do suggest a useful habit for each retrospective. Write down when the old behavior should recur and what action you expect to disappear. Then count any extra work the new rule creates elsewhere.
