---
title: 'Tiny LLM W0 · 00 前期准备：环境与工具链'
publishDate: 2026-11-27
description: '从零搭好 MLX 推理环境：Python 3.14 + PDM、Qwen3-0.6B 权重、Metal 扩展与代理坑，以及四周路线的整体地图。'
tags:
  - Tiny LLM
  - MLX
  - Inference
  - Notes
language: 'zh'
series: 'Tiny LLM'
seriesOrder: 0
---

```anime
jp: 俺にはド派手なプレーは無理だけど、“土台”なら作ってやれる
zh: 我打不出什么华丽的球，但“地基”还是能给你们打好的。
by: 泽村大地 · 《排球少年》
tag: W0 · Setup
```

作为 LLM 从业者或学生，我们或多或少都需要了解 LLM 的底层架构。因此，亲手搭一遍模型，是一种快速且有效的学习方法。

本章主要介绍 tiny-llm 的搭建，以及围绕它的一整套工具链：Python 与 PDM 环境、MLX 依赖、Qwen3-0.6B 权重、参考实现和测试入口。这些就是后面七天要用的地基。

tiny-llm 使用 MLX，因此完成这门课程需要一台 Apple silicon Mac。四周的路线图、安装步骤和命令在官方文档里都有完整说明，这里不再逐条复述。


## 环境设置

首先，我们使用[python3.14.10](https://www.python.org/downloads/release/python-31410/)作为完成此次搭建的版本。我们不赘述如何安装Python。作为本次搭建的工具，pdm也需要被安装，我们可以通过[安装指导](https://pdm-project.org/en/latest/#installation)来安装pdm作为我们本次项目和依赖的管理工具

接下来，我们将参远程仓库克隆下来。

```bash
git clone https://github.com/skyzh/tiny-llm
```

远程仓库有几个文件夹比较重要，我们逐条说明

- `src/tiny_llm`:这个文件夹是用来让我们进行本次项目的实现的核心文件夹，我们需要从这里编写我们的代码

## 测试环境
