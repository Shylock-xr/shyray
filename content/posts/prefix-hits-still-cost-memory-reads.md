---
title: "Why can a prefix cache hit still be expensive?"
description: "TileKV follows the bytes behind a cache hit and shows how repeated reads can slow down a busy CPU inference server."
tags: ["inference", "kv-cache", "serving"]
publishDate: 2026-12-27
seriesOrder: 11
---

TileKV asks what happens after a CPU server finds an entire document in its prefix cache. Reusing the document saves the work of encoding it again. Attention still needs to read the keys and values, potentially several times for the same request.

## Follow a single read

Consider a batch of questions about a long handbook. A cache dashboard might show a perfect hit rate. It says little about how many times separate pieces of the attention computation will fetch the same bytes.

TileKV arranges those computations to share reads. It also stores keys and values in an eight-bit integer format that the Intel AMX matrix engine can multiply directly. This detail matters because converting data on every read can eat into the savings from moving fewer bytes.

## Count work that meets the deadline

The scheduler estimates read time when assembling a step, protecting the interval between generated tokens. On LooGLE, TileKV achieved 48.3× the goodput of vLLM on Intel AMX, largely because twice as many tokens fit and fewer documents needed recomputation. Goodput counts work meeting the service objective. With all documents cached, the gain ranged from 1.85× at 4K to 4.12× at 16K.

Try holding the hit rate steady while increasing the handbook length. Track memory traffic, token intervals and the fraction of requests meeting the objective together.
