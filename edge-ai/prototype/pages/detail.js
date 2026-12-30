// ===== Editorial Detail (Zero Demo Pills + Inline Edit Mode + In-Context Q&A Drawer) =====
let detailId = null,
  detailVoiceMode = 'transcript',
  detailShowSum = false,
  detailEditMode = false;
let pTimer = null,
  pSec = 0,
  pOn = false,
  pAutoFollow = true,
  pSpeed = 1;
let detailAskMsgs = [];

const PLAY_SVG =
  '<svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor"><path d="M6.2 4.2a1 1 0 0 1 1.5-.86l8.6 5.8a1 1 0 0 1 0 1.72l-8.6 5.8a1 1 0 0 1-1.5-.86V4.2z"/></svg>';
const PAUSE_SVG =
  '<svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor"><rect x="5" y="4" width="3.6" height="12" rx="1.2"/><rect x="11.4" y="4" width="3.6" height="12" rx="1.2"/></svg>';
const BOOKMARK_OUTLINE =
  '<svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"><path d="M5.5 3.5h9a1 1 0 0 1 1 1V17l-5.5-3.2L4.5 17V4.5a1 1 0 0 1 1-1z"/></svg>';
const BOOKMARK_FILLED =
  '<svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor"><path d="M5.5 3a1.5 1.5 0 0 0-1.5 1.5V17l6-3.4L16 17V4.5A1.5 1.5 0 0 0 14.5 3h-9z"/></svg>';
const PENCIL_SVG =
  '<svg width="13.5" height="13.5" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M13.8 3.6a1.8 1.8 0 0 1 2.6 2.6L7.4 15.2l-3.6 1 1-3.6 9-9z"/></svg>';
const COPY_SVG =
  '<svg width="13" height="13" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75"><rect x="7" y="7" width="9.5" height="9.5" rx="2"/><path d="M5 13H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v1"/></svg>';

function stopPlay() {
  clearInterval(pTimer);
  pOn = false;
  $('followPill').classList.remove('show');
}
$('detailScroll').addEventListener(
  'wheel',
  () => {
    if (pOn) {
      pAutoFollow = false;
      $('followPill').classList.add('show');
    }
  },
  { passive: true }
);
$('detailScroll').addEventListener(
  'touchmove',
  () => {
    if (pOn) {
      pAutoFollow = false;
      $('followPill').classList.add('show');
    }
  },
  { passive: true }
);
$('detailScroll').addEventListener('scroll', () => closeLivePopover(), { passive: true });
$('followPill').onclick = () => {
  pAutoFollow = true;
  $('followPill').classList.remove('show');
  const act = $('detailScroll').querySelector('.editorial-seg.active');
  if (act) act.scrollIntoView({ behavior: 'smooth', block: 'center' });
};

function speakerClass(spk) {
  if (spk === '林') return 's-lin';
  if (spk === '陈') return 's-chen';
  return 's-me';
}

function drawMiniAudioWave(cv, r, curSec) {
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const w = cv.width,
    h = cv.height;
  ctx.clearRect(0, 0, w, h);
  const bars = makeWaveBars(r.id + r.title, 48);
  const dur = Math.max(1, r.duration || 1);
  const prog = Math.max(0, Math.min(1, curSec / dur));
  const dark = document.documentElement.getAttribute('data-theme') === 'dark';
  const dyedColor = dark ? '#F5F5F7' : '#111113';
  const idleColor = dark ? 'rgba(255,255,255,0.20)' : 'rgba(120,120,128,0.26)';
  const step = w / bars.length;

  bars.forEach((amp, idx) => {
    const x = idx * step + 1;
    const bh = Math.max(4, amp * (h - 10));
    const ratio = (idx + 0.5) / bars.length;
    ctx.fillStyle = ratio <= prog ? dyedColor : idleColor;
    ctx.beginPath();
    ctx.roundRect(x, (h - bh) / 2, Math.max(2, step - 2.4), bh, 1.5);
    ctx.fill();
  });

  const marks = new Set([
    ...(r.markTimes || []),
    ...r.segments.filter((s) => s.flagged).map((s) => s.start + 1),
  ]);
  marks.forEach((t) => {
    const mx = Math.max(4, Math.min(w - 4, (t / dur) * w));
    ctx.fillStyle = '#FF9500';
    ctx.beginPath();
    ctx.arc(mx, 4.5, 2.6, 0, Math.PI * 2);
    ctx.fill();
  });

  const px = Math.max(1, Math.min(w - 2, prog * w));
  ctx.fillStyle = dark ? '#FFFFFF' : '#111113';
  ctx.beginPath();
  ctx.roundRect(px - 0.9, 2, 1.8, h - 4, 1);
  ctx.fill();
}

function syncDetailDock(r) {
  $('dtEditBtn').classList.toggle('active', detailEditMode);
  $('dtEditLbl').textContent = detailEditMode ? '完成' : '校订';
  if (r && r.type === 'voice') {
    const isBrief = detailVoiceMode === 'brief';
    $('dtSumBtn').classList.toggle('active', isBrief);
    $('dtSumLbl').textContent = isBrief ? '逐字稿' : '纪要';
  } else {
    $('dtSumBtn').classList.toggle('active', detailShowSum);
    $('dtSumLbl').textContent = detailShowSum ? '收起纪要' : '纪要';
  }
}

function openDetail(id, focus = null) {
  stopPlay();
  closeDetailAsk();
  $('detailScroll').scrollTop = 0;
  const r = state.records.find((x) => x.id === id);
  if (!r) return;
  detailId = id;
  detailVoiceMode = 'transcript';
  detailShowSum = false;
  detailEditMode = false;
  pSec = 0;
  pAutoFollow = true;
  detailAskMsgs = [];
  if (r.type === 'voice' && focus) {
    const target = r.segments.find((s) => s.id === focus);
    if (target) pSec = target.start;
  }
  renderDetail(r, focus);
  requestAnimationFrame(() => {
    if (byId(id) === r && detailId === id) openLayer('layerDetail', false);
  });
}

function renderDetail(r, focus = null) {
  if (pOn) stopPlay();
  paintDetail(r, focus);
  detailTools(r);
}
function paintDetail(r, focus) {
  closeLivePopover();
  syncDetailDock(r);
  const sc = $('detailScroll');
  if (r.type === 'voice') {
    const spkList = [...new Set(r.segments.map((s) => s.speaker).filter(Boolean))];
    const flagCnt = r.segments.filter((s) => s.flagged).length;
    const briefList =
      r.brief && r.brief.length
        ? r.brief
        : r.segments
            .filter((s) => s.flagged)
            .map((s) => ({ kind: 'mark', text: s.text, ts: s.start, segId: s.id }));

    sc.innerHTML = `
      <h2 class="detail-h1">${escHtml(r.title)}</h2>
      <div class="detail-meta">
        <span>${escHtml(r.time)}</span><span>·</span>
        <span class="num">${fmtTime(r.duration)}</span>
        ${spkList.length ? `<span>·</span><span>${spkList.join(' / ')}</span>` : ''}
        ${flagCnt ? `<span>·</span><span class="detail-meta-dot"></span><span>${flagCnt} 处重点</span>` : ''}
        ${r.edited ? `<span>·</span><span class="detail-meta-ok">已校订保护</span>` : ''}
      </div>
      <div class="audio-bar">
        <button type="button" class="play-dot" id="pBtn" aria-label="播放或暂停">${pOn ? PAUSE_SVG : PLAY_SVG}</button>
        <div class="wave-scrub-wrap">
          <canvas class="wave-scrub-cv" id="pWaveCv" width="248" height="34"></canvas>
          <div class="wave-time-row num">
            <span id="pCur">${fmtTime(pSec)}</span>
            <span>点/拖波形跳转</span>
            <span>${fmtTime(r.duration)}</span>
          </div>
        </div>
        <button type="button" class="speed-pill num" id="pSpeedBtn">${pSpeed.toFixed(1)}×</button>
      </div>
      <div style="margin-bottom:14px;">
        <div class="seg" id="detailVoiceSeg">
          <div class="seg-thumb"></div>
          <button type="button" class="seg-btn${detailVoiceMode === 'transcript' ? ' active' : ''}" data-dvm="transcript">逐字稿</button>
          <button type="button" class="seg-btn${detailVoiceMode === 'brief' ? ' active' : ''}" data-dvm="brief">精简纪要</button>
        </div>
      </div>
      ${
        detailEditMode && detailVoiceMode === 'transcript'
          ? `
        <div class="edit-mode-banner">
          <span>页内校订模式 · 修改后自动开启防覆写锁</span>
          <button type="button" class="text-tool" id="inlineSaveBtn" style="padding:0 4px;">保存</button>
        </div>
      `
          : ''
      }
      ${
        detailVoiceMode === 'transcript'
          ? `
        <div class="editorial-sheet" id="edSegs">
          ${r.segments
            .map((s) => {
              const isAct = focus === s.id || (pSec >= s.start && pSec < s.end);
              const dimCls = pOn && !isAct && !detailEditMode ? ' dimmed' : '';
              return `
              <div class="editorial-seg${s.flagged ? ' flagged' : ''}${isAct ? ' active' : ''}${dimCls}" data-sid="${s.id}" data-st="${s.start}">
                <div class="ed-head">
                  <div class="ed-head-left">
                    <span class="spk-chip ${speakerClass(s.speaker)}">${escHtml(s.speaker || '我')}</span>
                    <span class="ed-ts num">${fmtTime(s.start)}</span>
                    <span class="ed-playing-bars"><i></i><i></i><i></i></span>
                    ${s.flagged ? `<span class="ed-flag-ic" title="重点句">${BOOKMARK_FILLED}</span>` : ''}
                    ${s.edited ? `<span class="ed-edit-txt">已校订</span>` : ''}
                  </div>
                  <div class="ed-mini-acts">
                    <button type="button" class="ed-ic-btn${s.flagged ? ' on' : ''}" data-seg-flag="${s.id}" aria-label="标记重点">${s.flagged ? BOOKMARK_FILLED : BOOKMARK_OUTLINE}</button>
                    <button type="button" class="ed-ic-btn" data-seg-edit="${s.id}" aria-label="校订">${PENCIL_SVG}</button>
                  </div>
                </div>
                ${
                  detailEditMode
                    ? `<textarea class="ed-inline-ta" data-inline-seg="${s.id}" rows="2">${escHtml(s.text)}</textarea>`
                    : `<div class="ed-body">${escHtml(s.text)}</div>`
                }
              </div>
            `;
            })
            .join('')}
        </div>
      `
          : `
        <div class="brief-card">
          <div class="brief-hd">
            <span>精简纪要</span>
            <button type="button" class="struct-btn accent" id="copyBriefBtn">${COPY_SVG}<span>复制</span></button>
          </div>
          ${briefList
            .map(
              (item) => `
            <div class="brief-item">
              <span class="brief-dot${item.kind === 'mark' ? ' mark' : ''}"></span>
              <div style="flex:1;">
                <div>${escHtml(item.text)}</div>
                ${item.segId ? `<button type="button" class="cite-pill" style="margin-top:6px;" data-jump-seg="${item.segId}">跳回原声 ${fmtTime(item.ts)}</button>` : ''}
              </div>
            </div>
          `
            )
            .join('')}
        </div>
        <div class="brief-card">
          <div class="brief-hd"><span>核心要点全文</span></div>
          <div style="font-size:14px;line-height:1.72;color:var(--ink2);white-space:pre-line;">${escHtml(r.summary)}</div>
        </div>
      `
      }
    `;

    const waveCv = $('pWaveCv');
    const sync = () => {
      if ($('pCur')) $('pCur').textContent = fmtTime(pSec);
      drawMiniAudioWave(waveCv, r, pSec);
      $$('#edSegs .editorial-seg').forEach((el) => {
        const s = r.segments.find((x) => x.id === el.dataset.sid);
        if (!s) return;
        const hit = pSec >= s.start && pSec < s.end;
        el.classList.toggle('active', hit);
        el.classList.toggle('dimmed', pOn && !hit && !detailEditMode);
        if (hit && pAutoFollow) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    };
    drawMiniAudioWave(waveCv, r, pSec);
    setTimeout(() => moveThumb($('detailVoiceSeg')), 20);

    let waveScrub = false;
    const seekFromPointer = (e) => {
      const rect = waveCv.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      pSec = Math.round(ratio * r.duration);
      sync();
    };
    waveCv.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      waveScrub = true;
      try {
        waveCv.setPointerCapture(e.pointerId);
      } catch (_) {}
      seekFromPointer(e);
    });
    waveCv.addEventListener('pointermove', (e) => {
      if (waveScrub) seekFromPointer(e);
    });
    const endWaveScrub = () => {
      waveScrub = false;
    };
    waveCv.addEventListener('pointerup', endWaveScrub);
    waveCv.addEventListener('pointercancel', endWaveScrub);

    $('pBtn').onclick = () => {
      if (recOn && !recPaused) return toast('请先暂停录音');
      if (pOn) {
        stopPlay();
        $('pBtn').innerHTML = PLAY_SVG;
        sync();
      } else {
        pOn = true;
        pAutoFollow = true;
        $('pBtn').innerHTML = PAUSE_SVG;
        sync();
        pTimer = setInterval(() => {
          pSec = pSec >= r.duration ? 0 : Math.min(r.duration, +(pSec + 0.5 * pSpeed).toFixed(1));
          sync();
        }, 500);
      }
    };
    $('pSpeedBtn').onclick = () => {
      pSpeed = pSpeed === 1 ? 1.5 : pSpeed === 1.5 ? 2 : 1;
      $('pSpeedBtn').textContent = `${pSpeed.toFixed(1)}×`;
      toast(`播放倍速 ${pSpeed.toFixed(1)}×`);
    };
    $$('#detailVoiceSeg .seg-btn').forEach((b) => {
      b.onclick = () => {
        if (detailEditMode) return toast('请先完成校订');
        if (b.dataset.dvm === 'brief') {
          if (!canProcess(r)) return;
          if (r.outdated) regenerate(r);
        }
        detailVoiceMode = b.dataset.dvm;
        if (detailVoiceMode === 'brief') detailEditMode = false;
        renderDetail(r);
      };
    });
    if ($('inlineSaveBtn')) $('inlineSaveBtn').onclick = () => commitInlineDetailEdit(r);

    $$('#edSegs .editorial-seg').forEach((el) => {
      el.onclick = (e) => {
        if (detailEditMode || e.target.closest('.ed-ic-btn, textarea')) return;
        pSec = +el.dataset.st;
        sync();
      };
    });
    $$('[data-seg-flag]', sc).forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const s = r.segments.find((x) => x.id === btn.dataset.segFlag);
        if (!s) return;
        if (detailEditMode) return toast('请先完成校订');
        s.flagged = !s.flagged;
        renderDetail(r, s.id);
        renderAllCatPages();
        toast(s.flagged ? '已标为重点句' : '已取消重点标记');
      };
    });
    $$('[data-seg-edit]', sc).forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        if (detailEditMode) return toast('请先完成校订');
        detailVoiceMode = 'transcript';
        detailEditMode = true;
        renderDetail(r, btn.dataset.segEdit);
        const ta = sc.querySelector(`[data-inline-seg="${btn.dataset.segEdit}"]`);
        if (ta) {
          ta.focus();
          ta.setSelectionRange(ta.value.length, ta.value.length);
        }
      };
    });
    if ($('copyBriefBtn')) {
      $('copyBriefBtn').onclick = () => copyText(`${r.title} · 精简纪要\n${r.summary}`, '已复制精简纪要');
    }
    $$('[data-jump-seg]', sc).forEach((btn) => {
      btn.onclick = () => {
        const s = r.segments.find((x) => x.id === btn.dataset.jumpSeg);
        if (!s) return;
        detailVoiceMode = 'transcript';
        pSec = s.start;
        renderDetail(r, s.id);
      };
    });
  } else if (r.type === 'vision') {
    const initB = r.blocks.find((b) => b.id === focus) || null;
    sc.innerHTML = `
      <h2 class="detail-h1">${escHtml(r.title)}</h2>
      <div class="detail-meta">
        <span>${escHtml(r.time)}</span>
        ${r.imgMeta ? `<span>· ${escHtml(r.imgMeta)}</span>` : ''}
        ${r.pending || r.sample === 'custom' ? '' : '<span>· 点击原图热点框可就地操作</span>'}
        ${r.edited ? `<span>·</span><span class="detail-meta-ok">已校订</span>` : ''}
      </div>
      ${
        detailShowSum
          ? `
        <div class="brief-card">
          <div class="brief-hd">
            <span>识图纪要</span>
            <button type="button" class="struct-btn accent" id="copyBriefBtn">${COPY_SVG}<span>复制</span></button>
          </div>
          <div style="font-size:14px;line-height:1.7;color:var(--ink2);white-space:pre-line;">${escHtml(r.summary)}</div>
        </div>
      `
          : ''
      }
      ${
        detailEditMode
          ? `
        <div class="edit-mode-banner">
          <span>页内校订模式 · 可直接修改识别文本</span>
          <button type="button" class="text-tool" id="inlineSaveBtn" style="padding:0 4px;">保存</button>
        </div>
      `
          : ''
      }
      <div class="photo-stage-box" id="dtPhotoBox" style="margin-bottom:16px;box-shadow:var(--shadow-sm);">
        <canvas id="dtCv" width="393" height="250"></canvas>
        <div class="hotspot-layer" id="dtHotspots"></div>
      </div>
      <div id="dtTableWrap" style="margin-bottom:14px;"></div>
      <div class="editorial-sheet" id="edBlks">${r.blocks
        .map(
          (b) => `
        <div class="editorial-seg${initB && initB.id === b.id ? ' active' : ''}" data-bid="${b.id}">
          <div class="ed-head">
            <span class="ed-ts">${escHtml(b.region)}</span>
            <button type="button" class="ed-ic-btn" data-blk-copy="${b.id}" aria-label="复制">${COPY_SVG}</button>
          </div>
          ${
            detailEditMode
              ? `<textarea class="ed-inline-ta" data-inline-blk="${b.id}" rows="2">${escHtml(b.text)}</textarea>`
              : `<div class="ed-body">${escHtml(b.text)}</div>`
          }
        </div>`
        )
        .join('')}</div>
    `;
    const renderDtCanvas = (box) => {
      if (r.sample === 'custom' && r.customImgDataUrl && !r.customImgObj) {
        const img = new Image();
        img.onload = () => {
          r.customImgObj = img;
          drawPhoto($('dtCv'), 'custom', box, img);
        };
        img.src = r.customImgDataUrl;
      } else {
        drawPhoto($('dtCv'), r.sample, box, r.customImgObj || null);
      }
    };
    renderDtCanvas(initB ? initB.box : null);
    renderHotspotLayer($('dtHotspots'), r.blocks, initB ? initB.id : null, (blk, btnEl) => {
      $$('#edBlks .editorial-seg').forEach((x) => x.classList.toggle('active', x.dataset.bid === blk.id));
      renderDtCanvas(blk.box);
      openLivePopover(btnEl, blk, r);
    });
    if (r.sample !== 'custom' && !r.edited && !r.pending)
      renderStructTableCard($('dtTableWrap'), r.sample, r);
    if ($('copyBriefBtn')) $('copyBriefBtn').onclick = () => copyText(r.summary, '已复制识图纪要');
    if ($('inlineSaveBtn')) $('inlineSaveBtn').onclick = () => commitInlineDetailEdit(r);
    $$('#edBlks .editorial-seg').forEach((el) => {
      el.onclick = (e) => {
        if (detailEditMode || e.target.closest('[data-blk-copy], textarea')) return;
        $$('#edBlks .editorial-seg').forEach((x) => x.classList.remove('active'));
        el.classList.add('active');
        const b = r.blocks.find((x) => x.id === el.dataset.bid);
        renderDtCanvas(b ? b.box : null);
        const hb = $('dtHotspots').querySelector(`[data-hb="${el.dataset.bid}"]`);
        $$('#dtHotspots .hotspot-box').forEach((x) => x.classList.toggle('active', x === hb));
      };
    });
    $$('[data-blk-copy]', sc).forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const b = r.blocks.find((x) => x.id === btn.dataset.blkCopy);
        if (b) copyText(b.text, `已复制「${b.region}」`);
      };
    });
  } else {
    sc.innerHTML = `
      <h2 class="detail-h1">${escHtml(r.title)}</h2>
      <div class="detail-meta"><span>${escHtml(r.time)}</span>${r.edited ? '<span>·</span><span class="detail-meta-ok">已校订</span>' : ''}</div>
      ${
        detailShowSum
          ? `
        <div class="brief-card">
          <div class="brief-hd"><span>要点纪要</span><button type="button" class="struct-btn accent" id="copyBriefBtn">${COPY_SVG}<span>复制</span></button></div>
          <div style="font-size:14px;line-height:1.7;color:var(--ink2);white-space:pre-line;">${escHtml(r.summary)}</div>
        </div>
      `
          : ''
      }
      ${
        detailEditMode
          ? `
        <div class="edit-mode-banner"><span>页内校订模式</span><button type="button" class="text-tool" id="inlineSaveBtn" style="padding:0 4px;">保存</button></div>
        <div class="editorial-sheet" style="padding:14px;"><textarea class="ed-inline-ta" id="inlineTextTa" rows="6">${escHtml(r.text)}</textarea></div>
      `
          : `<div class="editorial-sheet" style="padding:16px;"><div class="ed-body" style="white-space:pre-line;">${escHtml(r.text)}</div></div>`
      }
    `;
    if ($('copyBriefBtn')) $('copyBriefBtn').onclick = () => copyText(r.summary, '已复制要点');
    if ($('inlineSaveBtn')) $('inlineSaveBtn').onclick = () => commitInlineDetailEdit(r);
  }
}

function commitInlineDetailEdit(r) {
  let changed = false;
  if (r.type === 'voice') {
    $$('[data-inline-seg]', $('detailScroll')).forEach((ta) => {
      const s = r.segments.find((x) => x.id === ta.dataset.inlineSeg);
      const v = ta.value.trim();
      if (s && v && v !== s.text) {
        s.text = v;
        s.edited = true;
        changed = true;
      }
    });
  } else if (r.type === 'vision') {
    $$('[data-inline-blk]', $('detailScroll')).forEach((ta) => {
      const b = r.blocks.find((x) => x.id === ta.dataset.inlineBlk);
      const v = ta.value.trim();
      if (b && v && v !== b.text) {
        b.text = v;
        changed = true;
      }
    });
  } else {
    const ta = $('inlineTextTa');
    const v = ta ? ta.value.trim() : '';
    if (v && v !== r.text) {
      r.text = v;
      changed = true;
    }
  }
  detailEditMode = false;
  if (!changed) r.publishAfterEdit?.();
  if (changed) {
    if (r.pending) {
      delete r.publishAfterEdit;
      clearTimeout(r.parseTimer);
      delete r.pending;
      r.alert = '手动备注';
    }
    r.docVersion += 1;
    r.edited = true;
    detailShowSum = false;
    r.summary = '原文已更新，请重新整理';
    r.brief = [];
    r.outdated = true;
    detailAskMsgs = [];
    invalidate(r);
    renderAllCatPages();
    renderThread();
    toast('已保存校订并开启防覆写保护');
  }
  renderDetail(r);
}

// In-Context Record Quick Q&A Drawer (No jarring tab jump!)
function closeDetailAsk() {
  $('dtAskDrawer').classList.remove('open');
}
function renderDetailAsk(r) {
  $('dtAskTitle').textContent = `针对《${r.title}》提问`;
  const body = $('dtAskBody');
  const sugs =
    r.type === 'voice'
      ? ['总结这条录音的关键结论', '谁负责什么事项？', '帮我把重点建成待办']
      : r.type === 'vision'
        ? ['提取图里的关键数字/时间', '有没有容易漏掉的批注？', '帮我把这条建成待办']
        : ['提炼这条备忘的核心要点', '帮我转成一条待办'];
  if (!detailAskMsgs.length) {
    body.innerHTML = `
      <div style="font-size:12.5px;color:var(--ink3);line-height:1.6;">当前仅围绕本条记录离线回答，无需离开阅读页：</div>
      <div class="dt-ask-sugs">${sugs.map((q) => `<button type="button" class="sug" data-dt-sug="${escHtml(q)}">${escHtml(q)}</button>`).join('')}</div>
    `;
  } else {
    body.innerHTML = detailAskMsgs
      .map((m) =>
        m.role === 'user'
          ? `<div class="user-turn"><div class="bubble-q" style="font-size:13.5px;padding:8px 13px;">${escHtml(m.text)}</div></div>`
          : `<div class="ai-turn"><div class="ai-bubble" style="font-size:13.5px;padding:11px 13px 9px;"><p style="white-space:pre-line;">${escHtml(m.text)}</p><div class="answer-foot" style="margin-top:8px;padding-top:6px;"><span class="ans-meta">仅基于当前记录</span><div style="display:flex;gap:5px;">${m.canTodo ? `<button type="button" class="ans-copy-btn" data-dt-todo="${m.id}">+ 待办</button>` : ''}<button type="button" class="ans-copy-btn" data-dt-copy="${m.id}">${COPY_SVG}<span>复制</span></button></div></div></div></div>`
      )
      .join('');
  }
  $$('[data-dt-sug]', body).forEach((b) => {
    b.onclick = () => sendDetailAsk(r, b.dataset.dtSug);
  });
  $$('[data-dt-copy]', body).forEach((b) => {
    b.onclick = () => {
      const m = detailAskMsgs.find((x) => x.id === b.dataset.dtCopy);
      if (m) copyText(m.text, '已复制回答');
    };
  });
  $$('[data-dt-todo]', body).forEach((b) => {
    b.onclick = () => {
      closeDetailAsk();
      closeLayer('layerDetail');
      changeScope([r.id]);
      setTab(1);
      sendAsk('建待办');
    };
  });
  body.scrollTop = body.scrollHeight;
}
$('dtAskCloseBtn').onclick = closeDetailAsk;
$('dtAskSendBtn').onclick = () => {
  const r = state.records.find((x) => x.id === detailId);
  if (!r) return;
  sendDetailAsk(r, $('dtAskInput').value);
  $('dtAskInput').value = '';
};
$('dtAskInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const r = state.records.find((x) => x.id === detailId);
    if (r) {
      sendDetailAsk(r, e.target.value);
      e.target.value = '';
    }
  }
});
$('dtAskExpandBtn').onclick = () => {
  const r = state.records.find((x) => x.id === detailId);
  if (!r) return;
  closeDetailAsk();
  changeScope([r.id]);
  closeLayer('layerDetail');
  setTab(1);
  renderScope();
  toast(`已在完整问答中限定《${r.title}》`);
};

$('closeDetailBtn').onclick = () => closeLayer('layerDetail');
$('dtEditBtn').onclick = () => {
  const r = state.records.find((x) => x.id === detailId);
  if (!r) return;
  closeDetailAsk();
  if (detailEditMode) {
    commitInlineDetailEdit(r);
  } else {
    if (r.type === 'voice') detailVoiceMode = 'transcript';
    detailEditMode = true;
    renderDetail(r);
  }
};
$('dtSumBtn').onclick = () => {
  if (detailEditMode) return toast('请先完成校订');
  const item = state.records.find((x) => x.id === detailId);
  if (!canProcess(item)) return;
  if (item.outdated) regenerate(item);
  const r = state.records.find((x) => x.id === detailId);
  if (!r) return;
  closeDetailAsk();
  if (r.type === 'voice') {
    detailEditMode = false;
    detailVoiceMode = detailVoiceMode === 'brief' ? 'transcript' : 'brief';
  } else {
    detailShowSum = !detailShowSum;
  }
  renderDetail(r);
  $('detailScroll').scrollTo({ top: 0, behavior: 'smooth' });
};
$('dtAskBtn').onclick = () => {
  if (detailEditMode) return toast('请先完成校订');
  if (!canProcess(state.records.find((x) => x.id === detailId))) return;
  const r = state.records.find((x) => x.id === detailId);
  if (!r) return;
  renderDetailAsk(r);
  $('dtAskDrawer').classList.add('open');
};
$('detailDelBtn').onclick = () => {
  const r = state.records.find((x) => x.id === detailId);
  if (r && removeRecord(r)) {
    closeLayer('layerDetail');
    renderAll();
  }
};
