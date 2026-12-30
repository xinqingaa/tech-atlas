# 08 · Android 系统能力与设备验证

[产品总纲](01-overview.md) · [模拟桌面](../../prototype/preview.html#android/home) · [架构边界](../architecture.md)

下表区分平台约定、首版建议和设备实验。版本号指触发特定规则的系统或目标 SDK，项目尚未选定 minSdk 与 targetSdk。HTML 只模拟用户可见结果，不申请 Android 权限。每项上机记录系统版本、目标 SDK、来源应用、设备、合成样本和可复现步骤。

### 在原型里走一次系统交互

从[桌面](../../prototype/preview.html#scenario/capture)长按 KeepNote，选择快速录音，点录制后分别处理麦克风和通知。收起录音，点底部手势条回到桌面。打开相册，从白板图片点分享，在系统面板里选 KeepNote，确认入库。下拉状态栏暂停、继续和停止录音。沿途使用手机内的控件或右侧模拟事件，左侧目录用于另开一个预设场景。

走查时分别核对三个返回位置。取消分享回看原图，收起通知栏回到下拉前的界面，从通知打开录音回到同一会话。浏览器中的桌面、快捷设置和权限框是示意布局，具体风格以设备系统为准。

## AN-01　外部输入与返回

| 能力与依据 | 产品决策及代价 | 设备验证与退路 |
| --- | --- | --- |
| [ACTION_SEND](https://developer.android.com/develop/ui/compose/sharing/receive) 的文字、图片或音频 | 优先接入。读取实际交付的文本或单个流，按内容预览，允许取消。[链接](../../prototype/preview.html#android/url)只保存 URL。声明的 MIME、文件名和长度均需复核，流式复制设置上限，校验成功才发布。多项或不支持类型给原因 | [文字](../../prototype/preview.html#android/text)、[图片](../../prototype/preview.html#android/share)、[音频](../../prototype/preview.html#android/audio)。从[来源应用](../../prototype/preview.html#android/external)发起，分别测空数据、[授权撤回](../../prototype/preview.html#android/revoked)前后、损坏、空间不足。失败清理临时文件，提示重新选择 |
| [任务栈与复用](https://developer.android.com/guide/components/activities/tasks-and-back-stack) | 冷启和新 Intent 通过同一收件流程。每次收件独立标识，重建不重复提交，用户主动再次分享不按内容静默丢弃 | 从来源返回、旋转、快速连点、热启时已有录音。取消返回来源，保存后打开新记录，录音仍可回到原会话 |
| [ACTION_PROCESS_TEXT](https://developer.android.com/reference/android/content/Intent#ACTION_PROCESS_TEXT) | 增强候选。减少复制步骤，先复用文字确认页，不直接改写来源选区 | 对照浏览器、编辑器和只读选择区。若宿主没有此入口，使用分享或手动粘贴 |

## AN-02　图片、文件与临时授权

- [系统相机](https://developer.android.com/media/camera/camera-intents)优先。提供受控输出 URI，成功后核对实际文件、方向、分辨率和可解码性。取消或输出空文件只移除本次暂存。若取景框实时提字和连续拍摄带来可测收益，再比较 CameraX 与相机运行时权限成本。[拍照预览](../../prototype/preview.html#android/camera)
- [Photo Picker](https://developer.android.com/training/data-storage/shared/photo-picker)按项授权，减少广泛读取媒体的需要。来源可能在云端。离线无法取得字节时保留现有记录，提示先在来源下载或换图。对照超大图、旋转图和选择器不可用时的文件选择流程。[系统相册](../../prototype/preview.html#android/gallery)
- [Storage Access Framework](https://developer.android.com/training/data-storage/shared/documents-files)用于音频和本地模型。音频先核对容器、解码、实际时长，模型先检查空间、来源清单与校验值。取消、提供方离线、半途撤权、长文件均不得替换有效版本。私有副本增加空间成本，换取导入完成后不依赖原 URI。[文件选择](../../prototype/preview.html#voice/import)

## AN-03　麦克风、服务和通知

1. 从可见采集页点击录制时[请求运行时权限](https://developer.android.com/training/permissions/requesting)。逐次核对麦克风授权，拒绝仍可导入，需手动恢复时提供[设置返回](../../prototype/preview.html#android/settings)。不要因进入首页而申请。
2. [麦克风类型前台服务](https://developer.android.com/develop/background-work/services/fgs/service-types)持有会话。目标 API 34 及以上声明对应服务类型和权限，满足 RECORD_AUDIO 使用中限制。快捷入口先到可见页，避免依赖后台启动例外。测试冷启、锁屏、切后台三分钟及重复点击。
3. Android 13 起[通知权限](https://developer.android.com/develop/ui/compose/notifications/notification-permission)与录音授权分离。前台服务仍需提供通知，拒绝通知时常规抽屉可能不可见，用户从应用录音条停止。锁屏隐藏正文。测[通知控制](../../prototype/preview.html#android/notifications)与[拒绝通知](../../prototype/preview.html#voice/no-notification)下的返回。
4. [音频焦点](https://developer.android.com/media/optimize/audio-focus)管理播放。Android 10 起采集方可能继续收到静音，结合[录音配置变化与 isClientSilenced](https://developer.android.com/media/platform/sharing-audio-input)、设备路由、读错误和已写帧核对。安静房间不等于系统静音。分别测蓝牙断开、[来电](../../prototype/preview.html#android/call)、别的录音应用、插拔耳机和回放中再录。确定中断时保住可读段，标出缺口，不静默续接。
5. Android 13 起用户从[任务管理器停止应用](https://developer.android.com/develop/background-work/services/fgs/handle-user-stopping)可能没有收尾回调。定期封存分段，重启只恢复可读部分，不自动重开麦克风。将通知内正常停止和强制终止分开做恢复实验。

## AN-04　快捷启动与系统界面

[桌面快捷方式](https://developer.android.com/develop/ui/compose/system/shortcuts)提供[录音、拍图、文字](../../prototype/preview.html#android/shortcuts)。优先静态入口，启动器展示数量因设备而异。固定图标和小组件等高频收益得到验证再做。[快捷设置磁贴](https://developer.android.com/develop/ui/views/quicksettings-tiles)用于录音，用户主动添加。锁屏先解锁，取消不得启动。已有会话时直接返回，防双录。分别测[桌面](../../prototype/preview.html#android/home)、[磁贴](../../prototype/preview.html#android/tiles)、[锁屏](../../prototype/preview.html#android/locked)与后台状态。

## AN-05　系统交接与输出

| 选择 | 约束与验证 |
| --- | --- |
| [系统日历](https://developer.android.com/identity/providers/calendar-provider)首版 | ACTION_INSERT 只预填用户核对过的标题与时间，默认不带原文、附件、录音或私人备注。未明确日期需补全，核对时区和跨日。测试无处理应用、重复点击、取消、保存返回。应用只知已打开，无法代撤回。[编辑页](../../prototype/preview.html#android/calendar) |
| [系统分享](https://developer.android.com/develop/ui/compose/sharing/send)与文件导出待评审 | 复制文本优先。若需要频繁外发，再增加内容预览和用户触发的 Sharesheet，附件只给所选项临时读权。保存到文件用 ACTION_CREATE_DOCUMENT，提示外部副本由接收方管理，取消不得报已发送 |
| [精确闹钟](https://developer.android.com/develop/background-work/services/alarms)暂缓 | 清单不承诺准点提醒。先交日历，若自用中频繁漏办再评估权限、重启重排和时区变更成本 |

## AN-06　后台与资源

录音是需要连续采集的显式任务。转写与索引按材料版本记录进度，切后台可恢复，恢复前复核来源。问答停在未完成，由用户重发。短任务随应用调度，持久延迟工作评估 WorkManager。[长任务](https://developer.android.com/develop/background-work/background-tasks/persistent/how-to/long-running)在 Android 16 可能消耗作业配额，不能承诺后台立即完成。持续通知仅服务于可控的进行中任务，完成通知待评审。用同一录音对照前后台、省电、高温与低内存，先让生成退出，保留采集与原件。

## AN-07　离线与隐私

[系统自动备份](https://developer.android.com/identity/data/autobackup)默认可能覆盖私有文件。建议显式排除记录库、媒体、模型、缓存、日志和暂存，分别核对 Android 12 起的数据提取规则、旧版备份规则及厂商设备迁移。离线推理无法替代这项检查。标明卸载风险，验证重装和设备迁移。手动备份恢复、生物识别锁均需另定恢复与丢失策略。调试只允许合成正文和脱敏指标。

## AN-08　系统返回与适配

[预测性返回](https://developer.android.com/develop/ui/compose/system/predictive-back)取消时保留输入、播放位置与选择。完成时依次退出系统弹层、编辑、详情、当前任务，收起录音不释放服务。按[边到边布局](https://developer.android.com/develop/ui/views/layout/edge-to-edge)处理状态栏、手势区与输入法，尤其验证目标 API 35 在 Android 15 的表现。旋转、分屏、字体放大、深色、减弱动态和进程重建分别检查，浏览器宽度变化只能验证布局。
