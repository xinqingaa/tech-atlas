# 交互原型索引

本目录按产品独立维护静态 HTML 交互原型。原生客户端在进入页面编码前，先逐项核对所属产品的原型视觉、信息层级、状态反馈与交互约束。

| 项目 | 原型目录 | 当前状态 | 关联上游文档 |
| :--- | :--- | :--- | :--- |
| **海港（Harbor）** · 原生 Android | [harbor/](harbor/README.md) · [打开原型](harbor/index.html) | **已定稿（v2）**，已完成双轮浏览器核验，作为 `kotlin-app/` 视觉与交互基准 | [产品方案](../docs/android/product/product.md) · [设计语言](../docs/android/product/design.md) · [架构方案](../docs/android/product/architecture.md) |
| **轻录（SnapNote）** · 端侧 AI | [edge-ai/](edge-ai/README.md) · [打开原型](edge-ai/index.html) | **V1 核心界面已就绪**，按新增原生能力微调并走查后进入 `edge-ai/` 切片编码 | [产品方案](../docs/edge-ai/product/product.md) · [交互设计](../docs/edge-ai/product/design.md) · [工程架构](../docs/edge-ai/product/architecture.md) |

两个产品的视觉语言、信息密度与业务边界完全独立，互不混用；通用文档阅读器由 [tools/reader/](../tools/reader/README.md) 单独维护。
