# 客户端与 AI 应用工程 · 跨领域知识地图

[仓库首页](../README.md) · [Flutter](flutter/README.md) · [原生 Android](android/README.md) · [Agent 工程](agent-engineering/README.md) · [端侧 AI](edge-ai/README.md)

各领域独立编号。查完整篇目进入上方领域索引，横向比较同一个工程问题在不同平台上的解法用下表。标有“大纲”的链接对应端侧 AI 待写专题。

## 一、按工程问题横向回查

| 想弄清的问题 | Flutter | 原生 Android | Agent 工程 | 端侧 AI |
| :--- | :--- | :--- | :--- | :--- |
| 页面离开或任务中止后，晚到的结果还能生效吗？ | [异步任务与 Isolate](flutter/00-1-dart-language-and-concurrency.md) | [协程与生命周期](android/00-2-kotlin-language-and-coroutines.md) · [进程重建](android/02-concurrency-lifecycle-and-process-death.md) | [长程状态机与停止收尾](agent-engineering/02-agent-loop-and-state-machine.md) | [C++ 对象寿命](edge-ai/00-7-file-to-process.md) · [JNI 取消排空大纲](edge-ai/guide/curriculum.md#runtime) |
| 内存或上下文增长时，哪些资源还能释放？ | [渲染与列表复用](flutter/03-high-freq-rendering-and-lists.md) | [图片与播放器资源](android/04-media-images-and-short-video.md) | [前缀复用与上下文预算](agent-engineering/04-prompt-and-context-engineering.md) | [KV 缓存](edge-ai/00-5-kv-cache.md) · [权重量化](edge-ai/00-6-quantization.md) · [多模型内存防线大纲](edge-ai/guide/curriculum.md#runtime) |
| 计算或动作跨过边界，权限、数据与句柄归谁？ | [Channel 与 FFI](flutter/02-native-interop-and-compute-scheduling.md) | [JNI 与原生计算](android/07-cross-language-jni-and-native-compute.md) | [工具守卫管线](agent-engineering/03-function-tools-and-guard-pipeline.md) · [原位安全与执行底座](agent-engineering/06-in-place-file-safety-and-runtime.md) | [模型文件与进程](edge-ai/00-7-file-to-process.md) · [推理服务接入大纲](edge-ai/guide/curriculum.md#runtime) |
| 新旧数据交错时，哪份结果可信？ | [缓存与实时行情](flutter/01-realtime-data-cache-and-consistency.md) | [实时网络](android/01-realtime-network-and-ws.md) · [持久化与幂等](android/05-storage-migration-and-consistency.md) | [混合知识与异步记忆](agent-engineering/05-hybrid-knowledge-and-async-memory.md) | [移动检索与一致性大纲](edge-ai/guide/curriculum.md#multimodal) · [轻录数据与失效设计](edge-ai/product/architecture.md#ownership) |
| 慢在哪里、错在哪里，如何验证改进收益？ | [UI 与 Raster](flutter/00-2-flutter-framework-rendering-ui.md) · [链路诊断](flutter/06-client-observability-and-diagnosis.md) | [渲染与互操作](android/03-rendering-lists-and-compose-interop.md) · [ANR 排查](android/06-stability-and-r8-delivery.md) | [可信性与量化评测](agent-engineering/09-agent-evaluation-platform.md) | [首字与生成速度](edge-ai/00-4-sampling-and-generation.md) · [硬件执行与 Perfetto](edge-ai/00-8-hardware-execution.md) · [真机五维评测大纲](edge-ai/guide/curriculum.md#evaluation) |
| AI 声称操作成功，怎样确认真实结果？ | [原型交付证据](flutter/07-ai-prototype-evidence-and-delivery.md) · [应用自动化与运行态验证](flutter/08-agent-runtime-control-and-verification.md) | [持久化与重复写入](android/05-storage-migration-and-consistency.md) | [执行权限](agent-engineering/03-function-tools-and-guard-pipeline.md) · [评测与故障归因](agent-engineering/09-agent-evaluation-platform.md) | [约束解码与 HITL 大纲](edge-ai/guide/curriculum.md#multimodal) |

## 二、两条跨领域阅读路径

### 从交互操作追到业务结果

假设自动化工具已经点了“确认”，网络却在结果返回前断开。要判断能否重试，需要三份不同的证据：

1. 在 [Flutter 自动化](flutter/08-agent-runtime-control-and-verification.md)中区分目标组件已找到、手势已发出和页面已改变；
2. 在[海港服务契约](../shared/services/docs/api.md)和 [Android 持久化](android/05-storage-migration-and-consistency.md)中查业务写入如何核实、重复请求如何处理；
3. 对照 [Agent 工具调用](agent-engineering/03-function-tools-and-guard-pipeline.md)与[任务状态机](agent-engineering/02-agent-loop-and-state-machine.md)，判断执行结果未知时应查询、等待还是交给用户核实。

### 从桌面资料问答迁移到手机端侧

假设录音里改口了交付日期，白板照片还写着排期和负责人。回答给出了一个时间，先找出证据在哪一步丢失：

1. 从 [Agent 混合检索](agent-engineering/05-hybrid-knowledge-and-async-memory.md)和[上下文组织](agent-engineering/04-prompt-and-context-engineering.md)区分找到了哪些片段、最终送入了哪些片段；
2. 回到 [Android 媒体资源](android/04-media-images-and-short-video.md)与[进程恢复](android/02-concurrency-lifecycle-and-process-death.md)，核对前台录音与照片落盘在中断或重启后原件是否可读、转写/OCR 是否完成；
3. 对照[多模态与检索大纲](edge-ai/guide/curriculum.md#multimodal)和[轻录数据失效设计](edge-ai/product/architecture.md#ownership)，检查小模型窄窗预算下的更正识别、冲突并列与出处回溯。

## 三、目录约定速查

| 位置 | 放什么 |
| :--- | :--- |
| `docs/<domain>/` 根目录 | `README.md` 索引与平铺编号正文（`00-x` 基础机制，`01+` 场景架构） |
| `assets/` · `widgets/` | 正文引用的矢量 SVG 与按需交互组件 |
| `guide/` | 领域专属路线大纲（如 [端侧 AI 18 篇大纲](edge-ai/guide/curriculum.md)） |
| `product/` | 仅在有本仓代码工程的领域建立（[海港](android/product/README.md) · [轻录](edge-ai/product/product.md)），无工程领域不建 |
