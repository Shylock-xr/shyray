---
title: "Why does navigation stall every eighth decision?"
description: "ResetGuard prepares the predictable part of a vision-language prompt while a navigation agent is still moving."
tags: ["on-device", "inference", "vlm", "robotics"]
publishDate: 2026-12-27T05:24:21Z
seriesOrder: 49
---

ResetGuard tackles a pause that arrives on a schedule. In the default StreamVLN setup, a navigation agent chooses up to four actions at a time. Every 32 steps it rebuilds the prompt around eight frames from its journey. That makes every eighth decision unusually expensive, even when the current view is easy to interpret.

Consider the first reset. The camera has already supplied the frames from steps 0, 4, 8 and so on through 28. Only the view at step 32 is new. How much of the next decision could the agent prepare before it gets there?

## Save the frame, then prepare its new position

A frame can occupy a different place in the rebuilt prompt. Simply copying its old language model cache could put it in the wrong context. ResetGuard’s Exact mode saves the visual features before the language model applies position information. The system looks them up by episode and step.

Early mode goes further. As frames arrive, it prepares the first 1,536 tokens of the upcoming prompt in three chunks. A separate cache holds that work until the reset request arrives. If the prepared prefix is incomplete or the request differs from the plan, the system falls back to Exact.

## The bill for the other seven decisions

Seungtae Hong and colleagues replayed six recorded video sequences using the StreamVLN benchmark checkpoint with an eight-bit decoder on a Jetson AGX Orin. Across 67 resets, the mean request round trip fell from 2,103 milliseconds with full recomputation to 507.4 with Early. Each ordinary turn took an extra 27.2 milliseconds on average. Counting one reset and seven ordinary turns, the estimated cycle still shrank by 28.7%.

A separate experiment paired the device with the Habitat simulator. Across 88 episodes with requests served in order and the last motion repeated when actions ran out, the share of completed responses missing an 800-millisecond deadline fell from 55.4% to 4.1%. Early reached the goal successfully in 16 episodes against 10 for full recomputation. The paired test was inconclusive at p = 0.1796.

A useful replication would gradually shorten the gaps between requests. Record both the fraction of prepared prefixes ready on time and the longest wait during each cycle. A quick reset matters less if the delay simply moves to the preceding turn.
