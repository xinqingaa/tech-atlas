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
  title: '工程沉淀与实战',
  // Leave empty to auto-generate from SHELVES names.
  subtitle: '',
};

export const SHELVES = [
  {
    id: 'architecture',
    name: '项目架构',
    homeSummary: '产品、交互、架构 ADR 与离线 Mermaid 图',
    cover: { bg: '#874824', ink: '#ffdc98', plate: 'blueprint', layers: 3 },
    eyebrow: '上游产品、交互、架构与协作规范（支持离线 Mermaid 矢量渲染）',
    heading: '项目上游规范与架构文档',
    desc: '汇总「海港 · 原生 Android」与「端侧 AI」全部上游产品、交互与工程架构文档。可按项目回查原型、接口边界与技术决策。',
    source: {
      kind: 'manifest',
      baseFile: 'docs/README.md',
      categories: [
        {
          id: 'arch-harbor',
          title: '一、海港 · 原生 Android',
          categoryName: '海港 · 原生 Android',
          subtitle: 'docs/android/product/ · 产品、交互与客户端工程架构',
          items: [
            { num: 'H1', slug: 'harbor-readme', file: 'docs/android/product/README.md', desc: '海港项目定位、核心协作约束与设计-架构-代码核对顺序。' },
            { num: 'H2', slug: 'harbor-product', file: 'docs/android/product/product.md', desc: '海港 5-Tab 金融行情/资讯/交易产品需求与 S1–S14 核心场景。' },
            { num: 'H3', slug: 'harbor-design', file: 'docs/android/product/design.md', desc: '视觉规范、组件状态、交互反馈与容错兜底设计契约。' },
            { num: 'H4', slug: 'harbor-architecture', file: 'docs/android/product/architecture.md', desc: '模块依赖、三层作用域、WS 状态机、冷启动 DAG 与 4 张离线渲染架构图。' },
          ],
        },
        {
          id: 'arch-edge',
          title: '二、端侧 AI · 上游规范',
          categoryName: '端侧 AI · 上游规范',
          subtitle: 'docs/edge-ai/、docs/edge-ai/guide/ 与 docs/edge-ai/product/ · 大纲、教法、调研、产品讨论与架构参考',
          items: [
            { num: 'E1', slug: 'edge-ai-readme', file: 'docs/edge-ai/README.md', desc: '螺旋式学习、八篇初读预期和当前学习位置。' },
            { num: 'E2', slug: 'edge-ai-curriculum', file: 'docs/edge-ai/guide/curriculum.md', desc: '8 篇基础与 16 篇应用工程专题的依赖、案例和验证方法。' },
            { num: 'E3', slug: 'edge-ai-pedagogy', file: 'docs/edge-ai/guide/pedagogy.md', desc: '去术语墙教学方法、单篇结构规范、动画契约与卡点补学闭环。' },
            { num: 'E4', slug: 'edge-ai-open-source-study', file: 'docs/edge-ai/guide/open-source-study.md', desc: '从待决问题选择开源参考、源码核验与专项实验。' },
            { num: 'E5', slug: 'edge-ai-exploration', file: 'docs/edge-ai/product/product-exploration.md', desc: '折角的 Android 接入调研、对照样本与待验证决策。' },
            { num: 'E6', slug: 'edge-ai-product', file: 'docs/edge-ai/product/product.md', desc: '折角 V1 评审稿：四类资料、临时处理、联合问答与验收场景。' },
            { num: 'E7', slug: 'edge-ai-design', file: 'docs/edge-ai/product/design.md', desc: '原版助手信息架构、信息流转图、采集安全与出处回溯交互规范。' },
            { num: 'E8', slug: 'edge-ai-architecture', file: 'docs/edge-ai/product/architecture.md', desc: '原方案的 ADR、模块依赖、问答时序与取消状态机，待复核。' },
            { num: 'E9', slug: 'edge-ai-prototype', file: 'prototype/edge-ai/README.md', desc: '现有原型与待复核的交互清单。' },
          ],
        },
      ],
    },
  },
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
    eyebrow: '第一阶段 · 已全部定稿（直接编译自 docs/android/）',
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
    homeSummary: '推理基础与端侧 AI 应用工程',
    cover: { bg: '#103f40', ink: '#9ee6cd', plate: 'chip', layers: 3 },
    eyebrow: '第二阶段 · 8 篇基础 + 16 篇应用工程专题',
    heading: 'Android 端侧 AI 知识地图（24 篇）',
    desc: '初读认识现象，实践中回查机制，做取舍时深入验证。按手头的问题选择专题，正文与规划分别标注。',
    widgetsDir: 'docs/edge-ai/widgets',
    source: {
      kind: 'curriculum',
      curriculumFile: 'docs/edge-ai/guide/curriculum.md',
      articlesDir: 'docs/edge-ai',
      stopHeadingMatch: /^##\s+九、/,
      sections: [
        {
          id: 'edge-foundations',
          headingMatch: /^##\s+三、/,
          title: '一、基础底座',
          categoryName: '基础底座',
          subtitle: '00-1 至 00-8 · 去术语墙，小数字与动画打通推理黑盒',
          descMode: 'full',
          detailColumns: [
            { cell: 1, heading: '深入回查的机制' },
            { cell: 2, heading: '可选观察与实验' },
            { cell: 3, heading: '深入时可形成的判断' },
          ],
        },
        {
          id: 'edge-tasks',
          headingMatch: /^##\s+四、/,
          title: '二、AI 功能设计与模型使用',
          categoryName: '功能设计',
          subtitle: '01 至 04 · 从用户任务到可信的业务结果',
          descMode: 'full',
          detailColumns: [
            { cell: 1, heading: '应用与回查' },
            { cell: 2, heading: '深入验证' },
          ],
        },
        {
          id: 'edge-inputs',
          headingMatch: /^##\s+五、/,
          title: '三、多模态与多来源资料',
          categoryName: '资料处理',
          subtitle: '05 至 07 · 图片、语音、文件与原件管理',
          descMode: 'full',
          detailColumns: [
            { cell: 1, heading: '应用与回查' },
            { cell: 2, heading: '深入验证' },
          ],
        },
        {
          id: 'edge-knowledge',
          headingMatch: /^##\s+六、/,
          title: '四、检索、有据问答与行动',
          categoryName: '检索与行动',
          subtitle: '08 至 10 · 找到材料、依据材料作答、确认后执行',
          descMode: 'full',
          detailColumns: [
            { cell: 1, heading: '应用与回查' },
            { cell: 2, heading: '深入验证' },
          ],
        },
        {
          id: 'edge-engineering',
          headingMatch: /^##\s+七、/,
          title: '五、Android 推理与资源治理',
          categoryName: 'Android 工程',
          subtitle: '11 至 13 · 接入、调度与模型交付',
          descMode: 'full',
          detailColumns: [
            { cell: 1, heading: '应用与回查' },
            { cell: 2, heading: '深入验证' },
          ],
        },
        {
          id: 'edge-evaluation',
          headingMatch: /^##\s+八、/,
          title: '六、质量、性能与架构演进',
          categoryName: '评测与演进',
          subtitle: '14 至 16 · 任务质量、真机性能与端云选择',
          descMode: 'full',
          detailColumns: [
            { cell: 1, heading: '应用与回查' },
            { cell: 2, heading: '深入验证' },
          ],
        },
      ],
    },
  },
];
