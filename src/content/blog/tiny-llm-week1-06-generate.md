---
title: 'Tiny LLM W1 · 06 生成：prefill 与 decode'
publishDate: 2026-11-27
description: 'prefill 一次读完整段 prompt，decode 一个 token 一个 token 往外吐：log-prob、EOS、max_tokens 与流式 detokenizer。'
tags:
  - Tiny LLM
  - Generation
  - MLX
  - Notes
language: 'zh'
series: 'Tiny LLM'
seriesOrder: 6
---

```anime
jp: 走るの好きか？
zh: 你喜欢跑步吗？
by: 清濑灰二 · 《强风吹拂》
tag: W1 · D6 — Generate
```

本章范围：Day 6 的 `simple_generate`——贪心解码、log-sum-exp、流式输出的尾巴，以及为什么 prompt 里的 EOS 不算结束。

<!-- 正文待写 -->
