// One registry gives each reproducible starting point a URL, a document and a setup.
function captureSample(mode) {
  device.mic = 'allow';
  device.notify = mode === 'no-notification' ? 'denied' : 'allow';
  openRecorder();
  recSec = 8;
  toggleCapture();
  if (mode === 'paused') toggleCapture();
  if (mode === 'background') closeLayer('layerRec');
  if (mode === 'interrupted') interruptRecording();
  if (mode === 'save-failed') {
    device.full = true;
    saveCapture();
  }
  if (mode === 'saving') saveCapture(3800);
}
function systemSample(screen) {
  if (['call', 'notifications', 'locked'].includes(screen)) captureSample('background');
  if (screen === 'calendar') {
    questionSample('draft');
    device.calendarDraft = state.messages[0].drafts[0];
    Object.assign(device.calendarDraft, { status: 'handed', day: '2026-12-25' });
    renderThread();
  }
  systemView(screen);
}
function questionSample(mode) {
  setTab(1);
  if (mode === 'scope') return chooseScope();
  const quick = mode !== 'generating';
  const single = mode === 'single';
  changeScope(single ? ['r1'] : ['r1', 'r2']);
  if (mode === 'partial') trackParsing(byId('r2'), 'waiting');
  sendAsk(
    mode === 'missing'
      ? '谁负责打印？'
      : ['draft', 'expired', 'no-calendar'].includes(mode)
        ? '帮我按最终时间建日程，并记下发票待办'
        : '第一版文稿什么时候给、谁负责？',
    quick
  );
  if (mode === 'expired') {
    byId('r2').docVersion++;
    renderThread();
  }
  if (mode === 'no-calendar') {
    device.calendar = false;
    reviewDraft(state.messages[0].drafts[0]);
  }
}
function catalogDetails(id, mode) {
  const r = byId(id);
  if (mode === 'failed' || mode === 'waiting') trackParsing(r, mode);
  openDetail(id);
  if (mode === 'edit') $('dtEditBtn').click();
  if (mode === 'brief') $('dtSumBtn').click();
  if (mode === 'tools') showTools(r);
}
function missingSample(empty) {
  for (const key of Object.keys(state.models)) state.models[key] = false;
  if (empty) {
    state.records = [];
    state.actions = [];
  }
  renderAll();
  if (!empty) openModels('models');
}
const groups = [
  [
    'scenario',
    '场景演示',
    '01-overview',
    [
      [
        'capture',
        '跨应用录音',
        () => systemView('home'),
        '长按 KeepNote → 快速录音 → 授权后收起。点底部横条回桌面，从相册分享白板。录满 8 秒后下拉通知栏停止。',
      ],
      [
        'verify',
        '核对与交接',
        () => questionSample('draft'),
        '点原声与白板查看出处。分别确认待办和日程，再到行动页撤回待办。',
      ],
      ['offline', '首次离线使用', () => missingSample(true), '写一段文字，尝试整理。导入模型后返回重试。'],
      ['recover', '录音中断', () => systemSample('call'), '返回录音检查片段，结束保存，再打开中断记录。'],
    ],
  ],
  [
    'records',
    '记录与文字',
    '02-records',
    [
      ['home', '记录首页'],
      ['empty', '空记录库', () => missingSample(true)],
      ['dark', '深色模式', toggleTheme],
      ['write', '新建文字', () => $('openNoteBtn').click()],
      ['text', '文字详情', () => openDetail('r4')],
      ['edit', '编辑文字', () => catalogDetails('r4', 'edit')],
      ['select', '多选', () => setSelecting(true)],
      ...[
        ['search', '提纲', '原词命中'],
        ['none', '不存在的关键词', '未命中'],
      ].map(([key, value, label]) => [
        key,
        label,
        () => {
          $('btnSearch').click();
          $('searchInput').value = value;
          $('searchInput').dispatchEvent(new Event('input'));
        },
      ]),
    ],
  ],
  [
    'voice',
    '录音与转写',
    '03-voice',
    [
      ['ready', '录音准备', openRecorder],
      [
        'permission',
        '首次授权',
        () => {
          openRecorder();
          toggleCapture();
        },
      ],
      [
        'denied',
        '拒绝麦克风',
        () => {
          device.mic = 'denied';
          openRecorder();
          toggleCapture();
        },
      ],
      ...Object.entries({
        recording: '正在录音',
        paused: '已暂停',
        background: '后台录音',
        interrupted: '中断保留',
        saving: '写入中',
        'save-failed': '保存失败',
        'no-notification': '拒绝通知',
      }).map(([id, name]) => [id, name, () => captureSample(id)]),
      ['import', '音频选择', () => systemView('files')],
      ['broken', '损坏音频', () => systemView('broken')],
      ...Object.entries({
        detail: '回听原声',
        edit: '校订',
        brief: '精简纪要',
        waiting: '转写中',
        failed: '转写失败',
      }).map(([key, name]) => [key, name, () => catalogDetails('r1', key)]),
    ],
  ],
  [
    'vision',
    '拍图与提字',
    '04-vision',
    [
      ['capture', '拍图入口', () => $('openVisionBtn').click()],
      ['sample', '提字示例', showVision],
      ...Object.entries({ detail: '白板原图', edit: '校订', waiting: '提取中', failed: '提取失败' }).map(
        ([key, name]) => [key, name, () => catalogDetails('r2', key)]
      ),
      ['receipt', '票据表格', () => openDetail('r3')],
    ],
  ],
  [
    'ask',
    'AI 处理与问答',
    '05-intelligence',
    [
      ['tools', '单条处理', () => catalogDetails('r4', 'tools')],
      ['empty', '新问题', () => setTab(1)],
      ...Object.entries({
        scope: '范围选择',
        single: '仅录音',
        answer: '跨记录回答',
        partial: '部分未就绪',
        missing: '缺少依据',
        generating: '生成与停止',
      }).map(([key, name]) => [key, name, () => questionSample(key)]),
    ],
  ],
  [
    'actions',
    '行动与日历',
    '06-actions',
    [
      ['list', '行动清单', () => setTab(2)],
      [
        'new',
        '手动待办',
        () => {
          setTab(2);
          openActionEditor();
        },
      ],
      ['draft', '两项草案', () => questionSample('draft')],
      ['expired', '来源失效', () => questionSample('expired')],
      ['no-calendar', '无日历应用', () => questionSample('no-calendar')],
    ],
  ],
  [
    'settings',
    '模型与数据',
    '07-settings',
    [
      ['home', '设置', () => setTab(3)],
      ['models', '模型空间', () => openModels('models')],
      ['missing', '无模型', () => missingSample(false)],
      [
        'damaged',
        '损坏候选',
        () => {
          openModels('models');
          $('modelsScroll').querySelector('button').click();
          $('sheetIn').querySelectorAll('button')[1].click();
        },
      ],
      ['storage', '本机空间', () => openModels('storage')],
      ['debug', '调试平台', () => openDbg()],
    ],
  ],
  [
    'android',
    'Android 系统',
    '08-android',
    Object.entries({
      home: '桌面',
      shortcuts: '长按快捷操作',
      tiles: '快捷磁贴',
      notifications: '通知栏',
      locked: '锁屏',
      call: '来电',
      settings: '权限设置',
      external: '来源应用',
      share: '分享图片',
      audio: '分享音频',
      text: '分享文字',
      url: '仅链接',
      revoked: '无法读取',
      camera: '系统相机',
      gallery: '系统相册',
      calendar: '日历编辑',
    }).map(([key, name]) => [key, name, () => systemSample(key)]),
  ],
];
// Switch fixtures without remounting the review workspace or scrolling the document.
function resetFixture() {
  clearTimeout(device.saveTimer);
  clearTimeout(device.drainTimer);
  clearInterval(streamTimer);
  state.records.forEach((r) => clearTimeout(r.parseTimer));
  stopPlay();
  stopVisionPreview();
  closeCtxMenu();
  closeSheet();
  closeLivePopover();
  leaveSystem();
  $$('.layer.open').forEach((layer) => closeLayer(layer.id));
  device = freshDevice();
  state = initialState();
  detailId = null;
  pSpeed = 1;
  customVision = null;
  vSample = 'whiteboard';
  vMode = 'ocr';
  vRes = 768;
  for (const [key, value] of Object.entries({ vs: vSample, vm: vMode, vr: String(vRes) })) {
    $$('[data-' + key + ']').forEach((b) => b.classList.toggle('active', b.dataset[key] === value));
  }
  $('visionStage').classList.remove('zoomed');
  if (document.documentElement.dataset.theme === 'dark') toggleTheme();
  $$('[data-fault]').forEach((b) => b.setAttribute('aria-checked', 'false'));
  $('modelsScroll').replaceChildren();
  $('sheetIn').replaceChildren();
  $('detailScroll').replaceChildren();
  $('toast').classList.remove('show');
  $('searchDrawer').classList.remove('open');
  $('btnSearch').classList.remove('active');
  $('searchClearBtn').classList.remove('show');
  for (const id of ['askInput', 'searchInput', 'dtAskInput']) $(id).value = '';
  $$('.cat-page,.sub-tab-view,.suggestions').forEach((el) => el.scrollTo(0, 0));
  resetRec();
  setTab(0);
  setSelecting(false);
  setCat(0);
  finishStream();
  renderAll();
}

function startPreview() {
  const review = document.body.classList.contains('review');
  const catalog = $('catalog');
  const rail = $('reviewLinks');
  const routes = new Map();
  if (review) {
    catalog.innerHTML = '<header><b>KeepNote</b><span>交互评审</span></header><nav></nav>';
    for (const [key, title, doc, items] of groups) {
      const section = document.createElement('details');
      section.innerHTML = '<summary>' + title + '</summary>';
      for (const [id, label, setup, tip] of items) {
        const link = document.createElement('a');
        const path = key + '/' + id;
        link.href = '#' + path;
        link.textContent = label;
        link.onclick = (e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          if (location.hash !== link.hash) history.pushState(null, '', link.hash);
          select(false);
        };
        routes.set(path, { section, link, title, doc, label, setup, tip });
        section.append(link);
      }
      catalog.querySelector('nav').append(section);
    }
    const mobile = document.createElement('button');
    mobile.id = 'mobileReview';
    mobile.textContent = '评审';
    mobile.onclick = () => document.body.classList.toggle('controls');
    document.body.append(mobile);
    window.addEventListener('hashchange', () => select(true));
  }
  rail.innerHTML =
    (review ? '<div id="previewInfo"></div>' : '') +
    `<a class="switch-mode" href="${review ? 'index' : 'preview'}.html">${review ? '完整体验' : '页面与状态预览'} ↗</a>
      <div class="rail-group"><div class="rail-group-lbl">模拟系统事件 · 保留现场</div><div class="events"></div></div>`;
  function select(reveal, first = false) {
    const item = routes.get(location.hash.slice(1) || 'records/home');
    document.body.classList.remove('controls');
    if (!first) resetFixture();
    catalog.querySelector('[aria-current]')?.removeAttribute('aria-current');
    if (!item) {
      $('previewInfo').textContent = '未找到状态，请从目录选择。';
      return;
    }
    const { section, link, title, doc, label, setup, tip } = item;
    section.open = true;
    link.setAttribute('aria-current', 'page');
    if (reveal) {
      const nav = catalog.querySelector('nav');
      const box = nav.getBoundingClientRect(),
        pos = link.getBoundingClientRect();
      if (pos.top < box.top) nav.scrollTop += pos.top - box.top;
      if (pos.bottom > box.bottom) nav.scrollTop += pos.bottom - box.bottom;
    }
    $('previewInfo').innerHTML =
      `<span>${title}</span><h2>${label}</h2><p>${tip || '左侧切换预览起点，右侧模拟系统操作并保留当前数据。'}</p>
      <a href="../docs/product/${doc}.md" target="_blank" rel="noopener">查看产品文档 ↗</a>`;
    setup?.();
    requestAnimationFrame(syncTracks);
  }
  const control = rail.querySelector('.events');
  const events = {
    home: '回桌面',
    notifications: '通知栏',
    tiles: '快捷设置',
    locked: '锁屏',
    external: '外部分享',
    call: '模拟来电',
    settings: '权限设置',
  };
  function trigger(fn) {
    document.body.classList.remove('controls');
    fn();
  }
  choices(
    control,
    Object.entries(events).map(([key, name]) => [name, () => trigger(() => systemView(key)), 'os-btn'])
  );
  choices(control, [
    [
      '返回应用',
      () =>
        trigger(() => {
          if (!device.locked) leaveSystem();
        }),
      'os-btn',
    ],
  ]);
  bindSystemGestures();
  if (review) {
    select(true, true);
    $('railResetBtn').onclick = () => select(false);
  }
  fitPhone();
  requestAnimationFrame(syncTracks);
}
