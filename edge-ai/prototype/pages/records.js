// ===== Home Category Pager + Swipe-to-Action + Long-Press Context Menu =====
let catDrag = null;
let longPressTimer = null;
const catStage = $('catStage'),
  catTrack = $('catTrack'),
  catInd = $('catIndicator');

function setCat(idx) {
  state.catIdx = Math.max(0, Math.min(3, idx));
  closeOpenSwipeCard();
  catTrack.classList.remove('dragging');
  catInd.classList.remove('dragging');
  catTrack.style.transform = `translateX(-${state.catIdx * 25}%)`;
  $$('#catTabs .cat-btn').forEach((b) => b.classList.toggle('active', +b.dataset.cat === state.catIdx));
  positionCatIndicator(state.catIdx);
  const pg = document.querySelector(`.cat-page[data-cat-page="${state.catIdx}"]`);
  $('homeHeader').classList.toggle('elevated', pg && pg.scrollTop > 10);
}

$$('#catTabs .cat-btn').forEach((b) => {
  b.onclick = () => setCat(+b.dataset.cat);
});

function clearLongPress() {
  if (longPressTimer) {
    clearTimeout(longPressTimer);
    longPressTimer = null;
  }
}

function resetCatDragVisuals() {
  clearLongPress();
  if (catDrag) {
    if (catDrag.cardEl) catDrag.cardEl.classList.remove('dragging');
    catTrack.classList.remove('dragging');
    catInd.classList.remove('dragging');
    catDrag = null;
  }
}

catStage.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  if (e.target.closest('.sw-act-btn')) return;
  closeLivePopover();
  const cardEl = e.target.closest('.note-card');
  const cardId = cardEl?.dataset.rid || null;

  // If another card's swipe tray is open and user taps outside it, close it immediately
  if (state.openSwipeCardId && state.openSwipeCardId !== cardId) {
    closeOpenSwipeCard();
    suppressClicks(240);
  }

  catDrag = {
    pointerId: e.pointerId,
    x0: e.clientX,
    y0: e.clientY,
    lastX: e.clientX,
    lastT: performance.now(),
    vx: 0,
    mode: null,
    cardEl,
    cardId,
    lastDx: 0,
    lastCardX: 0,
  };

  clearLongPress();
  if (cardEl && !state.selecting && state.openSwipeCardId !== cardId) {
    longPressTimer = setTimeout(() => {
      if (!catDrag || catDrag.mode) return;
      catDrag.mode = 'longpress';
      suppressClicks(420);
      openCtxMenu(cardId);
    }, 420);
  }
});

window.addEventListener('pointermove', (e) => {
  if (!catDrag || e.pointerId !== catDrag.pointerId) return;
  const dx = (e.clientX - catDrag.x0) / phoneScale;
  const dy = (e.clientY - catDrag.y0) / phoneScale;
  const now = performance.now();
  const dt = Math.max(8, now - catDrag.lastT);
  catDrag.vx = (e.clientX - catDrag.lastX) / phoneScale / dt;
  catDrag.lastX = e.clientX;
  catDrag.lastT = now;

  if (Math.hypot(dx, dy) > 8) clearLongPress();
  if (catDrag.mode === 'longpress') return;

  if (!catDrag.mode) {
    if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx) * 1.15) {
      resetCatDragVisuals();
      return;
    }
    if (Math.abs(dx) > 10 && Math.abs(dx) >= Math.abs(dy)) {
      suppressClicks(380);
      const rect = catDrag.cardEl ? catDrag.cardEl.getBoundingClientRect() : null;
      const startedRightZone = rect && (catDrag.x0 - rect.left) / rect.width > 0.68;
      const canSwipeCard =
        catDrag.cardEl &&
        !state.selecting &&
        (state.openSwipeCardId === catDrag.cardId || (dx < 0 && (startedRightZone || state.catIdx === 3)));
      if (canSwipeCard) {
        catDrag.mode = 'card';
        catDrag.cardEl.classList.add('dragging');
      } else {
        closeOpenSwipeCard();
        catDrag.mode = 'pager';
        catTrack.classList.add('dragging');
        catInd.classList.add('dragging');
      }
    } else {
      return;
    }
  }

  if (catDrag.mode === 'card') {
    const base = state.openSwipeCardId === catDrag.cardId ? -116 : 0;
    let nextX = base + dx;
    if (nextX < -116) nextX = -116 + (nextX + 116) * 0.24;
    if (nextX > 0) nextX = nextX * 0.2;
    catDrag.cardEl.style.transform = `translateX(${nextX.toFixed(1)}px)`;
    updateSwipeActionReveal(catDrag.cardEl, nextX);
    catDrag.lastCardX = nextX;
  } else if (catDrag.mode === 'pager') {
    const pageW = catStage.clientWidth || 375;
    let offset = dx;
    if ((state.catIdx === 0 && dx > 0) || (state.catIdx === 3 && dx < 0)) offset = dx * 0.26;
    const basePx = -state.catIdx * pageW;
    catTrack.style.transform = `translateX(${(basePx + offset).toFixed(1)}px)`;
    positionCatIndicator(state.catIdx - offset / pageW);
    catDrag.lastDx = dx;
  }
});

const endCatDrag = (e) => {
  clearLongPress();
  if (!catDrag || (e && e.pointerId !== catDrag.pointerId)) return;
  const d = catDrag;
  catDrag = null;
  if (d.mode === 'longpress') return;

  if (d.mode === 'card' && d.cardEl) {
    d.cardEl.classList.remove('dragging');
    const shouldOpen = d.lastCardX < -46 || (d.vx < -0.45 && d.lastCardX < -22);
    if (shouldOpen) {
      closeOpenSwipeCard(d.cardId);
      state.openSwipeCardId = d.cardId;
      d.cardEl.style.transform = 'translateX(-116px)';
      updateSwipeActionReveal(d.cardEl, -116);
    } else {
      if (state.openSwipeCardId === d.cardId) state.openSwipeCardId = null;
      d.cardEl.style.transform = '';
      updateSwipeActionReveal(d.cardEl, 0);
    }
    suppressClicks(340);
  } else if (d.mode === 'pager') {
    const pageW = catStage.clientWidth || 375;
    const threshold = pageW * 0.18;
    const flickLeft = d.vx < -0.45 && d.lastDx < -22;
    const flickRight = d.vx > 0.45 && d.lastDx > 22;
    if ((d.lastDx < -threshold || flickLeft) && state.catIdx < 3) setCat(state.catIdx + 1);
    else if ((d.lastDx > threshold || flickRight) && state.catIdx > 0) setCat(state.catIdx - 1);
    else setCat(state.catIdx);
    suppressClicks(340);
  }
};
window.addEventListener('pointerup', endCatDrag);
window.addEventListener('pointercancel', endCatDrag);

function updateSwipeActionReveal(cardEl, x) {
  const shell = cardEl && cardEl.closest('.swipe-shell');
  if (!shell) return;
  const p = Math.max(0, Math.min(1, -x / 116));
  const scale = (0.78 + 0.22 * p).toFixed(3);
  const op = (0.25 + 0.75 * p).toFixed(2);
  $$('.sw-act-btn', shell).forEach((btn) => {
    btn.style.transform = p > 0 ? `scale(${scale})` : '';
    btn.style.opacity = p > 0 ? op : '';
  });
}

function closeOpenSwipeCard(exceptId = null) {
  if (state.openSwipeCardId && state.openSwipeCardId !== exceptId) {
    $$(`.note-card[data-rid="${state.openSwipeCardId}"]`).forEach((el) => {
      el.classList.remove('dragging');
      el.style.transform = '';
      updateSwipeActionReveal(el, 0);
    });
    state.openSwipeCardId = null;
  }
}

// Header scroll elevation for each category page
$$('.cat-page').forEach((pg) => {
  pg.addEventListener('scroll', () => {
    if (+pg.dataset.catPage === state.catIdx) {
      $('homeHeader').classList.toggle('elevated', pg.scrollTop > 10);
    }
  });
});

$('btnSearch').onclick = () => {
  state.searchOpen = !state.searchOpen;
  $('searchDrawer').classList.toggle('open', state.searchOpen);
  $('btnSearch').classList.toggle('active', state.searchOpen);
  if (state.searchOpen)
    setTimeout(() => {
      if (state.searchOpen) $('searchInput').focus({ preventScroll: true });
    }, 200);
  else {
    state.search = '';
    $('searchInput').value = '';
    $('searchClearBtn').classList.remove('show');
    renderAllCatPages();
  }
};
$('searchInput').oninput = (e) => {
  state.search = e.target.value;
  $('searchClearBtn').classList.toggle('show', !!state.search);
  renderAllCatPages();
};
$('searchClearBtn').onclick = () => {
  state.search = '';
  $('searchInput').value = '';
  $('searchClearBtn').classList.remove('show');
  renderAllCatPages();
  $('searchInput').focus();
};
$('btnSelect').onclick = () => setSelecting(!state.selecting);

function setSelecting(on) {
  state.selecting = on;
  if (!on) state.selected.clear();
  closeOpenSwipeCard();
  $('panelRecords').classList.toggle('selecting', on);
  $('btnSelect').classList.toggle('active', on);
  $('btnSelect').setAttribute('aria-label', on ? '完成多选' : '多选');
  $('btnSelectIc').innerHTML = on
    ? '<path d="M5 10.5l3.5 3.5L15.5 6.5"/>'
    : '<rect x="3.2" y="3.2" width="13.6" height="13.6" rx="4"/><path d="M7 10.2l2 2 4-4.4"/>';
  $('dockWrap').classList.toggle('hidden', on);
  $('captureDock').classList.toggle('hidden', on || state.tabIdx !== 0);
  $('multiPill').classList.toggle('show', on);
  $('multiLabel').textContent = state.selected.size ? `已选 ${state.selected.size} 条` : '勾选记录合并提问';
  renderAllCatPages();
}
$('multiGoBtn').onclick = () => {
  if (!state.selected.size) return;
  changeScope([...state.selected]);
  setSelecting(false);
  setTab(1);
  renderScope();
  toast(`已限定所选 ${state.scopeIds.length} 条记录`);
};

// ===== Apple Frosted Context Menu (Long-Press / Right-Click Card) =====
function exportRecordText(r) {
  if (r.type === 'voice') {
    const lines = r.segments.map(
      (s) => `[${fmtTime(s.start)}] ${s.speaker || '说话人'}${s.flagged ? ' ★重点' : ''}：${s.text}`
    );
    return `# ${r.title}（${r.time} · ${fmtTime(r.duration)}）\n\n## 精简纪要\n${r.summary}\n\n## 逐字稿\n${lines.join('\n')}`;
  }
  if (r.type === 'vision') {
    const tbl = getStructTable(r.sample, r);
    if (r.pending) return `# ${r.title}\n\n${r.alert}`;
    const blks = r.blocks.map((b) => `- ${b.region}：${b.text}`).join('\n');
    if (!tbl) return `# ${r.title}\n\n${blks}`;
    return `# ${r.title}（${r.time}）\n\n## 识图要点\n${blks}\n\n## 结构化表格\n${tbl.copyText}`;
  }
  return `# ${r.title}（${r.time}）\n\n${r.text}`;
}

function closeCtxMenu() {
  $('ctxOverlay').classList.remove('open');
}

function openCtxMenu(rid) {
  const r = state.records.find((x) => x.id === rid);
  if (!r) return;
  closeOpenSwipeCard();
  $('ctxPreview').innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:5px;">
      <div style="font-size:15.5px;font-weight:700;color:var(--ink);">${r.pinned ? '📌 ' : ''}${escHtml(r.title)}</div>
      <span style="font-size:11.5px;color:var(--ink3);">${escHtml(r.time)}</span>
    </div>
    <div style="font-size:13px;color:var(--ink2);line-height:1.5;display:-webkit-box;-webkit-line-clamp:2;line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${escHtml(excerptOf(r))}</div>
  `;
  $('ctxMenu').innerHTML = `
    <button type="button" class="ctx-item" data-ctx="pin"><span>${r.pinned ? '取消置顶' : '置顶记录'}</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16h14v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6a1 1 0 0 1 1-1h.5a.5.5 0 0 0 .5-.5V4a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v.5a.5.5 0 0 0 .5.5H8a1 1 0 0 1 1 1v4.76z"/></svg></button>
    <button type="button" class="ctx-item" data-ctx="rename"><span>重命名</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 20h4l11-11a2 2 0 0 0-4-4L4 16v4z"/></svg></button>
    <button type="button" class="ctx-item" data-ctx="export"><span>复制文本</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M12 3v12M7.5 7.5L12 3l4.5 4.5M5 15v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/></svg></button>
    <button type="button" class="ctx-item" data-ctx="ask"><span>针对此条提问</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M21 11.5a8.5 8.5 0 0 1-12.3 7.6L3 20.5l1.4-5.2A8.5 8.5 0 1 1 21 11.5z"/></svg></button>
    <button type="button" class="ctx-item danger" data-ctx="del"><span>删除</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"/></svg></button>
  `;
  $('ctxOverlay').classList.add('open');

  $$('[data-ctx]', $('ctxMenu')).forEach((btn) => {
    btn.onclick = () => {
      const act = btn.dataset.ctx;
      closeCtxMenu();
      if (act === 'pin') {
        r.pinned = !r.pinned;
        renderAllCatPages();
        toast(r.pinned ? `已置顶「${r.title}」` : '已取消置顶');
      } else if (act === 'rename') {
        openSheet(`
          <div style="font-size:18px;font-weight:700;margin-bottom:12px;">重命名记录</div>
          <input id="rnInput" type="text" value="${escHtml(r.title)}" style="width:100%;height:42px;padding:0 13px;border-radius:13px;border:none;background:var(--bg);font-size:15px;outline:none;" />
          <div style="display:flex;gap:8px;margin-top:14px;">
            <button type="button" class="btn-soft" style="flex:1;" id="cRn">取消</button>
            <button type="button" class="btn-ink" style="flex:1.4;" id="sRn">保存</button>
          </div>
        `);
        setTimeout(() => {
          const inp = $('rnInput');
          if (inp) {
            inp.focus();
            inp.select();
          }
        }, 60);
        $('cRn').onclick = closeSheet;
        $('sRn').onclick = () => {
          const nv = $('rnInput').value.trim();
          if (!nv) return;
          r.title = nv;
          closeSheet();
          renderAllCatPages();
          renderScope();
          if (detailId === r.id && $('layerDetail').classList.contains('open')) renderDetail(r);
          toast('已重命名');
        };
      } else if (act === 'export') {
        copyText(exportRecordText(r), `已复制「${r.title}」纯文本`);
      } else if (act === 'ask') {
        changeScope([r.id]);
        setTab(1);
        renderScope();
        toast(`已限定范围：《${r.title}》`);
      } else if (act === 'del') {
        if (!removeRecord(r)) return;
        renderAllCatPages();
        renderScope();
        renderThread();
        toast(`已删除「${r.title}」`);
      }
    };
  });
}
$('ctxOverlay').onclick = (e) => {
  if (e.target === $('ctxOverlay')) closeCtxMenu();
};

// ===== Render All 4 Category Pages Simultaneously =====
function excerptOf(r) {
  if (r.type === 'voice')
    return r.segments.map((s) => `${s.speaker ? s.speaker + '：' : ''}${s.text}`).join(' ');
  if (r.type === 'vision') return r.blocks.map((b) => b.text).join(' · ');
  return r.text;
}

function renderAllCatPages() {
  const q = state.search.trim().toLowerCase();
  $('homeTotalCnt').textContent = `· ${state.records.length} 条离线`;

  CAT_FILTERS.forEach((flt, idx) => {
    const page = document.querySelector(`.cat-page[data-cat-page="${idx}"]`);
    const items = state.records.filter((r) => {
      if (flt !== 'all' && r.type !== flt) return false;
      if (q && !(r.title.toLowerCase().includes(q) || excerptOf(r).toLowerCase().includes(q))) return false;
      return true;
    });

    const cntEl = document.querySelector(`[data-cat-cnt="${idx}"]`);
    if (cntEl) cntEl.textContent = items.length ? String(items.length) : '';

    if (!items.length) {
      page.innerHTML = `<div style="text-align:center;padding:64px 20px;color:var(--ink3);font-size:14px;">${state.records.length ? '暂无匹配记录' : '还没有记录<br>用下方按钮写字、拍图或录音'}</div>`;
      return;
    }

    const pinnedItems = items.filter((i) => i.pinned);
    const normalItems = items.filter((i) => !i.pinned);
    const sections = [];
    if (pinnedItems.length) sections.push({ label: '置顶', list: pinnedItems });
    [...new Set(normalItems.map((i) => i.group))].forEach((g) => {
      sections.push({ label: g, list: normalItems.filter((i) => i.group === g) });
    });

    page.innerHTML = sections
      .map(
        (sec) => `
      <div class="group-lbl">${sec.label}</div>
      <div class="grouped-list">
        ${sec.list
          .map((r) => {
            const sel = state.selected.has(r.id);
            const flagCnt = r.type === 'voice' ? r.segments.filter((s) => s.flagged).length : 0;
            const speakers =
              r.type === 'voice' ? [...new Set(r.segments.map((s) => s.speaker).filter(Boolean))] : [];
            const hasMedia = r.type === 'voice' || r.type === 'vision';
            let media = '';
            if (r.type === 'voice') {
              media = `<div class="media-box is-voice"><div class="mini-wave"><i style="height:6px"></i><i style="height:13px" class="${flagCnt ? 'marked' : ''}"></i><i style="height:9px"></i><i style="height:15px" class="${flagCnt ? 'marked' : ''}"></i><i style="height:8px"></i></div><span class="mini-wave-dur">${fmtTime(r.duration)}</span></div>`;
            } else if (r.type === 'vision') {
              media = r.customImgDataUrl
                ? `<div class="media-box"><img src="${r.customImgDataUrl}" alt="${escHtml(r.title)}" /></div>`
                : `<div class="media-box"><canvas data-cv="${r.id}" width="92" height="92"></canvas></div>`;
            }

            // Restraint editorial metadata line (Zero colored pill badges!)
            const metaParts = [];
            if (r.type === 'voice') {
              if (flagCnt > 0) metaParts.push(`<span class="meta-dot"></span><span>${flagCnt} 处重点</span>`);
              if (speakers.length > 1) metaParts.push(`<span>${escHtml(speakers.join('、'))}</span>`);
              else if (r.edited) metaParts.push(`<span>已校订</span>`);
            } else if (r.type === 'vision') {
              if (r.pending || r.edited) metaParts.push('<span>原图已保存</span>');
              else if (r.sample === 'receipt') metaParts.push(`<span>高铁 ¥74.50 + 餐饮 ¥293.50</span>`);
              else if (r.sample === 'whiteboard') metaParts.push(`<span>含红笔批注 · 4 处区域</span>`);
              else if (r.sample === 'book') metaParts.push(`<span>高亮摘录与手写批注</span>`);
              else if (r.sample === 'custom')
                metaParts.push(
                  `<span>本机图片${r.imgMeta ? ' · ' + escHtml(r.imgMeta.split(' · ')[0]) : ''}</span>`
                );
            }

            const metaHtml = metaParts.length
              ? `<div class="note-meta-line">${metaParts.join('<span>·</span>')}</div>`
              : '';

            return `
            <div class="swipe-shell${hasMedia ? ' has-media' : ''}">
              <div class="swipe-actions">
                <button type="button" class="sw-act-btn ask" data-sw-ask="${r.id}" aria-label="提问">
                  <span class="sw-act-ic"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.5 8.5 0 0 1-12.3 7.6L3 20.5l1.4-5.2A8.5 8.5 0 1 1 21 11.5z"/></svg></span>
                  <span>提问</span>
                </button>
                <button type="button" class="sw-act-btn del" data-sw-del="${r.id}" aria-label="删除">
                  <span class="sw-act-ic"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"/></svg></span>
                  <span>删除</span>
                </button>
              </div>
              <article class="note-card${sel ? ' selected' : ''}" data-rid="${r.id}">
                <div class="sel-dot">${sel ? '✓' : ''}</div>
                ${media}
                <div class="note-content">
                  <div class="note-top">
                    <div class="note-title-wrap">
                      ${r.pinned ? `<span class="note-pin-ic"><svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M16 3H8v2l1 1v4.5L6.5 13v2H11v6h2v-6h4.5v-2L15 10.5V6l1-1V3z"/></svg></span>` : ''}
                      <div class="note-title">${escHtml(r.title)}</div>
                    </div>
                    <div class="note-top-right">
                      ${r.type === 'vision' && !r.pending && !r.edited && r.sample === 'receipt' ? `<span class="note-amount num">¥368.00</span>` : ''}
                      <span class="note-time num">${escHtml(r.time)}</span>
                    </div>
                  </div>
                  <div class="note-snippet">${escHtml(excerptOf(r))}</div>
                  ${metaHtml}
                  ${r.alert ? `<div class="note-alert">${escHtml(r.alert)}</div>` : ''}
                </div>
              </article>
            </div>
          `;
          })
          .join('')}
      </div>
    `
      )
      .join('');

    $$('canvas[data-cv]', page).forEach((cv) => {
      const r = state.records.find((x) => x.id === cv.dataset.cv);
      if (r) drawPhoto(cv, r.sample);
    });
    $$('.note-card', page).forEach((el) => {
      el.oncontextmenu = (e) => {
        if (state.selecting) return;
        e.preventDefault();
        suppressClicks(300);
        openCtxMenu(el.dataset.rid);
      };
      el.onclick = () => {
        if (performance.now() < suppressClickUntil) return;
        const id = el.dataset.rid;
        if (state.openSwipeCardId === id) {
          closeOpenSwipeCard();
          return;
        }
        if (state.openSwipeCardId) {
          closeOpenSwipeCard();
          return;
        }
        if (state.selecting) {
          if (!state.selected.has(id) && state.selected.size >= 3) return toast('最多选择 3 条记录');
          state.selected.has(id) ? state.selected.delete(id) : state.selected.add(id);
          $('multiLabel').textContent = state.selected.size
            ? `已选 ${state.selected.size} 条`
            : '勾选记录合并提问';
          renderAllCatPages();
        } else {
          const r = byId(id);
          const hit = (r.segments || r.blocks || []).find((item) => q && item.text.toLowerCase().includes(q));
          openDetail(id, hit?.id);
        }
      };
    });
    $$('[data-sw-ask]', page).forEach((b) => {
      b.onclick = (e) => {
        e.stopPropagation();
        closeOpenSwipeCard();
        changeScope([b.dataset.swAsk]);
        setTab(1);
        renderScope();
      };
    });
    $$('[data-sw-del]', page).forEach((b) => {
      b.onclick = (e) => {
        e.stopPropagation();
        closeOpenSwipeCard();
        const r = state.records.find((x) => x.id === b.dataset.swDel);
        if (!r) return;
        if (!removeRecord(r)) return;
        renderAllCatPages();
        renderScope();
        renderThread();
        toast(`已删除「${r.title}」`);
      };
    });
  });
  positionCatIndicator(state.catIdx);
}

// ===== Unified Interactive Edge Swipe-Back (Zero State Residual!) =====
let edgeState = null;
// ===== Quick Note =====
$('openNoteBtn').onclick = () => {
  openSheet(
    `<div style="font-size:18px;font-weight:700;margin-bottom:12px;">新文字</div><textarea id="noteTa" rows="4" placeholder="记下想法…" style="width:100%;padding:13px;border-radius:16px;border:none;background:var(--bg);font-size:15px;line-height:1.55;outline:none;resize:none;"></textarea><div style="display:flex;gap:8px;margin-top:14px;"><button type="button" class="btn-soft" style="flex:1;" id="cNote">取消</button><button type="button" class="btn-ink" style="flex:1.4;" id="sNote">保存</button></div>`
  );
  $('cNote').onclick = closeSheet;
  $('sNote').onclick = () => {
    const v = $('noteTa').value.trim();
    if (!v) return;
    if (device.full) return toast('空间不足，文字尚未保存');
    state.records.unshift({
      id: 'r_' + Date.now(),
      type: 'text',
      group: '今天',
      title: v.slice(0, 14),
      time: '刚刚',
      pinned: false,
      alert: '',
      docVersion: 1,
      edited: false,
      summary: summarizeText(v),
      text: v,
    });
    closeSheet();
    renderAllCatPages();
    renderScope();
    openDetail(state.records[0].id);
    toast('已保存');
  };
};
