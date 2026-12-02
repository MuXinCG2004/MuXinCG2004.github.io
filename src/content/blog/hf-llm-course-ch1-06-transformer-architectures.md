---
title: 'Hugging Face LLM Course 1.6：Transformer 架构'
publishDate: 2026-11-28
description: 'Hugging Face LLM 课程第 1 章第 6 节中文翻译：encoder-only、decoder-only、encoder-decoder 三种 Transformer 架构，以及 LSH、局部注意力与轴向位置编码。'
tags:
  - Hugging Face
  - LLM Course
  - Transformer
  - Translation
  - Notes
language: 'zh'
series: 'Hugging Face LLM Course'
seriesOrder: 6
---

> 本文是 [Hugging Face LLM Course](https://huggingface.co/learn/llm-course/chapter1/6) 第 1 章第 6 节的中文翻译，原文标题为 *Transformer Architectures*。

在前面的小节中，我们介绍了 Transformer 的总体架构，并看了这些模型如何解决各种任务。现在，我们进一步观察 Transformer 模型的三种主要架构变体，理解各自适合什么场景；然后再看这些架构如何应用到不同的语言任务中。

在这一节里，我们会深入这三种主要架构变体，弄清楚什么时候该用哪一种。

> [!TIP]
> 大多数 Transformer 模型都采用三种架构之一：仅编码器（encoder-only）、仅解码器（decoder-only）、编码器-解码器（encoder-decoder，也叫序列到序列）。理解这些差异，有助于你为具体任务选对模型。

## 仅编码器模型

> 视频讲解：[YouTube](https://www.youtube.com/watch?v=MUqNwgPjJvQ)

仅编码器模型只使用 Transformer 的编码器部分。在每一层，注意力都可以访问输入句子中的所有词。这类模型通常具有“双向”注意力，也被称为*自编码模型*（auto-encoding models）。

这类模型的预训练通常围绕“破坏句子再恢复”展开：例如随机遮住一些词，让模型找出或重建原句。

仅编码器模型最适合需要理解完整句子的任务，例如句子分类、命名实体识别（更广义地说是词分类）和抽取式问答。

> [!TIP]
> 正如我们在[《🤗 Transformers 能解决哪些任务》](https://huggingface.co/learn/llm-course/chapter1/5)中看到的，BERT 这类编码器模型之所以擅长理解文本，是因为它们可以同时从两个方向查看整个上下文。对于需要理解完整输入的任务，这一点非常关键。

这一家族的代表模型包括：

- [BERT](https://huggingface.co/docs/transformers/model_doc/bert)
- [DistilBERT](https://huggingface.co/docs/transformers/model_doc/distilbert)
- [ModernBERT](https://huggingface.co/docs/transformers/en/model_doc/modernbert)

## 仅解码器模型

> 视频讲解：[YouTube](https://www.youtube.com/watch?v=d_ixlCubqQw)

仅解码器模型只使用 Transformer 的解码器部分。在每一层，对于某个词，注意力只能访问句子中位于它之前的词。这类模型通常被称为*自回归模型*（auto-regressive models）。

这类模型的预训练通常是预测句子中的下一个词。

它们最适合文本生成任务。

> [!TIP]
> GPT 这类解码器模型通过逐个预测 token 来生成文本。正如我们在[《🤗 Transformers 能解决哪些任务》](https://huggingface.co/learn/llm-course/chapter1/5)中看到的，它们只能看到之前的 token，因此非常适合创意文本生成，但对于需要双向理解的任务就没那么理想。

这一家族的代表模型包括：

- [Hugging Face SmolLM 系列](https://huggingface.co/HuggingFaceTB/SmolLM2-1.7B-Instruct)
- [Meta 的 Llama 系列](https://huggingface.co/docs/transformers/en/model_doc/llama4)
- [Google 的 Gemma 系列](https://huggingface.co/docs/transformers/main/en/model_doc/gemma3)
- [DeepSeek 的 V3](https://huggingface.co/deepseek-ai/DeepSeek-V3)

### 现代大语言模型（LLM）

大多数现代大语言模型（LLM）采用仅解码器架构。过去几年，这些模型的规模和能力都急剧增长，最大的模型已经拥有数千亿参数。

现代 LLM 通常分两个阶段训练：

1. **预训练**：在大量文本上学习预测下一个 token。
2. **指令微调**：微调模型，使其遵循指令并生成有帮助的回答。

这种做法让模型能够在广泛的主题和任务上理解并生成接近人类的文本。

#### 现代 LLM 的关键能力

现代基于解码器的 LLM 展示了很强的能力：

| 能力 | 说明 | 例子 |
| --- | --- | --- |
| 文本生成 | 生成连贯且符合上下文的文本 | 写文章、故事或邮件 |
| 摘要 | 把长文档压缩成较短版本 | 为报告生成执行摘要 |
| 翻译 | 在语言之间转换文本 | 英译西 |
| 问答 | 回答事实性问题 | “法国的首都是哪里？” |
| 代码生成 | 编写或补全代码片段 | 根据描述生成函数 |
| 推理 | 一步步分析问题 | 解数学题或逻辑谜题 |
| 少样本学习 | 从提示中的少量例子学习 | 看两三个例子后对文本分类 |

你可以直接在浏览器里通过 Hub 上的模型页面试用基于解码器的 LLM。下面以经典的 [GPT-2](https://huggingface.co/openai-community/gpt2) 为例（OpenAI 最优秀的开源模型！）：

[在 Hugging Face 上查看 GPT-2 模型](https://huggingface.co/openai-community/gpt2)

## 序列到序列模型

> 视频讲解：[YouTube](https://www.youtube.com/watch?v=0_4KEb08xrE)

编码器-解码器模型（也叫*序列到序列模型*）同时使用 Transformer 的两部分。在每一层，编码器的注意力可以访问输入句子中的所有词，而解码器的注意力只能访问输入中位于当前词之前的词。

这类模型的预训练形式不固定，但通常也包含“恢复被破坏的句子”（例如遮住随机词）。T5 的预训练是把文本中随机的一段片段（span，可能包含多个词）替换成一个特殊的 mask token，然后让模型预测这个 mask 原本对应的文本。

编码器-解码器模型最适合根据给定输入生成新句子的任务，例如摘要、翻译或生成式问答。

> [!TIP]
> 正如我们在[《🤗 Transformers 能解决哪些任务》](https://huggingface.co/learn/llm-course/chapter1/5)中看到的，BART 和 T5 这类编码器-解码器模型结合了两种架构的优势：编码器对输入做深度双向理解，解码器生成合适的输出文本。因此，它们非常适合把一个序列转换成另一个序列的任务，比如翻译或摘要。

### 实际应用

序列到序列模型擅长在保留语义的前提下，把一种文本形式转换成另一种。一些实际应用包括：

| 应用 | 说明 | 示例模型 |
| --- | --- | --- |
| 机器翻译 | 在语言之间转换文本 | Marian、T5 |
| 文本摘要 | 为长文本生成简洁摘要 | BART、T5 |
| 数据到文本 | 把结构化数据转成自然语言 | T5 |
| 语法纠错 | 修正文本中的语法错误 | T5 |
| 问答 | 根据上下文生成答案 | BART、T5 |

下面是一个序列到序列机器翻译的交互式 demo：

[打开 Hugging Face Space 上的语音到语音翻译 demo](https://course-demos-speech-to-speech-translation.hf.space)

这一家族的代表模型包括：

- [BART](https://huggingface.co/docs/transformers/model_doc/bart)
- [mBART](https://huggingface.co/docs/transformers/model_doc/mbart)
- [Marian](https://huggingface.co/docs/transformers/model_doc/marian)
- [T5](https://huggingface.co/docs/transformers/model_doc/t5)

## 如何选择架构

面对具体的 NLP 任务，怎么决定用哪种架构？下面是一张快速对照表：

| 任务 | 建议架构 | 例子 |
| --- | --- | --- |
| 文本分类（情感、主题） | 编码器 | BERT、RoBERTa |
| 文本生成（创意写作） | 解码器 | GPT、LLaMA |
| 翻译 | 编码器-解码器 | T5、BART |
| 摘要 | 编码器-解码器 | BART、T5 |
| 命名实体识别 | 编码器 | BERT、RoBERTa |
| 问答（抽取式） | 编码器 | BERT、RoBERTa |
| 问答（生成式） | 编码器-解码器或解码器 | T5、GPT |
| 对话式 AI | 解码器 | GPT、LLaMA |

> [!TIP]
> 拿不准时，可以先问自己：
>
> 1. 任务需要哪种理解方式？（双向还是单向）
> 2. 你是在生成新文本，还是在分析已有文本？
> 3. 你需要把一个序列转换成另一个序列吗？
>
> 这些问题的答案会把你引向合适的架构。

## LLM 的演进

近年来，大语言模型发展迅速，每一代模型都在能力上有显著提升。

## 注意力机制

大多数 Transformer 模型使用完整的注意力，也就是说注意力矩阵是一个方阵。文本很长时，这会成为很大的计算瓶颈。Longformer 和 Reformer 尝试使用稀疏版本的注意力矩阵，以提高效率、加速训练。

> [!TIP]
> 标准注意力的计算复杂度是 $O(n^2)$，其中 $n$ 是序列长度。序列很长时，这会成为问题。下面这些专门的注意力机制就是为缓解这一限制而设计的。

### LSH 注意力

[Reformer](https://huggingface.co/docs/transformers/model_doc/reformer) 使用 LSH 注意力。在 $\mathrm{softmax}(QK^\top)$ 中，只有 $QK^\top$ 矩阵里（softmax 维度上）最大的那些元素会做出有意义的贡献。因此，对于 $Q$ 中的每个 query $q$，我们只需要考虑 $K$ 中与 $q$ 接近的 key $k$。这里用哈希函数来判断 $q$ 和 $k$ 是否接近。注意力 mask 会被修改，以遮住当前 token（第一个位置除外），因为当前 token 会给出一个与自身相等的 query 和 key（两者非常相似）。由于哈希有一定随机性，实际实现中会使用多个哈希函数（由 `n_rounds` 参数决定），再把结果平均。

### 局部注意力

[Longformer](https://huggingface.co/docs/transformers/model_doc/longformer) 使用局部注意力：通常情况下，局部上下文（例如左右各两个 token）就足够让模型对当前 token 做出判断。把多个小窗口的注意力层堆叠起来后，最后一层的感受野会超出窗口本身，从而构建出整句话的表示。

一些预先选定的输入 token 还会获得全局注意力：对这些少数 token，注意力矩阵可以访问所有 token，而且这个过程是对称的——所有其他 token 也能访问这些特定 token（在局部窗口之外）。论文 Figure 2d 展示了这一点，下面是一个注意力 mask 的示例：

<img src="/images/hf-local-attention-mask.png" alt="Longformer 局部注意力 mask" width="423" height="431" loading="lazy" decoding="async" />

使用这些参数更少的注意力矩阵，模型就能处理更长的输入序列。

### 轴向位置编码

[Reformer](https://huggingface.co/docs/transformers/model_doc/reformer) 使用轴向位置编码。在传统 Transformer 中，位置编码 $E$ 是一个 $l \times d$ 的矩阵，$l$ 是序列长度，$d$ 是隐藏状态维度。文本很长时，这个矩阵会非常大，占用大量 GPU 显存。为了缓解这个问题，轴向位置编码把大矩阵 $E$ 分解成两个小矩阵 $E_1$ 和 $E_2$，维度分别为 $l_1 \times d_1$ 和 $l_2 \times d_2$，满足 $l_1 \times l_2 = l$ 且 $d_1 + d_2 = d$（长度相乘，最终矩阵会小得多）。时间步 $j$ 在 $E$ 中的嵌入，等于 $E_1$ 中时间步 $j \bmod l_1$ 的嵌入与 $E_2$ 中时间步 $\lfloor j / l_1 \rfloor$ 的嵌入拼接起来。

## 小结

在这一节里，我们看了三种主要的 Transformer 架构，以及一些专门的注意力机制。理解这些架构差异，对于为具体 NLP 任务选对模型非常关键。

随着课程推进，你会亲手体验这些架构，并学习如何针对自己的需求微调它们。下一节我们会看这些模型在部署时需要注意的局限和偏见。

---

*本文译自 [Hugging Face LLM Course — Transformer Architectures](https://huggingface.co/learn/llm-course/chapter1/6)。原文及图片版权归 Hugging Face 与原作者所有，原文以 [Apache-2.0](https://github.com/huggingface/course/blob/main/LICENSE) 许可发布；译文仅供学习交流。*
