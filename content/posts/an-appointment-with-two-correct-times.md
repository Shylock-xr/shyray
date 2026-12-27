---
title: "The appointment moved. Which time should an agent remember?"
description: "An old message and a current calendar can both be correct. R²-MobileMemory tests when an agent needs to consult each."
tags: ["agents", "memory", "evaluation"]
publishDate: 2026-12-27
seriesOrder: 16
---

R²-MobileMemory makes room for a question that a perfectly up-to-date calendar can get wrong. If a meeting moved from noon to three, how much later will it start than first planned? The current event may have lost the original time. An old conversation may have missed the change.

## Give the calendar a past

The benchmark separates an agent’s stored experience from the state of the apps it can search today. It includes 513 tasks set in ten bilingual mobile environments, each with a year of simulated history.

Qwen3.8-Max completed 56.3% of tasks with both information sources available. Success fell to 29.2% without persistent memory and 18.1% without device search. The size of each drop depends on the mix of questions in this benchmark.

## How many records make an answer?

One especially useful finding is that difficulty tracked the number of records needed more closely than their age. An old fact can be easy to find. Three facts from yesterday can be hard to assemble.

Try varying those two dimensions independently in a calendar demo. Move an appointment once, then several times. Ask for the total delay and each intermediate change separately. Score whether the agent found each required record before judging its arithmetic.
