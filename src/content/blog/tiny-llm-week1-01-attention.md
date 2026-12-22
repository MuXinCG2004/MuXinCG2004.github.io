---
title: 'Tiny LLM W1 · 01 注意力：SDPA 与多头自注意力'
publishDate: 2026-11-27
description: '实现缩放点积注意力、Linear 与简单多头注意力，弄清 QK^T 的形状、因果掩码与 softmax 轴。'
tags:
  - Tiny LLM
  - Attention
  - MLX
  - Notes
language: 'zh'
series: 'Tiny LLM'
seriesOrder: 1
---

```anime
jp: 君の鍵はもう銀の錠に差し込まれている。あとは開けるだけさ
zh: 你的钥匙已经插进银色的锁孔，剩下的只是把它打开。
by: 艾利亚斯·恩滋华斯 · 《魔法使的新娘》
tag: W1 · D1 — Attention
```

## Transformer架构

由于我们想要搭建一个小型的LLM，对Transformer架构产生一些理解是必要的。因此我将从头来讲一下transformer架构以便后续能够更好的引入任务


### 编码模型

Transformer一个重要的部分就是编码模型，其负责将我们单词转换为数值，被我们称为"特征向量"或者说"特征张量"。一个有名的纯编码器架构是BERT。

```mermaid title="编码器：把词元映射成特征向量"
flowchart LR
  T["token 序列<br/>我 吃 苹果"] --> E["编码器<br/>（如 BERT）"]
  P["位置信息"] --> E
  E --> V["特征向量矩阵<br/>(L, D)"]
```

由上图所示，我们输入的每一个词汇通过编码器转为一个特征向量，这个特征向量可能包含词元本身的信息以及其位置信息，所以可以将其看作一个词元以及其位置信息的元组对于向量的映射，该向量的维度由编码器的架构进行定义。


### 解码模型

### Seq2Seq模型


## 缩放点积注意力

我们的Task1是进行实现一个缩放点积注意力，有了对于之前课程的学习，我们对于缩放点积注意力已经有了一定的认识，我们首先写出公式

$$
\mathrm{Attention}(Q,K,V) = \mathrm{softmax}\left(\frac{QK^{\top}}{\sqrt{d_k}} + M\right)V
$$

这里$\frac{1}{\sqrt{d_k}}$是默认的缩放因子。调用方可以提供不同的缩放因子

我们需要理解这个公式，为什么

```mermaid title="公式的五步：每一步在解决什么"
flowchart TB
  S1["① QKᵀ<br/>两两匹配分"] --> S2["② × 1/√d_k<br/>把分数的方差压回 1"]
  S2 --> S3["③ + M<br/>不许看的位置打成 -∞"]
  S3 --> S4["④ softmax(-1)<br/>每行变成和为 1 的比例"]
  S4 --> S5["⑤ × V<br/>按比例混合 value"]
```


由于仓库中已经实现了`softmax`辅助函数。我们可以直接使用。因此，这次实验我们要做的工作只有简单的四则运算和转置即可。我们可以使用`mx.matmul`和`mx.add`以及`mx.swapaxes`即可，具体流程图如下

```mermaid
flowchart LR
  Q["q (N,L,E)<br/>linear + reshape + swapaxes"] --> QH["q (N,H,L,D)"]
  K["k (N,S,E)<br/>同上"] --> KH["k (N,H,S,D)"]
  QH --> QK["q @ kᵀ (N,H,L,S)"]
  KH --> QK
  QK --> M["+ mask"]
  M --> S["softmax(-1)"]
  S --> O["@ v (N,H,S,D) → (N,H,L,D)"]
  O --> R["swapaxes + reshape (N,L,E)"]
```

`mx.matmul(a, b)`和Numpy一致:将后两维当做矩阵，前面的维度按广播处理。所以`(N, L, H, D) @ (D, S)`会直接得到`(N, L, H, S)`，不需要我们再手动for循环遍历所有batch和head。同时，我们可以知道`a @ b`在mlx中完全和`mx.matmul(a, b)`等价

`mx.add`和运算符`+`一样

然后说一下

```mermaid title="mask 只在给定的时候介入，且必须发生在 softmax 之前"
flowchart LR
  S["scores<br/>(N, L, H, H)"] --> D{"mask 是否给定？"}
  D -- 是 --> A["scores + mask<br/>被屏蔽处 = -∞"]
  D -- 否 --> B["scores 保持不变"]
  A --> SM["softmax(-1)"]
  B --> SM
  SM --> R["被屏蔽位置的权重 = 0"]
```


最后，根据要求，我们可以首先根据query的shape来获取$d_k$用于之后的scale，然后，我们可以将key最后两维反转，然后和query做matmul操作，如果此时我们没有给定scale，那么我们会将$1 / \sqrt{d_k}$作为我们的scale。之后，我们检测mask是否已经给定，如果给定则将之前的结果和mask进行add操作，如果没有给定那么可以不用管他。最后，使用softmax操作。

因此，经过以上的原理和，我们最后可以编写代码如下

```python

def scaled_dot_product_attention_simple(
    query: mx.array,
    key: mx.array,
    value: mx.array,
    scale: float | None = None,
    mask: mx.array | None = None,
) -> mx.array:
    d_k = query.shape[-1]
    ans = mx.matmul(query, mx.swapaxes(key, -2, -1))
    if scale is None:
        scale = 1.0 / math.sqrt(d_k)
    ans = mx.multiply(ans, scale)
    if mask is not None:
        ans = mx.add(ans, mask)
    ans = softmax(ans, axis=-1)
    ans = mx.matmul(ans, value)
    return ans
```

## 多头注意力
