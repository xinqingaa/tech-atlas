# 自研 Android 应用（暂名折角，原生工程未启动）

本目录为轻量个人记录与信息处理工具预留。行为与验收见[折角方案](../../docs/edge-ai/product/product.md)，未知项见[调研清单](../../docs/edge-ai/product/product-exploration.md)。沿用 `llama.cpp` 作为主推理引擎，其他组件按功能需要评审。

## 编码前核对

按[工作流](../../WORKFLOW.md)确认本次功能的[产品方案](../../docs/edge-ai/product/product.md)、[交互设计](../../docs/edge-ai/product/design.md)、更新后的[原型](../../prototype/edge-ai/README.md)和[架构决策](../../docs/edge-ai/product/architecture.md)。明确数据、资源、取消、失败恢复和验收办法，评审通过并获得编码授权后再实施。只为影响当前决定的未知项安排必要验证。

## 工程内文档约定（沿用海港高标准）

启动编码后，本目录将同步建立 `docs/` 工程内手册，确保学习者始终具备**可 Review、可定位修改落点、可断点/真机排障**的掌控力：
- 模块地图与核心链路阅读入口
- 功能修改落点指南
- Native/JNI 调试、故障注入与五维压测复现手册
