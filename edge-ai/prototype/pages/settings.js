// ===== Models / Storage / Debug Studio =====
function openModels(kind) {
  const sc = $('modelsScroll');
  if (kind === 'models') {
    renderModels(sc);
  } else {
    const { media, cache, models, total } = updateStorage();
    sc.innerHTML = '<h2 class="detail-h1">本机空间</h2><p class="hint">合成样本，按演示容量估算</p>';
    for (const [label, value] of [
      ['原始资料与人工稿 · 保护', media],
      ['可重建检索缓存', cache],
      ['离线模型', models],
    ]) {
      sc.insertAdjacentHTML(
        'beforeend',
        `<div class="inset-row">${label}<strong class="num">${value} MB</strong></div>`
      );
    }
    if (cache)
      choices(sc, [
        [
          '清理可重建缓存',
          () => {
            device.full = false;
            device.cleared = true;
            openModels('storage');
            toast('已清理 ' + cache + ' MB 缓存');
          },
        ],
      ]);
    else sc.insertAdjacentHTML('beforeend', '<p class="hint">缓存已清理</p>');
  }
  openLayer('layerModels', false);
}
$('openModelsBtn').onclick = () => openModels('models');
$('openStorageBtn').onclick = () => openModels('storage');
$('closeModelsBtn').onclick = () => closeLayer('layerModels');

function openDbg(sub = 'metrics') {
  state.dbgTab = sub;
  $$('#dbgSeg .seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.dbg === sub));
  openLayer('layerDebug', true);
  renderDbg();
  setTimeout(() => moveThumb($('dbgSeg')), 60);
}
function renderDbg() {
  const box = $('dbgScroll'),
    hw = state.hw;
  const prefBase =
    hw.backend === 'gpu'
      ? 190
      : hw.threads === 4
        ? 340
        : hw.threads === 8
          ? 545
          : hw.threads === 2
            ? 460
            : 410;
  const pref = hw.prefix ? Math.round(prefBase * 0.58) : prefBase;
  const tokS =
    hw.backend === 'gpu'
      ? 19.2
      : hw.threads === 4
        ? 17.4
        : hw.threads === 8
          ? 14.8
          : hw.threads === 2
            ? 12.1
            : 16.0;
  const anon = hw.kvQuant === 'q8_0' ? 0.52 : 0.78;
  const stages = [
    ['排队', 12, '#64748B'],
    ['加载', 0, '#5856D6'],
    ['检索', 28, '#0A84FF'],
    ['Prefill', pref, '#FF9F0A'],
    ['首Token', 58, '#30D158'],
    ['首可见字', 14, '#64D2FF'],
  ];
  const ttft = stages.reduce((a, s) => a + s[1], 0);
  if (state.dbgTab === 'metrics') {
    box.innerHTML = `<div class="dbg-kpis"><div class="dbg-kpi"><b>${ttft} ms</b><span>TTFT</span></div><div class="dbg-kpi"><b style="color:#30D158;">${tokS.toFixed(1)} t/s</b><span>Decode</span></div><div class="dbg-kpi"><b>${(1.72 + anon).toFixed(2)} G</b><span>峰值 PSS</span></div></div><div class="dbg-box"><div class="dbg-h"><span>6 段单调时钟瀑布</span><span>${hw.backend.toUpperCase()} · ${hw.threads}T</span></div><div class="wf">${stages.map((s) => `<div style="width:${Math.max(2, (s[1] / ttft) * 100).toFixed(1)}%;background:${s[2]};"></div>`).join('')}</div><div class="wf-grid">${stages.map((s) => `<span><i class="wf-dot" style="background:${s[2]};"></i>${s[0]} ${s[1]}ms</span>`).join('')}</div></div><div class="dbg-box"><div class="dbg-h"><span>PSS 内存与 LMK 隔离</span><span>ModelLease</span></div><div class="wf" style="height:14px;"><div style="width:49%;background:#30D158;"></div><div style="width:${((anon / 3.5) * 100).toFixed(1)}%;background:#FF453A;"></div></div><div style="display:flex;justify-content:space-between;font-size:11px;color:#AEAEB2;"><span>文件页（可回收）1.72 GiB</span><span style="color:#FF453A;">匿名脏页 ${anon.toFixed(2)} GiB</span></div><div style="margin-top:8px;font-size:11px;color:#8E8E93;display:flex;justify-content:space-between;"><span>GBNF 合法率 <strong style="color:#FFF;">${hw.gbnf ? '100%' : '58%'}</strong></span><span>热状态 <strong style="color:#30D158;">NONE 36.4°C</strong></span></div></div><div class="dbg-box"><div class="dbg-h"><span>5 分钟热节流曲线</span><span>稳态 12.6 t/s</span></div><canvas id="thCv" width="330" height="76" style="width:100%;height:76px;display:block;"></canvas></div>`;
    const ctx = $('thCv').getContext('2d');
    ctx.strokeStyle = 'rgba(255,255,255,0.07)';
    for (let y = 18; y < 70; y += 22) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(330, y);
      ctx.stroke();
    }
    ctx.strokeStyle = '#30D158';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(8, 18);
    ctx.lineTo(115, 20);
    ctx.lineTo(120, 36);
    ctx.lineTo(225, 38);
    ctx.lineTo(230, 56);
    ctx.lineTo(322, 58);
    ctx.stroke();
  } else if (state.dbgTab === 'audio') {
    const early = state.dbgVad < 350;
    box.innerHTML = `<div class="dbg-box"><div class="dbg-h"><span>VAD 静音切分阈值</span><span class="mono" style="color:#0A84FF;">${state.dbgVad} ms</span></div><input type="range" class="ios-range" id="vadR" min="200" max="1000" step="20" value="${state.dbgVad}"><canvas id="vadCv" width="330" height="74" style="width:100%;height:74px;display:block;margin-top:12px;"></canvas><div style="font-size:11.5px;margin-top:8px;color:${early ? '#FF453A' : '#30D158'};">${early ? '切点偏早：320ms 停顿处切断改口上下文' : '切点准确：完整保留改口句'}</div></div><div class="dbg-box"><div class="dbg-h"><span>ASR 引擎对照</span><span>38s 合成样本</span></div><div class="dbg-cols"><div class="dbg-col"><strong style="color:#FFF;">sherpa-onnx</strong><div style="margin-top:4px;">RTF 0.14 · 240 MiB<br><span style="color:#30D158;">0 漏字（流式）</span></div></div><div class="dbg-col"><strong style="color:#FFF;">whisper.cpp</strong><div style="margin-top:4px;">RTF 0.48 · 520 MiB<br><span style="color:#FF9F0A;">1 同音错字</span></div></div></div></div>`;
    const ctx = $('vadCv').getContext('2d');
    for (let i = 0; i < 66; i++) {
      const p = (i >= 24 && i <= 29) || (i >= 46 && i <= 54);
      const a = p ? 4 : 12 + Math.abs(Math.sin(i * 0.7)) * 38;
      ctx.fillStyle = p ? 'rgba(255,255,255,0.16)' : '#0A84FF';
      ctx.fillRect(i * 5, (74 - a) / 2, 2.5, a);
    }
    ctx.strokeStyle = '#FF453A';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([3, 3]);
    if (early) {
      ctx.beginPath();
      ctx.moveTo(132, 4);
      ctx.lineTo(132, 70);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(254, 4);
    ctx.lineTo(254, 70);
    ctx.stroke();
    $('vadR').oninput = (e) => {
      state.dbgVad = +e.target.value;
      renderDbg();
    };
  } else if (state.dbgTab === 'vision') {
    const r = state.dbgRes,
      tk = r === 512 ? 256 : r === 768 ? 576 : r === 1024 ? 1024 : 4096,
      pf = r === 512 ? 1.4 : r === 768 ? 3.2 : r === 1024 ? 5.9 : 19.6;
    box.innerHTML = `<div class="dbg-box"><div class="dbg-h"><span>Visual Token 缩放拐点</span><span class="mono" style="color:${r >= 2048 ? '#FF453A' : '#30D158'};">${tk} Tokens</span></div><div style="display:flex;gap:6px;margin-bottom:10px;">${[512, 768, 1024, 2048].map((x) => `<button type="button" class="dbg-chip${r === x ? ' active' : ''}" data-dr="${x}" style="flex:1;">${x === 2048 ? '原图' : x + 'px'}</button>`).join('')}</div><div class="dbg-kpis" style="margin:0;"><div class="dbg-kpi"><b>${tk}</b><span>Visual Tok</span></div><div class="dbg-kpi"><b style="color:${pf > 8 ? '#FF453A' : '#30D158'};">${pf}s</b><span>Prefill</span></div><div class="dbg-kpi"><b>${r === 2048 ? '3.4G' : '2.3G'}</b><span>PSS</span></div></div></div><div class="dbg-box"><div class="dbg-h"><span>OCR vs VLM 对照</span><span>白板表格</span></div><div class="dbg-cols"><div class="dbg-col"><strong style="color:#FFF;">PP-OCRv5</strong><div style="margin-top:4px;">280 ms · +18 MiB<br>纯文字极快，无版面语义</div></div><div class="dbg-col"><strong style="color:#FFF;">VLM 3B</strong><div style="margin-top:4px;">3.2 s · +1.9 GiB<br>理解表格行列与红笔批注</div></div></div></div>`;
    $$('[data-dr]', box).forEach((b) => {
      b.onclick = () => {
        state.dbgRes = +b.dataset.dr;
        renderDbg();
      };
    });
  } else {
    box.innerHTML = `<div class="dbg-box"><div class="dbg-h"><span>推理硬件参数</span><span>联动五维</span></div><div class="dbg-row"><span>CPU 线程 (${hw.threads}T)</span><div style="display:flex;gap:4px;">${[2, 4, 6, 8].map((n) => `<button type="button" class="dbg-chip${hw.threads === n ? ' active' : ''}" data-ht="${n}">${n}</button>`).join('')}</div></div><div class="dbg-row"><span>后端</span><div style="display:flex;gap:4px;"><button type="button" class="dbg-chip${hw.backend === 'cpu' ? ' active' : ''}" data-hb="cpu">CPU</button><button type="button" class="dbg-chip${hw.backend === 'gpu' ? ' active' : ''}" data-hb="gpu">Vulkan</button></div></div><div class="dbg-row"><span>KV Q8_0 量化</span><button type="button" class="sw" id="dKv" aria-checked="${hw.kvQuant === 'q8_0'}"></button></div><div class="dbg-row"><span>Prefix KV 持久化</span><button type="button" class="sw" id="dPr" aria-checked="${hw.prefix}"></button></div><div class="dbg-row"><span>GBNF 强约束</span><button type="button" class="sw" id="dGb" aria-checked="${hw.gbnf}"></button></div></div><div class="dbg-box"><div class="dbg-h"><span>故障注入</span><span>验收防线</span></div>${[
      ['recInterrupt', '录音中断'],
      ['vlmTrim', 'VLM 内存告急'],
      ['drainDelay', '停止排空延迟'],
      ['badModel', '坏模型回滚'],
    ]
      .map(
        ([k, l]) =>
          `<div class="dbg-row"><span>${l}</span><button type="button" class="sw danger" data-df="${k}" aria-checked="${state.faults[k]}"></button></div>`
      )
      .join('')}</div>`;
    $$('[data-ht]', box).forEach((b) => {
      b.onclick = () => {
        hw.threads = +b.dataset.ht;
        renderDbg();
      };
    });
    $$('[data-hb]', box).forEach((b) => {
      b.onclick = () => {
        hw.backend = b.dataset.hb;
        renderDbg();
      };
    });
    $('dKv').onclick = () => {
      hw.kvQuant = hw.kvQuant === 'q8_0' ? 'fp16' : 'q8_0';
      renderDbg();
    };
    $('dPr').onclick = () => {
      hw.prefix = !hw.prefix;
      renderDbg();
    };
    $('dGb').onclick = () => {
      hw.gbnf = !hw.gbnf;
      renderDbg();
    };
    $$('[data-df]', box).forEach((b) => {
      b.onclick = () => {
        toggleFault(b.dataset.df);
        renderDbg();
      };
    });
  }
}
$$('#dbgSeg .seg-btn').forEach((b) => {
  b.onclick = () => {
    $$('#dbgSeg .seg-btn').forEach((x) => x.classList.remove('active'));
    b.classList.add('active');
    state.dbgTab = b.dataset.dbg;
    moveThumb($('dbgSeg'));
    renderDbg();
  };
});
$('openDebugBtn').onclick = () => openDbg('metrics');
$('closeDbgBtn').onclick = () => closeLayer('layerDebug');

// ===== Theme & Reviewer Rail =====
function toggleTheme() {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  $('darkSw').setAttribute('aria-checked', String(next === 'dark'));
  $('railThemeVal').textContent = next === 'dark' ? '深色' : '浅色';
  if ($('pWaveCv') && detailId) {
    const r = state.records.find((x) => x.id === detailId);
    if (r && r.type === 'voice') drawMiniAudioWave($('pWaveCv'), r, pSec);
  }
}
function toggleFault(k) {
  state.faults[k] = !state.faults[k];
  $$(`[data-fault="${k}"]`).forEach((el) => el.setAttribute('aria-checked', String(state.faults[k])));
}

function updateStorage() {
  const media = state.records.length * 6;
  const models = Object.entries({ text: 1800, voice: 228, vision: 18, vector: 68 }).reduce(
    (n, [key, size]) => n + (state.models[key] ? size : 0),
    0
  );
  const cache = device.cleared || !media ? 0 : 84;
  const total = media + models + cache;
  $('storageVal').textContent = total + ' MB';
  return { media, cache, models, total };
}
function renderModels(sc) {
  updateStorage();
  renderScope();
  const labels = { text: '文字整理与问答', voice: '语音转写', vision: '图片提字', vector: '语义检索' };
  sc.innerHTML =
    '<h2 class="detail-h1">离线模型</h2><p class="hint">演示设备 · 8 GB 内存<br>建议逐项配置。选择合成候选文件模拟校验，失败保留现役版本。</p><div class="inset-card"></div><p class="hint" id="modelFeedback" role="status"></p>';
  const list = sc.querySelector('.inset-card');
  for (const [key, label] of Object.entries(labels)) {
    const current = state.models[key];
    const row = document.createElement('button');
    row.className = 'inset-row';
    row.innerHTML =
      '<strong>' +
      label +
      '</strong><span>' +
      (current ? (current === true ? '已就绪' : current) : '未配置') +
      ' ›</span>';
    row.onclick = () => {
      const choose = (bad) => {
        closeSheet();
        const feedback = $('modelFeedback');
        if (device.full) {
          feedback.textContent = '空间不足，未更改配置';
          return;
        }
        list.inert = true;
        feedback.textContent = '正在校验并试运行候选版本…';
        setTimeout(() => {
          list.inert = false;
          if (!feedback.isConnected) return;
          if (bad || state.faults.badModel) {
            feedback.textContent = '文件截断，校验失败。' + (current ? '仍使用原版本。' : '尚未启用此能力。');
            return;
          }
          state.models[key] = '版本 2';
          renderModels(sc);
          $('modelFeedback').textContent = label + '已切换，返回原任务后可重试。';
        }, 750);
      };
      const options = [
        ['导入正常候选', () => choose(false), 'btn-ink'],
        ['导入损坏候选', () => choose(true)],
      ];
      if (current)
        options.push([
          '移除模型',
          () => {
            if (!confirm('移除后将暂停' + label + '，保留个人资料。')) return;
            if (key === 'text' && state.generating) stopAsk();
            state.models[key] = false;
            closeSheet();
            renderModels(sc);
          },
        ]);
      panel(label, '<p>本地文件选择 · 合成样本</p>', [...options, ['取消', closeSheet]]);
    };
    list.append(row);
  }
}
