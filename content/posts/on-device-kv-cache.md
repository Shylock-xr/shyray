---
title: "An 8K context can cost 896 MiB on a phone"
description: "A memory estimate for Qwen3-0.6B, from the model’s attention heads to the space left for a reply."
publishDate: 2026-12-27
tags: [on-device, inference, kv-cache]
experiment: cache
seriesOrder: 2
---

A model loads on a phone and answers a short question. Then someone pastes a long document into the same app. The model file is exactly the same size. How much extra memory should the app expect to use?

I start with the part I can calculate from the model configuration. During generation, a transformer can retain the keys and values for earlier tokens so it can reuse them in attention. For a single sequence with full attention, every additional position adds a small amount of state in every layer. Those additions build up quickly.

## Read the right head count

The [Qwen3-0.6B configuration](https://huggingface.co/Qwen/Qwen3-0.6B/blob/main/config.json) lists 28 layers, 16 query heads, 8 key/value heads and a head dimension of 128. The two head counts are an easy place to make a factor-of-two mistake. The stored tensors use **eight** heads because multiple query heads share a set of keys and values.

For one sequence, assume a dense cache with two bytes per value, as in FP16. Count a key and a value for every cached position in every layer. This follows the [per-layer tensor layout in Transformers](https://huggingface.co/docs/transformers/en/cache_explanation).

```python
layers, kv_heads, head_dim = 28, 8, 128
bytes_per_token = 2 * layers * kv_heads * head_dim * 2

def cache_mib(tokens):
    return tokens * bytes_per_token / (1024 ** 2)

assert bytes_per_token == 112 * 1024
assert cache_mib(8192) == 896
```

That is **112 KiB per position**. The number describes cache payload only. It excludes weights, work buffers, allocator overhead and everything else the application keeps resident.

## Reserve space for the answer

Suppose a document, system message and chat template together occupy 6,144 tokens. The product needs room for up to 2,048 more. I would budget 8,192 positions before accepting that request.

| Capacity | FP16 KV payload |
| --- | ---: |
| 2,048 positions | 224 MiB |
| 6,144 positions | 672 MiB |
| 8,192 positions | 896 MiB |
| 16,384 positions | 1,792 MiB |

If the app has **700 MiB left for the cache** after other allocations and a safety margin, the simple model allows 6,400 positions. That leaves only 256 positions for a reply to the original prompt. To preserve the full answer budget I would need to get the formatted input down to 4,352 tokens, or change how the runtime stores the cache.

A four-bit weight file alone tells me very little about the cache format. I would check the runtime settings before changing the two-byte assumption.

## Check the estimate on the device

I would hold the model, backend, batch size and output length fixed, then compare requests whose inputs differ by 2,048 tokens. A dense, growing FP16 cache adds 224 MiB of logical state over that interval. The process memory graph may look quite different.

For instance, a [static cache can reserve capacity in advance](https://huggingface.co/docs/transformers/en/kv_cache). A flat memory trace during generation can mean the runtime already paid for those positions. I would record memory after load, after cache allocation, at the end of prompt processing and at peak generation. That gives each jump a plausible cause to test.

The next question is how long the user waits for that document to turn into an answer. [First-token latency and decode speed](/posts/first-token-latency/) tell different parts of that story.
