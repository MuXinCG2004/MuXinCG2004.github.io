---
title: 'Tiny LLM W1 · 07 采样：temperature、top-k、top-p'
publishDate: 2026-11-27
description: '从一个分布里选一个 token：温度缩放、top-k 截断、top-p 核采样与可复现的种子，把 Week 1 收尾并交棒给 KV 缓存。'
tags:
  - Tiny LLM
  - Sampling
  - MLX
  - Notes
language: 'zh'
series: 'Tiny LLM'
seriesOrder: 7
---

```anime
jp: これがシュタインズ・ゲートの選択だよ
zh: 这就是命运石之门的选择。
by: 冈部伦太郎 · 《命运石之门》
tag: W1 · D7 — Sampling
```

本章范围：Day 7 的 `make_sampler`——复制输入再掩码、top-p 里跨越阈值的那个 token、`mx.random.categorical`，以及为 Week 2 的 Metal 扩展做好准备。

<!-- 正文待写 -->
