const CAT_FILTERS = ['all', 'voice', 'vision', 'text'];
let customVision = null; // { title, dataUrl, imgObj, imgMeta, ocr, vlm, blocks }

function escHtml(s) {
  return String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
}

function fmtTime(sec) {
  const s = Math.max(0, Math.round(sec || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function copyText(text, okMsg = '已复制到剪贴板') {
  const done = () => toast(okMsg);
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard
      .writeText(text)
      .then(done)
      .catch(() => fallbackCopy(text, done));
  } else {
    fallbackCopy(text, done);
  }
}
function fallbackCopy(text, cb) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch (_) {}
  document.body.removeChild(ta);
  if (copied) cb();
  else toast('复制失败，请手动选择文字');
}

function makeWaveBars(seedStr, count = 46) {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const out = [];
  for (let i = 0; i < count; i++) {
    h ^= (i + 1) * 374761393;
    h = Math.imul(h, 668265263);
    const v = ((h >>> 0) % 1000) / 1000;
    const env = 0.28 + 0.72 * Math.abs(Math.sin((i + 2) * 0.42));
    out.push(Math.max(0.14, Math.min(0.96, v * 0.65 + env * 0.35)));
  }
  return out;
}

function getStructTable(sample, record = null) {
  if (record?.pending || record?.edited) return null;
  if (sample === 'receipt') {
    const rows = [
      ['高铁行程', 'G1028 深圳北→广州南（二等座）', '¥74.50'],
      ['餐饮发票', '增值税电子普票（税额 ¥16.61）', '¥293.50'],
    ];
    const total = ['合计', '2 笔可报销明细', '¥368.00'];
    const formula = '报销合计：¥74.50 + ¥293.50 = ¥368.00';
    const md = [
      '| 项目 | 明细 | 金额 |',
      '| --- | --- | --- |',
      ...rows.map((r) => `| ${r[0]} | ${r[1]} | ${r[2]} |`),
      `| **${total[0]}** | **${total[1]}** | **${total[2]}** |`,
      '',
      formula,
    ].join('\n');
    return {
      title: '报销结构化明细表',
      headers: ['项目', '明细', '金额'],
      rows,
      totalRow: total,
      formula,
      copyText: md,
      todoTitle: '提交差旅报销单（合计 ¥368.00）',
      todoSub: '高铁 ¥74.50 + 餐饮 ¥293.50',
    };
  }
  if (sample === 'whiteboard') {
    const rows = [
      ['周三 10:00', '看提纲', '林'],
      ['周五 11:00', '交初稿', '陈'],
      ['红笔批注', '预算审批单补拍发票', '待跟进'],
    ];
    const md = [
      '| 时间/类型 | 事项 | 负责人 |',
      '| --- | --- | --- |',
      ...rows.map((r) => `| ${r[0]} | ${r[1]} | ${r[2]} |`),
    ].join('\n');
    return {
      title: '白板排期结构化表',
      headers: ['时间/类型', '事项', '负责人'],
      rows,
      totalRow: null,
      formula: '共提取 2 条排期 + 1 条红笔待办',
      copyText: md,
      todoTitle: '补拍预算审批单发票',
      todoSub: '来源：阶段二排期白板红笔批注',
    };
  }
  if (sample === 'book') {
    const rows = [
      ['核心概念', 'Prefill 计算密集 / Decode 带宽受限'],
      ['高亮结论', '控制线程数与 KV 量化可明显压低内存'],
      ['手写待办', '周日用真机测 Q8_0 省多少内存'],
    ];
    const md = ['| 类别 | 内容 |', '| --- | --- |', ...rows.map((r) => `| ${r[0]} | ${r[1]} |`)].join('\n');
    return {
      title: '书页摘录结构表',
      headers: ['类别', '内容'],
      rows,
      totalRow: null,
      formula: '已分离正文高亮与蓝色手写批注',
      copyText: md,
      todoTitle: '周日用真机测 Q8_0 KV Cache 内存节省',
      todoSub: '来源：书页手写批注',
    };
  }
  return null;
}

function initialState() {
  return {
    tabIdx: 0,
    catIdx: 0,
    search: '',
    searchOpen: false,
    selecting: false,
    selected: new Set(),
    openSwipeCardId: null,
    scopeMode: 'custom',
    scopeIds: [],
    generating: false,
    draining: false,
    scrolledUpAsk: false,
    completedCollapsed: true,
    models: { text: true, voice: true, vision: true, vector: true },
    hw: { threads: 4, backend: 'cpu', kvQuant: 'q8_0', prefix: true, gbnf: true },
    faults: { recInterrupt: false, vlmTrim: false, drainDelay: false, badModel: false },
    dbgTab: 'metrics',
    dbgVad: 480,
    dbgRes: 768,
    records: [
      {
        id: 'r1',
        type: 'voice',
        group: '今天',
        title: '产品周会同步',
        time: '10:15',
        duration: 38,
        pinned: false,
        alert: '',
        docVersion: 1,
        edited: false,
        markTimes: [16],
        summary: '• 周三只看提纲，初稿改至周五上午提交\n• 会议地点暂未定，等会前通知',
        brief: [
          { kind: 'mark', text: '重点变更：周三只看提纲，初稿时间推迟至周五上午提交', ts: 14, segId: 's2' },
          { kind: 'decision', text: '周三上午先过提纲，地点待通知', ts: 28, segId: 's3' },
        ],
        segments: [
          {
            id: 's1',
            speaker: '林',
            start: 0,
            end: 14,
            flagged: false,
            edited: false,
            text: '项目评审先定在周三，周三上午交初稿。',
          },
          {
            id: 's2',
            speaker: '陈',
            start: 14,
            end: 28,
            flagged: true,
            edited: false,
            text: '刚才初稿的时间说早了。周三只看提纲，初稿改到周五上午。',
          },
          {
            id: 's3',
            speaker: '林',
            start: 28,
            end: 38,
            flagged: false,
            edited: false,
            text: '行，周三上午先过提纲，地点还没定，等通知。',
          },
        ],
      },
      {
        id: 'r2',
        type: 'vision',
        group: '今天',
        title: '阶段二排期白板',
        time: '10:28',
        sample: 'whiteboard',
        pinned: false,
        alert: '',
        docVersion: 1,
        edited: false,
        summary: '• 周三 10:00 看提纲（林）\n• 周五 11:00 交初稿（陈）\n• 红笔批注：预算审批单需补拍发票',
        blocks: [
          { id: 'b1', region: '白板标题', text: '阶段二排期', box: [24, 24, 130, 34] },
          { id: 'b2', region: '排期第一行', text: '周三 10:00 看提纲（负责人：林）', box: [24, 72, 342, 44] },
          {
            id: 'b3',
            region: '排期第二行',
            text: '周五 11:00 交初稿（负责人：陈）',
            box: [24, 118, 342, 44],
          },
          {
            id: 'b4',
            region: '红笔批注',
            text: '预算审批单需补拍发票',
            box: [162, 184, 208, 36],
            isRed: true,
          },
        ],
      },
      {
        id: 'r5',
        type: 'voice',
        group: '今天',
        title: '端侧量化调优口述',
        time: '09:05',
        duration: 52,
        pinned: false,
        alert: '',
        docVersion: 1,
        edited: false,
        markTimes: [20],
        summary:
          '• Q8_0 KV Cache 可减少约 260 MiB 匿名脏页\n• 4 大核线程为性能拐点（17.4 tok/s），8 线程反而变慢',
        brief: [
          {
            kind: 'mark',
            text: '关键参数：Q8_0 量化 + 4 线程为手机端最稳拐点，避免触发大核热节流',
            ts: 18,
            segId: 'q2',
          },
          { kind: 'decision', text: '周末再跑五分钟压测，对照 Vulkan 后端', ts: 36, segId: 'q3' },
        ],
        segments: [
          {
            id: 'q1',
            speaker: '我',
            start: 0,
            end: 18,
            flagged: false,
            edited: false,
            text: '早上测了下 Qwen2.5 3B 在手机上的内存占用，FP16 KV Cache 吃掉了 780 兆匿名页。',
          },
          {
            id: 'q2',
            speaker: '我',
            start: 18,
            end: 36,
            flagged: true,
            edited: false,
            text: '切到 Q8_0 后直接降到 520 兆，而且 4 大核线程解码稳在 17.4 tok/s，开满 8 线程反而拖慢。',
          },
          {
            id: 'q3',
            speaker: '我',
            start: 36,
            end: 52,
            flagged: false,
            edited: false,
            text: '周末再跑一轮五分钟热节流对照，把 Vulkan 后端也一起录进调试台。',
          },
        ],
      },
      {
        id: 'r3',
        type: 'vision',
        group: '昨天',
        title: '差旅高铁与餐饮票据',
        time: '昨天',
        sample: 'receipt',
        pinned: false,
        alert: '',
        docVersion: 1,
        edited: false,
        summary: '• G1028 深圳北 → 广州南 ¥74.50\n• 餐饮电子普票 ¥293.50（合计 ¥368.00）',
        blocks: [
          {
            id: 'b1',
            region: '高铁行程',
            text: 'G1028 深圳北 → 广州南 · 二等座 ¥74.50',
            box: [18, 28, 174, 186],
          },
          {
            id: 'b2',
            region: '餐饮发票',
            text: '增值税电子普通发票 · 价税合计 ¥293.50',
            box: [204, 28, 170, 186],
          },
        ],
      },
      {
        id: 'r6',
        type: 'vision',
        group: '昨天',
        title: '端侧推理书页批注',
        time: '昨天',
        sample: 'book',
        pinned: false,
        alert: '',
        docVersion: 1,
        edited: false,
        summary: '• Prefill 为计算密集，Decode 为内存带宽受限\n• 手写批注：周日用真机测 Q8_0 省多少内存',
        blocks: [
          {
            id: 'b1',
            region: '荧光高亮句',
            text: '合理控制线程数与 KV 量化可明显压低内存。',
            box: [24, 124, 306, 28],
          },
          {
            id: 'b2',
            region: '手写批注',
            text: '批注：周日用真机测 Q8_0 省多少内存',
            box: [24, 178, 314, 30],
          },
        ],
      },
      {
        id: 'r4',
        type: 'text',
        group: '昨天',
        title: '另一项目备忘',
        time: '昨天',
        pinned: false,
        alert: '',
        docVersion: 1,
        edited: true,
        summary: '• 另一个项目周五交设计稿',
        text: '另一个项目周五交设计稿，视觉规范沿用上季度版本，无需单独开评审会。',
      },
      {
        id: 'r7',
        type: 'text',
        group: '本周',
        title: '真机压测清单 · Pixel & 小米',
        time: '周日',
        pinned: false,
        alert: '',
        docVersion: 1,
        edited: true,
        summary: '• 验证冷启动模型加载、LMK 退后台保活与停止排空',
        text: '1. 离线飞行模式下完成录音转写 + 问答闭环\n2. 模拟 VLM 切后台 trimMemory 确认原图不丢\n3. 抓取 6 段 TTFT 瀑布并与 4T/8T 对照',
      },
    ],
    messages: [],
    actions: [
      {
        id: 'a0',
        title: '周三 10:00 看提纲（林）',
        sub: '本周三 10:00',
        srcId: 'r2',
        srcLabel: '排期白板',
        done: false,
        draftId: null,
      },
      {
        id: 'a1',
        title: '整理差旅报销明细（¥368.00）',
        sub: '高铁 ¥74.50 + 餐饮 ¥293.50',
        srcId: 'r3',
        srcLabel: '差旅票据',
        done: false,
        draftId: null,
      },
      {
        id: 'a2',
        title: '核对 4 线程 Q8_0 内存基线',
        sub: '已记录至端侧量化口述',
        srcId: 'r5',
        srcLabel: '量化口述',
        done: true,
        draftId: null,
      },
    ],
  };
}

let state = initialState();
const $ = (id) => document.getElementById(id);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
