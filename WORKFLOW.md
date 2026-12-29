# 任务入口与工作流

[仓库首页](README.md) · [协作规范](AGENTS.md) · [成果标准](SPEC.md)

开始时检查工作区与本次授权。用户说“继续”时，先接续对话中已明确的任务，再查所属领域记录的断点。端侧 AI 任务先核对[当前进度与待决事项](docs/edge-ai/README.md#edge-study-status)，避免从旧评审稿或实验记录推断下一步。对于复杂任务，先说明要解决的问题、改动归属、关键限制和验证办法。

## 一、按任务选择入口

| 本次任务 | 先看哪里 |
| --- | --- |
| 跨领域比较、整理导航 | [知识地图](docs/README.md)与[文档归属](AGENTS.md#三文档归属) |
| 复盘或维护 Flutter | [Flutter 索引](docs/flutter/README.md) · [写作规范](.agents/skills/tech-writing/SKILL.md) |
| 复盘或维护 Agent 工程 | [Agent 工程索引](docs/agent-engineering/README.md) · [写作规范](.agents/skills/tech-writing/SKILL.md) |
| 维护 Android 原理 | [Android 索引](docs/android/README.md) · [写作规范](.agents/skills/tech-writing/SKILL.md) |
| 复盘或维护海港 | [项目约束](docs/android/product/README.md) · [工程架构](docs/android/product/architecture.md) · [原型](prototype/harbor/README.md) · [工程入口](kotlin-app/README.md) |
| 调整端侧 AI 方向、接续学习 | [学习指南](docs/edge-ai/README.md) · [知识大纲](docs/edge-ai/guide/curriculum.md) |
| 讨论、评审或开发折角 | [产品方案](docs/edge-ai/product/product.md) · [待验证问题](docs/edge-ai/product/product-exploration.md) · [交互设计](docs/edge-ai/product/design.md) · [原型状态](prototype/edge-ai/README.md) · [架构](docs/edge-ai/product/architecture.md) |
| 端侧能力选型、集成与排障 | [工程入口](edge-ai/README.md)、当前功能的接口契约与已有观测 |
| 编写知识文章或教材 | 对应领域索引和[写作规范](.agents/skills/tech-writing/SKILL.md)。端侧 AI 另读[教学方法](docs/edge-ai/guide/pedagogy.md)与[大纲](docs/edge-ai/guide/curriculum.md) |
| 新增或调整阅读器书架 | [书架规范](.agents/skills/reader-bookshelf/SKILL.md) · [阅读器说明](tools/reader/README.md) |
| 用户单独指定第三方实现研究或改造 | [可选专项手册](docs/edge-ai/guide/open-source-study.md) |

## 二、产品讨论、评审与工程交付

### 确定产品范围

1. 还原一件真实的事。用户从哪里开始，手里已有何种材料，现有做法哪里费力，拿到什么结果可以离开？用什么对照判断是否更省事？
2. 逐条走流程。区分材料能否接入、哪些内容可读、可以对它做什么、用户选择留下什么。对于多种材料，先找可共用的步骤，再说明只有某种材料才有的动作和失败方式。
3. 先用交互设计减少不必要的组合。例如，可以让用户在处理前增删材料，开始时固定本次清单，后来补充的内容留给下一次处理。走查这种安排是否省事，以及外部分享、中断和迟到结果是否仍会影响当前内容。
4. 将确认的范围、例外与验收放在产品文档。调研清单只跟踪会改变决定的未知项、验证方法和替代路径。未确认的建议保持候选状态。

### 从产品进入实现

| 当前工作 | 产出与进入下一步的依据 |
| --- | --- |
| 交互设计 | 明确入口、页面状态、可执行操作、返回与恢复。说明哪些状态因交互约束而不会出现 |
| 原型走查 | 按当前产品范围核对成功、取消和关键失败路径，差异写回对应文档。折角由学习者更新原型后共同走查 |
| 架构评审 | 说明方案代价、模块与资源所有权、输入版本、并发取消、持久化和失败恢复。只评审本次功能依赖的决策 |
| 授权实施 | 相关评审通过并取得编码授权后，按可验收的用户流程实现、测试，更新工程内读码、修改与排障说明 |

海港维护遵循[项目流程](docs/android/product/README.md)，保留 Kotlin、View/XML 为主、Compose 为辅的技术路线，业务统一走共享服务。折角以[自研应用入口](edge-ai/assistant-app/README.md)接续。旧原型中的控件、历史架构设想和教材篇号都不决定本次交付范围。

## 三、应用技术选型与排障

先把问题写成一个能改变方案的判断。例如停止整理后能否立即处理下一份材料？

1. 核对公开接口、运行条件和仓内已有证据。说明候选做法、取舍与未知项。
2. 找到应用能观察的边界。区分界面停止接收结果、任务结束、资源允许复用。若接口没有给出可靠完成信号，说明风险，提出可验证的保守做法。
3. 需要试验且获得相应授权时，固定输入和环境，改变一个条件。记录结果与失败样本。证据足够决定取舍时结束调查。

工程观测留在工程目录，影响用户体验的限制回写产品或交互，影响模块责任的决定回写架构。一项依赖的接口不满足需求时，可以缩小承诺、改变交互或改选组件。

## 四、学习、写作与导航维护

- **学习复盘**　从学习者当前的问题进入，结合已有经验追踪一条输入到结果的路径。遇到理解困难，按[教学方法](docs/edge-ai/guide/pedagogy.md#理解困难时)核对最早的断点。保留已明确的暂停安排。
- **知识制作**　先核实支撑主题的材料。受托基于具体项目总结实现时，核实相应代码和版本。确定篇数、边界与具象大纲，确认后按写作规范先完成正文，再按需制作配图与交互。产品讨论和普通文档维护不启动教材编写。
- **导航维护**　篇目与学习位置变化更新领域索引，跨领域查询路径变化更新知识地图，仓库定位和入口变化更新首页。书架注册只改 [shelves.mjs](tools/reader/shelves.mjs)。

## 五、收尾

核对本次差异及受影响的链接和锚点。按[成果标准](SPEC.md)执行对应检查，交代完成项、验证结果、限制与下一处接续位置。工程交付附 Review 导览。个人学习记录只在有本人反馈时更新。
