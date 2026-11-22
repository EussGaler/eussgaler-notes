# 无人机 NMPC：从运动模型到在线控制

本专题围绕无人机的轨迹跟踪，建立从旋翼输入到下一时刻运动、再到在线优化与飞控执行的完整计算过程。以 Sun 等人的完整刚体模型建立预测控制方程，再推到实机部署的分层模型。

**最终要得到的结果是一轮可执行的控制计算：读取当前状态，预测未来运动，在约束内选择输入，执行第一步，再依据新状态重新计算。**

全篇从坐标、受力和姿态运动学出发，依次建立动力学、参考、约束与在线求解，最后回到控制反馈。文中引用的论文及页码见文末[参考文献](#references)。

## 目录

1. [01 · 预测控制的任务与信息流](01-task-and-flow.md)
2. [02 · 坐标、角速度与旋翼受力](02-frames-and-forces.md)
3. [03 · 姿态参数与四元数运动学](03-attitude-and-quaternions.md)
4. [04 · 无人机动力学与预测离散化](04-dynamics-and-discretization.md)
5. [05 · 参考轨迹与有限时域优化](05-reference-and-ocp.md)
6. [06 · 在线优化与滚动反馈](06-online-optimization.md)
7. [07 · 控制闭环与方法对照](07-control-loop-and-comparison.md)

## 参考文献 {#references}

1. <span id="ref-sun2022"></span>Sihao Sun, Angel Romero, Philipp Foehn, Elia Kaufmann, Davide Scaramuzza. *A Comparative Study of Nonlinear MPC and Differential-Flatness-Based Control for Quadrotor Agile Flight*. IEEE Transactions on Robotics (T-RO), 2022.
   - 文中引用页码（按原论文 PDF 物理页顺序）：第 3 页（图 2，旋翼编号与受力方向定义）、第 4 页（公式 (6)，推力与力矩分配矩阵正负号约定）、第 5 页（DFBC 姿态误差定义）、第 6–7 页（INDI 内环与转子惯性补偿）。
