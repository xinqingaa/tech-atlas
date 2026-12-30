// ===== Actions (Manual Add + Edit + Pending / Completed Collapsible Sections) =====
function openActionEditor(existing = null, initial = '', source = null) {
  const isEdit = !!existing;
  openSheet(`
    <div style="font-size:18px;font-weight:700;margin-bottom:12px;">${isEdit ? '编辑待办' : '新建待办'}</div>
    <div style="margin-bottom:10px;">
      <div style="font-size:12px;font-weight:600;color:var(--ink3);margin-bottom:5px;">事项内容</div>
      <input id="actTitleIn" type="text" value="${escHtml(existing?.title || initial)}" placeholder="例如：提交阶段二报销单" style="width:100%;height:42px;padding:0 13px;border-radius:13px;border:none;background:var(--bg);font-size:15px;outline:none;" />
    </div>
    <div style="margin-bottom:12px;">
      <div style="font-size:12px;font-weight:600;color:var(--ink3);margin-bottom:5px;">时间或备注</div>
      <input id="actSubIn" type="text" value="${escHtml(existing?.sub || '')}" placeholder="例如：周五 17:00" style="width:100%;height:40px;padding:0 13px;border-radius:13px;border:none;background:var(--bg);font-size:14px;outline:none;" />
      <div class="quick-chips">
        <button type="button" class="q-chip" data-qtime="今天 18:00">今天 18:00</button>
        <button type="button" class="q-chip" data-qtime="明天上午">明天上午</button>
        <button type="button" class="q-chip" data-qtime="本周五 11:00">本周五 11:00</button>
      </div>
    </div>
    <div style="display:flex;gap:8px;margin-top:16px;">
      ${isEdit ? `<button type="button" class="btn-soft" style="color:var(--rec);" id="delActBtn">删除</button>` : `<button type="button" class="btn-soft" style="flex:1;" id="cActBtn">取消</button>`}
      <button type="button" class="btn-ink" style="flex:1.4;" id="sActBtn">${isEdit ? '保存修改' : '添加待办'}</button>
    </div>
  `);
  setTimeout(() => $('actTitleIn')?.focus(), 60);
  $$('[data-qtime]', $('sheetIn')).forEach((ch) => {
    ch.onclick = () => {
      $('actSubIn').value = ch.dataset.qtime;
    };
  });
  if ($('cActBtn')) $('cActBtn').onclick = closeSheet;
  if ($('delActBtn')) {
    $('delActBtn').onclick = () => {
      state.actions = state.actions.filter((a) => a.id !== existing.id);
      if (existing.draftId) undoDraft(existing.draftId);
      closeSheet();
      renderActions();
      toast('已删除待办');
    };
  }
  $('sActBtn').onclick = () => {
    const t = $('actTitleIn').value.trim();
    if (!t) {
      toast('请输入事项内容');
      return;
    }
    const sub = $('actSubIn').value.trim() || '手动添加';
    if (isEdit) {
      existing.title = t;
      existing.sub = sub;
      toast('已更新待办');
    } else {
      state.actions.unshift({
        id: 'act_' + Date.now(),
        title: t,
        sub,
        srcId: source?.id || null,
        srcLabel: source?.title || '',
        done: false,
        draftId: null,
      });
      toast('已添加待办');
    }
    closeSheet();
    renderActions();
  };
}

$('addActionBtn').onclick = () => openActionEditor(null);

function renderActionRow(a) {
  return `
    <div class="rem-row${a.done ? ' done' : ''}">
      <button type="button" class="rem-ring" data-at="${a.id}" aria-label="切换完成">${a.done ? '✓' : ''}</button>
      <div class="rem-body" data-aedit="${a.id}">
        <div class="rem-title">${escHtml(a.title)}</div>
        <div class="rem-sub">
          <span>${escHtml(a.sub)}</span>
          ${a.srcId ? `<button type="button" class="cite-pill" data-as="${a.srcId}">${escHtml(a.srcLabel)}</button>` : ''}
          ${a.draftId ? `<button type="button" style="color:var(--rec);font-size:12px;font-weight:550;" data-au="${a.draftId}">撤回</button>` : ''}
        </div>
      </div>
    </div>
  `;
}

function renderActions() {
  const pending = state.actions.filter((a) => !a.done);
  const completed = state.actions.filter((a) => a.done);
  $('actDot').classList.toggle('show', pending.length > 0);
  const w = $('actionsWrap');

  if (!state.actions.length) {
    w.innerHTML = `<div style="text-align:center;padding:56px 20px;color:var(--ink3);font-size:14px;">暂无待办行动 · 点击右上角 + 新建</div>`;
    return;
  }

  let html = '';
  html += `<div class="group-lbl" style="margin-top:0;">待完成 · ${pending.length}</div>`;
  if (pending.length) {
    html += `<div class="rem-card">${pending.map(renderActionRow).join('')}</div>`;
  } else {
    html += `<div class="rem-card" style="padding:20px;text-align:center;font-size:13.5px;color:var(--ink3);">待办已全部清空 ✓</div>`;
  }

  if (completed.length) {
    const isOpen = !state.completedCollapsed;
    html += `
      <button type="button" class="rem-sec-hd${isOpen ? ' open' : ''}" id="toggleCompletedBtn">
        <span>已完成 · ${completed.length}</span>
        <span class="rem-chev"><svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7.5 5.5L12.5 10l-5 4.5"/></svg></span>
      </button>
      ${isOpen ? `<div class="rem-card">${completed.map(renderActionRow).join('')}</div>` : ''}
    `;
  }

  w.innerHTML = html;
  if ($('toggleCompletedBtn')) {
    $('toggleCompletedBtn').onclick = () => {
      state.completedCollapsed = !state.completedCollapsed;
      renderActions();
    };
  }
  $$('[data-at]', w).forEach((b) => {
    b.onclick = (e) => {
      e.stopPropagation();
      const x = state.actions.find((k) => k.id === b.dataset.at);
      if (x) {
        x.done = !x.done;
        renderActions();
      }
    };
  });
  $$('[data-aedit]', w).forEach((el) => {
    el.onclick = (e) => {
      if (e.target.closest('[data-as], [data-au]')) return;
      const x = state.actions.find((k) => k.id === el.dataset.aedit);
      if (x) openActionEditor(x);
    };
  });
  $$('[data-as]', w).forEach((b) => {
    b.onclick = (e) => {
      e.stopPropagation();
      openCite(b.dataset.as, '');
    };
  });
  $$('[data-au]', w).forEach((b) => {
    b.onclick = (e) => {
      e.stopPropagation();
      undoDraft(b.dataset.au);
    };
  });
}

function newDraft(kind, title, sources, sub = '') {
  return { id: newKey(), kind, title, sub, refs: sources.map(snapshot), status: 'pending' };
}
function undoDraft(id) {
  state.actions = state.actions.filter((a) => a.draftId !== id);
  const draft = state.messages.flatMap((m) => m.drafts || []).find((d) => d.id === id);
  if (draft) draft.status = 'pending';
  renderActions();
  renderThread();
  toast('已撤回');
}
function reviewDraft(d) {
  if (expired(d) || d.status !== 'pending') return;
  const cal = d.kind === 'calendar';
  panel(
    cal ? '核对日程' : '核对待办',
    `
    <p>依据 · ${escHtml(d.refs.map((ref) => byId(ref.id).title).join('、'))}</p>
    <label>事项<input id="draftTitle" value="${escHtml(d.title)}"></label>
    ${
      cal
        ? '<label>具体日期需确认<input type="date" id="draftDay"></label><label>本地时间<input type="time" id="draftTime" value="' +
          d.sub +
          '"></label><p>只交接标题和时间，需在日历内保存。</p>'
        : '<label>备注<input id="draftNote" value="' + escHtml(d.sub) + '"></label>'
    }`,
    [
      [
        cal ? '交接系统日历' : '确认加入行动',
        (e) => {
          if (expired(d) || d.status !== 'pending') return toast('来源已变更，请重新提问');
          const title = $('draftTitle').value.trim();
          if (!title) return toast('请填写事项');
          if (cal && (!$('draftDay').value || !$('draftTime').value)) return toast('请核对具体日期和时间');
          if (cal && !device.calendar) return toast('未找到日历应用，草案仍保留');
          e.currentTarget.disabled = true;
          d.title = title;
          if (cal) {
            d.sub = $('draftTime').value;
            d.day = $('draftDay').value;
            d.status = 'handed';
            device.calendarDraft = d;
            closeSheet();
            systemView('calendar');
          } else {
            d.status = 'confirmed';
            d.sub = $('draftNote').value;
            state.actions.unshift({
              id: newKey(),
              title,
              sub: d.sub,
              srcId: d.refs[0].id,
              srcLabel: '查看来源',
              done: false,
              draftId: d.id,
            });
            closeSheet();
            renderActions();
            toast('已加入行动');
          }
          renderThread();
        },
        'btn-ink',
      ],
      ['返回修改', closeSheet],
    ]
  );
}
function calendarPreview(display) {
  const d = device.calendarDraft;
  if (!d) return leaveSystem();
  const finish = () => {
    leaveSystem();
    renderThread();
    toast('已打开系统日历，请在日历核对');
  };
  display(
    '日历 · 新建日程',
    `<label>标题<input value="${escHtml(d.title)}"></label>
    <label>开始<input type="datetime-local" value="${d.day}T${d.sub}"></label>
    <p>模拟外部应用。这里的编辑不会回写到 KeepNote。</p>`,
    [
      ['模拟保存', finish, 'btn-ink'],
      ['取消', finish],
    ],
    null
  );
}
