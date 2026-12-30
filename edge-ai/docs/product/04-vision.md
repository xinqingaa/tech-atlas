# 04 · 图片、提字与局部核对

[产品目录](README.md) · [拍图入口](../../prototype/preview.html#vision/capture) · [平台边界](08-android.md)

## VI-01　取得并保存原图

| 来源 | 确认前 | 成功与退路 |
| --- | --- | --- |
| [相机](../../prototype/preview.html#android/camera) | 确认拍摄结果或重拍 | 确认存入后展示原图，取消不生成记录 |
| [相册](../../prototype/preview.html#android/gallery) | 核对选中的一张图 | 取不到云端字节时提示先下载，允许重选 |
| [外部分享](../../prototype/preview.html#android/share) | 预览接收内容与类型 | 保留当前录音，图片存成独立条目 |
| [提字示例](../../prototype/preview.html#vision/sample) | 在白板、票据和技术书页间切换 | 用于交互评审。本机选图只预览，合成热点不得套到真实文件 |

## VI-02　识别状态

先确认私有原件可读，再尝试轻量 OCR。[提取中](../../prototype/preview.html#vision/waiting)可以离开或查看原图。[失败](../../prototype/preview.html#vision/failed)保留原件，允许重试或手工备注。缺模型只影响相应能力。取消解析不能删除原图。深度识图保留为实验对照，不能默认把 OCR 视为表格语义推理。核对性能时使用同一张合成图和同一裁剪框。

## VI-03　原图与内容互相定位

[白板详情](../../prototype/preview.html#vision/detail)可点原图区域查看文字，反向点文字高亮对应区域。仅已保存记录可据此提问或预填待办。没有可信坐标时展示整张图，不画虚构热点。[票据](../../prototype/preview.html#vision/receipt)中的金额分别核对，表格和值需能复制，待办需另行确认。没有依据的税额、币种和单位保持空缺。

[人工校订](../../prototype/preview.html#vision/edit)只改变文字稿，原图像素不变。旧表格和旧回答同时失效。再次识别不得覆盖人工稿。对照原图可发现修正错误，必要时再次校订。

**走查**：白板角落批注单独提问，检查不误指排期行。将周五钟点修改后回到既有回答。模拟 OCR 失败再重试，核对列表里仍只有一条图片。用无文字的合成图片检查本机选图边界。
