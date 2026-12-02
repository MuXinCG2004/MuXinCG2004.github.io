---
title: 'Assignment 1：从 BPE 分词器到 Transformer'
publishDate: 2026-06-05
description: 'CS336 Assignment 1: implement a BPE tokenizer, the Transformer architecture (RMSNorm, RoPE, SwiGLU), and AdamW from scratch, then train on TinyStories.'
tags:
  - Language Models
  - CS336
  - Transformer
  - Tokenization
  - Notes
language: 'zh'
series: 'CS336 Language Modeling from Scratch'
seriesOrder: 1
abstract: '这份作业用 PyTorch 的基础算子实现 BPE 分词器、Transformer 和 AdamW。读完合并规则后，可以用交互演示逐步检查相邻 token 对的计数，再看各组件如何接入训练循环。'
summary: '只用 PyTorch primitives 手写 BPE 分词器、RMSNorm/RoPE/SwiGLU 与 AdamW，拼出可在 TinyStories 上训练收敛的 decoder-only 模型。'
---

## 作业目标 {#概述}

Assignment 1 的目标是**只用 PyTorch primitives 从零搭起一个完整的语言模型**，从字节流到 token，从 token 到 Transformer，再到能够训练收敛的训练循环。[^assignment]

- 限制：不能用 `torch.nn.Transformer`，甚至不能用 `torch.nn.Linear`
- 产出：一个可在 TinyStories / OpenWebText 上训练的 LM
- 关注点：理解每个组件**为什么这样设计**，以及它的计算/显存代价

## 实现 BPE 分词器 {#bpe-tokenizer}

先将文本编码为 UTF-8 字节。训练时统计相邻 token 对的频次，选出出现最频繁的一对并合并，再用更新后的序列重新计数。

CS336 的这一部分还需要处理 `special_tokens`。它们通常用来标记文档边界或特殊控制信号，不能被普通的 BPE 合并过程拆散。实现时需要保证特殊 token 的匹配优先级高于普通文本，并在编码和解码时保持可逆。可以用[图 1](#bpe-demo-title)逐步检查相邻 token 对的计数和合并。

<!-- bpe-demo -->

训练时可以先把相同的预分词序列合并计数。遍历一条序列时，每一对相邻 token 的计数增加这条序列的出现次数。

```python title="统计相邻 token 对"
from collections import Counter
from itertools import pairwise


def count_adjacent_pairs(piece_counts):
    counts = Counter()
    for symbols, frequency in piece_counts.items():
        for pair in pairwise(symbols):
            counts[pair] += frequency
    return counts
```

## 组装 Transformer {#transformer-架构}

逐个组件实现，组合成 decoder-only 的因果语言模型。[^transformer]

### Embedding

- token embedding(本课通常不使用可学习的绝对位置 embedding)

### RMSNorm

相比 LayerNorm 去掉了均值中心化，更省算力：

$$
\text{RMSNorm}(x) = \frac{x}{\sqrt{\frac{1}{d}\sum_{i=1}^{d} x_i^2 + \epsilon}} \cdot g
$$

### RoPE(旋转位置编码)

- 通过对 Q、K 做旋转，把相对位置信息注入注意力。[^rope]
- 为什么优于绝对位置编码

### 因果多头自注意力

$$
\text{Attention}(Q, K, V) = \text{softmax}\!\left(\frac{QK^\top}{\sqrt{d_k}} + M\right)V
$$

- 因果 mask $M$：防止看到未来 token
- 多头的拆分与拼接

### SwiGLU 前馈层

- Gated 激活：$\text{SwiGLU}(x) = (\text{SiLU}(xW_1) \odot xW_3)W_2$。[^glu]
- 为什么用门控、隐藏维度如何设置

## 训练循环 {#训练}

### 损失函数

- 交叉熵(cross-entropy)与困惑度(perplexity)的关系

### AdamW 优化器

从零实现时，需要将 weight decay 与梯度更新解耦。[^adamw]

AdamW 为每个参数维护一阶矩 $m_t$ 与二阶矩 $v_t$：

$$
m_t=\beta_1m_{t-1}+(1-\beta_1)g_t,\qquad
v_t=\beta_2v_{t-1}+(1-\beta_2)g_t^2.
$$

用偏置修正后的矩估计更新参数，并把 weight decay 从梯度更新中解耦：

$$
\theta_t=\theta_{t-1}-\alpha\frac{\hat m_t}{\sqrt{\hat v_t}+\epsilon}-\alpha\lambda\theta_{t-1}.
$$

这也是 AdamW 相比直接把 L2 正则项加到梯度上的关键区别。

### 学习率调度

- Warmup + cosine decay
- 梯度裁剪(gradient clipping)

### 数据加载与 checkpointing

- 内存映射(memmap)读取 token、按需采样 batch
- 保存/恢复模型与优化器状态

## 验证与观察 {#实验}

- **TinyStories**：小数据集，快速验证实现正确性
- **OpenWebText**：更接近真实规模
- 消融：学习率、batch size、架构超参对 loss 的影响

## 参考资料

[^assignment]: Stanford CS336. [Assignment 1: Basics](https://github.com/stanford-cs336/assignment1-basics).
[^transformer]: Vaswani et al. [*Attention Is All You Need*](https://arxiv.org/abs/1706.03762). 2017.
[^rope]: Su et al. [*RoFormer: Enhanced Transformer with Rotary Position Embedding*](https://arxiv.org/abs/2104.09864). 2021.
[^glu]: Shazeer. [*GLU Variants Improve Transformer*](https://arxiv.org/abs/2002.05202). 2020.
[^adamw]: Loshchilov and Hutter. [*Decoupled Weight Decay Regularization*](https://arxiv.org/abs/1711.05101). 2017.
