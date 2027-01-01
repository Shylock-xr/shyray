---
title: "Can an SSD help a three-bit model do better at math?"
description: "QUESO reads weight corrections while a Jetson computes the previous block. The four-bit baseline shows when that extra work is worth doing."
tags: ["on-device", "inference", "quantization", "storage"]
publishDate: 2027-01-01T04:52:11Z
seriesOrder: 2
---

Suppose a transformer block takes 7.28 milliseconds to run. At a sustained 4 GB/s, an SSD could deliver about 29 MB in that time. Leave a fifth of the window free for fluctuations and the budget falls to **23.3 MB**. What part of a language model would you spend it on?

In the worked example in the QUESO paper, the device already has the quantized model in memory. The SSD holds corrections for the rounding errors introduced when the weights were compressed. The trick is to fetch just enough of those corrections to help the next block.

## The next block sets the deadline

While the GPU works on one transformer block, a CPU thread reads corrections for the next one into a second buffer. The two buffers trade jobs as the model advances. The GPU adds the corrections as it unpacks the weights inside the matrix multiplication. A late read makes the next block wait.

The system has two limits to respect. The SSD has to finish in time, and the GPU needs enough spare memory bandwidth to read the extra values. Verifying several proposed tokens together gives the GPU more arithmetic to do per weight read. That can leave room for corrections. A table built from measurements on the device assigns each linear layer between zero and three extra bits.

## The four-bit alternative

Seong Hoon Seo and colleagues tested a Jetson Orin NX in its 25 W mode with a Samsung 980 Pro SSD. Table I reports five-shot GSM8K results for Llama 3.1 8B Instruct with SpinQuant and EAGLE-3 speculative decoding. They used temperature zero, capped generation at 256 tokens and sampled 50 queries per dataset for throughput.

| Configuration | Accuracy | Tokens per second |
| --- | ---: | ---: |
| 3 bits | 58.2% | 7.48 |
| 3 bits with QUESO | 72.5% | 7.46 |
| 4 bits | 73.8% | 7.85 |

The middle row recovers 14.3 percentage points while giving up 0.02 tokens per second. If the four-bit model fits comfortably, the last row has an advantage on both measures. The storage bill also matters. Keeping all the correction files on disk costs another 10.5 bits per weight.

## What happens during a file copy?

The timing margin depends on the rest of the device. Even with the same SSD model, the faster Jetson AGX Orin left time for an average of just half a correction bit per weight during decoding, down from one on the NX.

I’d repeat the NX test with a background file copy and log the slowest one percent of token intervals alongside SSD read times. A steady average could hide a pause that a person reading the answer would immediately notice.
