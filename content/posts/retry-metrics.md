---
title: "When a retry changes your success rate"
description: "Three jobs, four attempts and two different answers. A small example of how to choose the denominator in an evaluation."
publishDate: 2026-12-18
tags: [evaluation, python]
---

Imagine a queue with three jobs. A finishes on its first attempt. B fails once and then finishes. C fails and stays unfinished. What success rate should the dashboard show?

## Start with the question

For the person waiting for results, two of three jobs finished. For the person budgeting compute, two of four attempts produced a successful result. Both numbers are useful. They answer different questions.

| Job | Attempt 1 | Attempt 2 |
| --- | --- | --- |
| A | pass | — |
| B | fail | pass |
| C | fail | — |

A third useful measure is first-attempt success. Only A passed on its first try, so the first-attempt rate is one third. Reporting the final rate alone would hide how much the retry helped.

## Keep an identifier across retries

Give each job a stable ID. Keep every attempt in the log, then choose a grouping when reading it.

```python
rows = [("A", True), ("B", False), ("B", True), ("C", False)]
jobs = {job for job, _ in rows}
finished = {job for job, passed in rows if passed}
print(f"Jobs completed: {len(finished)}/{len(jobs)}")
print(f"Attempts passed: {sum(ok for _, ok in rows)}/{len(rows)}")
```

This example assumes the log contains at least one entry for each planned job. If some jobs never start, use the original job list to count planned work. The log alone cannot tell you what it is missing.

## Report the policy

A useful caption for this example is “Two of three jobs finished in four attempts, with at most one retry per job.” That gives a reader enough information to interpret the result.

The [Run Ledger project](/projects/run-ledger/) shows the same calculation with a list of planned jobs.
