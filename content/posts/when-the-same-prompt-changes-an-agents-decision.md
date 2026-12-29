---
title: "When does a different reply change an on-device agent’s decision?"
description: "A monitoring agent changed its reply 86 times on a second run. Only four recommendations changed. An experiment in NDGuard helps explain the gap."
tags: ["on-device", "inference", "agents", "reproducibility"]
publishDate: 2026-12-29T11:05:38Z
seriesOrder: 2
---

Imagine replaying a day of sensor readings through an agent that recommends what to check next. You hold the inputs fixed and tell the model to pick the most likely token at every step. On the second run, the agent gives a different recommendation. Where would you start looking?

In the NDGuard preprint, Shubham Gupta and colleagues counted disagreements at several points in that process. They replayed 18 episodes of synthetic boiler data twice on a Snapdragon 8 Gen 3 development board. With the default settings of the llama.cpp Hexagon backend, the model’s reply changed at 86 of 3,560 time steps. The recommended action changed at just four of those steps.

## How a reply reaches the operator

Figure 14 shows a useful detail. Before the model gets a turn, ordinary code has already converted sensor readings into facts and scored several possible causes. The model can reorder those causes by citing facts. A check rejects references to facts that the program never produced.

Even a valid reply can move each score only so far. If the leading cause has a comfortable margin, a different ranking from the model may leave it in first place. A close call gives the model more influence. A separate calculation uses the sensor facts alone to determine the state of the plant. That output agreed across every pair of steps.

## What changed inside the chip?

The researchers had pinned the date in the chat template, disabled the prompt cache and used greedy decoding. Their experiments point to a timing problem during prompt processing. Threads that prepare data for the matrix unit or copy its results may read a block too soon. Instrumenting those reads changed the timing enough to hide the suspected race.

The authors tried assigning the vector work around those matrix operations to one thread. In a separate comparison over 3,560 steps, the default settings produced 81 disagreements. The single-thread change brought that count to zero. Short prompts took about 6% longer on the 8 Gen 3. The team tested one board of that generation, so I’d measure the cost again on the target phone.

## A replay worth keeping

I’d save the score gap between the two leading causes before each model call. Then I’d replay the same inputs on a warm device and group the results by that gap. How often does a different reply change the recommendation in a close contest? And how often is the new recommendation right?
