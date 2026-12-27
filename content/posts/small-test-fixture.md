---
title: "A three-row test for a data pipeline"
description: "One repeated key and one missing value can reveal two quiet assumptions in an aggregation."
publishDate: 2026-12-09
tags: [python, testing]
---

A compact test input can fit into a code review. Start with one ordinary row, repeat its key, then add a row whose score is missing.

```python
rows = [("blue", 3), ("blue", 5), ("green", None)]
```

## Write down the expected result

Suppose the specification asks for the average of observed scores by team, with missing averages left empty. Blue should have an average of 4. Green must appear, even though its score is absent.

```python
from collections import defaultdict
from statistics import mean

groups = defaultdict(list)
for team, value in rows:
    values = groups[team]
    if value is not None:
        values.append(value)

averages = {k: mean(v) if v else None for k, v in groups.items()}
assert averages == {"blue": 4, "green": None}
```

Moving the dictionary lookup inside the conditional would drop green. Replacing the list with a single value per key would keep only the last blue score. A reviewer can see both failure modes without downloading a dataset.
