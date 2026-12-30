# tech-atlas · 客户端架构与 AI 应用工程

这里汇集跨端客户端、原生 Android、桌面任务 Agent 的生产工程方法论，以及把 AI 能力落到手机端侧的真实实践，长期面向**高级跨端客户端架构**与 **AI 应用客户端架构**沉淀可复查、可迁移的个人知识图谱。

[跨领域知识地图](docs/README.md) · [当前端侧实践](docs/edge-ai/README.md#edge-study-status) · [交互原型](prototype/README.md) · [本地阅读器](tools/reader/README.md) · [协作规范](AGENTS.md)

## 四个平级知识领域

| 领域 | 核心架构命题 | 仓内沉淀与当前状态 |
| :--- | :--- | :--- |
| **[Flutter](docs/flutter/README.md)** | 跨端应用如何守住数据一致、高频渲染、会话可观测与 AI 交付验证？ | 11 篇自包含方法论（3 基础 + 8 实战），已定稿；不维护外部业务工程 |
| **[原生 Android](docs/android/README.md)** | 页面、协程与进程寿命不同，状态、媒体与原生算力由谁负责？ | 10 篇原理专题（29 张 SVG）+ [海港 11 模块工程](kotlin-app/README.md)，已闭环 |
| **[Agent 工程](docs/agent-engineering/README.md)** | 如何让模型在明确权限与资料边界内完成长程任务并量化验证结果？ | 14 篇自包含方法论（16 张 SVG），已定稿；不维护外部桌面工程 |
| **[端侧 AI](docs/edge-ai/README.md)** | 语音、图片与小模型如何在手机离线运行，结果如何核对，设备能否承受？ | 8 篇基础定稿 + 10 篇应用大纲 + [轻录 SnapNote](docs/edge-ai/product/product.md)，**推进中** |

四个领域可独立查阅，也可以围绕同一类问题横向对照（例如停止任务后如何防旧结果串入、内存增长时如何释放资源、跨边界调用时句柄与权限归谁，见[跨领域知识地图](docs/README.md)）。

## 两个 Android 实战项目

**海港 Harbor**（已闭环）通过港股模拟交易与金融社区串起实时行情、弱网恢复、下单幂等、Compose 互操作、短视频预加载、R8 裁剪与 C++ JNI 计算。

[产品与架构](docs/android/product/README.md) · [原型](prototype/harbor/README.md) · [客户端工程](kotlin-app/README.md) · [共享服务](shared/services/README.md) · [读码指南](kotlin-app/docs/code-reading-and-review.md) · [调试手册](kotlin-app/docs/modify-and-debug.md)

**轻录 SnapNote**（当前实践）是纯离线 Android 多模态记录与轻执行助手。以语音、图片与文字采集为核心，结合精选 Android 原生能力（系统分享单向收件、前台服务保活录音、外部音频/相册导入、系统日历交接与快捷启动），聚焦端侧推理引擎接入、小模型受控提取与真机资源治理。

[当前进度](docs/edge-ai/README.md#edge-study-status) · [产品方案](docs/edge-ai/product/product.md) · [交互设计](docs/edge-ai/product/design.md) · [原型状态](prototype/edge-ai/README.md) · [工程架构](docs/edge-ai/product/architecture.md) · [工程入口](edge-ai/README.md)

## 仓库目录与职责

| 路径 | 职责说明 |
| :--- | :--- |
| [docs/](docs/README.md) | 四个领域的平铺知识正文、配图/交互组件，以及有本仓工程领域的 `product/` 上游文档 |
| [prototype/](prototype/README.md) | 海港（已定稿）与轻录（待按新原生能力微调走查）的单文件 HTML 交互原型 |
| [kotlin-app/](kotlin-app/README.md) · [shared/](shared/README.md) | 海港 Android 11 模块工程、工程内实操文档与本地 Node 模拟服务 |
| [edge-ai/](edge-ai/README.md) | 轻录 SnapNote Android 工程预留目录（待初始化） |
| [tools/reader/](tools/reader/README.md) | 零依赖多书架统一 HTML 阅读器（配置唯一真相源：[shelves.mjs](tools/reader/shelves.mjs)） |
| [.agents/skills/](.agents/skills/) | 仓级统一协作 Skill（文章写作与配图 `tech-writing`、书架维护 `reader-bookshelf`） |

## 阅读与协作

```sh
./read.sh        # 启动本地实时阅读器
./read.sh build  # 导出离线静态书架到 dist/reader/（不入 Git）
./read.sh check  # 全仓链接、SVG 与阅读器编译校验
```

协作原则、能力基线、任务入口、证据标准与授权边界统一维护在 [AGENTS.md](AGENTS.md)。
