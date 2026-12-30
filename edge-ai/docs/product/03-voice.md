# 03 · 录音、转写与回听

[产品目录](README.md) · [系统与权限](08-android.md) · [录音准备](../../prototype/preview.html#voice/ready)

## VO-01　发起采集

首页、桌面快捷操作、磁贴都到同一录音页。用户按下录制才开始请求权限。已有会话直接返回。拒绝麦克风不能阻塞导入、文字或历史记录。录音页以计时、波形和结束保存为主，重点标记完全可选。

| 状态 | 用户看到与能做的操作 | 必须守住的边界 |
| --- | --- | --- |
| [首次授权](../../prototype/preview.html#voice/permission) | 先说明麦克风，再单独说明通知 | 尚未采集，不预先走表 |
| [麦克风拒绝](../../prototype/preview.html#voice/denied) | 导入已有录音、恢复权限或返回 | 从设置回来仍由用户发起 |
| [拒绝通知](../../prototype/preview.html#voice/no-notification) | 页面提示从应用内停止 | 不依赖通知抽屉作为唯一入口 |
| [录制中](../../prototype/preview.html#voice/recording) | 录制时长、暂停、标记、结束保存、收起 | 临时转写不参与正式检索 |
| [暂停](../../prototype/preview.html#voice/paused) | 保持时长，继续或结束 | 暂停间隔不计入原声 |
| [收起](../../prototype/preview.html#voice/background) | 首页显示同一录音条，通知可控制 | 不重置波形、时长和标记 |
| [输入中断](../../prototype/preview.html#voice/interrupted) | 先检查保留片段，结束保存后可开新录音 | 区分中断与正常结束，不补造缺失的语句 |
| [写入中](../../prototype/preview.html#voice/saving) | 校验文件，禁用重复保存 | 校验完才新增一条记录 |
| [保存失败](../../prototype/preview.html#voice/save-failed) | 保留片段，清理缓存后重试 | 放弃已录内容前二次确认 |

## VO-02　导入和异步转写

从首页导入按钮或录音准备页打开[系统文件选择](../../prototype/preview.html#voice/import)。展示文件名与可读时长，确认后先存原声。[损坏文件](../../prototype/preview.html#voice/broken)要能重新选，不生成无效条目。外部分享同样使用收件确认。

[转写进行中](../../prototype/preview.html#voice/waiting)与[转写失败](../../prototype/preview.html#voice/failed)都能回放原声。模型缺失时进入模型空间，返回后手动重试。重复启动只采用最后一个仍有效的任务。人工备注先于机器任务完成时，优先保留手写内容。分段转写按实际时间排序，长音频在手机端须验证跨段改口、取消与续跑。

## VO-03　详情与校订

[逐字稿](../../prototype/preview.html#voice/detail)把时间、说话人和原句放在一起。点句定位，播放由用户决定。支持拖动、倍速和回到当前句。说话人名仅用于合成样本，不承诺自动识别身份。手动滚动暂停跟随，编辑时不得自动抢走焦点。

[校订](../../prototype/preview.html#voice/edit)保存后保护人工改动，标记丢失不应影响回听。[精简纪要](../../prototype/preview.html#voice/brief)的关键结论跳回对应段。周会录音能证明周五上午，具体钟点须看白板。

**走查**：一次全程不打点，一次标记后暂停再继续。分别在收起、通知停止和模拟来电下核对最终条数、时长及中断标识。演示录音用压缩时间轴，建议至少录 8 秒，观察改期和地点两句都出现。导入的周会样本按 38 秒原始时间轴演示。实际设备另测保留片段能否解码、有无静音和截断。
