// ===== Live Text Hotspot Popover (Shared by Vision Stage & Vision Detail) =====
function closeLivePopover() {
  $('livePopover').classList.remove('open');
  $$('.hotspot-box.active').forEach((x) => x.classList.remove('active'));
}

function openLivePopover(anchorEl, block, ctxRecord = null) {
  const pop = $('livePopover');
  const phoneRect = $('phone').getBoundingClientRect();
  const aRect = anchorEl.getBoundingClientRect();

  pop.innerHTML = `
    <div class="lp-region">
      <span>${escHtml(block.region)}</span>
      <button type="button" id="lpCloseBtn" style="font-size:14px;color:var(--ink3);line-height:1;padding:0 2px;">×</button>
    </div>
    <div class="lp-text">${escHtml(block.text)}</div>
    <div class="lp-actions">
      <button type="button" class="lp-btn" id="lpCopyBtn">复制文字</button>
      <button type="button" class="lp-btn" id="lpTodoBtn">建待办</button>
      <button type="button" class="lp-btn primary" id="lpAskBtn">针对这块提问</button>
    </div>
  `;

  // Position nicely within phone bounds (393x852 logical coordinates)
  const anchorLeft = (aRect.left - phoneRect.left) / phoneScale;
  const anchorTop = (aRect.top - phoneRect.top) / phoneScale;
  const anchorBottom = (aRect.bottom - phoneRect.top) / phoneScale;
  const popW = 264;
  const left = Math.max(
    14,
    Math.min(phoneRect.width / phoneScale - popW - 14, anchorLeft + (aRect.width / phoneScale - popW) / 2)
  );
  const top =
    anchorBottom + 10 + 115 < phoneRect.height / phoneScale - 32
      ? anchorBottom + 10
      : Math.max(64, anchorTop - 118);

  pop.style.width = `${popW}px`;
  pop.style.left = `${left.toFixed(0)}px`;
  pop.style.top = `${top.toFixed(0)}px`;
  pop.classList.add('open');

  $('lpCloseBtn').onclick = closeLivePopover;
  $('lpCopyBtn').onclick = () => {
    copyText(block.text, `已复制「${block.region}」文字`);
    closeLivePopover();
  };
  $('lpTodoBtn').onclick = () => {
    if (!ctxRecord) return toast('请先存入记录，再创建待办');
    closeLivePopover();
    openActionEditor(null, block.text, ctxRecord);
  };
  $('lpAskBtn').onclick = () => {
    if (!ctxRecord) return toast('请先存入记录，再提问');
    closeLivePopover();
    closeLayer('layerDetail');
    changeScope([ctxRecord.id]);
    setTab(1);
    sendAsk('摘录：' + block.text);
  };
}

function renderHotspotLayer(layerEl, blocks, activeBid, onSelect) {
  if (!layerEl) return;
  layerEl.innerHTML = (blocks || [])
    .filter((b) => b.box?.[2] > 0 && b.box?.[3] > 0)
    .map((b) => {
      const [x, y, w, h] = b.box;
      const lPct = ((x / 393) * 100).toFixed(2);
      const tPct = ((y / 250) * 100).toFixed(2);
      const wPct = ((w / 393) * 100).toFixed(2);
      const hPct = ((h / 250) * 100).toFixed(2);
      const cls = `hotspot-box${b.isRed ? ' is-red' : ''}${activeBid === b.id ? ' active' : ''}`;
      return `<button type="button" class="${cls}" data-hb="${b.id}" style="left:${lPct}%;top:${tPct}%;width:${wPct}%;height:${hPct}%;" aria-label="${escHtml(b.region)}"><span class="hotspot-dot"></span></button>`;
    })
    .join('');
  $$('[data-hb]', layerEl).forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const blk = blocks.find((x) => x.id === btn.dataset.hb);
      if (!blk) return;
      $$('[data-hb]', layerEl).forEach((x) => x.classList.toggle('active', x === btn));
      onSelect(blk, btn);
    };
  });
}

function renderStructTableCard(containerEl, sample, record = null) {
  if (!containerEl) return;
  const tbl = getStructTable(sample, record);
  if (!tbl || !tbl.rows.length) {
    containerEl.innerHTML = '';
    return;
  }
  containerEl.innerHTML = `
    <div class="struct-card">
      <div class="struct-hd">
        <div class="struct-title">
          <svg width="13" height="13" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="4" width="14" height="12" rx="2"/><path d="M3 8.5h14M8.5 8.5v7.5"/></svg>
          <span>${escHtml(tbl.title)}</span>
        </div>
        <div class="struct-acts">
          <button type="button" class="struct-btn accent" data-st-copy="1">复制表格</button>
          <button type="button" class="struct-btn" data-st-todo="1">+ 待办</button>
        </div>
      </div>
      <table class="struct-tbl">
        <thead><tr>${tbl.headers.map((h) => `<th>${escHtml(h)}</th>`).join('')}</tr></thead>
        <tbody>
          ${tbl.rows.map((r) => `<tr>${r.map((c) => `<td>${escHtml(c)}</td>`).join('')}</tr>`).join('')}
          ${tbl.totalRow ? `<tr class="total-row">${tbl.totalRow.map((c) => `<td>${escHtml(c)}</td>`).join('')}</tr>` : ''}
        </tbody>
      </table>
      ${tbl.formula ? `<div class="struct-formula">${escHtml(tbl.formula)}</div>` : ''}
    </div>
  `;
  containerEl.querySelector('[data-st-copy]').onclick = () =>
    copyText(tbl.copyText, `已复制「${tbl.title}」`);
  containerEl.querySelector('[data-st-todo]').onclick = () => {
    if (!record) return toast('请先保存图片');
    openActionEditor(null, tbl.todoTitle, record);
  };
}

// ===== Vision Stage (With Real Local Image Import + Live Text Hotspots + Table) =====
let vSample = 'whiteboard',
  vMode = 'ocr',
  vRes = 768,
  vTimer = null;

const V_OUT = {
  whiteboard: {
    title: '阶段二排期白板',
    ocr: '阶段二排期\n周三 10:00 看提纲（林）\n周五 11:00 交初稿（陈）\n预算审批单需补拍发票',
    vlm: '主表包含两项排期：周三 10:00 看提纲（林）、周五 11:00 交初稿（陈）。\n右下角红笔批注：预算审批单需补拍发票。',
    blocks: [
      { id: 'vb1', region: '白板标题', text: '阶段二排期', box: [24, 24, 130, 34] },
      { id: 'vb2', region: '排期第一行', text: '周三 10:00 看提纲（林）', box: [24, 72, 342, 44] },
      { id: 'vb3', region: '排期第二行', text: '周五 11:00 交初稿（陈）', box: [24, 118, 342, 44] },
      { id: 'vb4', region: '红笔批注', text: '预算审批单需补拍发票', box: [162, 184, 208, 36], isRed: true },
    ],
  },
  receipt: {
    title: '差旅票据单据',
    ocr: 'G1028 深圳北 → 广州南 · ¥74.50\n餐饮电子普通发票 · ¥293.50\n合计 ¥368.00',
    vlm: '差旅交通 ¥74.50（G1028 二等座）与餐饮普票 ¥293.50，合计可报销 ¥368.00。',
    blocks: [
      {
        id: 'vb1',
        region: '高铁行程',
        text: 'G1028 深圳北 → 广州南 · 二等座 ¥74.50',
        box: [18, 28, 174, 186],
      },
      {
        id: 'vb2',
        region: '餐饮发票',
        text: '增值税电子普通发票 · 价税合计 ¥293.50',
        box: [204, 28, 170, 186],
      },
    ],
  },
  book: {
    title: '书页高亮与批注',
    ocr: 'Local Inference\n合理控制线程数与 KV 量化可明显压低内存。\n批注：周日用真机测 Q8_0 省多少内存',
    vlm: '高亮摘录强调线程数与 KV 量化控内存；页尾手写待办：周日真机实测 Q8_0 内存节省。',
    blocks: [
      {
        id: 'vb1',
        region: '荧光高亮句',
        text: '合理控制线程数与 KV 量化可明显压低内存。',
        box: [24, 124, 306, 28],
      },
      { id: 'vb2', region: '手写批注', text: '批注：周日用真机测 Q8_0 省多少内存', box: [24, 178, 314, 30] },
    ],
  },
};

function currentVisionData() {
  return vSample === 'custom' && customVision ? customVision : V_OUT[vSample];
}

function stopVisionPreview() {
  clearTimeout(vTimer);
  $('vStopBtn').style.display = 'none';
}
function renderVision() {
  stopVisionPreview();
  closeLivePopover();
  const d = currentVisionData();
  drawPhoto($('visionCv'), vSample, null, vSample === 'custom' ? customVision?.imgObj : null);
  renderHotspotLayer($('visionHotspots'), d.blocks, null, (blk, btnEl) => {
    openLivePopover(btnEl, blk, null);
  });
  const custom = vSample === 'custom';
  $('vResBar').style.display = !custom && vMode === 'vlm' ? 'block' : 'none';
  $('vReRunBtn').hidden = custom;
  $('vMetaLine').textContent = custom
    ? `仅预览本地图 · ${customVision.imgMeta}`
    : vMode === 'ocr'
      ? '快速提字 · 点击原图热点框核对'
      : vRes === 2048
        ? '深度理解 · 原图高负载'
        : '深度理解 · 仅演示合成结果';
  if (vSample === 'custom') $('vTableWrap').innerHTML = '';
  else renderStructTableCard($('vTableWrap'), vSample, null);
  $('vResultText').textContent = d[vMode];
  setTimeout(() => moveThumb($('vResSeg')), 30);
}

function handleLocalImageFile(file) {
  if (!file || !file.type.startsWith('image/')) {
    toast('请选择图片文件');
    return;
  }
  const session = state;
  const reader = new FileReader();
  reader.onerror = () => toast('读取失败，请重新选择图片');
  reader.onload = (ev) => {
    const dataUrl = ev.target.result;
    const img = new Image();
    img.onerror = () => toast('无法解码，请重新选择图片');
    img.onload = () => {
      if (session !== state) return;
      const cleanName = file.name.replace(/\.[^.]+$/, '').slice(0, 18) || '本地导入图片';
      const meta = `${img.naturalWidth}×${img.naturalHeight}px · ${(file.size / 1024).toFixed(0)} KB`;
      customVision = {
        title: cleanName,
        dataUrl,
        imgObj: img,
        imgMeta: meta,
        ocr: '仅显示原图与文件信息，浏览器没有执行 OCR。',
        vlm: '本地图片未执行视觉推理。',
        blocks: [{ id: 'cb1', region: '手动备注', text: '', box: [0, 0, 0, 0] }],
      };
      vSample = 'custom';
      $$('[data-vs]').forEach((x) => x.classList.remove('active'));
      renderVision();
      toast(`已载入本地图片「${cleanName}」`);
    };
    img.src = dataUrl;
  };
  reader.readAsDataURL(file);
}

$('visionImportBtn').onclick = () => $('visionFileInput').click();
$('visionFileInput').onchange = (e) => {
  const f = e.target.files && e.target.files[0];
  if (f) handleLocalImageFile(f);
  e.target.value = '';
};
$('visionStage').onclick = (e) => {
  if (!e.target.closest('.hotspot-box') && !e.target.closest('.live-popover')) closeLivePopover();
};
function showVision() {
  openLayer('layerVision', true);
  renderVision();
  setTimeout(syncTracks, 50);
}
$('closeVisionBtn').onclick = () => {
  clearTimeout(vTimer);
  closeLayer('layerVision');
};
$('visionZoomBtn').onclick = () => {
  closeLivePopover();
  $('visionStage').classList.toggle('zoomed');
};
$('visionCv').ondblclick = () => {
  closeLivePopover();
  $('visionStage').classList.toggle('zoomed');
};
$$('[data-vs]').forEach((b) => {
  b.onclick = () => {
    $$('[data-vs]').forEach((x) => x.classList.remove('active'));
    b.classList.add('active');
    vSample = b.dataset.vs;
    renderVision();
  };
});
$$('#vModeSeg .seg-btn').forEach((b) => {
  b.onclick = () => {
    $$('#vModeSeg .seg-btn').forEach((x) => x.classList.remove('active'));
    b.classList.add('active');
    vMode = b.dataset.vm;
    moveThumb($('vModeSeg'));
    renderVision();
  };
});
$$('#vResSeg .seg-btn').forEach((b) => {
  b.onclick = () => {
    $$('#vResSeg .seg-btn').forEach((x) => x.classList.remove('active'));
    b.classList.add('active');
    vRes = +b.dataset.vr;
    moveThumb($('vResSeg'));
    renderVision();
  };
});
$('vReRunBtn').onclick = () => {
  stopVisionPreview();
  if (vSample === 'custom') return toast('本机图片仅供预览');
  if (vMode === 'vlm' && state.faults.vlmTrim) {
    $('vMetaLine').textContent = '内存紧张 · 原图已保留';
    $('vResultText').textContent =
      '当前内存余量不足以加载视觉大模型，已自动保留原图。可切换「快速提字」继续。';
    return;
  }
  $('vStopBtn').style.display = 'inline';
  $('vMetaLine').textContent = '正在解析…';
  $('vResultText').textContent = '';
  vTimer = setTimeout(
    () => {
      $('vStopBtn').style.display = 'none';
      renderVision();
      toast('解析完成');
    },
    vMode === 'ocr' ? 320 : 1200
  );
};
$('vStopBtn').onclick = () => {
  clearTimeout(vTimer);
  $('vStopBtn').style.display = 'none';
  $('vMetaLine').textContent = '已停止 · 原图完好';
};
$('saveVisionBtn').onclick = () => {
  if (device.full) return toast('空间不足，原图尚未保存');
  const d = currentVisionData();
  state.records.unshift({
    id: 'r_' + Date.now(),
    type: 'vision',
    group: '今天',
    title: d.title,
    time: '刚刚',
    sample: vSample,
    pinned: false,
    customImgDataUrl: vSample === 'custom' ? customVision?.dataUrl : null,
    customImgObj: vSample === 'custom' ? customVision?.imgObj : null,
    imgMeta: vSample === 'custom' ? customVision?.imgMeta : null,
    alert: '',
    docVersion: 1,
    edited: false,
    summary: d[vMode],
    blocks: d.blocks.map((b) => ({ ...b })),
  });
  trackParsing(state.records[0]);
  closeLayer('layerVision');
  renderAllCatPages();
  renderScope();
  openDetail(state.records[0].id);
};
