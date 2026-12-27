---
title: "What belongs next to a benchmark number?"
description: "A short checklist for reading results tables and recording the conditions behind a comparison."
publishDate: 2026-11-28
tags: [evaluation, research]
---

Two tools finish the same task in 8 and 12 seconds. Before calling the first one faster, check where each timer starts.

## Draw the boundary

One timer may start after loading the model, while another includes loading. Try describing the measured interval with two events. For example, start when the request enters the queue and stop when the response is complete.

## Save the conditions

- Which input and software version did each run use?
- Did the measurement include setup and retries?
- Was the cache warm, cold or unknown?
- How many runs contributed to the reported number?
- What happened to failed runs?

If a paper leaves a condition unspecified, record it as unknown. That gives you a concrete question to revisit when you read the implementation.
