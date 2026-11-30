---
template: annotated_note.html
title: "第四讲：凸优化问题（Convex Optimization Problems）"
note_html: partials/annotated/convex-optimal-control/04-convex-problems.html
note_doc_id: courses/convex-optimal-control/04-convex-problems
---

# 第四讲：凸优化问题（Convex Optimization Problems） {#co04-第四讲凸优化问题convex-optimization-problems}

## 一、一般优化问题的标准形式 {#co04-一第-15-页一般优化问题的标准形式}

### 1. 整门凸优化课程的最终研究对象 {#co04-第-12-页整门凸优化课程的最终研究对象}

### 2. 最优值与最优解的区别 {#co04-第-2-页最优值与最优解的区别}

### 3. 全局最优与局部最优 {#co04-第-3-页全局最优与局部最优}

### 4. 隐式约束（Implicit Constraints） {#co04-第-4-页隐式约束implicit-constraints}

### 5. 可行性问题（Feasibility Problem） {#co04-第-5-页可行性问题feasibility-problem}

## 二、凸优化问题及其最优性条件 {#co04-二第-610-页凸优化问题及其最优性条件}

### 1. 什么问题才是真正的凸优化问题？ {#co04-第-6-页什么问题才是真正的凸优化问题}

### 2. 看似非凸的问题，为什么能够转化为凸优化？ {#co04-第-7-页看似非凸的问题为什么能够转化为凸优化}

### 3. 凸优化为什么没有非全局局部最优解？ {#co04-第-8-页凸优化为什么没有非全局局部最优解}

### 4. 凸优化的一阶最优性条件 {#co04-第-9-页凸优化的一阶最优性条件}

### 5. 三种特殊约束下的最优性条件 {#co04-第-10-页三种特殊约束下的最优性条件}

## 三、凸优化问题的等价变换【重点】 {#co04-三第-1113-页凸优化问题的等价变换重点}

### 1. 消去等式约束（Eliminating Equality Constraints） {#co04-第-11-页消去等式约束eliminating-equality-constraints}

### 2. 引入等式约束与松弛变量 {#co04-第-12-页引入等式约束与松弛变量}

### 3. 上图形式转换（Epigraph Form） {#co04-第-13-页上图形式转换epigraph-form}

### 4. 部分极小化（Partial Minimization） {#co04-第-13-页部分极小化partial-minimization}

## 四、准凸优化与二分法 {#co04-四第-1416-页准凸优化与二分法}

### 1. 准凸优化问题 {#co04-第-14-页准凸优化问题}

### 2. 把准凸优化转换为凸可行性问题 {#co04-第-15-页把准凸优化转换为凸可行性问题}

### 3. 通过二分法求解准凸优化 {#co04-第-16-页通过二分法求解准凸优化}

## 五、线性规划及非线性目标的线性化【重点】 {#co04-五第-1721-页线性规划及非线性目标的线性化重点}

### 1. 线性规划（Linear Programming，LP） {#co04-第-17-页线性规划linear-programminglp}

### 2. 膳食问题与分段线性优化 {#co04-第-18-页膳食问题与分段线性优化}

### 3. 多面体的 Chebyshev 中心 {#co04-第-19-页多面体的-chebyshev-中心}

### 4. 线性分式规划（Linear-Fractional Programming） {#co04-第-20-页线性分式规划linear-fractional-programming}

### 5. 广义线性分式规划 {#co04-第-21-页广义线性分式规划}

## 六、二次规划及其推广 {#co04-六第-2224-页二次规划及其推广}

### 1. 二次规划（Quadratic Programming，QP） {#co04-第-22-页二次规划quadratic-programmingqp}

### 2. 最小二乘与随机成本优化 {#co04-第-23-页最小二乘与随机成本优化}

### 3. 二次约束二次规划（QCQP） {#co04-第-24-页二次约束二次规划qcqp}

## 七、二阶锥规划与鲁棒优化【重点】 {#co04-七第-2528-页二阶锥规划与鲁棒优化重点}

### 1. 二阶锥规划（Second-Order Cone Programming，SOCP） {#co04-第-25-页二阶锥规划second-order-cone-programmingsocp}

### 2. 什么是鲁棒线性规划？ {#co04-第-26-页什么是鲁棒线性规划}

### 3. 椭球不确定性如何转化为 SOCP？ {#co04-第-27-页椭球不确定性如何转化为-socp}

### 4. 高斯随机约束如何转化为 SOCP？ {#co04-第-28-页高斯随机约束如何转化为-socp}

## 八、几何规划及其凸化【重点】 {#co04-八第-2934-页几何规划及其凸化重点}

### 1. 几何规划（Geometric Programming，GP）的定义 {#co04-第-29-页几何规划geometric-programminggp的定义}

### 2. 几何规划如何转换为凸优化？ {#co04-第-30-页几何规划如何转换为凸优化}

### 3. 悬臂梁设计（Design of Cantilever Beam） {#co04-第-3133-页悬臂梁设计design-of-cantilever-beam}

### 4. 最小化非负矩阵的谱半径 {#co04-第-34-页最小化非负矩阵的谱半径}

## 九、广义不等式、半定规划与不同优化类型之间的转换【重点】 {#co04-九第-3539-页广义不等式半定规划与不同优化类型之间的转换重点}

### 1. 广义不等式约束 {#co04-第-35-页广义不等式约束}

### 2. 半定规划（Semidefinite Programming，SDP） {#co04-第-36-页半定规划semidefinite-programmingsdp}

### 3. 如何将 LP 转换为 SDP？ {#co04-第-37-页如何将-lp-转换为-sdp}

### 4. 如何将 SOCP 转换为 SDP？ {#co04-第-37-页如何将-socp-转换为-sdp}

### 5. 最大特征值最小化如何转化为 SDP？ {#co04-第-38-页最大特征值最小化如何转化为-sdp}

### 6. 矩阵谱范数最小化如何转化为 SDP？ {#co04-第-39-页矩阵谱范数最小化如何转化为-sdp}

### 7. 不同优化模型之间的关系总结 {#co04-不同优化模型之间的关系总结}

## 十、向量优化与多目标标量化 {#co04-十第-4047-页向量优化与多目标标量化}

### 1. 向量优化（Vector Optimization） {#co04-第-40-页向量优化vector-optimization}

### 2. 最优解与 Pareto 最优解 {#co04-第-4142-页最优解与-pareto-最优解}

### 3. 正则化最小二乘 {#co04-第-43-页正则化最小二乘}

### 4. 投资组合的风险与收益权衡 {#co04-第-44-页投资组合的风险与收益权衡}

### 5. 标量化（Scalarization） {#co04-第-4547-页标量化scalarization}

## 十一、课后练习：基础概念、模型转换与往年真题 {#co04-十一课后练习基础概念模型转换与往年真题}

### A. 基础概念与标准转换 {#co04-a.-基础概念与标准转换}

### B. 2024、2025 年真题 {#co04-b.-20242025-年真题}

### C. 其他重要转换练习 {#co04-c.-其他重要转换练习}

## 十二、本讲主要转换思路 {#co04-十二第四讲考前总结最需要掌握的转换思路}
