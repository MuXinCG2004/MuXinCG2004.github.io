---
title: '线性回归的概率解释与梯度下降'
publishDate: 2026-03-02
description: '在高斯噪声假设下从最大似然推出最小二乘，推导梯度更新，并讨论局部加权线性回归。'
tags:
  - Machine Learning
  - CS229
  - Notes
language: 'zh'
series: 'CS229 Machine Learning'
seriesOrder: 1
abstract: '在高斯噪声假设下，最小二乘可以从最大似然估计推出。本文从这个联系出发，推导线性回归的梯度更新，并讨论局部加权如何改变一次预测所依赖的样本。'
summary: '把误差项假设为高斯噪声后，最大似然估计恰好等价于最小二乘，再用梯度下降迭代求解，并以局部加权回归拟合非线性。'
---

## 模型与符号 {#线性回归的变量定义}

给定输入特征 $x^{(i)}\in\mathbb{R}^d$ 和连续目标值 $y^{(i)}\in\mathbb{R}$，用 $h_\theta(x)=\theta^\top x$ 预测目标值。对 $m$ 个样本，将特征按行堆叠成设计矩阵 $X$，将目标值组成向量 $y$。

## 从高斯噪声到最小二乘 {#概率解释}

设 $y^{(i)}=\theta^\top x^{(i)}+\epsilon^{(i)}$，并假定误差相互独立且服从 $\mathcal{N}(0,\sigma^2)$。固定 $\sigma^2>0$ 后，训练集的负对数似然为

$$
\begin{aligned}
-\log L(\theta) &= \frac{m}{2}\log(2\pi\sigma^2) \\
&\quad + \frac{1}{2\sigma^2}\sum_{i=1}^{m}\bigl(y^{(i)}-\theta^\top x^{(i)}\bigr)^2.
\end{aligned}
$$

去掉与 $\theta$ 无关的常数项，再乘以正数 $\sigma^2/m$，得到等价的最小二乘目标。[^cs229]

<div id="eq-least-squares"></div>

$$
J(\theta)=\frac{1}{2m}\sum_{i=1}^{m}\bigl(\theta^\top x^{(i)}-y^{(i)}\bigr)^2.\tag{1}
$$

## 梯度下降 {#最小均方算法}

对[式 (1)](#eq-least-squares)求梯度。取学习率 $\alpha>0$，沿负梯度方向更新参数。

$$
\begin{aligned}
\nabla_\theta J(\theta) &= \frac{1}{m}X^\top(X\theta-y), \\
\theta &\leftarrow \theta-\alpha\nabla_\theta J(\theta).
\end{aligned}
$$

## 局部加权线性回归

对每个查询点 $x$，令 $w_i(x)=\exp(-\lVert x^{(i)}-x\rVert_2^2/(2\tau^2))$。带宽 $\tau$ 越小，拟合越依赖附近样本，也越容易受到局部噪声影响。一次预测的参数由下式求得。

$$
J_x(\theta)=\frac{1}{2}\sum_{i=1}^{m}
w_i(x)\bigl(\theta^\top x^{(i)}-y^{(i)}\bigr)^2.
$$

## 参考资料

[^cs229]: Andrew Ng. [*CS229 Lecture Notes: Supervised Learning*](https://cs229.stanford.edu/notes_archive/cs229-notes1.pdf). Stanford University.
