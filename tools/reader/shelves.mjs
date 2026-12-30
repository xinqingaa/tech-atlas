/**
 * Single source of truth for all reader bookshelves.
 *
 * Adding / reordering / removing a shelf only requires editing SHELVES below.
 * Array order determines the home desk grid, 404 links, and server startup list.
 *
 * Supported source kinds:
 * - "readme-dir": scans a docs/<domain>/ directory + optional README.md markdown tables
 * - "curriculum": parses a curriculum markdown file (published + planned items)
 * - "manifest":   explicit list of files grouped into categories
 *
 * Supported cover.plate presets:
 * - "blueprint" | "layers" | "tree" | "chip" | "waves" | "rings"
 */

export const HOME_CONFIG = {
  title: 'tech-atlas · 客户端架构与 AI 应用工程',
  // Leave empty to auto-generate from SHELVES names.
  subtitle: '',
};

export const SHELVES = [
  {
    id: 'flutter',
    name: 'Flutter',
    homeSummary: 'Dart / 引擎底座到八大架构实战 · 纯 Markdown',
    cover: { bg: '#0d4f86', ink: '#9fd4ff', plate: 'tree', layers: 4 },
    eyebrow: '跨端客户端 · 已完整沉淀（直接编译自 docs/flutter/）',
    heading: 'Flutter 知识体系与架构实战（11 篇 · 纯 Markdown）',
    desc: '3 篇基础讲解 Dart 运行时、Flutter 渲染交互与状态管理。8 篇架构实战从实时行情、跨语言通信、高频渲染、交易交互、启动包体、端侧监控、AI 原型交付和 Agent 操作应用中剖析工程取舍。',
    source: {
      kind: 'readme-dir',
      dir: 'docs/flutter',
      readme: 'docs/flutter/README.md',
      defaultBadge: '已定稿',
      categories: [
        {
          id: 'flutter-foundations',
          matchPrefix: '00-',
          title: '一、基础底座',
          categoryName: '基础底座',
          subtitle: 'Dart 语言与并发 → 引擎与渲染交互 → 状态管理与工程底座',
          detailHeadings: ['核心底层机理', '解决什么认知断层'],
        },
        {
          id: 'flutter-scenarios',
          title: '二、架构实战',
          categoryName: '架构实战',
          subtitle: '实时性、跨语言、渲染、交易、交付、监控、AI 原型与 Agent 自动化',
          detailHeadings: ['核心工程问题', '核心机制、边界与排障重心'],
        },
      ],
    },
  },
  {
    id: 'android',
    name: '原生 Android',
    homeSummary: '系统底座到七大架构专题 · 含 29 张矢量图',
    cover: { bg: '#243e65', ink: '#a8d4ff', plate: 'layers', layers: 5, offsetY: 25 },
    eyebrow: '原生客户端 · 已全部定稿（直接编译自 docs/android/）',
    heading: '原生 Android 架构与原理体系（10 篇 · 29 张矢量图）',
    desc: '按「先筑底闭环、再场景攻坚」两层组织：3 篇平台/语言/应用层基础底座 + 7 篇高级客户端架构专题。从进程、语言和应用骨架进入，在场景中回查机制。',
    source: {
      kind: 'readme-dir',
      dir: 'docs/android',
      readme: 'docs/android/README.md',
      badgeCell: 2,
      defaultBadge: '已定稿',
      panoramas: [
        {
          title: 'Android 开发全栈生态与架构分层全景图',
          file: 'docs/android/assets/00-panorama-android-ecosystem.svg',
        },
        {
          title: '高级 Android 客户端七大核心场景与联动全景图',
          file: 'docs/android/assets/00-panorama-seven-scenarios.svg',
        },
      ],
      categories: [
        {
          id: 'android-foundations',
          matchPrefix: '00-',
          title: '一、基础底座',
          categoryName: '基础底座',
          subtitle: '系统与工具链 → Kotlin 与协程 → 应用层开发骨架',
          detailHeadings: ['核心体系与机制', '解决什么认知断层', '配图与验证状态'],
        },
        {
          id: 'android-scenarios',
          title: '二、高级架构场景',
          categoryName: '高级架构场景',
          subtitle: '核心矛盾、成本模型、选型权衡与口述闭环排障',
          detailHeadings: ['核心体系与机制', '覆盖能力域', '配图与验证状态'],
        },
      ],
    },
  },
  {
    id: 'agent-engineering',
    name: 'Agent 工程',
    homeSummary: '大模型运行底座到生产级 Agent Harness · 含 16 张矢量图',
    cover: { bg: '#3f2d63', ink: '#d6c2ff', plate: 'rings', layers: 4 },
    eyebrow: 'AI Agent 工程 · 已完整沉淀（直接编译自 docs/agent-engineering/）',
    heading: 'Agent 工程方法论库（14 篇 · 16 张矢量图）',
    desc: '5 篇行业通用基础底座 + 9 篇生产级高阶场景架构，围绕多协议切换、长程循环、工具守卫、上下文工程、混合知识记忆、原位安全、能力扩展、垂直 Harness 与量化评测展开。',
    source: {
      kind: 'readme-dir',
      dir: 'docs/agent-engineering',
      readme: 'docs/agent-engineering/README.md',
      defaultBadge: '已定稿',
      panoramas: [
        {
          title: 'Agent 工程方法论全景学习路线图',
          file: 'docs/agent-engineering/assets/00-agent-engineering-roadmap.svg',
        },
        {
          title: '生产级复杂任务 Agent 核心运行闭环总览',
          file: 'docs/agent-engineering/assets/01-production-agent-runtime-overview.svg',
        },
      ],
      categories: [
        {
          id: 'agent-foundations',
          matchPrefix: '00-',
          title: '一、基础底座',
          categoryName: '基础底座',
          subtitle: '无状态补全 → Agent 主循环 → RAG 与记忆 → 协议图谱 → 本机执行底座',
          detailHeadings: ['核心涵盖内容'],
        },
        {
          id: 'agent-scenarios',
          title: '二、高阶场景架构',
          categoryName: '高阶场景架构',
          subtitle: '核心引擎（01–04）→ 能力纵深（05–07）→ 垂直与验证（08–09）',
          detailHeadings: ['解决的核心生产架构问题'],
        },
      ],
    },
  },
  {
    id: 'edge-ai',
    name: '端侧 AI',
    homeSummary: '推理基础 8 篇 + 端侧场景 10 篇规划',
    cover: { bg: '#103f40', ink: '#9ee6cd', plate: 'chip', layers: 3 },
    eyebrow: '端侧 AI · 8 篇基础已定稿 + 10 篇应用场景规划',
    heading: 'Android 端侧 AI 知识地图（18 篇）',
    desc: '基础 8 篇打通从文字到芯片的推理黑盒；10 篇场景专题复用 Agent 工程通用方法论，聚焦手机小模型、原生系统集成、资源治理与真机五维实测。',
    widgetsDir: 'docs/edge-ai/widgets',
    source: {
      kind: 'curriculum',
      curriculumFile: 'docs/edge-ai/README.md',
      articlesDir: 'docs/edge-ai',
      sections: [
        {
          id: 'foundations',
          headingMatch: /^##\s+三、/,
          title: '一、基础底座（已定稿）',
          categoryName: '基础底座',
          subtitle: '00-1 至 00-8 · 去术语墙，小数字与动画打通推理黑盒',
          descMode: 'full',
          detailColumns: [
            { cell: 1, heading: '核心机制' },
            { cell: 2, heading: '可形成的工程判断' },
          ],
        },
        {
          id: 'runtime',
          headingMatch: /^##\s+四、/,
          title: '二、端侧推理底座与资源治理',
          categoryName: '推理与治理',
          subtitle: '01 至 04 · 选型、JNI 取消排空、多模型内存与资产交付',
          descMode: 'full',
          detailColumns: [
            { cell: 1, heading: '承接与真机验证' },
          ],
        },
        {
          id: 'multimodal',
          headingMatch: /^##\s+五、/,
          title: '三、多模态、检索与小模型受控执行',
          categoryName: '多模态与执行',
          subtitle: '05 至 08 · 前台语音、视觉/分享、移动检索与 GBNF/HITL',
          descMode: 'full',
          detailColumns: [
            { cell: 1, heading: '承接与真机验证' },
          ],
        },
        {
          id: 'evaluation',
          headingMatch: /^##\s+六、/,
          title: '四、真机性能剖析与端云协同',
          categoryName: '评测与演进',
          subtitle: '09 至 10 · 五维性能实测、端云脱敏与跨端 Agent 协同',
          descMode: 'full',
          detailColumns: [
            { cell: 1, heading: '承接与真机验证' },
          ],
        },
      ],
    },
  },
];
