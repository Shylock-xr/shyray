---
title: "Run Ledger"
description: "Change the outcome of a run and see how retries affect two ways of measuring success."
stack: [Python, Interactive demo]
order: 1
---

## Reproduce the initial results in Python

Save the snippet as `ledger.py` and run `python ledger.py`. It uses a tiny dataset embedded in the script and requires no third-party packages.

```python
planned = {"A", "B", "C", "D"}
attempts = [("A", True), ("B", False), ("B", True), ("C", False)]

seen = {job for job, _ in attempts}
completed = {job for job, ok in attempts if ok}

print("Completed:", sorted(planned & completed))
print("Attempted but unfinished:", sorted((planned & seen) - completed))
print("Never started:", sorted(planned - seen))
```

## Expected output

```text
Completed: ['A', 'B']
Attempted but unfinished: ['C']
Never started: ['D']
```

D is visible only because the plan lists it. An analysis of the attempts alone would have missed that job entirely.

[Read the article about retries](/posts/retry-metrics/).
