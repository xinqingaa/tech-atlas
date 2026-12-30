# tech-atlas · 客户端架构与 AI 应用工程

这里汇集跨端客户端、原生 Android、桌面任务 Agent 的生产工程方法论，以及把 AI 能力落到手机端侧的真实实践，长期面向**高级跨端客户端架构**与 **AI 应用客户端架构**沉淀可复查、可迁移的个人知识图谱。

[跨领域知识地图](docs/README.md) · [海港](kotlin-app/README.md) · [KeepNote](edge-ai/README.md) · [教学阅读器](tools/reader/README.md) · [协作规范](AGENTS.md)

## 四个平级知识领域

| 领域 | 核心架构命题 | 仓内沉淀与当前状态 |
| :--- | :--- | :--- |
| **[Flutter](docs/flutter/README.md)** | 跨端应用如何守住数据一致、高频渲染、会话可观测与 AI 交付验证？ | 11 篇自包含方法论（3 基础 + 8 实战），已定稿；不维护外部业务工程 |
| **[原生 Android](docs/android/README.md)** | 页面、协程与进程寿命不同，状态、媒体与原生算力由谁负责？ | 10 篇原理专题（29 张 SVG）+ [海港 11 模块工程](kotlin-app/README.md)，已闭环 |
| **[Agent 工程](docs/agent-engineering/README.md)** | 如何让模型在明确权限与资料边界内完成长程任务并量化验证结果？ | 14 篇自包含方法论（16 张 SVG），已定稿；不维护外部桌面工程 |
| **[端侧 AI](docs/edge-ai/README.md)** | 语音、图片与小模型如何在手机离线运行，结果如何核对，设备能否承受？ | 8 篇基础定稿 + 10 篇应用大纲 + [KeepNote](edge-ai/docs/product/01-overview.md)，**推进中** |

四个领域可独立查阅，也可以围绕同一类问题横向对照（例如停止任务后如何防旧结果串入、内存增长时如何释放资源、跨边界调用时句柄与权限归谁，见[跨领域知识地图](docs/README.md)）。

## 两个 Android 实战项目

**海港 Harbor**（已闭环）通过港股模拟交易与金融社区串起实时行情、弱网恢复、下单幂等、Compose 互操作、短视频预加载、R8 裁剪与 C++ JNI 计算。

[产品与交互](kotlin-app/docs/product/README.md) · [架构](kotlin-app/docs/architecture.md) · [原型](kotlin-app/prototype/README.md) · [客户端工程](kotlin-app/README.md) · [共享服务](shared/services/README.md) · [读码指南](kotlin-app/docs/code-reading-and-review.md) · [调试手册](kotlin-app/docs/modify-and-debug.md)

**KeepNote**（产品与原型评审中）围绕本地语音、图片和文字记录，练习 Android 系统接入、离线检索与可核对的 AI 处理。原生工程尚未初始化。

[项目进度](edge-ai/README.md) · [产品与交互](edge-ai/docs/product/README.md) · [完整体验](edge-ai/prototype/index.html) · [状态预览](edge-ai/prototype/preview.html) · [架构](edge-ai/docs/architecture.md) · [实践路线](edge-ai/docs/guide/curriculum.md)

## 仓库目录与职责

| 路径 | 职责说明 |
| :--- | :--- |
| [docs/](docs/README.md) | 教学索引、编号正文、配图与交互组件。阅读器只收录教学内容 |
| [kotlin-app/](kotlin-app/README.md) · [edge-ai/](edge-ai/README.md) | 所有项目统一使用 `<项目>/docs/product/` 管理产品与交互、`<项目>/docs/architecture.md` 管理架构、`<项目>/prototype/` 管理可操作原型。实践路线按需放在 `<项目>/docs/guide/` |
| [shared/](shared/README.md) | 共用服务、接口契约与运行说明 |
| [tools/reader/](tools/reader/README.md) | 零依赖多书架统一 HTML 阅读器（配置唯一真相源：[shelves.mjs](tools/reader/shelves.mjs)） |
| [.agents/skills/](.agents/skills/) | 仓级统一协作 Skill（文章写作与配图 `tech-writing`、书架维护 `reader-bookshelf`） |

## 阅读与协作

```sh
./read.sh        # 启动本地实时阅读器
./read.sh build  # 导出离线静态书架到 dist/reader/（不入 Git）
./read.sh check  # 教学链接、SVG 与阅读器编译校验
```

协作原则、能力基线、任务入口、证据标准与授权边界统一维护在 [AGENTS.md](AGENTS.md)。
