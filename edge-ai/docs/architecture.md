# KeepNote · 工程架构评审与技术决策

本文件是 KeepNote Android 客户端（[edge-ai/](../README.md)）的模块边界、核心架构决策（ADR）、数据归属与真机验证方案的评审稿，尚无原生实现。[产品范围](product/01-overview.md)与[切片计划](guide/curriculum.md)分别维护，页面与状态约束见[交互设计](product/09-design.md)，交互基准见[原型说明](../prototype/README.md)。

按垂直切片评审落地：每个切片开工前复核本次功能依赖的 ADR、状态/资源所有权与失败回收边界，获授权后再进入编码，不提前为未立项能力过度设计。

---

<a id="decisions"></a>

## 一、核心架构决策记录（ADR）

每项决策均附带代价与**推翻重评条件**：

| 编号 | 决策主题 | 选定基线方案 | 不选的方案 | 选择理由、代价与推翻重评条件 |
| :--- | :--- | :--- | :--- | :--- |
| **ADR-01** | 宿主技术栈 | **纯 Kotlin + Jetpack Compose**（Android 原生优先） | 首期写 Flutter 跨端插件胶水 | 零桥接摩擦，直接对接 Android 生命周期、`ForegroundService`、`ACTION_SEND`、JNI/NDK；若未来需多端 UI 再把 Kotlin 引擎层抽为插件 |
| **ADR-02** | 成熟推理组件选型 | **文本生成 / GBNF**：`llama.cpp`（JNI，集成官方版本，不做引擎源码二开）；**离线语音**：`sherpa-onnx`（VAD+ASR，按需与 `whisper.cpp` 对照）；**视觉**：轻量本地 OCR 为默认（端侧 VLM 按需可选） | 封闭托管 API（仅绑 AICore）或重型自研/二开引擎 | 全部透明离线可控、聚焦应用层集成与真机治理；代价是维护 `arm64-v8a` 多 `.so` 体积与统一调度；**推翻条件**：若目标机型上 `LiteRT-LM` 或其他成熟运行时在延迟/功耗显著胜出，经同条件基准对照后通过契约层替换 |
| **ADR-03** | 原生系统接入边界 | **收件确认后落盘 + 独立前台录音服务**：`MaterialIngestor` 统一接管 `ACTION_SEND` / `Photo Picker` / `OpenDocument`，用户确认后将 `content://` 流式拷入私有目录；`RecordingService`（`ForegroundService(microphone)` + `AudioRecordingCallback`）独立拥有音频采集与落盘寿命 | 维护跨应用长期 URI 权限或临时未保存会话状态机；或把录音寿命绑在 Activity | 副本提交后可独立读取，录音中断与输入静音仍按[原生能力约定](product/08-android.md)处理；代价是引入显式前台通知与私有存储拷贝；**推翻条件**：仅当超大文件拷贝耗时成为实测瓶颈时再评估受控引用 |
| **ADR-04** | 推理运行进程边界 | **首版单进程 + 独立原生工作线程与显式资源所有权** | 首版拆独立 `:inference` 远端进程 | 免去 Binder 1MB 限制、大帧音频/图片 `SharedMemory` 零拷贝与跨进程重连复杂度，首版高 ROI；**推翻条件**：若真机实测 Native 崩溃率高或必须靠杀子进程回收 LMK 压力，再启动 `:inference` 隔离改造 |
| **ADR-05** | 多模型驻留与并发 | **单重模型互斥租约（`ModelLease`）**：同一时刻至多一个重型模型（SLM 或可选 VLM）占主预算；录音/拍图落盘独立，轻量模型（VAD/OCR/Embedding）按水位留存并响应 `onTrimMemory()` 卸载 | 所有模型预热常驻、多任务并发推理 | 降低并发峰值，仍需实测系统回收风险；**推翻条件**：若冷加载成为主要等待且目标机型实测余量充足，再对照轻量常驻策略 |
| **ADR-06** | 能力与 HITL 动作抽象 | **按能力拆分独立契约**（语音转写 / 视觉提字 / 向量化 / 文字生成），**受控动作与 HITL 执行契约独立于推理引擎层**，共享 `TaskEvent`、取消令牌与 `ModelLease`；系统日历走隐式 `Intent.ACTION_INSERT` | 泛化 `run(bytes)` 接口，或允许模型直接静默调系统写 API | 各能力稳定性、幂等与安全边界迥异；分层隔离杜绝小模型幻觉误写系统，零危险日历权限 |
| **ADR-07** | 多模态存储与检索基线 | **原件存应用私有目录 + SQLite（Room WAL + FTS5）维护权威发布水位线与 `docVersion`**；语义检索用**小规模精确余弦扫描（或 `sqlite-vec`）+ RRF 混合排序**，按嵌入模型指纹隔离向量表 | 大字节塞进 DB；或把桌面重型 ANN 引擎硬搬上手机 | 临时文件原子重命名 + 启动孤立扫描闭环大文件与事务一致性；个人手机千至万级分块下精确扫描内存极省、零召回损失；**推翻条件**：实测语料规模触达延迟瓶颈且有召回对照时再引轻量 ANN |
| **ADR-08** | 依据锁定、恢复与 Debug 隔离 | **一次请求固定 `docVersion` 与实际入选片段，发布前复核；HITL 绑定 `actionId` 幂等键与来源版本；中断问答由用户决定重跑；GB 级权重外置本地导入与原子切换 + Debug 面板 `debugImplementation` 物理隔离** | 事后靠相似度拼凑出处；静默执行动作；序列化 Native 会话快照；模型打进 APK | 避免虚假引用、误写外部系统与引擎状态耦合，守住包体与 Release 零残留红线 |

---

<a id="boundaries"></a>

## 二、模块依赖方向与五类核心契约

```mermaid
flowchart TD
    Native["Android 原生入口<br/>ACTION_SEND · Photo Picker · OpenDocument · Shortcuts/Tile"] --> Ingest[":core:ingest<br/>MaterialIngestor 校验与私有落盘 · RecordingService 前台录音"]
    UI[":app / 页面与 Compose 状态"] --> Tasks[":feature:tasks<br/>采集 · 转写 · 识图 · 问答 · HITL 行动编排"]
    UI --> Ingest
    Ingest --> Library[":core:library<br/>多模态资料库 · 权威水位线 · 私有文件"]
    Tasks --> Library
    Tasks --> Evidence[":core:rag<br/>FTS5 + 轻量向量检索 · 预算裁剪 · 引用复核"]
    Evidence --> Library
    Tasks --> Contracts[":core:ai-contracts<br/>四类推理契约 · HITL 动作契约 · 系统日历交接"]
    Evidence --> Contracts
    Adapters[":core:ai-runtime<br/>llama.cpp JNI · sherpa-onnx · 轻量 OCR (可选 VLM)"] -.实现.-> Contracts
    Adapters --> Scheduler[":core:scheduler<br/>ModelLease 租约 · 取消排空 · onTrimMemory · Thermal"]
    Scheduler --> Assets[":core:model-hub<br/>设备分档 · 本地导入 · SHA-256 · 探活与原子切换"]
    Cloud[":core:cloud-relay (第 10 篇独立实验)<br/>SensitiveDataGuard PII 脱敏 · Hybrid Router · 桌面 Agent 导出"] -.实现.-> Contracts
    Debug[":feature:devtools (debugImplementation 隔离)<br/>五维观测 · 参数对照 · 故障注入"] --> Telemetry[":core:telemetry<br/>脱敏事件与指标总线"]
    Tasks --> Telemetry
    Scheduler --> Telemetry
```

### 模块责任与禁止跨越的红线

| 逻辑模块 | 持有或接收什么 | 对外保证 | 禁止跨越的边界 |
| :--- | :--- | :--- | :--- |
| **页面与交互** | 当前输入、选中范围、播放/缩放位置、活跃请求视图 | 返回页面恢复位置，旧请求绝不覆盖新输入 | 页面销毁绝不得自行释放仍在运行的 Native 对象或强行中断前台录音服务 |
| **采集与收件层** | `RecordingService` 前台录音、`AudioRecordingCallback`、`MaterialIngestor` 流式拷贝 | 确认后校验副本，撤权时报告失败；中断时恢复可读分段；收件不冲掉进行中录音 | 不直接持有推理引擎实例，不把临时 `content://` URI 当长期存储路径 |
| **任务编排** | `requestId`、材料版本、取消意图、阶段事件 | 协调队列、失败与重试，仅当前有效任务可发布结果 | 不触碰底层指针，不绕过资料库版本校验 |
| **多模态资料库** | 原声/原图私有路径、机器稿、人工校订稿、`docVersion`、删除态 | 统一权威判断哪些材料可读、可检索、可引用 | 索引与缓存不能自行裁决材料是否存在 |
| **检索与依据组装** | 查询、候选、RRF 排序、Token 预算、最终入选片段 | 严格区分没检到、被裁掉、生成未采用三类失败 | 绝不把仅出现在候选中却被裁掉的内容标为模型依据 |
| **推理适配层** | 模型输入、运行时返回值、分段事件与错误码 | 将 C++ 句柄、JNI 线程与缓冲寿命严格封在边界内 | 禁止向业务层暴露有效期不明的底层指针 |
| **资源与调度层** | 已装载模型、活跃会话、排队任务、取消排空通知 | 管好 `ModelLease` 复用与释放次序，避免使用中卸载 | 业务模块不得绕过租约私自加载第二个重型模型 |
| **调试观察（Debug）** | 脱敏阶段事件、五维采样、故障注入与合成样本 | 同 `requestId` 从 UI 追到 Native 与硬件状态 | Release 包零残留，绝不记录私人正文 |

### 五类能力契约

1. **语音转写（`SpeechTranscriber`）**：接收采样格式与音频区间；返回段落标识、时间区间、文字与定稿标志。重试按 `materialId + docVersion + segmentId` 幂等合并；缺失逐词时间戳时只给可信段落区间，绝不捏造逐词位置。
2. **视觉提字（`VisionExtractor`）**：接收原图标识、缩放约束与模式（默认 `OCR` / 可选 `VLM`）；返回提取正文、可选区域框与模型标识。解析失败不影响原图可读；VLM 输出标明视觉理解，不捏造未检出坐标。
3. **文本向量化（`TextEmbedder`）**：接收带来源标识文本批次；返回顺序可核对的向量、维度与模型配置指纹。部分失败显式保留失败项防止顺延错位；**维度相同不等于向量空间兼容**。
4. **文字生成（`LlmGenerator`）**：接收问题、裁剪后的受限证据、采样配置与可选 GBNF/JSON 约束；返回带 `requestId` 的增量输出、结束原因与耗时统计。**底层计算退出与界面停显是两个独立事件**。
5. **受控动作与 HITL（`ActionExecutor`）**：经 GBNF 约束解码产出结构化待办/日程草案，绑定唯一 `actionId` 幂等键与来源 `docVersion`，必须经用户确认方可执行；内部待办支持撤回，系统日历走 `Intent.ACTION_INSERT` 预填交接并诚实展示外部状态。

---

<a id="ownership"></a>

## 三、多模态数据存续与失效传播矩阵

原声与原图不可重建，机器解析稿、文本块与索引可按版本重算，人工校订独立受保护。

| 数据类别 | 最小关联字段 | 有效条件 | 异常恢复方式 |
| :--- | :--- | :--- | :--- |
| **原始材料（音频/图片/文本）** | `materialId`、类型、来源、落盘态、私有路径、内容哈希 | 写入完成且未撤下 | **不可由推理结果恢复**；临时文件原子安置 + 启动孤立扫描 |
| **解析与校订稿** | `materialId`、来源区间（时间段/图区）、`docVersion`、来源（机器/人工） | 原件存在且当前稿可读 | 机器稿可重算；**人工校订单独升版本，严禁被重跑覆盖** |
| **文本分块（Chunks）** | `materialId`、`docVersion`、字符区间、切分规则版本 | 原文版本与切分配置匹配 | 从指定有效版本重切 |
| **检索索引（FTS5 + 向量）** | `chunkId`、嵌入模型指纹、构建批次、发布水位线 | 材料未删且指纹匹配 | 换模型先在候选批次重建，校验后原子切换水位线 |
| **回答依据与摘要** | `requestId`、范围快照、入选 `chunkId` + `docVersion`、模型版本 | 实际送入模型且来源均仍有效 | 任一关键来源失效即标过期，提示重查 |
| **推理会话与 KV-Cache** | 模型实例、前缀哈希、有效位置与缓存配置 | 全部复用条件匹配 | 易失态，可随时丢弃重算，不作业务持久历史 |

### 失效传播矩阵

| 发生的变更 | 必须立即处理 | 可以安全保留 |
| :--- | :--- | :--- |
| **人工修正日期或文字** | 撤下旧 `docVersion` 的分块、索引、关联回答引用与**未确认草案**，重建受影响材料 | 原声/原图、未变段落及无关材料 |
| **对同一图片重跑 OCR / 可选 VLM** | 生成新 `docVersion` 覆盖机器稿，人工已校订部分受保护不静默覆写 | 原图及无关材料 |
| **更换向量模型或预处理规则** | 阻止新查询混用旧向量索引，按新指纹建候选批次重建 | 原件、原稿及兼容的 FTS5 全文索引 |
| **更换生成模型（SLM）** | 停止或排空旧会话，清理不可复用 KV-Cache | 检索索引与原始材料；历史回答标明原模型 |
| **删除一条材料** | 先在事务内阻止新读取、结果发布与关联草案确认，再回收私有文件与派生数据 | 其他独立材料与脱敏统计计数 |

> **必测版本竞态反例**：后台转写/OCR 启动时读取 `docVersion = 1`，期间用户校订保存为 `docVersion = 2`，旧任务完成回写时必须放弃写入——**版本校验与落盘必须在同一 SQLite 写事务内完成**。

---

<a id="flows"></a>

## 四、四条端到端运行链路与故障复现点

### 1. 采集/分享收件到可检索
1. 前台服务录音、拍照或 `MaterialIngestor`（`ACTION_SEND` / `Photo Picker` / `OpenDocument`）分配 `materialId` 并流式写入私有临时文件。
2. 校验可读性与基本元数据后原子重命名至目标目录，随后通过 SQLite 事务提交数据库记录；两步间崩溃由启动孤立扫描兜底。
3. 仅对已可读原件调度离线转写（`sherpa-onnx`）或轻量 OCR，定稿后先发布 FTS5 全文，再异步补齐语义向量并推进发布水位线。
- **故障复现点**：分别在“原件写盘完成但 DB 未提交”“转写/OCR 进行到一半”“向量写入但水位线未推进”处中断重启，核对零重复记录、零虚假完成、人工校订零覆盖。

### 2. 有据多模态问答（含 GBNF 约束解码）

```mermaid
sequenceDiagram
  participant U as 用户
  participant T as 问答任务
  participant L as 多模态资料库
  participant R as 检索与预算裁剪
  participant M as llama.cpp 生成模型
  U->>T: 提问并指定范围
  T->>L: 读取有效材料水位线与未索引清单
  L-->>T: 当前有效集合
  T->>R: FTS5 + 轻量向量 RRF 召回与真实分词预算裁剪
  R-->>T: 候选清单 + 实际入选片段
  alt 无足够依据
    T-->>U: 说明未命中或未索引完，附搜索入口
  else 有可用片段
    T->>M: 问题 + 实际入选片段 (+ 可选 GBNF 语法)
    M-->>T: 带 requestId 的增量输出
    T->>L: 发布前复核来源版本仍有效
    T-->>U: 展示回答与原声/原图引用，或提示来源已变更
  end
```

- 预算从模型上下文扣除系统要求、模板、问题与回答预留，**按 `llama.cpp` 真实分词器计量**；放不下先去重再裁候选，含更正/否定的片段绝不可拦腰截断。

### 3. 停止生成、排空退出与安全复用

```mermaid
stateDiagram-v2
    state "排队等待租约" as Queued
    state "Native 推理中" as Running
    state "撤销 UI 发布资格" as Stopping
    state "等待底层安全返回" as Draining
    state "已取消并释放租约" as Cancelled
    state "正常完成" as Done
    state "异常失败并回收" as Failed

    [*] --> Queued
    Queued --> Running: 取得 ModelLease
    Queued --> Cancelled: 执行前取消
    Running --> Stopping: 用户停止 / onTrimMemory / 新请求抢占
    Stopping --> Draining: 置位 Native 取消原子标志
    Draining --> Cancelled: llama_decode 返回并清理槽位
    Running --> Done: 遇 EOS 或上限
    Running --> Failed: 记录原因并归还句柄
```

- 界面切到新请求后，旧请求立即撤销发布资格丢弃迟到回调；调度器**绝不靠超时推定底层已退出**，必须等 `Draining` 收到 Native 返回确认才把上下文交给下一请求。

### 4. 本地模型导入、探活校验与原子切换
- 核对设备 RAM 档位与剩余空间 → 导入候选暂存区 → 核验字节数与 SHA-256 → 排空旧会话 → 极短输入探活推理通过 → 原子切换默认模型清单并标记受影响的向量批次；失败回滚保住旧模型与原件。

---

<a id="measure"></a>

## 五、行为验证矩阵、五维观测与 Debug 隔离

### 1. 主动制造失败的行为验证矩阵

| 用户行为 | 必须保留的因果关系 | 主动故障注入点 |
| :--- | :--- | :--- |
| **前台录音与外部导入** | 原声落盘、时间区间、临时稿与定稿 | 锁屏、来电与输入被静音时检查保底分段；在改口日期处加停顿查 VAD/ASR 漏字 |
| **分享收件与拍图 OCR** | 私有副本隔离、原图版本、缩放参数与提取文本 | 来源 App 撤权/删原图核对副本可读；录音中触发 `ACTION_SEND` 验不打断录音；测低对比角落批注 |
| **本地混合检索** | `docVersion`、切分边界、水位线与排序 | 把旧日期与更正日期切在不同块，换同义词提问检查召回 |
| **有据问答与 HITL** | 候选、实际送入片段、GBNF 合法率、幂等键与出处 | 刻意收紧输入预算找更正句消失点；连点确认验防重、撤回与日历交接诚实提示 |
| **删除与取消竞态** | 原件、索引、`requestId` 代次与发布闸口 | 删除/校订后重放旧任务回调并重启；Prefill/Decode 阶段停止后立刻重发 |
| **更换模型资产** | SHA-256 校验、探活与回退路径 | 注入截断坏模型与导入中断，核对旧模型与个人资料零受损 |

### 2. 五维真机观测口径（同 `requestId` 单调时钟）

真机实测与对照记录随工程沉淀在 [edge-ai/](../README.md) 工程目录内，统一按五维口径采样（须注明机型、系统、构建、模型与样本量）：

1. **TTFT 分段瀑布**：排队 → 加载 → 检索 → Prefill → 首 Token → 首帧可见字符；
2. **Decode 吞吐分位数**：记录 P50/P95 及回调合批、UI 刷新间隔；
3. **物理内存快照（PSS / RSS）**：冷加载后、推理峰值、卸载回收后三点对照；
4. **5 分钟持续推理热节流曲线**：对齐 `ThermalStatus` 与吞吐衰减；
5. **任务质量分**：识别误差、检索命中、引用忠实度与 GBNF 结构合法率。

**首个资源对照实验**：方案 A（用完即卸，严控常驻）vs 方案 B（轻量 ASR/OCR/Embedding 按水位留存，仅 SLM/可选 VLM 互斥装卸），用同批合成样本对比冷热等待、峰值 PSS 与 5 分钟热曲线。

### 3. Debug 观测平台（`debugImplementation` 物理隔离）
收口于「设置 → 端侧 AI 调试平台」，提供四类能力：**看过程**（分段瀑布与后端/热状态）、**查内容**（仅对合成样本回看转写/OCR/召回与真实 Prompt，日常零私人正文）、**造故障**（取消延迟、过期回调重放、模拟 `onTrimMemory`、坏模型副本）、**做对照**（单变量 A/B 切换量化/线程/CPU vs GPU/KV 量化与开关 GBNF）。Release 包零残留。

---

## 六、端云混合路由与跨端 Agent 协作（第 `10` 篇独立实验）

KeepNote V1 纯离线，不引入云端路由选项。第 `10` 篇在独立实验中验证 `:core:ai-contracts` 与 `:core:cloud-relay`：

1. **端侧 PII 脱敏守卫（`SensitiveDataGuard`）**：任何离开设备的文本先经端侧敏感实体替换并展示脱敏预览，未经显式确认绝不发出；本地失败绝不静默上传。
2. **分层混合路由（`Hybrid Router`）**：高频轻任务与隐私问答本地闭环，复杂多步规划经脱敏确认路由云端强模型并回端侧校验执行；断网平滑降级。
3. **三方量化对照**：同批合成任务对比 **纯端 / 纯云 / 端云混合** 的端到端延迟、Token 成本、任务完成率与断网可用率。
4. **桌面 Agent 协作留口**：支持用户主动勾选 KeepNote 记录，打包为自包含结构化契约（原件哈希、转写/OCR 稿、摘要与来源元数据）导出交接给外部桌面任务 Agent 执行长链路工作流。
