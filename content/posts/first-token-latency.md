---
title: "When 50 tokens per second feels slower than 25"
description: "A short reply and a long explanation can favour different runtimes. In this example the crossover comes at 31 tokens."
publishDate: 2026-12-27
tags: [inference, on-device, latency]
experiment: latency
seriesOrder: 3
---

Imagine two builds of a writing assistant. One starts suggesting words almost immediately. The other pauses, then fills the screen twice as fast. Which one should ship?

For the button that suggests a title, I care about the time until I can read the whole line. For a long explanation, I might start reading while the model is still generating. A single tokens-per-second number leaves both decisions open.

## Put the clock at the user interface

I would start a monotonic clock when the application accepts the request, mark the first non-empty text that reaches the display, and stop at the last visible text. I would also keep timestamps from the inference engine. The gap between these two timelines can reveal buffering in the application.

At the token boundary, [NVIDIA’s benchmarking definitions](https://docs.nvidia.com/nim/benchmarking/llm/metrics) give a useful decomposition. Time to first token (TTFT) covers the wait for the first output. The remaining time spans **N − 1 intervals** for N output tokens. An empty event announcing the start of a stream contributes no token.

Here are two hypothetical traces with constant gaps, the same prompt and a fixed output length.

| Build | First token | Later tokens |
| --- | ---: | ---: |
| A | 240 ms | 40 ms apart |
| B | 840 ms | 20 ms apart |

Build B starts 600 ms behind. Each subsequent token saves 20 ms. It needs 30 intervals to catch up, so both finish token **31** at 1,440 ms.

## Change the length of the answer

For a 12-token title, A finishes in 680 ms and B takes 1,060 ms. For a 128-token explanation, A takes 5,320 ms while B takes 3,380 ms. The faster decoder saves almost two seconds on the longer reply. The reader still waits an extra 600 ms before seeing its first word in this simplified example.

```python
def finish_ms(first_ms, gap_ms, output_tokens):
    if output_tokens < 1:
        raise ValueError("Expected a non-empty reply")
    return first_ms + (output_tokens - 1) * gap_ms

assert finish_ms(240, 40, 31) == finish_ms(840, 20, 31) == 1440
```

A one-token reply has a completion time and zero inter-token intervals. I would leave its mean gap undefined. Writing zero into that column makes a collection of short answers look deceptively smooth.

## A phone benchmark I would actually use

I would keep a small set of title requests and a separate set of paragraph requests. For each input, save the exact formatted token count and use the same model, sampling settings and output cap on both builds. Record the actual number of output tokens too. A response that stops early can look very fast.

I would alternate the build order across runs, label cold starts separately, and report the median and the slow end of the distribution for each task. On a phone I would also record whether the device was charging and whether performance changed over a sustained run.

One last check matters for streaming. A UI callback can deliver several tokens at once. Counting callbacks as tokens would give the wrong decode rate. I would keep the engine token count alongside the gaps between visible updates. Those gaps are especially interesting when [speculative decoding emits several tokens in a round](/posts/speculative-decoding-cost/).
