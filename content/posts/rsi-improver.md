---
title: "Did the agent get better at improving itself?"
description: "A new agent fixes seven tasks. Its predecessor fixes four. Give both the same number of attempts and the ranking flips."
publishDate: 2026-12-27
tags: [rsi, agents, evaluation]
experiment: rsi
seriesOrder: 1
---

A coding agent edits its own patch generator. The new version runs a test before it proposes a change, reads the failure, and tries a different edit if the first attempt fails. On the next batch of problems it fixes seven programs. Its predecessor fixed four.

That sounds like a good result for recursive self-improvement (RSI). One detail bothers me. The old generator got one attempt per program. The new one got four.

## What actually changed?

I use three separate questions when I read a self-improvement paper.

1. **Did the output improve?** A patch makes one program pass its tests.
2. **Did the improver change?** The agent edits the procedure it will use to generate future patches. A fresh run starts with that edit in place.
3. **Does the edited procedure produce better successors?** Give both procedures the same starting agents, the same resources and fresh problems. Compare the descendants they produce.

The distinction matters even if the underlying language model stays frozen. In [Self-Taught Optimizer (STOP)](https://arxiv.org/abs/2310.02304), an improver rewrites the program that orchestrates calls to a language model. The authors are explicit about which part changes. The [Darwin Gödel Machine](https://arxiv.org/abs/2505.22954) keeps an archive of coding agents, so subsequent modifications can branch from different ancestors. In that setting I would also want to know which parent each branch started from.

## Replay the same twelve tasks

The example above uses **illustrative data**. Each letter identifies one broken program. A letter counts once if any candidate within the budget passes an independent test suite. The first attempt is included in the four-attempt run.

| Attempts per task | Original | Edited |
| --- | --- | --- |
| One | A B C D | A B C E I |
| Four | A B C D E F G H | A B C D E I J |

At one attempt, the edit takes the lead by one task. At four, it falls behind by one. Even that second comparison loses useful information. The edited version gains I and J while losing F, G and H. If those losses all come from the same class of input, I have a clue about which change to investigate.

```python
old = set("ABCDEFGH")
new = set("ABCDEIJ")

print("Gained", sorted(new - old))  # I, J
print("Lost", sorted(old - new))    # F, G, H
print("Shared", len(old & new))     # 5
```

Matching attempts is a first control. A generator that reads a long test trace on every attempt can still spend substantially more time and tokens. For a product with a deadline, I would repeat this comparison under the same elapsed-time limit and report the timeout count.

## The next experiment I would trust

Freeze two copies of the same starting agent. Let the original and edited improvers each produce a successor from one copy. Use development tasks to select the successors, then freeze them before opening the evaluation set. Keep the scorer and tests outside the editable code. Evaluate both successors on the same unseen tasks and repeat across several starting agents and random seeds.

I would keep a third branch that spends the same budget searching for patches with the original improver fixed. It answers a useful question about whether spending that budget on self-edits pays off.

Twelve tasks give me a debugging exercise. A claim about sustained improvement needs the next generation too. I want to see whether a successor can carry the change forward and produce another useful edit after the original examples disappear.

The same accounting problem turns up in [speculative decoding](/posts/speculative-decoding-cost/). Generating more candidates can raise the number accepted in a round while making each useful result more expensive.
