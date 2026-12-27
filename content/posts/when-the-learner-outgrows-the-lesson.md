---
title: "Can an agent outgrow its own training tips?"
description: "SCALE scores a lesson by how it changes the learner’s future behavior. Its value can shift as that learner improves."
tags: ["rsi", "agents", "learning"]
publishDate: 2026-12-27
seriesOrder: 7
---

SCALE tackles an awkward consequence of learning from experience. A reminder to inspect a dataset before writing a query could rescue a beginner. Once the agent checks the schema by habit, the same reminder has little left to teach.

## Where a skill moves the learner

A training run gives us a collection of action sequences. Imagine making a second collection by giving extra weight to the sequences that earned higher rewards. This becomes a picture of where we want the agent to move.

SCALE learns to predict how a proposed skill would shift the distribution of those sequences. It uses a measure called Wasserstein distance to assess how close the result comes to the target. As the policy changes, the process for extracting lessons learns alongside it.

## What extra practice buys

On EdgeBench, the paper reports a scientific category score of 19.6 for the 397B version after two hours and 38.3 after twelve. That comparison also changes the interaction budget, so it leaves the specific contribution of skill selection open.

A revealing follow-up would give an early and a late checkpoint the same tip, with equal practice time. Test both again after removing the tip. Which one still checks the schema?
