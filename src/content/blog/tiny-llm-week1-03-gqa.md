---
title: 'Tiny LLM W1 · 03 GQA：分组查询注意力'
publishDate: 2026-11-27
description: '16 个 Q 头共享 4 个 KV 头：GQA 如何省下 KV 缓存显存，以及分组广播时最容易写错的 axis。'
tags:
  - Tiny LLM
  - GQA
  - MLX
  - Notes
language: 'zh'
series: 'Tiny LLM'
seriesOrder: 3
---

```anime
jp: 繋いでさえいれば、きっとエースが決めてくれる
zh: 只要我一直把球接起来，王牌就一定会得分。
by: 西谷夕 · 《排球少年》
tag: W1 · D3 — GQA
```

本章范围：Day 3 的 GQA——少数 KV 头服务多数 Q 头，repeat/repeat_kv 的成本，以及带因果掩码的 grouped SDPA。

<!-- 正文待写 -->
