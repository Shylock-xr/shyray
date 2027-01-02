---
title: "The assistant said it updated the draft. Did it?"
description: "A small agent passed a release test on an M4 Pro laptop while missing every draft update. The breakdown by request type explains how it passed."
tags: ["on-device", "agents", "inference", "distillation"]
publishDate: 2027-01-02T03:48:51Z
seriesOrder: 2
---

Ask a local assistant to update a draft email. It replies that the job is done. You open the draft and find the old text.

In one experiment in the Assayer preprint, the assistant failed every draft update. It also passed the researchers’ overall release checks. Both results make sense once you count the requests in the test.

## What ran on the laptop

Agastya Seth, Yash Tomar and Sehej Jain tested agents in simulated inboxes and calendars. They ran inference through llama.cpp on a MacBook Pro with an M4 Pro chip and 24 GiB of unified memory. Training the smaller models took place on cloud GPUs.

Assayer tries changes to the model, prompts, reasoning budget and tool workflow. It selects a candidate on training scenarios, then compares that build with a reference on fresh ones. A grader checks the resulting mailbox and calendar. A separate rule guards against prohibited changes.

Those checks answer different questions. An assistant that leaves an email untouched can fail the task without making a single unauthorized change.

## Reconstructing the 81% score

For the ninth release test, the researchers withheld three of twelve request types while distilling a Qwen3.5-0.8B student. They evaluated 100 fresh scenarios three times each. Section 5.5 and Appendix E give enough information to reconstruct the totals.

| Request types | Successful attempts | Success rate |
| --- | ---: | ---: |
| Included in training | 228 of 228 | 100% |
| Withheld from training | 15 of 72 | 20.8% |
| All requests | 243 of 300 | 81% |

Every success on the withheld types came from composing two drafts. Updating an existing draft and completing a request that required three separate changes each went zero for 24.

The smaller model beat the stage-wise Qwen3-4B reference by 16 percentage points overall. Its median latency, averaged over the repetitions, was **4.4 seconds**, just 24% of the reference time. That measure includes failed attempts. The student made no prohibited changes. On the withheld types alone, the reference scored 72.2%.

## A release check I’d add

For each request type, I’d time how long it takes to reach the requested state, including any retry after an incorrect completion message. I’d report the fraction that never gets there alongside the timings.

One laptop and a set of generated tasks tell us little about someone else’s inbox. But the arithmetic gives a practical reason to keep the breakdown. Someone who spends the morning revising drafts will experience a very different assistant from the one described by the overall score.
