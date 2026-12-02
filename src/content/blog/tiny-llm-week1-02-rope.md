---
title: 'RoPE 的旋转'
publishDate: 2026-11-27
description: '用旋转把绝对位置变成相对位置：RoPE 的配对方式、rope_theta 与预计算表的向量化写法。'
tags:
  - Tiny LLM
  - RoPE
  - MLX
  - Notes
language: 'zh'
series: 'Tiny LLM'
seriesOrder: 2
---

```anime
jp: 『回転』は無限の力だ！それを信じろッ
zh: 「旋转」是无限的力量！相信它吧。
by: 杰洛·齐贝林 · 《JOJO 的奇妙冒险》第七部
tag: W1 · D2 — RoPE
```

本章范围：Day 2 的 RoPE——为什么旋转能带来相对位置，传统配对与"非传统"配对的区别，以及 38912 次切片赋值会撞上 Metal 资源上限时怎么改成广播外积。

<!-- 正文待写 -->
