// ===== Responsive Phone Scaling =====
let phoneScale = 1;
function fitPhone() {
  const wrap = $('phoneWrap'),
    phone = $('phone');
  if (window.innerWidth <= 820) {
    phoneScale = 1;
    wrap.style.width = '';
    wrap.style.height = '';
    phone.style.transform = '';
    return;
  }
  const sideWidth = document.querySelector('.reviewer-rail').offsetWidth;
  phoneScale = Math.min(1, (innerHeight - 36) / 852, (innerWidth - sideWidth * 2 - 32) / 393);
  wrap.style.width = `${Math.round(393 * phoneScale)}px`;
  wrap.style.height = `${Math.round(852 * phoneScale)}px`;
  phone.style.transform = `scale(${phoneScale})`;
}
window.addEventListener('resize', () => {
  fitPhone();
  syncTracks();
});
fitPhone();

// ===== Global Click Suppression & Gesture Hygiene =====
let suppressClickUntil = 0;
function suppressClicks(ms = 320) {
  suppressClickUntil = Math.max(suppressClickUntil, performance.now() + ms);
}
$('catStage').addEventListener(
  'click',
  (e) => {
    if (performance.now() < suppressClickUntil) {
      e.stopPropagation();
      e.preventDefault();
    }
  },
  true
);

// ===== Track Geometry Helpers =====
function moveThumb(container, sel = '.seg-btn.active') {
  if (!container) return;
  const thumb = container.querySelector('.seg-thumb, .dock-thumb');
  const active = container.querySelector(sel);
  if (!thumb || !active) return;
  const pad = container.classList.contains('dock') ? 4 : 3;
  thumb.style.width = `${active.offsetWidth}px`;
  thumb.style.transform = `translateX(${active.offsetLeft - pad}px)`;
}

// Continuous interpolated indicator for 14.5px category tabs (progress in [0..3])
function positionCatIndicator(progress) {
  const btns = $$('#catTabs .cat-btn');
  const ind = $('catIndicator');
  if (!btns.length || !ind) return;
  const clamped = Math.max(0, Math.min(btns.length - 1, progress));
  const i0 = Math.floor(clamped);
  const i1 = Math.min(btns.length - 1, i0 + 1);
  const frac = clamped - i0;
  const b0 = btns[i0],
    b1 = btns[i1];
  const w0 = b0.offsetWidth;
  const w1 = b1.offsetWidth;
  const width = w0 + (w1 - w0) * frac;
  const left = b0.offsetLeft + (b1.offsetLeft - b0.offsetLeft) * frac;
  ind.style.width = `${Math.max(20, width)}px`;
  ind.style.transform = `translateX(${left}px)`;
}

function syncTracks() {
  moveThumb($('dock'), '.dock-btn.active');
  positionCatIndicator(state.catIdx);
  moveThumb($('vModeSeg'));
  moveThumb($('vResSeg'));
  moveThumb($('dbgSeg'));
  moveThumb($('detailVoiceSeg'));
}

let toastT = null;
function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastT);
  toastT = setTimeout(() => el.classList.remove('show'), 2100);
}

// ===== Synthetic & Real Custom Photo Renderer =====
function drawPhoto(cv, sample, box = null, customImgObj = null) {
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const w = cv.width,
    h = cv.height;
  const sx = w / 393,
    sy = h / 250;
  ctx.save();
  ctx.clearRect(0, 0, w, h);

  if (sample === 'custom' && customImgObj) {
    ctx.fillStyle = '#121318';
    ctx.fillRect(0, 0, w, h);
    const iw = customImgObj.naturalWidth || customImgObj.width || w;
    const ih = customImgObj.naturalHeight || customImgObj.height || h;
    const scale = Math.min(w / iw, h / ih);
    const dw = iw * scale,
      dh = ih * scale;
    ctx.drawImage(customImgObj, (w - dw) / 2, (h - dh) / 2, dw, dh);
    ctx.scale(sx, sy);
  } else if (sample === 'whiteboard') {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#FAFAFC');
    g.addColorStop(1, '#ECEDF1');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.scale(sx, sy);
    ctx.fillStyle = '#1D1D1F';
    ctx.font = '700 20px -apple-system, PingFang SC, sans-serif';
    ctx.fillText('阶段二排期', 28, 48);
    ctx.strokeStyle = '#0071E3';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(28, 57);
    ctx.lineTo(140, 56);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(26, 74, 340, 88);
    ctx.beginPath();
    ctx.moveTo(26, 118);
    ctx.lineTo(366, 118);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(148, 74);
    ctx.lineTo(148, 162);
    ctx.stroke();
    ctx.fillStyle = '#1D1D1F';
    ctx.font = '600 15px -apple-system, PingFang SC, sans-serif';
    ctx.fillText('周三 10:00', 38, 102);
    ctx.fillText('看提纲（林）', 162, 102);
    ctx.fillText('周五 11:00', 38, 146);
    ctx.fillText('交初稿（陈）', 162, 146);
    ctx.save();
    ctx.translate(168, 208);
    ctx.rotate(-0.02);
    ctx.fillStyle = '#D92D20';
    ctx.font = '600 15px -apple-system, PingFang SC, sans-serif';
    ctx.fillText('预算审批单需补拍发票', 0, 0);
    ctx.restore();
  } else if (sample === 'receipt') {
    ctx.fillStyle = '#E8EAEF';
    ctx.fillRect(0, 0, w, h);
    ctx.scale(sx, sy);
    ctx.fillStyle = '#E6F2FE';
    ctx.beginPath();
    ctx.roundRect(18, 28, 174, 186, 10);
    ctx.fill();
    ctx.fillStyle = '#0071E3';
    ctx.beginPath();
    ctx.roundRect(18, 28, 174, 30, [10, 10, 0, 0]);
    ctx.fill();
    ctx.fillStyle = '#FFF';
    ctx.font = '700 12px monospace';
    ctx.fillText('G1028  二等座', 30, 48);
    ctx.fillStyle = '#111';
    ctx.font = '700 16px PingFang SC, sans-serif';
    ctx.fillText('深圳北 → 广州南', 30, 92);
    ctx.fillStyle = '#555';
    ctx.font = '500 12px monospace';
    ctx.fillText('05车 06F', 30, 122);
    ctx.fillStyle = '#0071E3';
    ctx.font = '700 20px monospace';
    ctx.fillText('¥74.50', 30, 178);
    ctx.fillStyle = '#FFF';
    ctx.beginPath();
    ctx.roundRect(204, 28, 170, 186, 10);
    ctx.fill();
    ctx.fillStyle = '#C92A2A';
    ctx.font = '700 12px PingFang SC, sans-serif';
    ctx.fillText('电子普通发票', 218, 56);
    ctx.fillStyle = '#6E6E73';
    ctx.font = '500 12px PingFang SC, sans-serif';
    ctx.fillText('餐饮服务', 218, 92);
    ctx.fillText('税额 ¥16.61', 218, 118);
    ctx.fillStyle = '#111';
    ctx.font = '700 19px monospace';
    ctx.fillText('¥293.50', 218, 178);
  } else {
    ctx.fillStyle = '#F7F3EB';
    ctx.fillRect(0, 0, w, h);
    ctx.scale(sx, sy);
    ctx.fillStyle = '#1D1D1F';
    ctx.font = '700 16px Georgia, serif';
    ctx.fillText('Local Inference', 28, 48);
    ctx.font = '400 14px PingFang SC, sans-serif';
    ctx.fillStyle = '#3A3A3C';
    ctx.fillText('端侧推理分为计算密集的 Prefill 阶段，', 28, 84);
    ctx.fillText('以及带宽受限的 Decode 生成阶段。', 28, 110);
    ctx.fillStyle = 'rgba(255,224,102,0.55)';
    ctx.fillRect(24, 126, 304, 24);
    ctx.fillStyle = '#1D1D1F';
    ctx.fillText('合理控制线程数与 KV 量化可明显压低内存。', 28, 144);
    ctx.fillStyle = '#0071E3';
    ctx.font = '600 14px PingFang SC, sans-serif';
    ctx.fillText('批注：周日用真机测 Q8_0 省多少内存', 28, 198);
  }
  if (box) {
    ctx.fillStyle = 'rgba(0,113,227,0.14)';
    ctx.strokeStyle = '#0071E3';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(box[0], box[1], box[2], box[3], 8);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

// ===== Root 4-Tab Navigation + Liquid Glass Dock Scrubbing =====
function setTab(idx) {
  cancelAllGestures();
  updateStorage();
  state.tabIdx = Math.max(0, Math.min(3, idx));
  $('rootTrack').style.transform = `translateX(-${state.tabIdx * 25}%)`;
  $$('#dock .dock-btn').forEach((b) => b.classList.toggle('active', +b.dataset.tab === state.tabIdx));
  moveThumb($('dock'), '.dock-btn.active');
  $('captureDock').classList.toggle('hidden', state.tabIdx !== 0 || state.selecting);
  $('composer').classList.toggle('hidden', state.tabIdx !== 1);
  if (state.tabIdx !== 1) {
    $('toBottomBtn').classList.remove('show');
  }

  if (state.tabIdx !== 0 && state.selecting) setSelecting(false);
}

$$('#dock .dock-btn').forEach((b) => {
  b.onclick = () => setTab(+b.dataset.tab);
});

// Liquid Glass Finger Scrubbing directly on Bottom Dock (preserves crisp single-tap!)
let dockScrub = false,
  dockMoved = false,
  dockPtrId = null,
  dockStartX = 0;
const dockEl = $('dock'),
  dockThumb = $('dockThumb');
dockEl.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  dockScrub = true;
  dockMoved = false;
  dockPtrId = e.pointerId;
  dockStartX = e.clientX;
});
window.addEventListener('pointermove', (e) => {
  if (!dockScrub || e.pointerId !== dockPtrId) return;
  if (!dockMoved) {
    if (Math.abs(e.clientX - dockStartX) < 6) return;
    dockMoved = true;
    dockThumb.classList.add('scrubbing');
  }
  const rect = dockEl.getBoundingClientRect();
  const relX = Math.max(0, Math.min(rect.width - 1, e.clientX - rect.left));
  const idx = Math.floor((relX / rect.width) * 4);
  const pad = 4;
  const slotW = (dockEl.clientWidth - pad * 2) / 4;
  const targetX = Math.max(0, Math.min(slotW * 3, relX / phoneScale - slotW / 2 - pad));
  dockThumb.style.width = `${slotW}px`;
  dockThumb.style.transform = `translateX(${targetX}px)`;
  if (idx !== state.tabIdx) {
    state.tabIdx = idx;
    $('rootTrack').style.transform = `translateX(-${idx * 25}%)`;
    $$('#dock .dock-btn').forEach((b) => b.classList.toggle('active', +b.dataset.tab === idx));
    $('captureDock').classList.toggle('hidden', idx !== 0 || state.selecting);
    $('composer').classList.toggle('hidden', idx !== 1);
  }
});
const endDockScrub = (e) => {
  if (!dockScrub || (e && dockPtrId !== null && e.pointerId !== dockPtrId)) return;
  const wasMoved = dockMoved;
  dockScrub = false;
  dockMoved = false;
  dockPtrId = null;
  dockThumb.classList.remove('scrubbing');
  if (wasMoved) {
    setTab(state.tabIdx);
  } else if (e && e.type === 'pointerup') {
    const btn = e.target && e.target.closest ? e.target.closest('.dock-btn') : null;
    if (btn) setTab(+btn.dataset.tab);
  }
};
window.addEventListener('pointerup', endDockScrub);
window.addEventListener('pointercancel', endDockScrub);
function resetEdgeVisuals() {
  if (edgeState && edgeState.layer) {
    edgeState.layer.classList.remove('dragging');
    edgeState.layer.style.transform = '';
  }
  edgeState = null;
  $('appRoot').classList.remove('dragging');
  $('appRoot').style.transform = '';
  $('appRoot').style.filter = '';
  $('appRoot').style.borderRadius = '';
}

function cancelAllGestures() {
  resetCatDragVisuals();
  resetEdgeVisuals();
  closeLivePopover();
}

function openLayer(id, isDarkSurface = false) {
  cancelAllGestures();
  closeOpenSwipeCard();
  const el = $(id);
  el.classList.remove('dragging');
  el.style.transform = '';
  el.classList.add('open');
  $('appRoot').classList.remove('dragging');
  $('appRoot').style.transform = '';
  $('appRoot').style.filter = '';
  $('appRoot').style.borderRadius = '';
  $('appRoot').classList.add('pushed');
  if (isDarkSurface) {
    $('statusBar').classList.add('on-dark');
    $('homeBar').classList.add('on-dark');
  }
  setTimeout(syncTracks, 60);
}

function closeLayer(id) {
  if (id === 'layerVision') stopVisionPreview();
  resetEdgeVisuals();
  closeLivePopover();
  const el = $(id);
  el.classList.remove('dragging', 'open');
  el.style.transform = '';
  $('appRoot').classList.remove('dragging');
  $('appRoot').style.transform = '';
  $('appRoot').style.filter = '';
  $('appRoot').style.borderRadius = '';
  if (id === 'layerDetail') {
    stopPlay();
    closeDetailAsk();
    detailEditMode = false;
    byId(detailId)?.publishAfterEdit?.();
  }
  const openLayers = $$('.layer.open');
  const anyDark = openLayers.some(
    (l) =>
      l.classList.contains('rec-layer') ||
      l.classList.contains('vision-layer') ||
      l.classList.contains('dbg-layer')
  );
  $('statusBar').classList.toggle('on-dark', anyDark);
  $('homeBar').classList.toggle('on-dark', anyDark);
  if (!openLayers.length) $('appRoot').classList.remove('pushed');
}

$('phone').addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  if ($('sheet').classList.contains('open') || $('ctxOverlay').classList.contains('open')) return;
  if (e.target.closest('input[type="range"], .wave-scrub-cv')) return;

  const openLayers = $$('.layer.open');
  if (!openLayers.length) return;
  const topLayer = openLayers[openLayers.length - 1];
  if (topLayer.dataset.edgeBack !== 'true') return;

  const rect = topLayer.getBoundingClientRect();
  const localX = (e.clientX - rect.left) / phoneScale;
  if (localX <= 34) {
    edgeState = {
      layer: topLayer,
      pointerId: e.pointerId,
      onlyOpen: openLayers.length === 1,
      x0: e.clientX,
      y0: e.clientY,
      lastX: e.clientX,
      lastT: performance.now(),
      active: false,
      dx: 0,
      vx: 0,
    };
  }
});

window.addEventListener('pointermove', (e) => {
  if (!edgeState || e.pointerId !== edgeState.pointerId) return;
  const dx = (e.clientX - edgeState.x0) / phoneScale;
  const dy = (e.clientY - edgeState.y0) / phoneScale;
  const now = performance.now();
  const dt = Math.max(8, now - edgeState.lastT);
  edgeState.vx = (e.clientX - edgeState.lastX) / phoneScale / dt;
  edgeState.lastX = e.clientX;
  edgeState.lastT = now;

  if (!edgeState.active) {
    if ((Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) || dx < -6) {
      edgeState = null;
      return;
    }
    if (dx > 8) {
      edgeState.active = true;
      closeLivePopover();
      edgeState.layer.classList.add('dragging');
      if (edgeState.onlyOpen) $('appRoot').classList.add('dragging');
      suppressClicks(420);
    } else {
      return;
    }
  }

  const clamped = Math.max(0, Math.min(393, dx));
  edgeState.dx = clamped;
  const p = clamped / 393;
  edgeState.layer.style.transform = `translateX(${clamped.toFixed(1)}px)`;
  if (edgeState.onlyOpen) {
    $('appRoot').style.transform = `scale(${(0.945 + 0.055 * p).toFixed(4)})`;
    $('appRoot').style.filter = `brightness(${(0.9 + 0.1 * p).toFixed(3)})`;
    $('appRoot').style.borderRadius = `${(28 * (1 - p)).toFixed(1)}px`;
  }
});

const finishEdge = (e, cancelled = false) => {
  if (!edgeState || (e && e.pointerId !== edgeState.pointerId)) return;
  const d = edgeState;
  edgeState = null;
  if (!d.active) return;

  const shouldClose = !cancelled && (d.dx > 115 || (d.vx > 0.52 && d.dx > 38));
  d.layer.classList.remove('dragging');
  $('appRoot').classList.remove('dragging');
  suppressClicks(300);

  if (shouldClose) {
    closeLayer(d.layer.id);
  } else {
    d.layer.style.transform = '';
    $('appRoot').style.transform = '';
    $('appRoot').style.filter = '';
    $('appRoot').style.borderRadius = '';
  }
};
window.addEventListener('pointerup', (e) => finishEdge(e, false));
window.addEventListener('pointercancel', (e) => finishEdge(e, true));

// ===== Interactive Drag-to-Dismiss Bottom Sheet =====
function openSheet(html) {
  closeLivePopover();
  $('sheetIn').innerHTML = html;
  $('sheetIn').scrollTop = 0;
  $('sheet').style.transform = '';
  $('mask').style.opacity = '';
  $('mask').classList.add('open');
  $('sheet').classList.add('open');
}
function closeSheet() {
  $('sheet').classList.remove('dragging', 'open');
  $('mask').classList.remove('dragging', 'open');
  $('sheet').style.transform = '';
  $('mask').style.opacity = '';
}
$('mask').onclick = closeSheet;

let shDrag = null;
$('sheetDragZone').addEventListener('pointerdown', (e) => {
  shDrag = { y0: e.clientY, dy: 0 };
  $('sheet').classList.add('dragging');
  $('mask').classList.add('dragging');
});
window.addEventListener('pointermove', (e) => {
  if (!shDrag) return;
  const dy = Math.max(0, (e.clientY - shDrag.y0) / phoneScale);
  shDrag.dy = dy;
  $('sheet').style.transform = `translateY(${dy}px)`;
  $('mask').style.opacity = String(Math.max(0, 1 - dy / 320));
});
window.addEventListener('pointerup', () => {
  if (!shDrag) return;
  const d = shDrag;
  shDrag = null;
  $('sheet').classList.remove('dragging');
  $('mask').classList.remove('dragging');
  if (d.dy > 90) closeSheet();
  else {
    $('sheet').style.transform = '';
    $('mask').style.opacity = '';
  }
});
