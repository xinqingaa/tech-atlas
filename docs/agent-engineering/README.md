# Agent 工程方法论库

本目录沉淀从零搭建到生产落地一套复杂任务 AI Agent 的完整工程方法论，面向**个人系统复习、技术面试深度讲述与对外开源交流**。全系列坚持去业务源码耦合、以核心工程问题为主线、兼顾底层机理与真实架构权衡。

> **维护边界**：本目录沉淀自桌面复杂任务 Agent 实战的通用工程方法论，按需复盘或阶段性修订。本仓库不维护桌面 Agent 应用源码，也不引入外部私有仓库依赖。

[仓库首页](../../README.md) · [全仓知识索引](../README.md)

![Agent 工程方法论全景学习路线图](assets/00-agent-engineering-roadmap.svg)

![生产级复杂任务 Agent 核心运行闭环总览](assets/01-production-agent-runtime-overview.svg)

---

## 一、基础底座（5 篇，100% 行业通用）

沿着“把一个无状态大模型 API 一步步改造成可靠 Agent 要依次跨过的五道工程门槛”循序渐进，专注底层机理、协议常识、定量成本账与选型坐标系：

| 篇号 | 主题 | 核心涵盖内容 |
| :---: | --- | --- |
| `00-1` | [大模型运行底座：无状态补全、Token/KV-Cache、推理思考与流式协议](00-1-llm-runtime-foundations.md) | 聊天模板压平与采样机理、BPE 分词账与注意力稀释、Prefill/Decode 与 QKV/KV-Cache 带宽账、思考模型账单与签名、SSE 终态与四大主流协议家族 |
| `00-2` | [从零搭建一个 Agent：工具机制、主循环、范式演化与多 Agent 成本账](00-2-agent-paradigms-and-skeleton.md) | Function Tools 底层机制与并发约束、Agent Loop 与重传缓存成本、Workflow 误差累积与分水岭、ReAct/Plan-and-Execute/Reflexion 到单循环账本、**Subagent 与多 Agent 三种拓扑及通信税** |
| `00-3` | [检索（RAG）与记忆（Memory）原理底座](00-3-rag-and-memory-foundations.md) | RAG 与 Memory 职责分界、**短期工作记忆 vs 长期记忆三形态（语义/情景/工作方式）与消歧生命周期**、BM25 与 HNSW 向量互补、小块检索大块返回、RRF 融合与交叉重排 |
| `00-4` | [Agent 协议与生态图谱（Function Calling / CLI / Skill / MCP / A2A）](00-4-agent-protocols-and-ecosystem.md) | 五类接入抽象层级、原生工具 vs CLI 权衡、Skill 三级渐进披露与防提权边界、MCP 双向原语/会话生命周期/Rug Pull 防护、A2A 异步委派与五类机制端到端组合走查 |
| `00-5` | [Agent 执行环境与客户端运行底座：云端沙箱、本地 CLI 与桌面宿主选型](00-5-local-desktop-agent-foundations.md) | 云端容器/微虚拟机 vs 本地 CLI vs 桌面客户端（原生/Electron/轻量宿主+Sidecar）权衡、三体进程分域与 DNS 重绑定推演、跨端契约真相源、SQLite WAL 检查点饥饿与取消安全、文件系统陷阱与嵌套停机时序 |

---

## 二、高阶场景架构（9 篇，生产级架构专题）

每篇围绕一个独立的生产架构大命题展开，聚焦顶层取舍、核心机制协同与真实残余边界，按**核心引擎（`01`–`04`）→ 能力纵深（`05`–`07`）→ 垂直与验证（`08`–`09`）**三段组织：

| 篇号 | 主题 | 解决的核心生产架构问题 |
| :---: | --- | --- |
| `01` | [多协议适配、跨模型无缝切换与高可用容错](01-multi-protocol-and-model-resilience.md) | 三类历史托管模式选型、五级来源只读投影与四大协议隐蔽约束、切换生效时机与三层事实取证、三元组方言与思考回放分流、精准防竞态静默降级、流式中断用量抢救与桌面凭据隔离 |
| `02` | [长程 Agent Loop：状态机、权限审批、预算收尾与终态分离](02-agent-loop-and-state-machine.md) | 单循环三层职责划分、受理空窗期启动所有权与锁内 `drain-or-finish`、开放轮次闭合、六类容错与无栈挂起留现场、停止四步因果与租约阻止态、预算收敛与三层终态分离 |
| `03` | [Function Tool 管线：工具面治理、顺序守卫与受控执行](03-function-tools-and-guard-pipeline.md) | 工具形态分工与动态 Schema 投影、真实顺序锁定的六层前置守卫（二元组防冒充、`move_or_rename` 防 TOCTOU、双指纹与单槽驱逐）、并发只读取消全回收、两阶段整理与 OOXML 字节保真补丁 |
| `04` | [提示词装配与上下文工程：模块化构建、左锁缓存与分级容量治理](04-prompt-and-context-engineering.md) | 工具组合条件装配、运行轮廓与单会话多角色视角隔离、唯一装配源与离线脱敏重建、视觉合成桥接与禁静默丢图、换模型失效校准与防虚高误压缩、序列化二分游标与轮间四重保真摘要 |
| `05` | [混合知识检索与异步长期记忆架构](05-hybrid-knowledge-and-async-memory.md) | 本地 vs 云端 RAG 分歧、单一发布水位线与读时拷贝双哈希/活跃取消抢占 OCR、来源分层与大目录门禁、独立限核向量子进程与跨异步窗口核对、两阶段提炼与五道并发防线（含防 ABA 复活） |
| `06` | [原位文件安全、本地执行底座与写协调撤销链](06-in-place-file-safety-and-runtime.md) | 三域最小凭据与完整权限求值链、POSIX `openat`/`O_NONBLOCK`/排他重命名与文件夹身份识别、受管浏览器防 SSRF 本地代理、取消免疫写租约与断层感知折叠撤销、互动网页状态桥接/离线同源隔离与 `VACUUM` 容灾 |
| `07` | [能力扩展体系（Skill / MCP / A2A）与单/多 Agent 落地边界](07-extensibility-and-multi-agent-boundary.md) | 多源 Skill 供应链消毒与防跨空间偷读、三层扁平约束与保缓存渐进披露、MCP 单 Owner 协程与 `stdio` 进程纳管、A2A 同源校验与远端取消分界、并行/隔离/独立决策三层拆分判断与四条子任务契约 |
| `08` | [从通用 Agent 到垂直领域 Agent：按业务形态设计 Harness 工程架构](08-trustworthy-vertical-agent.md) | 从 Prompt、Skill 到专职空间的选型依据、三步决策链推导五种能力分工（规则直出/计算实测/常规模型/深度推理/混合协同）、四层垂直 Harness 架构（宿主隔离/对话控制分层/主客观异步取证/确定性沉淀）与不同档位模型弹性 |
| `09` | [Agent 可信性与量化评测：故障归因、受控对照与三层裁决](09-agent-evaluation-platform.md) | 四层可信目标、五步运行故障归因、六种受控模式与四道公平性守卫、纯文件双域隔离与去噪锁文件指纹、内存合成题库与穿透式 L1/L2/L3 裁决、三类任务收益拆解与统计分母口径 |

---

## 三、按工程与面试高频问题速查

| 你想复习或讲述的问题 | 直达入口 |
| --- | --- |
| 为什么多轮对话越来越贵、改一个字缓存失效、开思考莫名截断？ | [00-1 大模型运行底座](00-1-llm-runtime-foundations.md) · [00-2 从零搭建 Agent](00-2-agent-paradigms-and-skeleton.md) |
| 对话中途换模型/换厂商怎么保证不失忆，缓存和思考签名怎么处理？ | [01 多协议适配与跨模型无缝切换](01-multi-protocol-and-model-resilience.md) |
| 几十步长任务怎么防止崩溃丢状态、重复执行副作用、审批卡死或模型口头假完成？ | [02 长程 Agent Loop](02-agent-loop-and-state-machine.md) |
| 几十个工具怎么防选错、守卫与人工审批顺序为何不能乱、并发只读有什么坑？ | [03 Function Tool 管线](03-function-tools-and-guard-pipeline.md) |
| 多场景提示词如何不打架、技能目录多了怎么保缓存、上下文爆窗怎么分级压缩？ | [04 提示词装配与上下文工程](04-prompt-and-context-engineering.md) |
| 本地磁盘/全文/向量/OCR 怎么不加全局锁保一致，异步记忆怎么防覆盖用户手改？ | [05 混合知识检索与异步长期记忆](05-hybrid-knowledge-and-async-memory.md) |
| 放弃云端沙箱直接在用户本地目录操作，怎么防路径逃逸、并发写踩踏与误删？ | [06 原位文件安全与写协调撤销链](06-in-place-file-safety-and-runtime.md) |
| Skill、MCP、A2A 怎么选型治理，单 Agent 什么时候才真的需要拆成多 Agent？ | [00-4 协议图谱](00-4-agent-protocols-and-ecosystem.md) · [07 扩展与多 Agent 边界](07-extensibility-and-multi-agent-boundary.md) |
| 怎么把通用 Agent 改造成可信的垂直领域 Agent（什么时候用规则、常规模型、深度推理或混合）？ | [08 垂直领域 Harness 工程架构](08-trustworthy-vertical-agent.md) |
| 提示词或模型改完怎么定位退化、设计对照实验，并防止评测器“自己骗自己”？ | [09 Agent 可信性与量化评测](09-agent-evaluation-platform.md) |

---

## 四、修订规程

1. 按需复盘或针对阅读后发现的不足做定向修订，统一遵循仓级写作规范 [tech-writing](../../.agents/skills/tech-writing/SKILL.md)，保持 14 篇正文去业务源码耦合、零私有符号与陈述式架构叙事；
2. 若未来对照最新实践补充新证据或更新机制，先明确受影响篇目清单再逐篇修订，并同步核验配图与全仓相对链接。
