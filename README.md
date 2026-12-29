# tech-atlas · 客户端架构与 AI 应用工程

这里汇集跨端客户端、Android 原生应用和桌面 Agent 的工程经验，以及把 AI 能力带到手机上的实践。长期目标是提升**跨端客户端架构**与 **AI 应用客户端架构**能力。每个领域都从具体问题出发，记录设计依据、方案代价和验证方法。

[按问题查阅](docs/README.md) · [当前实践](docs/edge-ai/README.md#edge-study-status) · [交互原型](prototype/README.md) · [本地阅读器](tools/reader/README.md)

## 四个相互关联的领域

| 领域 | 重点问题 | 本仓提供的材料 |
| --- | --- | --- |
| [Flutter](docs/flutter/README.md) | 跨端应用怎样保持数据一致、交互流畅，又能观察线上问题、验证 AI 交付？ | 实时行情、监控诊断、原型交付、应用自动化等[工程案例](docs/flutter/README.md#项目全景导览) |
| [原生 Android](docs/android/README.md) | 页面、任务和进程寿命不同，状态和资源由谁负责？ | [平台能力地图](docs/native.md)、原理专题与海港原生工程 |
| [Agent 工程](docs/agent-engineering/README.md) | 怎样让模型在明确的权限和资料范围内完成任务，并验证实际结果？ | 来自桌面复杂任务 Agent 的编排、工具、上下文、记忆、安全与评测方法 |
| [端侧 AI](docs/edge-ai/README.md) | 语音、图片和文档怎样在手机上处理，结果能否核对，设备能否承受？ | [基础原理与应用工程大纲](docs/edge-ai/guide/curriculum.md)、折角产品设计与[实验记录](edge-ai/labs/llama-desktop-lab/README.md) |

四个领域可以独立阅读。Flutter 和桌面 Agent 的案例已整理成自包含的技术文章，原始业务工程不在本仓维护。

比如用户停止任务后又收到旧结果，可以从 [Flutter 异步任务](docs/flutter/00-1-dart-language-and-concurrency.md)看页面如何接收结果，从 [Android 生命周期](docs/android/02-concurrency-lifecycle-and-process-death.md)看谁拥有任务，再对照 [Agent 停止与收尾](docs/agent-engineering/02-agent-loop-and-state-machine.md)和[端侧任务取消大纲](docs/edge-ai/guide/curriculum.md#engineering)，判断下一次请求何时可以开始。

## 两个 Android 实践项目

**海港 Harbor** 用港股模拟交易与金融社区串起实时行情、下单恢复和媒体播放。原生工程与原理正文已定稿，可沿一条用户操作从交互走到代码和调试。

[产品与架构](docs/android/product/README.md) · [原型](prototype/harbor/README.md) · [客户端](kotlin-app/README.md) · [共享服务](shared/services/README.md) · [读码](kotlin-app/docs/code-reading-and-review.md) · [调试](kotlin-app/docs/modify-and-debug.md)

**折角（暂名）** 是当前的 Android 端侧 AI 实践。围绕个人记录与资料处理，研究怎样把模型能力接入原生应用，让用户能够核对结果、修正错误并在中断后继续。产品评审、原型和原生工程各有独立进度。

[当前进展与待决事项](docs/edge-ai/README.md#edge-study-status) · [产品方案](docs/edge-ai/product/product.md) · [原型状态](prototype/edge-ai/README.md) · [工程入口](edge-ai/README.md)

## 阅读与协作

在仓库根目录运行 `./read.sh` 启动阅读器，`./read.sh build` 导出离线书架，`./read.sh check` 校验阅读器内容。生成的 `dist/` 不入 Git。

[AGENTS.md](AGENTS.md) 约定协作方式与授权边界，[WORKFLOW.md](WORKFLOW.md) 提供任务入口和执行顺序，[SPEC.md](SPEC.md) 规定不同成果的验收依据。
