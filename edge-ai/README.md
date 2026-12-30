# 轻录 SnapNote · Android 工程入口（待初始化）

本目录专用于承载端侧 AI 自研 Android 应用 **轻录（SnapNote）**（Kotlin + Jetpack Compose + `llama.cpp` / `sherpa-onnx` / 轻量本地 OCR），与海港工程（`kotlin-app/`、`shared/`）物理隔离。

当前已完成目录清洗，尚未初始化 Gradle 原生工程。

## 编码前核对的上游文档

- **产品范围与 3 切片计划**：[轻录产品方案](../docs/edge-ai/product/product.md)
- **页面状态与交互约束**：[轻录交互设计](../docs/edge-ai/product/design.md) · [高保真原型](../prototype/edge-ai/README.md)
- **模块拓扑、ADR 与取消/恢复边界**：[轻录工程架构](../docs/edge-ai/product/architecture.md)
- **端侧知识回查**：[端侧 AI 学习指南](../docs/edge-ai/README.md) · [18 篇知识大纲](../docs/edge-ai/guide/curriculum.md)

## 分切片推进计划（获授权后依次初始化）

1. **切片 1｜文字 + 端侧 LLM 心脏**：初始化 Android 多模块工程、文字记录、本地模型导入校验、`llama.cpp` JNI 推理与取消排空状态机、GBNF 约束摘要/HITL（含系统日历交接）及 Debug 观测面板初版。
2. **切片 2｜离线语音 + 原生采集**：接入 `ForegroundService(microphone)` 前台保活录音、`AudioFocus` 打断保底、`OpenDocument` 外部音频导入、`sherpa-onnx` 离线转写与校订、以及桌面长按/下拉磁贴快捷入口。
3. **切片 3｜视觉 + 分享收件 + 混合检索**：接入拍照/`Photo Picker`、`ACTION_SEND` 单向分享收件落盘、轻量本地 OCR、SQLite FTS5 + 轻量向量混合检索与跨条有据问答。

## 初始化后的工程内文档与卫生约定

- 同步在本目录下建立 `docs/` 实操手册（模块读码地图、功能修改落点、JNI/五维真机调试与实测记录），沿用海港的高可控标准，每次代码交付附精简 Review 导览。
- 严禁将模型权重（`.gguf`/`.onnx`/`.tflite`/`.litertlm` 等）、私人录音/照片/正文或第三方整仓源码提交进 Git；真机评测仅使用合成测试样本。
