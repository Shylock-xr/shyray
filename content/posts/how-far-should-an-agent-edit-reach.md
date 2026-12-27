---
title: "How far should a new instruction reach?"
description: "A useful prompt edit can reach tasks that the agent has never seen. Four changing task streams reveal the cost of that reach."
tags: ["rsi", "agents", "learning", "memory"]
publishDate: 2026-12-27
seriesOrder: 32
---

*Are Self-Evolving Agents Continual Learners?* asks how much of an assistant should change after one good lesson. A note in a searchable library has to be retrieved before it matters. A line in the system prompt can affect the very next request, whatever its subject.

## Three places to put a lesson

The study compares ReasoningBank, which retrieves memories, with GEPA, which can rewrite a strategy section in the prompt. Meta-Harness has broader access to change instructions, files and controller code.

The authors built four streams of tasks from BIRD, BFCL and ScienceWorld. A stream might switch topics, change how tools are used, move into a different environment or combine these shifts. Overall scores improved in most settings. Methods that adapted more readily to the current group of tasks also tended to be less stable across groups.

## Look ahead as well as back

An obvious sign of forgetting would be yesterday’s query failing today. A subtler possibility is that a rule learned today already interferes with tomorrow’s unfamiliar database.

Try keeping two short sets of queries in reserve. One belongs to a familiar schema and the other to an unseen schema. Score both before and after each prompt edit without showing the results to the editor. Which set moves first?
