---
title: "Five games to practice on, twenty to test the rewrite"
description: "An ARC-AGI-3 study tracks what survives when an agent revises its own software twice and meets unfamiliar games."
tags: ["rsi", "agents", "evaluation", "games"]
publishDate: 2026-12-27
seriesOrder: 31
---

*Can LLMs Improve Their Own Harness?* gives a model a programming job before it plays a single game. It has to build the software that will interpret observations, remember attempts and choose its next moves. After playing five development games, it gets two rounds of revision.

## Keep twenty games out of the conversation

The researchers evaluated every version on twenty additional ARC-AGI-3 games. Those results never guided the revisions. This separation makes it possible to ask how much of the apparent progress survives a change of puzzles.

Across 27 lines of development, the second revision gained an average of 8.42 points over the initial version on the practice games. The metric was Relative Human Action Efficiency, which relates the agent’s action use to human performance.

## How certain is the smaller gain?

The average gain on unseen games was 2.80 points. Its 95% bootstrap interval stretched from −1.44 to 7.35. The experiment leaves room for a useful improvement as well as no average benefit.

When comparing two versions of a game agent, keep the parent and its revisions together in each resample. Otherwise a particularly good starting program can look like several independent pieces of evidence for the editing strategy.
