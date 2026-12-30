// Browser-only environment. Device, capture, and the active view have different lifetimes.
const freshDevice = () => ({
  mic: 'ask',
  notify: 'ask',
  full: false,
  calendar: true,
  screen: '',
  locked: false,
});
let device = freshDevice();
const byId = (id) => state.records.find((r) => r.id === id);
let nextKey = 0;
const newKey = () => 'demo_' + ++nextKey;
const copy = (value) => JSON.parse(JSON.stringify(value));
const sample = (id) => initialState().records.find((r) => r.id === id);

function choices(container, entries) {
  for (const [label, handler, variant = 'btn-soft'] of entries) {
    const b = document.createElement('button');
    b.className = variant;
    b.textContent = label;
    b.onclick = handler;
    container.append(b);
  }
}

function panel(title, content, entries) {
  openSheet(
    `<section class="decision"><h2>${escHtml(title)}</h2>${content}<div class="options"></div></section>`
  );
  choices($('sheetIn').querySelector('.options'), entries);
}

function removeRecord(r) {
  if (!confirm('删除「' + r.title + '」及原件？关联回答与未确认草案将失效。')) return false;
  clearTimeout(r.parseTimer);
  state.selected.delete(r.id);
  state.records = state.records.filter((item) => item !== r);
  state.scopeIds = state.scopeIds.filter((id) => id !== r.id);
  invalidate(r);
  return true;
}

function invalidate(r) {
  updateStorage();
  state.actions
    .filter((a) => a.srcId === r.id)
    .forEach((a) => {
      a.srcId = null;
      a.sub += byId(r.id) ? ' · 来源已更新' : ' · 来源已删除';
    });
  if (state.generating && expired(state.messages.at(-1))) stopAsk();
  renderActions();
  renderThread();
}

// A queued parser owns only its original version. A manual edit cancels publication.
function trackParsing(r, status) {
  const ver = r.docVersion;
  const voice = r.type === 'voice';
  const kind = voice ? '转写' : '提字';
  r.origin ||= voice ? '录制' : '拍图';
  if (!r.pending) {
    r.pending = {
      segments: r.segments,
      blocks: r.blocks,
      summary: r.summary,
      brief: r.brief,
      alert: r.alert,
    };
    r.segments = voice ? [{ id: 'note', start: 0, end: r.duration, text: '', speaker: '备注' }] : undefined;
    r.blocks = voice ? undefined : [{ id: 'note', region: '手动备注', box: [0, 0, 0, 0], text: '' }];
    r.summary = '';
    r.brief = [];
  }
  clearTimeout(r.parseTimer);
  delete r.publishAfterEdit;
  const blocked = !state.models[r.type] || r.sample === 'custom';
  r.alert = blocked
    ? r.sample === 'custom'
      ? '仅预览 · 可手动备注'
      : '未配置' + kind + '模型'
    : status === 'failed'
      ? kind + '失败 · 原件已保存'
      : kind + '中';
  if (!blocked && !status) {
    const publish = () => {
      if (byId(r.id) !== r || r.docVersion !== ver || !r.pending) return;
      if (detailId === r.id && detailEditMode) {
        r.publishAfterEdit = publish;
        return;
      }
      delete r.publishAfterEdit;
      Object.assign(r, r.pending);
      delete r.pending;
      refreshRecord(r);
    };
    r.parseTimer = setTimeout(publish, 1500);
  }
}

function refreshRecord(r) {
  renderAllCatPages();
  renderScope();
  if (detailId === r.id && $('layerDetail').classList.contains('open') && !detailEditMode) renderDetail(r);
}
function detailTools(r) {
  const title = $('detailScroll').querySelector('.detail-h1');
  if (!title) return;
  const info = document.createElement('div');
  info.className = 'detail-extra';
  info.textContent = [r.origin || '本机记录', r.alert, r.outdated ? '旧纪要已过期' : '']
    .filter(Boolean)
    .join(' · ');
  title.after(info);
  if (detailEditMode) return;
  if (r.pending && r.sample !== 'custom') {
    const available = state.models[r.type];
    choices(info, [
      [
        available ? '重新处理' : '去配置',
        () => {
          if (!available) return openModels('models');
          trackParsing(r);
          refreshRecord(r);
        },
      ],
    ]);
  } else if (!r.pending) {
    choices(info, [['AI 处理', () => showTools(r)]]);
  }
  if (r.pending) {
    $('dtTableWrap')?.replaceChildren();
    $('dtHotspots')?.replaceChildren();
  }
}

function canProcess(r) {
  if (!r || r.pending) {
    toast('原件可查看，文字尚未就绪');
    return false;
  }
  if (!state.models.text) {
    missingModel();
    return false;
  }
  return true;
}

function missingModel() {
  panel('需要文字模型', '<p>仍可浏览、播放、搜索原文或手动建待办。配置后请重新发起操作。</p>', [
    [
      '前往离线模型',
      () => {
        closeSheet();
        openModels('models');
      },
      'btn-ink',
    ],
    ['返回', closeSheet],
  ]);
}

function summarizeText(value) {
  const lines = value
    .split(/[。！？\n]/)
    .map((x) => x.trim())
    .filter(Boolean);
  return lines
    .map((x) => {
      const parts = x.split(/(?:，|,)(?=改成|改到|改为)/);
      return parts.length > 1
        ? '已变更 · ' + parts.at(-1) + '（此前' + parts[0] + '）'
        : (/未定|还没|待定/.test(x) ? '待确认 · ' : '• ') + x;
    })
    .join('\n');
}
function regenerate(r) {
  r.outdated = false;
  r.summary = summarizeText(excerptOf(r));
  if (r.type === 'voice')
    r.brief = r.segments.map((s) => ({ kind: 'decision', text: s.text, ts: s.start, segId: s.id }));
  renderDetail(r);
}
function showTools(r) {
  if (!canProcess(r)) return;
  const ask = (q) => {
    closeSheet();
    closeLayer('layerDetail');
    changeScope([r.id]);
    setTab(1);
    sendAsk(q);
  };
  panel('AI 处理', '<p>仅使用《' + escHtml(r.title) + '》。整理结果与原文分别保留。</p>', [
    [
      '整理要点',
      () => {
        closeSheet();
        if (r.outdated) regenerate(r);
        detailShowSum = true;
        detailVoiceMode = 'brief';
        renderDetail(r);
      },
      'btn-ink',
    ],
    ['提取待办', () => ask('建待办')],
    [
      '问这条',
      () => {
        closeSheet();
        $('dtAskBtn').click();
      },
    ],
    ['取消', closeSheet],
  ]);
}
