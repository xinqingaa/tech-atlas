// Deterministic answers for the synthetic review materials. No model calls.
const snapshot = (r) => ({ id: r.id, v: r.docVersion });
const expired = (item) => item.refs?.some((ref) => byId(ref.id)?.docVersion !== ref.v);
const scopedRecords = () =>
  state.scopeMode === 'all' ? state.records : state.scopeIds.map(byId).filter(Boolean);
let streamTimer;
function stopAsk() {
  if (!state.generating) return;
  clearInterval(streamTimer);
  const m = state.messages.at(-1);
  m.stopped = true;
  m.streaming = false;
  m.drafts = [];
  if (state.faults.drainDelay) {
    state.draining = true;
    device.drainTimer = setTimeout(() => {
      state.draining = false;
      renderScope();
    }, 2200);
  }
  finishStream();
}
function finishStream() {
  state.generating = false;
  $('toBottomBtn').classList.remove('show');
  $('askGoBtn').classList.remove('stop');
  $('askGoIc').innerHTML = '<path d="M12 19V5M5 12l7-7 7 7"/>';
  renderScope();
  renderThread();
}
function changeScope(ids, all = false) {
  stopAsk();
  state.messages = [];
  $('viewAsk').scrollTop = 0;
  state.scopeMode = all ? 'all' : 'custom';
  state.scopeIds = ids.slice(0, 3);
  state.scrolledUpAsk = false;
  $('toBottomBtn').classList.remove('show');
  closeSheet();
  renderScope();
  renderThread();
}
function renderScope() {
  $('modelCount').textContent = Object.values(state.models).filter(Boolean).length + ' 已就绪';
  const rows = scopedRecords();
  $('scopeText').textContent =
    state.scopeMode === 'all'
      ? '全库 · ' + rows.length
      : rows.length === 1
        ? '仅《' + rows[0].title + '》'
        : rows.length
          ? '已选 ' + rows.length + ' 条'
          : '选择记录';
  $('askInput').placeholder = state.draining ? '正在结束上一次处理…' : '提问，或点 + 选择记录…';
}
function chooseScope() {
  const selected = new Set(state.scopeMode === 'all' ? [] : state.scopeIds);
  panel('选择记录', '<p>最多选 3 条。切换后开启新问题。</p><div class="source-list"></div>', [
    ['按所选记录提问', () => (selected.size ? changeScope([...selected]) : toast('请先选择记录')), 'btn-ink'],
    ['查询全部记录', () => changeScope([], true)],
    ['取消', closeSheet],
  ]);
  const list = $('sheetIn').querySelector('.source-list');
  for (const r of state.records) {
    const row = document.createElement('label');
    row.innerHTML = '<input type="checkbox"> ' + escHtml(r.title);
    const input = row.firstChild;
    input.checked = selected.has(r.id);
    input.onchange = () => {
      if (!input.checked) return selected.delete(r.id);
      if (selected.size >= 3) {
        input.checked = false;
        return toast('最多选择 3 条记录');
      }
      selected.add(r.id);
    };
    list.append(row);
  }
}
$('scopeChip').onclick = $('askAttachBtn').onclick = chooseScope;
$('newChatBtn').onclick = () => {
  changeScope(state.scopeIds, state.scopeMode === 'all');
  $('askInput').value = '';
};
function reply(q, rows, previous) {
  const readable = rows.filter((r) => !r.pending);
  const m = { text: '', refs: [], drafts: [], partial: readable.length !== rows.length };
  const cite = (r, part) => {
    if (!m.refs.some((ref) => ref.id === r.id && ref.part === part?.id))
      m.refs.push({ ...snapshot(r), part: part?.id });
  };
  const voice = readable.find(
    (r) => r.type === 'voice' && !r.edited && r.segments.some((s) => s.id === 's2')
  );
  const locationVoice = voice?.segments.some((s) => s.id === 's3') ? voice : null;
  const board = readable.find((r) => r.sample === 'whiteboard' && !r.edited);
  const receipt = readable.find((r) => r.sample === 'receipt' && !r.edited);
  const single = readable.length === 1 ? readable[0] : null;
  const follow = /刚才|那条|上一个/.test(q);
  const want = /待办|日程|记下来/.test(q);
  const money = /高铁|差旅|报销|餐饮|票据/.test(q);
  if (!readable.length) return m;
  if (follow) {
    if (!previous || expired(previous) || previous.stopped || !previous.refs.length) return m;
    const topic =
      previous.text.includes('发票') && !previous.text.includes('初稿')
        ? '发票'
        : previous.text.includes('高铁')
          ? '差旅'
          : previous.text.includes('提纲') && !previous.text.includes('初稿')
            ? '提纲'
            : '';
    return reply(
      topic + q.replace(/刚才|那条|上一个/g, ''),
      readable.filter((r) => previous.refs.some((v) => v.id === r.id))
    );
  }
  if (/打印|签字/.test(q)) return m;
  const invoice = /发票|批注/.test(q);
  const outline = /提纲|周三/.test(q) && !/初稿|文稿/.test(q);
  if (invoice && !board) return m;
  if (/地点|在哪/.test(q) && !locationVoice && !/周三|提纲/.test(q)) return m;
  if (money && receipt) {
    m.text = '高铁 ¥74.50，餐饮 ¥293.50，合计 ¥368.00。';
    receipt.blocks.forEach((b) => cite(receipt, b));
    if (want) m.drafts.push(newDraft('todo', '整理差旅报销明细', [receipt], '¥368.00'));
  } else if (q.startsWith('摘录：') && single) {
    const b = single.blocks?.find((b) => b.text === q.slice(3));
    if (b) {
      m.text = b.text;
      cite(single, b);
    }
  } else if (/总结|要点|提炼|关键数字|谁负责什么/.test(q) && single) {
    m.text = single.outdated ? excerptOf(single) : single.summary;
    cite(single);
  } else if (!money && (voice || board) && /初稿|文稿|周三|提纲|地点|在哪|批注|发票|日程|待办/.test(q)) {
    const lines = [];
    if (/周三|提纲/.test(q)) {
      if (voice) {
        lines.push('录音先提到周三评审，随后明确周三只看提纲。');
        cite(voice, voice.segments[1]);
      }
      if (board) {
        lines.push('白板写明周三 10:00 看提纲，林负责。');
        cite(board, board.blocks[1]);
      }
    }
    if (/地点|在哪/.test(q) && board && !voice) lines.push('白板未提及地点。');
    if (/地点|在哪/.test(q) && locationVoice) {
      lines.push('地点还没定，等通知。');
      cite(voice, voice.segments[2]);
    }
    if (!outline && (/初稿|文稿|最终时间/.test(q) || (want && !invoice))) {
      if (voice) {
        lines.push('录音中初稿由周三改到周五上午。' + (!board ? '没有明确具体钟点和负责人。' : ''));
        cite(voice, voice.segments[1]);
      }
      if (board) {
        lines.push('白板注明周五 11:00 交初稿，陈负责。');
        cite(board, board.blocks[2]);
      }
    }
    if (board && invoice) {
      lines.push('白板批注要求补拍预算审批单发票。');
      cite(board, board.blocks[3]);
    }
    const task = outline ? '评审提纲' : '提交初稿';
    const when = outline ? (board ? '周三 10:00' : '周三') : board ? '周五 11:00' : '周五上午';
    const sources = [voice, board].filter(Boolean);
    if (/日程/.test(q) && (!invoice || /初稿|文稿|提纲|最终时间/.test(q))) {
      m.drafts.push(newDraft('calendar', task, sources, board ? when.split(' ')[1] : ''));
    }
    if (/待办|记下来/.test(q)) {
      if (board && invoice) m.drafts.push(newDraft('todo', '补拍预算审批单发票', [board]));
      else m.drafts.push(newDraft('todo', task, sources, when));
    }
    m.text = lines.join('\n');
  } else if (!money && single && want && !/日程/.test(q)) {
    cite(single);
    m.text = '请对照原文修改待办内容。';
    m.drafts.push(newDraft('todo', single.title, [single], excerptOf(single).slice(0, 60)));
  } else {
    const keyword = q.replace(/[？?。]/g, '').trim();
    const matched = readable.filter((r) => keyword && excerptOf(r).includes(keyword));
    m.text = matched
      .map((r) => {
        cite(r);
        return excerptOf(r);
      })
      .join('\n');
  }
  return m;
}
function noAnswer(m) {
  return m.partial ? '部分材料尚未处理完，请稍后重查。' : '在所选记录中没有找到依据。请核对范围或搜索原文。';
}
function sendDetailAsk(r, q) {
  if (!q.trim() || !canProcess(r)) return;
  if (/待办|日程/.test(q)) {
    closeLayer('layerDetail');
    changeScope([r.id]);
    setTab(1);
    sendAsk(q);
    return;
  }
  const m = reply(q, [r]);
  detailAskMsgs.push(
    { role: 'user', text: q },
    { role: 'ai', text: m.text || noAnswer(m), id: newKey(), canTodo: !!m.text }
  );
  renderDetailAsk(r);
}
function sendAsk(input, immediate = false) {
  const q = input.trim();
  if (!q || state.generating) return;
  if (state.draining) return toast('上次处理正在结束，输入已保留');
  if (!state.models.text) return missingModel();
  const rows = scopedRecords();
  if (!rows.length) {
    $('askInput').value = q;
    return chooseScope();
  }
  const m = reply(q, rows, state.messages.at(-1));
  m.question = q;
  m.scope = rows.map((r) => r.title + (r.pending ? '（未就绪）' : '')).join('、');
  if (!m.text) m.text = noAnswer(m);
  m.visible = '';
  m.streaming = true;
  state.messages.push(m);
  $('askInput').value = '';
  const view = $('viewAsk');
  const full = m.text;
  state.generating = true;
  state.scrolledUpAsk = false;
  $('askGoBtn').classList.add('stop');
  $('askGoIc').innerHTML = '<rect x="6" y="6" width="12" height="12" fill="currentColor"/>';
  function tick() {
    if (expired(m)) return stopAsk();
    m.visible = immediate ? full : full.slice(0, m.visible.length + 2);
    if (m.visible === full) {
      clearInterval(streamTimer);
      m.streaming = false;
      finishStream();
    } else renderThread();
    if (!state.scrolledUpAsk) view.scrollTop = view.scrollHeight;
  }
  if (!immediate) streamTimer = setInterval(tick, 72);
  tick();
}
$('askGoBtn').onclick = () => (state.generating ? stopAsk() : sendAsk($('askInput').value));
$('askInput').onkeydown = (e) => {
  if (e.key === 'Enter' && !e.isComposing) sendAsk(e.target.value);
};
$$('[data-q]').forEach((b) => (b.onclick = () => sendAsk(b.dataset.q)));
$('viewAsk').onscroll = () => {
  const view = $('viewAsk');
  state.scrolledUpAsk = view.scrollHeight - view.scrollTop - view.clientHeight > 60;
  $('toBottomBtn').classList.toggle('show', state.scrolledUpAsk && state.generating);
};
$('toBottomBtn').onclick = () => {
  $('viewAsk').scrollTop = $('viewAsk').scrollHeight;
};
function openCite(id, sub) {
  const r = byId(id);
  if (!r) return toast('来源已删除');
  const s = r.segments?.find((s) => s.id === sub);
  if (!s) return openDetail(id, sub);
  panel(
    r.title,
    '<p>' +
      fmtTime(s.start) +
      ' – ' +
      fmtTime(s.end) +
      '</p><blockquote>' +
      escHtml(s.text) +
      '</blockquote>',
    [
      [
        '定位原声',
        () => {
          closeSheet();
          openDetail(id, sub);
        },
        'btn-ink',
      ],
      ['返回回答', closeSheet],
    ]
  );
}
function renderThread() {
  const box = $('thread');
  box.replaceChildren();
  if (!state.messages.length) {
    box.innerHTML =
      '<div class="ask-empty">从已保存的记录中提问<br><small>选择 1–3 条，或明确选择全库</small></div>';
    return;
  }
  for (const m of state.messages) {
    const stale = expired(m);
    const turn = document.createElement('div');
    turn.className = 'ai-turn';
    const text = stale ? '原始记录已修改或删除，这条回答已失效。请重新提问。' : m.visible;
    box.insertAdjacentHTML(
      'beforeend',
      '<div class="user-turn"><div class="bubble-q">' + escHtml(m.question) + '</div></div>'
    );
    box.append(turn);
    turn.innerHTML = `<div class="ai-bubble"><small>${escHtml(m.scope)}</small>
      <p style="white-space:pre-wrap">${escHtml(text)}</p>
      ${m.partial ? '<small>部分材料未就绪 · 仅查已读</small>' : ''}
      ${m.stopped ? '<small>已停止 · 未完成</small>' : ''}
      ${state.models.vector ? '' : '<small>仅原词检索</small>'}
      <div class="refs"></div></div>`;
    const refs = turn.querySelector('.refs');
    if (!stale) {
      for (const ref of m.refs) {
        const r = byId(ref.id);
        const part = (r.blocks || r.segments || []).find((p) => p.id === ref.part);
        const label = part?.region || (part ? '原声 ' + fmtTime(part.start) : r.title);
        choices(refs, [[label, () => openCite(r.id, ref.part), 'cite-pill']]);
      }
      if (!m.streaming) choices(refs, [['复制', () => copyText(text), 'cite-pill']]);
    }
    if (m.streaming || m.stopped) continue;
    for (const d of m.drafts) {
      const card = document.createElement('div');
      card.className = 'cal-card';
      turn.append(card);
      const cal = d.kind === 'calendar';
      const status = { confirmed: '已加入行动', dismissed: '已放弃', handed: '已打开系统日历，请在日历核对' };
      const invalid = expired(d) && d.status === 'pending';
      card.innerHTML = `<small>${cal ? '日程' : '待办'} · ${invalid ? '来源已变更，草案失效' : status[d.status] || '待确认'}</small>
        <div class="cal-title">${escHtml(d.title)}</div>
        <div class="cal-sub">${escHtml(d.sub)} ${cal && !d.day ? ' · 需核对日期' : escHtml(d.day)}</div><div class="cal-foot"></div>`;
      const foot = card.lastChild;
      if (d.status === 'confirmed') choices(foot, [['撤回', () => undoDraft(d.id)]]);
      if (d.status === 'pending' && !invalid)
        choices(foot, [
          [
            '放弃',
            () => {
              d.status = 'dismissed';
              renderThread();
            },
          ],
          [cal ? '核对日程' : '核对待办', () => reviewDraft(d), 'btn-ink'],
        ]);
    }
  }
}
