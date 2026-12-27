# 08｜如何让 AI Agent 操作 Flutter App？从 MCP 接入到自动化调试与性能分析

让 `Codex` 或 `Claude Code` 修一个“点进详情偶尔白屏”的问题。它能读路由代码，能改状态管理，也能跑测试。可它改完以后，开发者通常还要选手机、启动对应环境、滑到出问题的列表项、点进去，再把截图和日志贴回对话。模型怀疑接口慢，开发者就得再跑一遍，这回还要提前打开网络面板。一次复现的成本，大半花在了人替工具操作设备、转述现场上。

我想交给 Agent 的工作可以用一句话描述。

> 在接好的 Android 手机上启动测试版，打开列表里的示例商品，复现详情白屏。告诉我点击是否生效、请求有没有回来、页面有没有报错。修完以后沿原路径再跑一次。

为此需要一套**运行在开发电脑上的 Flutter 自动化工具**。开发者仍在熟悉的编程助手里下达任务。助手调用本机工具，本机工具同时连接 Flutter 运行时和 Android 设备，把当前可操作的控件、执行结果、截图和诊断数据返回给助手。模型负责理解任务、选择下一步，手机运行被测应用。开发者也可以跳过模型，用命令行重复一段已经确定的操作。

## 1. 为什么要给写代码的 Agent 做一套 Flutter 调试工具？

### 1.1 浏览器里能按按钮名点击，Flutter 为什么难一些？

用 `Playwright` 操作网页，可以按角色和名称查找“登录”按钮。浏览器知道文档里有哪些元素，工具在执行时可以重新解析定位条件。这个思路能不能搬到手机上？

打开 Android 原生控件层级看一眼，就会发现一个差别。Flutter 可以在一个 `FlutterView` 里绘制整页内容。屏幕上有几十个按钮，宿主视图里却未必有几十个对应的 Android `Button`。系统能通过可访问性接口看到 Flutter 暴露的部分语义，但要问“这是哪个自定义组件、它的 `Key` 是什么、中心点被哪层遮住了”，往往还得进入 Flutter 内部。反过来，当系统权限框覆盖在应用上方，Flutter 内部看到的却可能仍是原页面。

这就给出了工具的基本分工。**Flutter 负责解释自己画出来的界面，设备负责说明当前窗口和系统输入，开发主机负责把两边的事实放回同一次操作。**

### 1.2 开发者能用它做什么？

| 开发者的要求 | 工具要完成的工作 | 返回给人的结果 |
| --- | --- | --- |
| “在真机上跑测试环境” | 识别工程、入口、构建参数与设备，启动或连接已有实例 | 当前操作的设备、应用、构建模式和可用能力 |
| “找出页面上的输入框和按钮” | 读取语义、组件属性和布局，必要时取图 | 带标识、状态、允许动作的控件清单 |
| “长按、拖动，再向下找一项” | 生成手势序列，处理滚动、焦点、键盘、系统窗口和返回 | 动作走了哪条通道，页面发生了什么变化 |
| “查出为什么白屏或卡顿” | 采集错误、日志、请求、帧耗时、CPU 和内存 | 与复现步骤对齐的异常现场和性能样本 |
| “修改后再验证” | 热重载或重启，重放场景，核对相同条件 | 哪一步恢复正常，哪些判断仍缺证据 |

下面先看现成工具已经解决了多少，再沿一次真实的工具调用走进实现。文中用 `Flutter Copilot` 和 `Flutter Runner` 两份开源实践解释已经有源码依据的做法。将两条路径整合、接入 `Flutter Monitor` 的部分是据此提出的架构设计。

---

## 2. 官方已经有 Dart MCP，为什么还要自研？

### 2.1 先分清在测试什么

如果问题是“输入非法数量后，提交按钮是否禁用”，写一个 `Widget Test` 就很合适。测试可以构造状态，精确推动一帧，直接断言控件行为。让模型每次启动真机、识别文字再猜按钮是否变灰，反而增加了不确定性。

如果问题改成“接管我已经登录的这台手机，沿着我刚才的路径找出白屏原因”，我们连下一页会出现什么都还不知道。此时工具要能读当前现场，接受下一条指令，并保留前后证据。

| 现成方案 | 最适合解决的问题 | 面对交互式排障还缺什么 |
| --- | --- | --- |
| `Widget Test` | 隔离组件，在受控的测试绑定里验证状态、布局和手势 | 接管正在使用的设备和系统窗口 |
| `integration_test` | 在目标设备运行预先写好的 Flutter 集成流程 | 临场探索需要额外控制入口，单靠该包不能操作原生权限框 |
| `Flutter Driver` | 由外部进程向已启用驱动扩展的应用发查找、点击、滚动等命令 | 需要准备启用扩展的应用，系统窗口和业务诊断还需其他通道 |
| `Appium` 配合平台驱动、Android `UI Automator` | 从设备侧查可访问节点、操作系统界面 | Flutter 组件内部身份、重建原因和 Dart 对象需要另外获取 |
| 截图配合视觉模型 | 检查自绘内容、视觉偏差和缺少语义的区域 | 截图上的像素无法稳定标识组件，也无法解释后台请求和异常 |

这些工具各自有保留价值。已知的逻辑回归继续交给测试套件。Agent 在运行现场找到可重复的故障后，还可以把最小复现条件沉淀回测试中。

### 2.2 官方 MCP 已经能点按钮，先把这条路走通

`MCP` 是编程助手发现、调用外部工具的协议。以本机进程方式接入时，助手启动 `dart mcp-server`，通过标准输入输出交换协议消息。助手先用 `tools/list` 取得工具名、用途和参数约束，再用 `tools/call` 调用某项能力。真正编译应用、连接调试服务、派发手势的代码在服务端及其连接的工具里。

官方服务的工具可以按类别开关。接入时先看当前 SDK 实际公布的清单。以文末锁定的官方版本为例，常用能力分成三组。

| 目的 | 官方工具 | 使用条件 |
| --- | --- | --- |
| 管理应用 | `list_devices`、`launch_app`、`list_running_apps`、`get_app_logs`、`stop_app` | 确认已启用 `flutter_app_lifecycle`。运行列表和启动日志有进程归属限制 |
| 检查运行时 | `dtd`、`widget_inspector`、`get_runtime_errors`、`hot_reload`、`hot_restart` | 连接正确的开发工具会话，选定目标应用，并满足构建模式要求 |
| 操作 Flutter UI | `flutter_driver_command` | 服务端启用相应工具，应用在 `runApp` 前调用 `enableFlutterDriverExtension()` |

例如要点击“登录”，可以让官方驱动按 `ByText` 找到文本并执行 `tap`，再通过 `waitFor` 等待目标页，最后截图。若应用启动时没注册驱动扩展，助手看得到工具名也无法执行这条命令。若通过编译常量控制扩展开关，改变开关还要重新启动对应构建。又如页面一直播放动画，驱动的帧同步可能持续等待。关闭同步可以用于诊断，但之后必须自己指定“页面已经就绪”的条件。

如果团队能统一准备测试入口，只要求跑已知 Flutter 流程，这条官方路径就值得优先采用。我们还希望接管普通开发包、处理 Android 系统窗口、按操作持续采集诊断信息。**是否愿意修改被测应用，以及出了问题需要看到多深，决定了接下来还要做哪些工作。**

### 2.3 两条实践路线，分别把控制代码放在哪里？

**第一条，把能力装进 Flutter 应用。** 早期参与维护 `Flutter Copilot` 时，我们还不了解官方 MCP 的这条接入路径。最直接的想法是利用 Flutter 本来就持有的组件树和手势系统。应用里装一个 Dart 插件，开发电脑上跑一个自建 MCP 服务。Agent 问“有哪些按钮”，服务端把请求转给插件。插件从当前的界面树找出候选项，再把结果送回来。Agent 选择其中一个，插件就在 Flutter 内派发事件。

这样做的优势是可以自行决定返回哪些组件属性、如何定位自定义控件、在哪个阶段记录重建。同一套 Dart 逻辑还能复用到其他 Flutter 宿主。代价是要改应用入口，协调已有 `Binding` 和错误处理器，跟进 SDK 的内部变化。即使把 Flutter 树读得再细，也无法借此接管另一个系统窗口。

**第二条，让开发主机直接观察和操作现有应用。** 在参与更深的 `Flutter Runner` 实践中，应用生命周期交给官方 MCP。一个名为 `frun` 的 Node.js 命令行工具接过运行时地址，在 `Debug` 模式下用 VM 求值读取 Flutter 语义，必要时读取 Android 原生界面树，再通过 `ADB` 让设备执行动作。它同时负责采集、步骤核验和报告。`Skill` 则告诉 Agent 应该怎样组合这些命令。这个版本明确启用官方生命周期工具、关闭 `flutter_driver` 工具组。

这条路把普通工程的接入成本降下来了，也暴露出另一种耦合。即使目标是用 Dart 找到的，只要执行点击的最后一行固定为 `adb shell input tap`，这项能力就绑定到了 Android。更换宿主后，保留下来的是查询思路和场景描述，设备输入还需要另一套实现。

### 2.4 最终架构如何把两条路组合起来？

我会把两条路线的选择推迟到每次会话建立时。先探测哪些能力真实可用，再根据本次验证目标决定走哪条路径。这里有一个很具体的接口边界。上层发出“点击搜索框”，执行层分别决定**从哪里定位、通过什么输入、等待什么结果**。三项可以来自不同的实现。

| 运行位置 | 模块 | 负责的决策或资源 |
| --- | --- | --- |
| 编程助手 | `Skill` 与 Agent | 理解目标，处理未知页面和歧义，决定何时停止 |
| 开发主机 | 官方 MCP 与会话管理 | 工程、设备、启动器、连接地址、构建能力及资源所有权 |
| 开发主机 | 自研 `MCP` 入口与 `CLI` 共用的执行器 | 参数校验、动作序列、超时、断言、回放和运行记录 |
| Flutter 应用 | Framework 通用能力 | 语义、组件与几何信息，支持时执行 Flutter 手势或应用内诊断 |
| Android 设备与主机 | 平台适配器 | 系统窗口、设备输入、截图、日志及进程采样 |
| 开发主机与可选应用 SDK | 观测与报告 | 组合 VM、系统样本与 `Flutter Monitor` 的页面、业务事件，标明证据来源 |

默认接入不要求修改业务代码。普通 Flutter 页面优先用已有的 Flutter 能力，有长期稳定的控件查询或交互需求时允许接入独立 `Debug` 插件。只有确实需要初始化时机或重建调度信息时才定制 `Binding`。遇到系统界面或明确要求验证设备输入时，由 Android 接手。缺少指定通道时报告未覆盖，避免用另一种动作掩盖原问题。

---

## 3. 从插上手机到发出第一条运行时请求

### 3.1 先把工程、设备和启动参数对上

一台手机连上 USB 后，先在 `adb devices -l` 查看连接状态。设备显示 `unauthorized` 时需要完成设备端调试授权，`offline` 时先恢复连接。随后通过官方 `list_devices` 或 `flutter devices --machine` 确认 Flutter 工具链也识别了这台设备。若 ADB 能看到手机，但 Flutter 无法启动应用，要分别检查 Android SDK、Flutter SDK 和目标工程的构建条件。多设备时主机保存选定设备标识，把它明确传给后续 Flutter 命令和 `adb -s`。

多包 Flutter 仓库还有一个常见问题。根目录的 `pubspec.yaml` 可能只负责工作区管理，子目录里还有插件和示例应用。`Runner` 会检查 Flutter SDK 依赖、平台目录和可执行入口，排除插件包。再结合工程配置确定 `root`、`target`、`flavor`、构建参数和目标 `applicationId`。例如同一工程的测试版可能从 `lib/main_staging.dart` 进入，包名还带环境后缀。选错其中一项，就可能出现“屏幕操作测试版，日志采的是另一个包”。

主机把本轮选择冻结为启动配置。接下来根据应用是否已经运行，选择一条路径。

| 当前现场 | 谁负责启动 | 地址从哪里取得 |
| --- | --- | --- |
| 有源码，准备新启动 | 官方 MCP 注册工程根目录，`launch_app` 接收入口、设备与参数 | 从启动结果取 `dtdUri`，再查询已连接的应用 |
| 已由官方工具启动 | `list_running_apps` 查候选，核对后复用 | 连接候选的 `DTD`，选定本次应用 |
| IDE 或另一终端已经启动 | 保留原启动者，直接接管 | 用 IDE 提供的调试信息，或经对应的 `DTD` 发现实例 |
| 已有可调试的 Android 安装包 | `frun` 的 APK 路径安装后用 `flutter run --use-application-binary` 启动 | `--print-dtd` 输出工具地址，`--vmservice-out-file` 写入 VM 地址 |

普通发布包不会因为换一条启动命令就获得 VM 调试能力。若只有设备侧的外部操作权限，就明确降到原生观察和输入范围。

### 3.2 为什么启动后会出现两个地址？

开发电脑上可能同时开了两个 IDE，分别连着测试手机和模拟器。第一件事是找到哪一个开发工具会话知道目标应用。`Dart Tooling Daemon`（`DTD`）负责工具之间的发现和服务协调。将 `dtdUri` 交给官方 `dtd` 工具连接，再调用 `listConnectedApps`，得到候选应用及各自的 VM Service URI。多实例时用选定的 `appUri` 指明后续调用对象。

第二件事才是问应用本身“你有哪些 Isolate，能提供哪些扩展”。这由 `Dart VM Service` 协议回答。工具拿到的地址可能指向 `Dart Developer Service`（`DDS`），它可以代理通往 VM 的请求，也提供额外的调试服务。客户端仍按 VM 协议发请求。`WebSocket` 是这里使用的双向传输方式，一条连接可以同时承载请求回执和持续到达的事件。

因此，点一次按钮不需要先后穿过全部组件。官方 MCP 可以沿已建立的工具会话做热重载，主机上的采集器同时通过自己的 VM 连接接收事件。`DTD` 帮助选目标，`DDS` 可以代理运行时通信，两者职责不同。

### 3.3 外部进程怎样调用 Flutter 里的 Dart 方法？

沿一次 `frun attach` 和一次插件调用看，主机需要完成四步。

1. **建立连接。** VM 客户端发出 `JSON-RPC` 请求，每条带独立的 `id`、`method` 和参数。主机按 `id` 找回等待的调用，订阅事件走另一条分发路径。连接关闭时要结束尚未收到回执的等待。
2. **确认进程。** `getVM` 返回进程号和 `Isolate` 列表。Android 再查指定设备上的 `pidof <包名>`。VM 进程号应在该包对应的设备进程集合里。这里比较的是手机进程号，开发电脑上启动 `flutter run` 的进程号另行保存。
3. **找到能力所在的 Isolate。** `Isolate` 是拥有独立执行状态的 Dart 运行单元。应用可能还有后台任务。通过 `getIsolate` 看各自的 `extensionRPCs`，不要把任意一个能响应请求的后台单元当成 UI。`Copilot` 的连接器就通过寻找已注册的 `getLogs` 扩展来选择目标。
4. **调用已注册的扩展。** 应用端在 `initServiceExtensions` 里通过 `registerServiceExtension` 注册 `flutter_copilot.tap`。主机向目标 `Isolate` 调用完整方法名 `ext.flutter.flutter_copilot.tap`，传入定位参数。回调解出匹配条件、定位组件、派发手势，结果再沿原连接返回。Agent 看见的是一个叫 `tap` 的工具，实际操作组件的是应用里的 Dart 回调。

最后一步解释了为什么有时 VM 已连接，工具仍然报找不到扩展。应用可能还没完成初始化，可能选错了 `Isolate`，也可能这个构建从来没装过插件。分别检查进程、扩展清单和入口，比对着地址反复重连更有效。

### 3.4 不装插件时，怎么拿到应用内部的对象？

插件提前写好了能调用的方法。另一条路是利用 `Debug` 环境支持的 `evaluate`，让 VM 在指定库或对象的上下文中执行一小段预先定义的 Dart 表达式。调试器能在运行时查看变量，工具也可以借这项能力取得已经存在的 `RendererBinding.instance`。

`Runner` 的观察进程先查询目标 `Isolate` 的库列表，找到渲染绑定和语义绑定所在的库。它申请一个 VM 对象引用区，保存绑定、临时结果容器以及 `ensureSemantics()` 返回的句柄。每次读树时，主机写入请求号，要求应用调度一帧，在帧尾遍历节点，把结果和帧时间戳写回容器。主机随后读取序列化结果。回调写入前还会核对请求号，避免上一次超时的回调覆盖新结果。

这样不用改已有应用源码，却仍然会触发语义构建，并依赖当前 SDK 的库结构和求值能力。主机只开放限定的观察操作，调试地址和任意求值权限都不交给模型。要长期稳定地取得自绘控件的内部状态，适合改用受版本管理的窄接口。普通扩展可以独立注册。若要像 `Copilot` 一样替换 `BuildOwner`，则要在默认 `WidgetsFlutterBinding` 初始化前安装自己的绑定，避免与已有测试或监控入口抢占同一个全局实例。

**连接地址、对象引用和应用状态有三种寿命。** 热重载通常保留应用状态，但旧布局要重读。热重启后即使连接地址没变，也要重新发现 `Isolate`、申请句柄、重建订阅。进程重新启动则还要核对设备和进程身份。结束时释放自己持有的语义句柄和引用区，关闭订阅和连接。对接管的 IDE 实例，默认把仍在运行的应用留给开发者。

---

## 4. AI 怎么知道页面上有哪些控件？

### 4.1 先问清楚要从哪棵树取信息

手机上看起来只有一个“登录”按钮，组件树里却可能同时出现 `FilledButton`、`Text`、`InkWell`、`GestureDetector` 和一串布局组件。如果把它们全部发给模型，模型很可能认为有好几个可以点击的“登录”。要压缩这份信息，先得理解各层到底记录了什么。

| 来源 | 能直接读到什么 | 用它做哪项判断 |
| --- | --- | --- |
| `Widget` 与 `Element` | 组件配置、类型、`Key`、挂载位置和父子关系 | 哪个组件实现了这个入口 |
| `RenderObject` | 布局尺寸、坐标变换、命中测试路径 | 某一点能否触达目标区域 |
| `SemanticsNode` | 标签、值、选中与禁用状态、可执行动作 | 当前用户能理解和操作的对象有哪些 |
| Android 可访问性层级 | 窗口内可访问节点的文字、描述、标识和边界 | 系统控件或嵌入的原生控件在哪里 |
| 截图 | 当前可见的文字、图形和层叠关系 | 树里缺失的自绘内容、视觉偏差和遮挡 |

`Widget` 是配置。要知道**此刻实际挂载的是哪一个实例**，工具从 `WidgetsBinding.instance.rootElement` 进入，递归调用 `visitChildren`。每经过一个 `Element`，都能取到它当前持有的 `widget`。`Copilot` 按组件类型、文本和 `Key` 提取候选，在特定类型停止向下展开，避免把整个封装内部都扔给模型。

这里还少了可见性检查。保活的 Tab、上一层路由、屏幕外的列表缓存，都可能仍然挂在树上。先看对应 `RenderBox` 是否挂载、是否已有尺寸，再取局部中心，用 `localToGlobal` 换算位置，针对所在视图调用 `hitTestInView`。如果命中路径经过目标渲染对象或符合约定的后代，就有理由把这个点作为候选。中心点恰好被挡时，边缘可能仍能点。框架命中了它，手势竞争也仍可能由外层滚动容器获胜。

### 4.2 为什么把语义树作为默认的页面摘要？

Flutter 为屏幕阅读器等辅助技术维护了一份语义描述。开发者写了图标、文字、点击区域三部分，最终可以合成一个“登录，按钮，可点击”的节点。对 Agent 而言，这正好把实现细节压缩成一项可选择的操作。

如果当前没有语义消费者，树可能尚未建立。先持有 `SemanticsHandle`，等待一帧完成，在对应渲染管线的 `semanticsOwner` 上读取 `rootSemanticsNode`。沿子节点取得 `label`、`value`、`hint`、动作、状态、局部矩形和变换，过滤隐藏节点。碰到列表里经过平移或缩放的子节点，要把矩形四角沿祖先变换到同一坐标系，不能只加上父组件的左上角偏移。

给模型的结果可以只有三行。以下是统一接口的示意，完整节点仍保留在主机。

| 引用 | 控件 | 当前状态 | 可选动作 |
| --- | --- | --- | --- |
| `n1` | 搜索框 | 已聚焦，值为“耳机” | 修改、清空 |
| `n2` | 搜索结果列表 | 可向后滚动 | 滑动、继续查找 |
| `n3` | 结果行“示例耳机 A” | 可用，属于 `n2` | 点击 |

模型要区分同名结果时，再查父节点、相邻文本或局部截图。遇到自绘图表，整张图可能只有一个语义节点。这时可以让业务组件补充语义，或由调试插件提供绘图区和可见范围，结合截图定位。树中没出现某根 K 线，无法据此推断那根线没有被画出来。

### 4.3 如何把同一个按钮从 Flutter 找到 Android？

`ValueKey` 很适合在 Flutter 子树里找组件，通常只要求同一父节点下唯一。两个保活页面分别有一个 `ValueKey('submit')` 完全可能。只取全树第一个匹配项有风险。至少先限定活跃面板或列表行，再检查控件状态和命中路径。

要让 Flutter 内外都能找到关键入口，可以给语义节点增加稳定的 `Semantics.identifier`，例如 `search.submit`。Android 会把它映射为可访问性层的 `resource-id`，iOS 对应 `accessibilityIdentifier`。它会让目标拥有独立语义节点，适合少量关键入口，接入后要复查语义合并与读屏焦点顺序。

这个设计在现有实践里尚有一个缺口。`Runner` 解析 Android XML 时已经读取 `resource-id`，但对应版本的 VM 读树表达式没有导出 `identifier`。要让两条路共用同一个选择器，需要在应用语义、节点导出、主机匹配三个位置接通。可以用两个同名按钮做验收，分别从 Flutter 和 Android 读取标识，确认都能唯一选中同一个目标。

没有显式标识时按角色、文字、祖先与当前业务对象缩小范围。仍有多个匹配就返回候选，让 Agent 再观察。屏幕坐标仅在明确知道当前布局时使用。

### 4.4 为什么不能让模型记住“第三行”？

模型读树时，`n3` 表示第一件商品。几秒后列表刷新，原来的位置可能已经换了内容。主机要把短引用绑定到设备、应用会话、视图、快照和操作代次。滚动、输入、窗口变化或热重启后重新解析目标。

`Runner` 对 VM 快照还会比较 `Isolate` 与帧时间戳。对原生快照，它给了 1.5 秒的复用上限。缓存命中能节省读取开销，但不保证业务身份没变。点击前如检测到新帧，重读目标，核对类型、文案、祖先和业务标识。相同商品只是移了位置，可以换用新坐标。原位置换了商品，就拒绝使用旧引用。

---

## 5. 找到了目标，怎样产生一次真正的交互？

### 5.1 先选动作入口，再换算坐标

手指落到 Android 屏幕上，系统先决定由哪个窗口接收输入。事件经 Flutter 宿主和引擎进入 Dart，框架把指针数据转成 `PointerEvent`。`GestureBinding` 在按下时做命中测试，沿路径分发事件。按钮的点击识别器和列表的拖动识别器可能同时参与 `GestureArena`。按下后原地抬起，按钮可能赢。沿竖直方向移动足够远，列表可能赢。

知道这段路径后，就能判断三种自动化入口各自验证了什么。

| 入口 | 从哪里进入 | 应用场景 |
| --- | --- | --- |
| `SemanticsOwner.performAction` | 请求执行节点已声明的语义动作 | 走功能、验证可访问性行为，不能用它证明手指能点到 |
| `GestureBinding.handlePointerEvent` | 从 Flutter 指针分发开始，经过命中与手势竞争 | 跨平台验证 Flutter 按钮、拖动、嵌套滚动等交互 |
| Android 设备输入 | 向设备注入输入，由系统分发到窗口 | 处理系统弹窗和原生页面，验证设备输入路径 |

普通 Flutter 页面有可用的应用内执行通道时优先使用它。若本次接管的是没有插件的普通包，可以由 VM 定位、Android 输入。**定位方式可以替换，任务要求验证的那段路径不能跳过。** 要查按钮是否被透明遮罩挡住，设备点击失败而语义操作成功，差异本身就是排障线索。

假设 `RenderBox` 的局部中心是 `(40, 20)`，经过 `localToGlobal` 得到视图逻辑坐标 `(120, 300)`。当单个视图铺满屏幕、原点重合、像素比为 3 时，传给 Flutter 的仍是 `(120, 300)`，传给 Android 的设备像素点是 `(360, 900)`。如果返回给模型的是缩小一半的截图，图上的点又变成 `(180, 450)`。缩略图要先还原裁剪偏移和缩放，窗口不满屏时还要核对视图原点与方向，已经是设备像素的原生节点边界不能再乘一次像素比。

### 5.2 点击、双击和长按共用哪些事件，为什么不能简单复用一次点击？

**单击。** `Copilot` 先用匹配器找 `Element`，取 `RenderBox` 中心，构造指针加入、按下和抬起事件。一次按下和抬起使用同一指针编号。`Down` 之后的移动和抬起沿先前的命中路径分发。即使工具返回“已派发”，仍要看目标回调是否产生了期望变化。尤其是查找与发送之间若插入了截图或提示动画，应在发送前再核对位置。

**双击。** 两次按下必须落在识别器允许的时间和空间范围内，中间还要完整抬起。让模型连续请求两次 `tap`，网络往返就可能吃光时间。即使改成端内连续调用，复用带副作用的点击函数也会出错。

以固定版本的 `GestureDispatcher.doubleTap` 为例，外层先锁定同一位置，执行一次点击，等 200 毫秒，再执行第二次。单看 200 毫秒似乎够快。继续读 `_dispatchTapAtPosition` 才会发现，每次派发之前还要等 300 毫秒展示点击反馈。

| 相对时刻，忽略事件处理开销 | 发生了什么 |
| --- | --- |
| 0 毫秒 | 第一次调用开始，先等待反馈 |
| 约 300 毫秒 | 第一次真正按下并抬起 |
| 约 500 毫秒 | 外层等完 200 毫秒，进入第二次点击，内部再次等待 |
| 约 800 毫秒 | 第二次真正按下 |

两次按下至少相隔约 500 毫秒，已经超过 Flutter 默认 `kDoubleTapTimeout` 的 300 毫秒。这是对该版本代码路径的推算。修正思路是把视觉反馈移出关键事件序列，一次确定目标，用专门的双击调度发送两组事件。验证时同时记录两次实际的 `Down` 时间、位置和 `onDoubleTap` 回调次数，不能用“发了两次”验收双击。

**长按。** 按下后保持位置，等待识别期限，再抬起。Flutter 的 `kLongPressTimeout` 默认是 500 毫秒，具体控件可以定制。按住期间若移动过远，竞争者可能先识别成拖动。测试长按菜单要分别看菜单何时出现、松手后是否保留以及是否误触发普通点击。中断时，对尚未结束的指针发送取消事件，避免下一步仍处于按住状态。

### 5.3 拖拽能移动列表，为什么快速滑动未必有惯性？

一次拖拽从 `Down` 开始，中间要产生连续的 `Move`，最后才是 `Up`。例如从 `(120, 500)` 拖到 `(120, 300)`，总位移为 200 个逻辑像素。按 `Copilot` 普通拖动每步最多 40 像素的规则，分成 5 步，纵坐标依次为 460、420、380、340、300。每次的 `delta` 是本次位置减去上次位置，这里都是 `(0, -40)`。

若用 500 毫秒走完，平均速度是每秒 400 像素。若只用 100 毫秒，则是每秒 2000 像素。滚动容器松手后的运动还取决于末段速度估计、识别阈值与 `ScrollPhysics`。只改最后一个点，无法表达两段不同的手势。

这里还有一个容易漏掉的细节。当前实现的快速拖动会减少插值点、把派发等待从 10 毫秒缩到 5 毫秒，但构造的 `PointerMoveEvent` 没有传 `timeStamp`，其默认值为零。速度跟踪器消费的是事件里的时间和位置。**主机或 Dart 代码确实等了一会儿，不等于识别器拿到了递增的事件时间。** 对依赖这些时间戳的路径，列表可能跟着手指移动，松手后却缺少预期的惯性。改进时用同一单调时钟生成完整手势的时间戳，分别量按住时的位移和松手后继续滚动的距离。这是需要实测的源码风险。

### 5.4 查找还没构建出来的列表项

目标已挂载、有 `BuildContext` 时，可以用 `Scrollable.ensureVisible` 请求外围滚动容器把它带进视口。懒加载的 `Sliver` 可能根本没构建第 200 行。这时继续遍历 `Element`，得到的仍然只有当前已构建的部分。

`Copilot` 的基础实现选取树上第一个 `Scrollable`，根据轴向每次拖动 64 个逻辑像素，最多尝试 50 次。换成上面横向轮播、下面纵向商品列表的首页，第一个容器很可能选错。即便选对，也可能在看到目标前就耗尽步数。

更稳妥的做法是先通过目标区域和滚动轴选容器，再按可见高度的一部分滚动，保留相邻两屏的交叠区。每次比较首尾条目标识和滚动位置。到达分页边界时等新数据或明确的结束标志。位置不变、选错容器、加载失败和达到查找预算要分别报告。找到目标后再重新定位并点击。

### 5.5 输入框已经显示 100，为什么业务层还可能拿到 10？

`Copilot` 的 `TextInputSimulator` 在目标子树里找 `EditableText`，直接写 `controller.text`，移动光标并请求新帧。用于准备一个表单初值很方便。问题在于，通过控制器赋值不会触发用户编辑路径上的 `onChanged` 和 `inputFormatters`。

假设数量框默认是 10，草稿只在 `onChanged` 中更新。直接设置 100 后，界面已经显示 100，草稿却可能还是 10。若业务直接监听控制器，表现又会不同。所以先明确验收的是设置初值、编辑联动，还是具体输入法的组合输入。

验证编辑联动时先点入输入框，核对 `Focus` 与当前值，清除原值后再输入。Android 的 `frun` 对可打印 `ASCII` 使用 `adb shell input text`，其他字符依赖已配置的输入法通道。清除指定字符数也不能当成全选替换。若要查中文候选词、组合区间和提交键行为，就得用目标输入法实际操作。结果检查应读独立的草稿摘要、联动校验或按钮状态，重复读同一控制器没有增加证据。

### 5.6 Android 如何接手系统弹窗、原生输入和截图？

Flutter 的 `Overlay`、应用内对话框通常仍在 Flutter 树里。Android 系统权限框属于另一个窗口，内嵌 `PlatformView` 也可能在 Flutter 侧只留一个宿主区域。此时即使 VM 成功返回完整的底层页面，也不能断言上面没有遮挡。

| 现场需要 | Android 适配器的做法 | 结果怎么核对 |
| --- | --- | --- |
| 查原生窗口 | `adb exec-out uiautomator dump /dev/tty`，解析 XML 的 `text`、`content-desc`、`resource-id`、`bounds` 和父子关系 | 核实窗口归属、控件状态和目标唯一性。原生树也可能缺少自绘节点 |
| 点击、长按、滑动 | `adb shell input tap`，或给 `input swipe` 指定起终点和持续时间，原地保持可模拟长按 | 检查焦点、菜单或滚动位置，命令退出只代表命令执行结束 |
| 系统返回 | `input keyevent KEYCODE_BACK` | 读回当前窗口，第一次可能只收起键盘 |
| 取设备画面 | `adb exec-out screencap -p` 返回 PNG | 比较原生窗口和 Flutter 区域，受保护画面可能无法捕获 |

为什么要保留两种截图？`Copilot` 可以从 `RenderView` 取图层树，用 `SceneBuilder` 构建场景，调用 `toImage` 后编码为 PNG。它适合看 Flutter 绘制了什么。设备截图适合看 Android 最后呈现了什么。两者不一致时，先检查系统窗口、嵌入视图和采集时刻，别急着修改 Flutter 布局。

`Runner` 在 `Debug` 下通常优先读 VM 语义，通道不可用时可以改读原生树。读树成功却没找到元素，并不自动触发第二次读取。怀疑窗口被遮挡时，应明确切换到原生观察并说明原因。只处理当前场景已授权的系统选择，返回应用后重新取树，不能拿弹窗出现前的坐标继续点。

### 5.7 跨平台具体复用到哪一层？

| 能力 | Flutter 与主机可共用部分 | Android 实践 | iOS 调研对照 |
| --- | --- | --- | --- |
| 定位 | 语义、组件、目标描述和失效规则 | 原生 XML、`resource-id` | `XCUIElement`、`accessibilityIdentifier` |
| 动作 | Framework 内的事件序列、条件等待与断言 | `ADB` 设备输入和系统窗口处理 | 需用 `XCUITest` 的手势和文本输入能力 |
| 截图与诊断 | Flutter 图层、可用的 VM 事件和报告结构 | 设备截屏、进程日志与内存采样 | 模拟器截图、原生 UI 自动化和性能分析需分别核实 |

固定版本的 `frun` 已有模拟器截图分支，设备输入仍限于 Android。能截图不能推导出能操作。上层场景只声明目标和所需能力，启动时明确本次后端覆盖范围。这样，跨平台复用就有了可以检验的边界。

---

## 6. 无须预装监控 SDK 能拿到哪些数据？怎样与 Flutter Monitor 协作？

### 6.1 同一条 VM 连接，三种取数方式

外部调试器能展示帧图和内存曲线，命令行工具也可以使用相应的运行时协议。关键在于分清数据是由运行时主动推送、由主机定时查询，还是在某个时间范围内集中导出。

| 取数方式 | `Runner` 使用的入口 | 采集器需要处理什么 |
| --- | --- | --- |
| 事件订阅 | `streamListen` 订阅 `Extension`、`GC`、`Stdout`、`Stderr` 等流 | 按类型与目标实例过滤，断线时标出空窗 |
| 定期或增量查询 | `getMemoryUsage`、`ext.dart.io.getHttpProfile` | 保留采样时刻和查询游标，控制频率，补全尚未结束的请求 |
| 按时间范围导出 | `getCpuSamples` 等运行时诊断接口 | 缓冲区和时间范围有限，导出失败要保留其他通道结果 |

应用由官方工具启动时可以先查 `get_app_logs`，查看框架异常可用 `get_runtime_errors`。接管已有实例时未必掌握启动器的历史输出，主机可以从连接成功时开始收集 VM 日志，在 Android 上再结合目标进程的设备日志。进程被杀后 VM 连接也会消失，最后一条 Dart 日志无法单独说明退出原因。

`Debug` 下的组件检查和运行时求值有助于定位问题，但它们会改变负载。`frun` 不指定 `--collect` 时只跑流程，`--collect http` 用 `Debug` 做网络核验和诊断，`--collect perf` 则要求 `Profile` 实例。后一种模式仍能读取部分 VM 数据，却不能照搬依赖 `evaluate` 的 `Key` 查询、热重载或重建跟踪。正式测量前要先确认原生定位能完成同一路径。

### 6.2 HTTP 请求怎么从 App 里取出来？

在没有自建网络拦截器的项目里，`Runner` 利用的是 `dart:io` 暴露的 HTTP 诊断扩展。沿固定版本的采集器看，获取请求大致分成四步。

1. **记住原状态。** 查询 `ext.dart.io.httpEnableTimelineLogging`，保存接管前的开关。通过 `getHttpProfile` 取得本轮起始时间戳，防止把上次启动留下的请求算进来。启用采集后读回开关，确认就绪才执行依赖它的动作。
2. **先取清单。** 主机带 `updatedSince` 查询变化过的请求，保留服务返回的时间戳作为下一轮游标。请求列表提供候选项，无须每次重取全部历史。
3. **再按 ID 补详情。** 用 `getHttpProfileRequest` 查询具体请求。一次轮询可能只看到已发送，下一次才出现响应结束时间。按请求标识合并更新，区分未完成、明确失败和已完成，保留可用的状态码、时间与必要字段。
4. **停止并恢复。** 收尾时取回剩余记录，恢复原开关并读回确认。`Profile` 采集采用结束后集中取数来减小运行中干扰，代价是无法在操作中途依赖这份响应做决策，进程崩溃还可能丢失尾部数据。

例如 Agent 点击刷新后，抓到一次 `200`，只能证明这条请求的 HTTP 状态。如果应用走原生网络库、`FFI` 或长连接消息，VM 这条路径也未必覆盖。需要查明本次刷新是否命中缓存、返回内容是否被业务层丢弃，就得再往应用内部看。

### 6.3 组件重建很多，为什么页面仍然流畅？

主机订阅 `Extension` 流，从 `Flutter.Frame` 事件中读出帧的起始时间与 `build`、`raster` 耗时，将微秒换算成毫秒。前者反映 UI 侧生成这一帧的工作，后者反映栅格化阶段的工作。两个阶段能流水执行，应分别查看，直接相加容易误判。

举个算例。60 Hz 屏幕每帧预算约 16.7 毫秒。某帧两段耗时分别为 12 和 8 毫秒，单看这两个数，都没超过各自的预算。换到 120 Hz，预算约 8.3 毫秒，UI 侧就超出了。报告要记录刷新率、可判断预算的帧数、超预算比例和最长连续超预算区间。没有采到的帧以及刷新率不确定的样本要单列，不能把超预算比例直接称为实际丢帧率。

重建热点有两条观察路径。`Debug` 下可以启用 `ext.flutter.inspector.trackRebuildDirtyWidgets`，读取 `Flutter.RebuiltWidgets` 的位置编号与次数，再查位置映射还原到源码。需要更早的调度信息时，定制的 `CopilotBuildOwner` 会在 `scheduleBuildFor` 里记录组件类型和 `Key`。后一项统计的是调度行为，不能用它代替每个组件实际花掉的时间。

高频刷新的小标签可能每帧重建却很便宜。反过来，一个很少重建的图表在缩放时也可能产生昂贵的绘制。先从超预算区间判断该看 UI 侧还是栅格化侧，再结合重建位置、CPU 样本或绘制操作缩小范围。

### 6.4 CPU、Dart Heap、RSS 和 PSS 分别在量什么？

| 数据 | 取得方式 | 最适合回答的问题 |
| --- | --- | --- |
| Dart CPU 样本 | `getCpuSamples` 返回指定时间段内可用的采样调用栈 | 哪些 Dart 函数反复出现在忙碌时段 |
| Android 进程 CPU | 读取 `/proc/<pid>/stat` 中用户态和内核态的计数增量 | 整个目标进程消耗了多少处理器时间 |
| Dart Heap | 对目标 `Isolate` 查询 `getMemoryUsage`，结合 `GC` 事件看回收前后变化 | Dart 堆使用量是否持续抬升 |
| `RSS` | 读取 `/proc/<pid>/status` 中的 `VmRSS` | 进程当前驻留物理内存的规模，共享页会计入 |
| `PSS` | 在关键点取 `dumpsys meminfo`，解析总 PSS | 将共享页按比例分摊后，进程占用了多少物理内存 |

例如设备每秒 100 个时钟计数，间隔 2 秒读取同一进程，用户态与内核态合计增加 240 个计数，换算为 2.4 秒 CPU 时间。除以 2 秒的观测时长，按一个核心为 100% 计算就是 120%。多个线程可以并行运行。若采样期间进程已经更换，就不能再用前后两个计数相减。

如果退出图片页后 Dart 堆回落，`PSS` 仍在高位，应继续检查图片解码、原生缓存、图形资源和分配器保留等可能性。重复相同进入退出流程，看回收后的基线是否持续上升。一个采样点不足以证明泄漏。

### 6.5 Flutter Monitor 补上哪些外部看不到的事实？

主机已经知道 10 点 03 分 15 秒点击了商品 A，随后出现三条请求。第一条是列表预取，第二条是详情加载，第三条是后台心跳。恰好第二条成功，第一条失败。只按点击后的时间排序，工具很容易拿预取失败来解释详情白屏。

`Flutter Monitor` 是应用内的可观测性 SDK 和配套工作台。它用统一的 `EventEnvelope` 保存事件，把一次连续活动记为 `Session`，一次页面访问或业务过程记为 `Trace`，把请求等子阶段记为 `Span`，用 `Breadcrumb` 留下最近的点击、跳转和错误。它还能区分同一路由的不同页面实例，并在请求发起时把页面和追踪上下文绑定到请求上。这样，即使列表预取在详情页打开后才失败，仍能找到真正的发起页。

我的整合方案保留两种接入等级。普通应用只用外部采集。已经接入 Monitor 的应用，可以额外提供一个仅供调试的事件查询或订阅接口，主机按游标取回脱敏事件。该接口与下面的关联规则属于设计增量，原有 SDK 不需要理解某个模型的工具协议。

| 主机记录 | Monitor 事实 | 如何关联 |
| --- | --- | --- |
| 一轮 `runId` | 应用的一段或多段 `Session` | 每次连接记下实例和会话。进程重启可以延续同一轮任务 |
| 一次 `stepId` 与目标标识 | `track` 记录的实际动作和 `Breadcrumb` | 区分工具发出了输入与业务回调确实执行 |
| 操作触发的页面或业务过程 | 页面实例、可见阶段与 `Trace` | 区分第一次进入、从子页返回，以及再次打开同名页面 |
| 一次或多次请求 | 请求 `Span`、结果与错误 | 依靠发起时保存的上下文和共同请求标识，允许一步触发多个并发请求 |

怎样把主机的一次点击可靠地连到应用内部？对于能配合改造的调试入口，主机在派发前登记一个短期动作编号，限定目标、页面实例和有效期。对应控件真正收到回调时才消费编号，随业务动作传给新建的 `Trace`。请求拦截器在请求发起时保存这份上下文。未命中、超时、切页或取消时清除待匹配编号。不能把“最近一次点击”挂成全局变量贴给所有并发请求。

对于无插件的原生输入，若只能依赖时间、路径和参数，就标注为候选关联。尤其有两个相同请求并发时，宁可保留两条候选，也不要让报告替开发者猜一个原因。

### 6.6 两套采集同时存在，如何避免重复统计和测量干扰？

- **同一请求只计一次。** 以 Monitor 的业务请求及其上下文为主，VM 记录补充诊断细节。两端有共同请求标识时建立引用。VM 请求编号与 Monitor 的 `spanId` 各自独立，无法可靠关联时分来源展示。区分收到响应头和响应流读完，旁路记录不能提前消费业务流。
- **区分应用内和应用外的成本。** Monitor 已在收集框架错误时，调试插件复用其事件，避免再次覆盖错误处理器。高频帧数据只选一处持续采集，主机做聚合。启动前保存采样配置，退出时恢复。按需保留脱敏字段，截图、请求体和事件详情在落盘或送入模型前执行同样的隐私检查。
- **先对时，再分析耗时。** 主机可在一次 `getVMTimelineMicros` 往返前后分别记时间，取中点与 VM 单调时间配对。`Runner` 用较近的配对换算帧时间。Monitor 自己的耗时仍由应用内单调时钟计算。跨时钟对齐只能估计先后，不能把两台机器的时间戳直接相减当成接口耗时。
- **测量动作也要计成本。** `Runner` 在手势打点前准备操作图，结果截图完成后先关闭窗口，再查 PSS。这能排除后一次内存查询，截图等待却还在窗口里。若问题是“首个可交互帧何时出现”，要另外记录业务就绪事件，不能用截图完成时间代替。

检验观测开销时，固定真机、构建、数据、刷新率和冷热条件。先用最少的共同采样项反复跑，再一次只改变一项，例如提高抓树频率。比较同一操作的耗时分布、超预算帧和失败样本，保留未导出或中断的运行。这样才能判断退化来自应用还是工具。

---

## 7. 怎样让 Agent 独立复现问题，并交付可信的结果？

### 7.1 有了 MCP，为什么还需要 Skill 和 CLI？

`MCP` 解决工具如何被发现和调用。`Skill` 告诉助手何时选哪一项，例如排查未知页面先观察，进入原生窗口后换通道，性能问题优先选真机 `Profile`。`CLI` 把已知动作变成可以单独运行、重复执行和保留退出状态的命令。执行器在本机完成轮询与断言，不需要模型每隔 200 毫秒重新看一遍树。

以已有的 `frun` 为例，`init` 和 `doctor` 识别配置与能力，`create` 冻结目标和必需步骤，官方启动后由 `attach` 接管。需要采集时等 `capture start` 就绪，再用 `ui` 读当前页面，用 `act` 连续执行一段已知操作。`end` 结束业务动作并启动导出，`finish` 等待结果、核验条件并生成报告。助手在出现未知分支时介入，已验证的路径可以留给脚本回归。

`until` 的条件必须区分目标页面。刚输入“耳机”，页面上已经出现了“耳机”两个字，等这两个字出现并不能证明搜索完成。要等结果列表里出现目标行。`settle` 只能判断一段时间内结构趋于稳定，网络可能尚未返回。实时刷新的页面则可能永远不完全静止。等待应限定到目标区域，有超时和最后现场。

### 7.2 把开头的白屏从头跑一遍

下面是合成排障示例。假设测试应用已经接入 Monitor，支持上面的调试关联，并约定详情内容就绪后才调用 `markPageRendered`。

| 步骤 | Agent 与执行器做什么 | 能证明到哪一步 |
| --- | --- | --- |
| 准备 | 启动 Android 测试包，核对设备、包名、进程，开启 `Debug` 网络采集 | 本轮确实观察目标实例，记录采集开始点 |
| 定位与点击 | 在商品列表找到示例 A，核对行身份，派发点击，记录步骤号 | 工具已发出事件。Monitor 收到该行点击且新建详情页实例，说明回调和导航生效 |
| 等待 | 等详情内容出现，超时后保存设备截图、当前页面和错误摘要 | 详情外壳已出现，正文区域空白，缺少内容就绪标记 |
| 查请求 | 对照 VM 请求与 Monitor 记录的发起页、`Trace` 和 `Span` | 状态码 500 属于列表预取。详情请求返回 200，响应里有一个允许为空的图片字段 |
| 查异常 | 核对详情页的框架错误及首个业务栈帧 | 图片组件在构建时对空字段做了非空断言，形成可验证的故障假设 |
| 修复复验 | 保持同一份空字段样本，处理缺图占位，重新进入详情，补测有图样本 | 标题和占位图出现，业务就绪事件到达，原错误未再观察到，有图分支也正常 |

如果没有 Monitor，也可以给开发者报告“点击后进入详情，观察到一条失败请求和一个图片构建异常”。要进一步判定失败请求是否属于详情，仍需共同标识或单独复现。即使接了 SDK，缺少就绪事件也要查事件是否启用、队列有没有丢弃、进程是否提前退出。**没有记录和没有发生是两个不同结论。**

### 7.3 怎样将一次排障固化成回归？

保留入口、目标标识、输入样本、允许的动作路径、关键条件和失败现场。回放时重新取节点和坐标。把“缺图时显示占位”放进 `Widget Test`，把“从列表进入详情、标题和占位图可见”留作应用回归。若修复涉及启动注册或初始化，热重载之后还要从冷启动复验。

一次失败只从最后确认的状态恢复。只读查询可以有限重试。若任务涉及创建、支付或删除，输入可能已经派发但回执丢失时，先只读核对同一对象，结果不明就停止，不能重放整段动作。固定版本的 `Runner` 允许部分未匹配的核验规则以警告保留。关键验收要事先列出必须取得的证据，逐项检查，缺少关键项就写未验证。

最终报告应让开发者可以直接行动。例如这一轮可以交付“已复现详情白屏，列表预取失败与详情分属不同请求。空图片字段触发详情组件构建异常。相同样本修复后通过，有图对照通过。本轮使用 Debug，未测真机性能”。附上可回放步骤、对应页面、脱敏请求和错误栈即可。开发者能从这一段找到修改位置，也知道还有什么结论不能下。

### 架构复盘压力题

**1. 官方 Flutter Driver 也能点击。如果团队允许改测试入口，还需要保留自研插件吗？**

<details>
<summary>展开口述要点</summary>

先拿官方驱动跑真实需求。标准控件查找和手势已经满足，就复用现有驱动。只有自绘控件状态、特定运行时查询或深度重建诊断等能力仍有缺口，才维护对应扩展。原生窗口、跨步骤采集和报告可以独立保留。

</details>

**2. 为什么双击接口返回成功，应用却只收到两次单击？**

<details>
<summary>展开口述要点</summary>

量两次实际按下的时间、位置和组件回调，检查是否把反馈动画、网络往返或重新定位夹在两组事件之间。还要检查第一次点击是否已经切页，以及参与手势竞争的控件。接口完成只代表事件发送过程结束。

</details>

**3. 工具显示详情页打开期间有一个 500，监控工作台却把它归在列表页，应该信谁？**

<details>
<summary>展开口述要点</summary>

核对两边是否指向同一请求，区分开始和完成时刻。用请求发起时保存的页面实例与追踪上下文判断归属，步骤窗口只提供时间范围。共同标识缺失时保留不确定性，再用隔离样本复验。

</details>

---

### 前置与延伸阅读

- 本仓相关篇目有 [00-2 Flutter 渲染与交互](00-2-flutter-framework-rendering-ui.md)、[00-3 测试与工程底座](00-3-state-management-and-engineering.md)、[06 Flutter Monitor 的事件归属与采集治理](06-client-observability-and-diagnosis.md)、[07 AI 原型交付与验收](07-ai-prototype-evidence-and-delivery.md)。
- 自动化方案可对照 [Playwright 定位器](https://playwright.dev/docs/locators)、[Flutter 测试分层](https://docs.flutter.dev/testing/overview)、[Appium 驱动](https://appium.io/docs/en/latest/intro/drivers/)、[MCP 工具发现与调用](https://modelcontextprotocol.io/specification/2025-06-18/server/tools) 和 [Dart 官方 MCP 工具清单与 Driver 接入](https://github.com/dart-lang/ai/blob/ce8f6f16ad47afb62df431b8432eb242bfcf6624/pkgs/dart_mcp_server/README.md)。
- 运行时分工见 [DTD](https://pub.dev/packages/dtd)、[DDS](https://pub.dev/packages/dds)、[VM Service](https://pub.dev/packages/vm_service)、[构建模式](https://docs.flutter.dev/testing/build-modes) 与 [热重载边界](https://docs.flutter.dev/tools/hot-reload)。
- 定位与输入可查 [语义句柄](https://api.flutter.dev/flutter/semantics/SemanticsBinding/ensureSemantics.html)、[跨平台标识](https://api.flutter.dev/flutter/semantics/SemanticsProperties/identifier.html)、[坐标转换](https://api.flutter.dev/flutter/rendering/RenderBox/localToGlobal.html)、[滚动至可见](https://api.flutter.dev/flutter/widgets/Scrollable/ensureVisible.html)、[onChanged](https://api.flutter.dev/flutter/material/TextField/onChanged.html) 与 [inputFormatters](https://api.flutter.dev/flutter/material/TextField/inputFormatters.html)。
- 手势推算可核对 [指针事件分发](https://api.flutter.dev/flutter/gestures/GestureBinding/handlePointerEvent.html)、[双击时限](https://api.flutter.dev/flutter/gestures/kDoubleTapTimeout-constant.html)、[长按时限](https://api.flutter.dev/flutter/gestures/kLongPressTimeout-constant.html)、[移动事件默认时间戳](https://api.flutter.dev/flutter/gestures/PointerMoveEvent/PointerMoveEvent.html) 和 [速度采样参数](https://api.flutter.dev/flutter/gestures/VelocityTracker/addPosition.html)。
- 平台与诊断可查 [ADB](https://developer.android.com/tools/adb)、[UI Automator](https://developer.android.com/training/testing/other-components/ui-automator)、[XCUIElement](https://developer.apple.com/documentation/xcuiautomation/xcuielement)、[DevTools 网络采集](https://docs.flutter.dev/tools/devtools/network) 与 [Android dumpsys](https://developer.android.com/tools/dumpsys)。

### 固定版本源码与复核入口

**Flutter Copilot · `dust365/flutter_copilot@e6a466d`**

- 从助手走到应用，依次看[MCP 工具回调](https://github.com/dust365/flutter_copilot/blob/e6a466da930921798074d3b15cd2106978588c48/packages/flutter_copilot_mcp/lib/src/vm_service/vm_service_context.dart#L94)、[VM 扩展调用](https://github.com/dust365/flutter_copilot/blob/e6a466da930921798074d3b15cd2106978588c48/packages/flutter_copilot_mcp/lib/src/vm_service/vm_service_connector.dart#L150)、[Binding 初始化](https://github.com/dust365/flutter_copilot/blob/e6a466da930921798074d3b15cd2106978588c48/packages/flutter_copilot_claw/lib/src/binding/flutter_copilot_binding.dart#L64)、[应用内注册与派发](https://github.com/dust365/flutter_copilot/blob/e6a466da930921798074d3b15cd2106978588c48/packages/flutter_copilot_claw/lib/src/binding/flutter_copilot_binding.dart#L327)。
- 从节点到事件，核对[元素筛选](https://github.com/dust365/flutter_copilot/blob/e6a466da930921798074d3b15cd2106978588c48/packages/flutter_copilot_claw/lib/src/services/element_tree_finder.dart#L13)、[目标匹配](https://github.com/dust365/flutter_copilot/blob/e6a466da930921798074d3b15cd2106978588c48/packages/flutter_copilot_claw/lib/src/services/widget_finder.dart#L25)、[单击与拖动](https://github.com/dust365/flutter_copilot/blob/e6a466da930921798074d3b15cd2106978588c48/packages/flutter_copilot_claw/lib/src/services/gesture_dispatcher.dart#L24)、[长按](https://github.com/dust365/flutter_copilot/blob/e6a466da930921798074d3b15cd2106978588c48/packages/flutter_copilot_claw/lib/src/services/gesture_dispatcher.dart#L228)、[双击与快速拖动](https://github.com/dust365/flutter_copilot/blob/e6a466da930921798074d3b15cd2106978588c48/packages/flutter_copilot_claw/lib/src/services/gesture_dispatcher.dart#L317)。
- 其他能力见[滚动查找](https://github.com/dust365/flutter_copilot/blob/e6a466da930921798074d3b15cd2106978588c48/packages/flutter_copilot_claw/lib/src/services/scroll_simulator.dart)、[控制器输入](https://github.com/dust365/flutter_copilot/blob/e6a466da930921798074d3b15cd2106978588c48/packages/flutter_copilot_claw/lib/src/services/text_input_simulator.dart)、[图层截图](https://github.com/dust365/flutter_copilot/blob/e6a466da930921798074d3b15cd2106978588c48/packages/flutter_copilot_claw/lib/src/services/screenshot_service.dart#L76)、[重建调度](https://github.com/dust365/flutter_copilot/blob/e6a466da930921798074d3b15cd2106978588c48/packages/flutter_copilot_claw/lib/src/binding/copilot_build_owner.dart)。

**Flutter Runner · `xinqingaa/flutter-runner@ddf97c5`**

- 从工程走到运行实例，查[工程识别](https://github.com/xinqingaa/flutter-runner/blob/ddf97c5b06f6f39aeead7c62ede6f4f107eddfc6/tools/frun/src/project.mjs)、[设备预检](https://github.com/xinqingaa/flutter-runner/blob/ddf97c5b06f6f39aeead7c62ede6f4f107eddfc6/tools/frun/src/launch/preflight.mjs)、[官方 MCP 配置](https://github.com/xinqingaa/flutter-runner/blob/ddf97c5b06f6f39aeead7c62ede6f4f107eddfc6/tools/frun/src/run/mcp_config.mjs#L7)、[APK 启动](https://github.com/xinqingaa/flutter-runner/blob/ddf97c5b06f6f39aeead7c62ede6f4f107eddfc6/tools/frun/src/launch/process.mjs#L46)、[实例接管](https://github.com/xinqingaa/flutter-runner/blob/ddf97c5b06f6f39aeead7c62ede6f4f107eddfc6/tools/frun/src/launch/process.mjs#L162)、[VM 通信](https://github.com/xinqingaa/flutter-runner/blob/ddf97c5b06f6f39aeead7c62ede6f4f107eddfc6/tools/frun/src/vm/vm_client.mjs)。
- 从运行时走到设备，查[观察进程](https://github.com/xinqingaa/flutter-runner/blob/ddf97c5b06f6f39aeead7c62ede6f4f107eddfc6/tools/frun/src/device/observer_worker.mjs#L41)、[语义表达式](https://github.com/xinqingaa/flutter-runner/blob/ddf97c5b06f6f39aeead7c62ede6f4f107eddfc6/tools/frun/src/device/semantics_expression.mjs)、[通道选择](https://github.com/xinqingaa/flutter-runner/blob/ddf97c5b06f6f39aeead7c62ede6f4f107eddfc6/tools/frun/src/device/observation.mjs#L44)、[原生层级解析](https://github.com/xinqingaa/flutter-runner/blob/ddf97c5b06f6f39aeead7c62ede6f4f107eddfc6/tools/frun/src/device/hierarchy.mjs)、[快照复核](https://github.com/xinqingaa/flutter-runner/blob/ddf97c5b06f6f39aeead7c62ede6f4f107eddfc6/tools/frun/src/device/screen.mjs#L97)、[设备输入](https://github.com/xinqingaa/flutter-runner/blob/ddf97c5b06f6f39aeead7c62ede6f4f107eddfc6/tools/frun/src/device/input.mjs#L21)、[设备截图](https://github.com/xinqingaa/flutter-runner/blob/ddf97c5b06f6f39aeead7c62ede6f4f107eddfc6/tools/frun/src/device/frame.mjs)。
- 从采集走到报告，查[模式选择](https://github.com/xinqingaa/flutter-runner/blob/ddf97c5b06f6f39aeead7c62ede6f4f107eddfc6/tools/frun/src/run/collect.mjs)、[采集与开关恢复](https://github.com/xinqingaa/flutter-runner/blob/ddf97c5b06f6f39aeead7c62ede6f4f107eddfc6/tools/frun/src/capture/capture.mjs#L61)、[进程采样](https://github.com/xinqingaa/flutter-runner/blob/ddf97c5b06f6f39aeead7c62ede6f4f107eddfc6/tools/frun/src/capture/proc_sampler.mjs)、[PSS](https://github.com/xinqingaa/flutter-runner/blob/ddf97c5b06f6f39aeead7c62ede6f4f107eddfc6/tools/frun/src/capture/pss.mjs)、[时钟配对](https://github.com/xinqingaa/flutter-runner/blob/ddf97c5b06f6f39aeead7c62ede6f4f107eddfc6/tools/frun/src/capture/clock.mjs)、[步骤时间窗](https://github.com/xinqingaa/flutter-runner/blob/ddf97c5b06f6f39aeead7c62ede6f4f107eddfc6/tools/frun/src/report/step_windows.mjs#L15)。
- 从执行走到验收，查[动作编排](https://github.com/xinqingaa/flutter-runner/blob/ddf97c5b06f6f39aeead7c62ede6f4f107eddfc6/tools/frun/src/device/act.mjs#L117)、[请求归属](https://github.com/xinqingaa/flutter-runner/blob/ddf97c5b06f6f39aeead7c62ede6f4f107eddfc6/tools/frun/src/capture/http_facts.mjs#L39)、[核验规则](https://github.com/xinqingaa/flutter-runner/blob/ddf97c5b06f6f39aeead7c62ede6f4f107eddfc6/tools/frun/src/report/verification.mjs#L22)、[报告结论](https://github.com/xinqingaa/flutter-runner/blob/ddf97c5b06f6f39aeead7c62ede6f4f107eddfc6/tools/frun/src/report/finish.mjs#L11)、[未匹配规则的测试](https://github.com/xinqingaa/flutter-runner/blob/ddf97c5b06f6f39aeead7c62ede6f4f107eddfc6/tools/frun/test/verification.test.mjs#L56-L63)。

以上源码可分别复核两种控制路径。双击与惯性的判断源自事件序列分析，Monitor 联动和白屏案例用于说明统一方案，均未作为整套系统做真机测量。
