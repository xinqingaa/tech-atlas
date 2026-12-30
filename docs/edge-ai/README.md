# Android 端侧 AI · 应用工程实践与学习指南

[仓库首页](../../README.md) · [跨领域知识地图](../README.md) · [当前位置](#edge-study-status) · [18 篇知识大纲](guide/curriculum.md) · [轻录工程入口](../../edge-ai/README.md)

目标是能独立设计、评审和交付 Android 上的端侧 AI 应用。以真实使用为起点，重点练习原生能力接入、推理引擎生命周期与取消治理、1B–4B 小模型受控提取与真机资源验证；不以算法/算子研发或第三方推理引擎源码二开为目标。

<a id="edge-study-status"></a>

## 一、当前进度与接续位置

**当前回归轻录 SnapNote（方案 A），已完成上游产品、交互与架构对齐，准备微调原型后进入分切片工程初始化。**

- **已确认的产品方向（轻录 V1 纯离线）**：保持“已保存个人记录”的单一清晰心智（语音 + 图片 + 文字 + 出处核对 + HITL 行动），接入 **5 项精选 Android 原生能力**：① 系统分享单向收件（`ACTION_SEND` 收件即落盘为正式记录）、② `Photo Picker` + `OpenDocument` 外部音频导入、③ `ForegroundService(microphone)` 前台保活录音与 `AudioFocus` 打断保底、④ `CalendarContract` 系统日历预填交接、⑤ `App Shortcuts` / `TileService` 快捷启动。录音打重点标记改为可选，视觉默认轻量 OCR（端侧 VLM 按需可选）。详见[产品方案](product/product.md)。
- **设计与原型**：[交互设计](product/design.md)与[工程架构](product/architecture.md)已对齐轻录 V1；现有[轻录高保真原型](../../prototype/edge-ai/README.md)已覆盖主体 4-Tab 交互，按新增原生能力微调 4 处细节并走查后，再在 [edge-ai/](../../edge-ai/README.md) 按 3 个垂直切片启动编码（切片 1 文字+LLM → 切片 2 语音+前台服务 → 切片 3 视觉+分享+混合检索）。
- **教材节奏**：基础 8 篇（`00-1–00-8`）已全部定稿；10 篇端侧应用场景专题（`01–10`）已与 [Agent 工程](../agent-engineering/README.md) 完成去重对齐，当前暂停正文编写，待轻录切片跑出真机代码与实测证据后按需反推沉淀。
- **个人学习与回查方法**：已通读基础 8 篇建立宏观认知，尚未在真机落地端侧推理工程，具体掌握程度保留未知。后续按实际工程问题回查对应篇章；遇到抽象机制或公式卡点，先拿小例子把数字含义拆清再引入符号，场景篇直接承接已有跨端/Android/Agent 经验聚焦端侧差异增量。

## 二、从用户操作进入端侧架构

以轻录统一回归样本“录音里改口了初稿时间，白板照片写着负责人与角落批注，最终怎么核对并建日程”为例：

| 先解决的问题 | 轻录需要作出的判断 | 可复用的已有经验 |
| :--- | :--- | :--- |
| 怎么低摩擦留下原件且不断录、不丢权？ | 录音走 `ForegroundService(microphone)` 脱离 Activity 寿命；系统分享/导入立即拷入私有目录 | [Android 生命周期](../android/02-concurrency-lifecycle-and-process-death.md) · [媒体资源](../android/04-media-images-and-short-video.md) |
| 哪一步交给规则/专用模型，哪一步交给 3B SLM？ | 语音转写用 `sherpa-onnx`、票据/白板默认轻量 OCR；3B SLM 经 GBNF 约束做结构提取与窄范围问答，缺乏依据明确拒答 | [垂直 Harness 能力分工](../agent-engineering/08-trustworthy-vertical-agent.md) |
| 停止生成后多久能安全发起下一问？ | UI 立刻撤销旧请求发布资格，调度器必须等 Native `llama_decode` 返回并清理槽位后才复用上下文 | [Agent 停止与收尾](../agent-engineering/02-agent-loop-and-state-machine.md) · [端侧推理服务大纲](guide/curriculum.md#runtime) |
| 怎么证明真的省事且设备撑得住？ | 复用三层评测口径，叠加手机五维实测（TTFT 分段、Decode 分位数、峰值 PSS、5 分钟温升、任务质量） | [Agent 量化评测](../agent-engineering/09-agent-evaluation-platform.md) · [真机性能大纲](guide/curriculum.md#evaluation) |

## 三、10 篇应用场景专题速查（复用 Agent 工程，聚焦端侧增量）

| 需要做的工程判断 | 对应专题大纲 |
| :--- | :--- |
| [选什么小模型和运行时？怎么管 JNI 取消、多模型内存与资产交付？](guide/curriculum.md#runtime) | `01` 选型与运行时 · `02` Android 推理服务与取消排空 · `03` 多模型内存与进程隔离 · `04` GB 级模型资产治理 |
| [手机语音/视觉怎么接入？本地混合检索与 3B 约束执行怎么落地？](guide/curriculum.md#multimodal) | `05` 端侧语音管线 · `06` 端侧视觉与分享接入 · `07` 移动混合检索与一致性 · `08` 窄窗上下文、GBNF 与 HITL |
| [怎么在真机测出瓶颈与收益？何时走端云混合或交接桌面 Agent？](guide/curriculum.md#evaluation) | `09` 真机性能剖析与五维评测 · `10` 端云混合脱敏与跨端 Agent 协同 |

## 四、基础八篇的回查入口（已定稿）

| 正文 | 初读留下一个认识 | 工程中遇到什么再回查 | 做决定时深入到哪里 |
| :--- | :--- | :--- | :--- |
| [00-1｜手机上到底能跑什么 AI？](00-1-phone-ai.md) | 不同任务需要的模型与资源不同 | 飞行模式下哪些能力仍能工作？ | 区分预计算索引与实时推理，判断专用模型、本地生成或云端分工 |
| [00-2｜一段文字怎么变成能算的数字？](00-2-text-to-numbers.md) | 文字切成 Token 再映射成向量 | 输入很短为何吃掉大量窗口？ | 核算模板与分词开销，借矩阵形状估算计算规模 |
| [00-3｜模型为什么能“读懂上下文”？](00-3-attention-and-transformer.md) | 同一个词受前文注意力影响 | 同问句换一段前文为何答法不同？ | 看注意力如何组合信息与历史变长的代价 |
| [00-4｜回答为什么是一个字一个字蹦出来的？](00-4-sampling-and-generation.md) | 等首字与逐字生成是两道瓶颈 | 首字慢、后面快，先查哪一段？ | 区分 Prefill 算力墙、Decode 带宽墙、采样与 UI 显示 |
| [00-5｜对话越长越吃内存：KV-Cache 账本](00-5-kv-cache.md) | 缓存省重算但也吃物理内存 | 追加与改写开头为何延迟差很多？ | 核算容量、前缀复用条件与系统四本内存账 |
| [00-6｜6GB 的模型是怎么塞进手机的？](00-6-quantization.md) | 压缩权重可能引入离群值误差 | 换更小量化文件后提取更易错吗？ | 对照量化误差、体积与 GBNF/提取任务质量 |
| [00-7｜模型文件怎么变成手机里的运行进程？](00-7-file-to-process.md) | 文件大小和运行占用是两笔账 | 文件存得下，加载为何仍 OOM？ | 区分 `mmap`、RSS/PSS、工作区与对象释放次序 |
| [00-8｜手机里的 CPU、GPU、NPU 谁在干活？](00-8-hardware-execution.md) | 请求加速配置不等于实际执行 | 加线程反而慢、连跑 5 分钟掉速？ | 对照大小核木桶效应、后端回退日志与温控降频 |
