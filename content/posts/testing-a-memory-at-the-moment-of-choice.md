---
title: "Would this memory have changed the next move?"
description: "Anchor replays a single decision with and without a proposed memory. Even a convincing lesson can have little effect."
tags: ["rsi", "agents", "memory"]
publishDate: 2026-12-27
seriesOrder: 22
---

Anchor gives a proposed memory a small audition. Go back to the moment that inspired the lesson, restore the context and ask what the agent would do next. Now add the lesson and ask again.

The trick is deciding what counts as a good change. An agent searching for a mug might open the right cupboard, find the mug and later put it in the wrong place. A blanket warning about the failed episode could discourage a perfectly useful first move.

## Which action got more likely?

The researchers identify consequential decisions in a trajectory and compare the distribution of actions with and without each candidate memory. Most candidates barely move it. Anchor checks both the size of the shift and whether it encourages a useful choice or suppresses a harmful one. The model weights stay frozen.

## A smaller library can still help

On ALFWorld with Qwen3.5-27B, Anchor kept fewer memory cards than unfiltered storage. The paper also reports gains on held-out ALFWorld and WebShop tasks. A local replay alone cannot establish that a lesson travels well.

One further test would swap the mug for a plate kept elsewhere. Does the agent remember how to investigate storage, or simply open that same cupboard again?
