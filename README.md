# 工程沉淀与实战（tech-atlas）

这里把真实项目中的技术判断、平台原理、AI 工程方法论和可复现实验放在一起。可以从一个问题横向比较四个领域，也可以沿单个领域的索引深入正文、原型与工程。

## 技术领域与当前进度

| 领域入口 | 适合解决的问题 | 当前状态 |
| --- | --- | --- |
| [Flutter](docs/flutter/README.md) | 复杂跨端应用如何管理状态、渲染与交付风险？ | 实战经验已整理，供复盘 |
| [原生 Android](docs/android/README.md) | 平台机制如何影响应用架构、资源寿命和故障恢复？ | 第一阶段海港工程与正文已定稿，供精读 |
| [Agent 工程](docs/agent-engineering/README.md) | 复杂任务 AI Agent 的循环、工具、上下文、记忆、垂直 Harness 与评测怎么落地？ | 14 篇方法论与 16 张架构图已沉淀，供复盘 |
| [端侧 AI](docs/edge-ai/README.md) | 模型在手机上怎么算、怎么测、怎么接入应用？ | **第二阶段，当前主线** · [查看学习位置](docs/edge-ai/README.md#edge-study-status) |

四个领域可独立阅读，学习阶段只描述推进顺序。

## 快速开始

- **按问题查找**　从[跨领域知识地图](docs/README.md)比较并发、内存、跨语言调用、数据一致性与性能。
- **连续阅读**　在仓库根目录运行 `./read.sh` 打开阅读器。`./read.sh build` 生成本地离线书架，`./read.sh check` 校验内容。详见[阅读器说明](tools/reader/README.md)。
- **动手验证**　进入[海港工程](kotlin-app/README.md)或[端侧实验](edge-ai/README.md)，按对应工程的运行条件和基线复现。

## Flutter · 跨端客户端架构实战

从 Dart 异步与 Flutter 渲染机制出发，结合 YouFi、Flutter Monitor 和 ProtoBridge，复盘实时行情、线上诊断与原型交付中的决策。案例与证据整理在文档内，仓库不维护独立 Flutter 应用。

[篇目总览](docs/flutter/README.md#篇目总览) · [按问题速查](docs/flutter/README.md#按问题速查)

## Android · 原生客户端与海港

海港（Harbor）是港股模拟交易与金融社区应用。可以从行情刷新、下单恢复、媒体播放等场景进入工程，再回查系统机制。

[原理与专题](docs/android/README.md) · [原生能力地图](docs/native.md) · [产品与架构](docs/android/product/README.md) · [交互原型](prototype/harbor/README.md) · [读码指南](kotlin-app/docs/code-reading-and-review.md) · [调试手册](kotlin-app/docs/modify-and-debug.md)

## Agent 工程 · 生产级复杂任务 Agent 方法论

从大模型运行底座、主循环、RAG/记忆、协议图谱与本机执行底盘出发，拆透多协议跨模型切换、长程状态机、工具守卫管线、上下文工程与左锁缓存、混合知识与异步记忆、原位文件安全、能力扩展边界、垂直领域 Harness 与量化评测平台。方法论独立沉淀于本仓，不维护外部桌面工程代码。

[方法论总索引](docs/agent-engineering/README.md) · [高频问题速查](docs/agent-engineering/README.md#三按工程与面试高频问题速查)

## Edge AI · 端侧推理与折角

沿模型前向计算、内存占用和异构执行理解手机推理。基础八篇供反复回查，十六篇应用工程专题已规划。折角（暂定名）沿用轻录的记录与问答体验，增加 Android 分享、四类资料接入和联合处理。主引擎沿用 `llama.cpp`。下一步核实来源应用的接入条件。

[学习指南](docs/edge-ai/README.md) · [课程大纲](docs/edge-ai/guide/curriculum.md) · [技术调研手册](docs/edge-ai/guide/open-source-study.md) · [折角产品方案](docs/edge-ai/product/product.md) · [调研清单](docs/edge-ai/product/product-exploration.md) · [原型与评审状态](prototype/edge-ai/README.md) · [工程架构](docs/edge-ai/product/architecture.md)

## 仓库目录与职责

| 位置 | 查找内容 |
| --- | --- |
| [docs/](docs/README.md) | 领域正文、学习指南、产品与架构设计 |
| [prototype/](prototype/README.md) | 海港原型与折角的前身轻录 Demo |
| [kotlin-app/](kotlin-app/README.md) · [shared/services/](shared/services/README.md) | 海港客户端、共享模拟服务与[接口契约](shared/services/docs/api.md) |
| [edge-ai/](edge-ai/README.md) | 上游版本、实验补丁、模型清单、评测与自研工程 |
| [tools/reader/](tools/reader/README.md) · [.agents/skills/](.agents/skills/) | 阅读器与协作工具。生成的 `dist/` 不入 Git |

## 协作入口

[AGENTS.md](AGENTS.md) 规定任务边界与文档归属，[WORKFLOW.md](WORKFLOW.md) 说明如何开始和交接，[SPEC.md](SPEC.md) 定义成果标准与证据要求。
