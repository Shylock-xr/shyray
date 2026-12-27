---
title: "Can learning to build features make an agent worse at writing tests?"
description: "A coding agent can forget with its model weights frozen. The conflict may live in how its instructions define a good test."
tags: ["rsi", "agents", "coding", "learning"]
publishDate: 2026-12-27
seriesOrder: 25
---

*Can Coding Agents Sustain Continual Evolution without Forgetting?* follows a coding assistant as it changes jobs. First it learns to write tests that expose bugs. Later it learns to implement features. What happens when someone asks for a regression test again?

## A useful failure

Suppose an assistant writes a test against a faulty implementation. Seeing the test fail for exactly the expected reason is valuable evidence. A feature developer has a different stopping condition. The change should make the relevant checks pass. A shared instruction about when to stop could easily favor one job.

The paper studies two methods for editing the software around a model, across six ordered pairs of software engineering datasets. In one Meta-Harness run, performance on the study’s SWT-Bench tasks reached 100% and fell to 62% after further adaptation on FeatureBench.

## Reverse the order

Reviewing more than 520 trajectories, the authors identify conflicts in verification, workflow and budget allocation. The size of the decline varies with the direction of transfer.

For a smaller experiment, preserve the assistant’s instructions after each stage and reverse the order of the two jobs. Compare the first command it runs to verify a change. That may reveal a conflict before the final scores do.
