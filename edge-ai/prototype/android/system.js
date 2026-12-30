// This overlay never owns the recording or a record. It models an external activity.
function leaveSystem() {
  device.screen = '';
  $('phone').removeAttribute('data-os');
  $('system').onclick = null;
  device.back = null;
  $('system').hidden = true;
  $('system').replaceChildren();
  $('appRoot').inert = false;
  $$('.layer').forEach((l) => (l.inert = false));
}
function systemView(screen) {
  if (device.locked && screen !== 'locked') return systemView('locked');
  const host = $('system');
  const from = device.screen;
  // The shade temporarily covers whatever is on screen, including the launcher.
  const isShade = (value) => value === 'notifications' || value === 'tiles';
  if (isShade(screen) && !isShade(from)) device.underShade = from;
  if (screen === 'album' && (from === 'home' || from === 'external')) device.albumParent = from;
  device.screen = screen;
  host.hidden = false;
  $('phone').dataset.os = screen;
  $('appRoot').inert = true;
  $$('.layer').forEach((l) => (l.inert = true));
  const go = (key) => () => systemView(key);
  const shortcut = (key) => () => {
    leaveSystem();
    if (recOn || key === 'voice') return openRecorder();
    if (key === 'photo') return systemView('camera');
    $('openNoteBtn').click();
  };
  const backTo = {
    shortcuts: 'home',
    album: device.albumParent || 'external',
    notifications: device.underShade,
    taken: 'camera',
    tiles: 'notifications',
    share: 'album',
    audio: 'external',
    text: 'external',
    url: 'external',
  };
  device.back = backTo[screen] ? go(backTo[screen]) : leaveSystem;
  const actions = {
    app: leaveSystem,
    back: device.back,
    voice: shortcut('voice'),
    photo: shortcut('photo'),
    write: shortcut('text'),
    lock: go('locked'),
    permissions: go('settings'),
    pause: () => {
      toggleCapture();
      systemView(screen);
    },
    stop: () => {
      leaveSystem();
      saveCapture();
    },
    wifi: () => {
      device.offline = !device.offline;
      systemView(screen);
    },
    bt: () => {
      device.bluetooth = !device.bluetooth;
      systemView(screen);
    },
    receive: () => receive(screen),
    cancel: device.back,
    copy: () => {
      copyText(
        screen === 'audio'
          ? '产品周会同步.m4a'
          : screen === 'url'
            ? 'https://example.org/notice'
            : '周三只看提纲，初稿改到周五上午。'
      );
      device.back();
    },
    board: () => receive('share', '相册'),
    receipt: () => receive('receipt', '相册'),
    switch: () => {
      device.cameraItem = device.cameraItem === 'receipt' ? 'whiteboard' : 'receipt';
      systemView('camera');
    },
    use: () => receive(device.cameraItem === 'receipt' ? 'receipt' : 'share', '相机'),
    unlock: () => {
      device.locked = false;
      leaveSystem();
    },
    unlockTiles: () => {
      device.locked = false;
      systemView('tiles');
    },
    end: recCut ? shortcut('voice') : leaveSystem,
  };
  host.onclick = (e) => {
    const action = e.target.closest('[data-go]')?.dataset.go;
    if (action) (actions[action] || go(action))();
  };
  host.scrollTop = 0;
  function surface(markup) {
    host.innerHTML = markup;
    drawSystemPhotos(host);
  }
  function display(title, body, entries, back = leaveSystem) {
    device.back = back || leaveSystem;
    const icon = {
      permission: 'mic',
      notificationPermission: 'bell',
      denied: 'mic',
      calendar: 'calendar',
      settings: 'gear',
      files: 'audio',
      revoked: 'cloud',
      broken: 'audio',
    }[screen];
    surface(
      `<div class="os-content">${icon ? glyph(icon) : ''}<h2>${title}</h2>${body}<div class="options"></div></div>`
    );
    choices(host.querySelector('.options'), entries);
    if (back && !['permission', 'notificationPermission', 'broken', 'revoked'].includes(screen)) {
      choices(host.querySelector('.options'), [['返回', back, 'os-dismiss']]);
    }
  }
  switch (screen) {
    case 'home':
    case 'shortcuts': {
      surface(launcher(screen === 'shortcuts'));
      const mark = host.querySelector('[data-go="app"]');
      let hold;
      mark.onpointerdown = (e) => {
        if (e.button === 0)
          hold = setTimeout(() => {
            if (mark.isConnected) systemView('shortcuts');
          }, 460);
      };
      mark.onpointerup = mark.onpointercancel = mark.onpointerleave = () => clearTimeout(hold);
      mark.oncontextmenu = (e) => {
        e.preventDefault();
        clearTimeout(hold);
        systemView('shortcuts');
      };
      if (screen === 'shortcuts') {
        host.querySelector('.launcher').addEventListener('click', (e) => {
          if (!e.target.closest('button,.shortcut-menu')) systemView('home');
        });
      }
      break;
    }
    case 'locked':
      device.locked = true;
      device.back = null;
      surface(`<div class="lock-screen">${glyph('lock')}<div class="desk-date">12 月 23 日　星期三</div>
        <div class="lock-clock">09<br>41</div>
        ${recOn && device.notify === 'allow' ? '<div class="lock-notice">' + appIcon('note') + '<span id="noticeClock">录音进行中</span></div>' : ''}
        <button data-go="unlockTiles">解锁并打开快捷设置</button><button data-go="unlock">解锁并返回</button></div>`);
      updateRecordingBar();
      break;
    case 'notifications':
    case 'tiles':
      surface(notificationPanel(screen === 'tiles'));
      updateRecordingBar();
      break;
    case 'permission':
      if (device.mic === 'denied') return systemView('denied');
      display('允许 KeepNote 录制音频吗？', '', [
        [
          '使用时允许',
          () => {
            device.mic = 'allow';
            leaveSystem();
            toggleCapture();
          },
          'btn-ink',
        ],
        [
          '不允许',
          () => {
            device.mic = 'denied';
            systemView('denied');
          },
        ],
      ]);
      break;
    case 'notificationPermission':
      display(
        '允许 KeepNote 发送通知吗？',
        '<p>在通知栏查看时长或停止录音。拒绝后请从应用内返回。</p>',
        ['允许通知', '暂不允许'].map((label, i) => [
          label,
          () => {
            device.notify = i ? 'denied' : 'allow';
            leaveSystem();
            toggleCapture();
          },
          i ? 'btn-soft' : 'btn-ink',
        ])
      );
      break;
    case 'denied':
      display('麦克风未授权', '<p>尚未采集任何声音。可以导入已有录音，或到设置恢复权限。</p>', [
        ['导入已有音频', go('files'), 'btn-ink'],
        ['应用权限设置', go('settings')],
      ]);
      break;
    case 'settings': {
      display(
        '应用权限',
        '<div class="settings-brand">' + appIcon('note') + 'KeepNote</div>',
        [
          ['麦克风', 'mic'],
          ['通知', 'notify'],
        ].map(([label, key]) => [
          label + ' · ' + { allow: '已允许', ask: '未申请', denied: '已拒绝' }[device[key]],
          () => {
            device[key] = device[key] === 'allow' ? 'denied' : 'allow';
            if (key === 'mic' && device.mic === 'denied') interruptRecording();
            systemView('settings');
          },
        ])
      );
      host.querySelectorAll('.options button:not(.os-dismiss)').forEach((button, i) => {
        const key = i ? 'notify' : 'mic';
        button.setAttribute('role', 'switch');
        button.setAttribute('aria-checked', String(device[key] === 'allow'));
        button.insertAdjacentHTML('afterbegin', glyph(i ? 'bell' : 'mic'));
      });
      break;
    }
    case 'call':
      interruptRecording();
      device.back = actions.end;
      surface(`<div class="incoming"><span>来电　·　移动网络</span><div class="caller">林</div><h2>林同事</h2>
        <p>${recCut ? '录音已中断，已保留 ' + fmtTime(recSec) + ' 的片段' : '模拟来电'}</p>
        <button data-go="end" aria-label="结束模拟来电">${glyph('phone')}挂断</button></div>`);
      break;
    case 'external':
      surface(externalApps());
      break;
    case 'album':
      surface(albumView());
      break;
    case 'share':
    case 'audio':
    case 'text':
    case 'url':
      surface(shareView(screen));
      break;
    case 'files':
      display('选择音频', '<p>内部存储　›　录音</p>', [
        ['周会.m4a · 00:38', () => receive('audio', '文件导入'), 'btn-ink'],
        ['损坏的录音.wav', go('broken')],
      ]);
      break;
    case 'broken':
    case 'revoked':
      display(
        '未保存',
        screen === 'broken'
          ? '<p>音频无法解码。原有记录不受影响。</p>'
          : '<p>来源已撤回授权，或原件尚未下载。请重新选择本地副本。</p>',
        [
          ['重新选择', go(screen === 'broken' ? 'files' : 'external')],
          ['返回应用', leaveSystem],
        ]
      );
      break;
    case 'camera':
    case 'taken':
      surface(cameraView(screen === 'taken'));
      break;
    case 'gallery':
      surface(pickerView());
      break;
    case 'calendar':
      calendarPreview(display);
      break;
  }
}
function previewItem(kind) {
  if (kind === 'audio') return '<p>产品周会同步.m4a　·　00:38</p>';
  if (kind === 'share' || kind === 'receipt') return photo(kind === 'share' ? 'whiteboard' : 'receipt');
  return kind === 'url'
    ? '<p>https://example.org/notice<br>仅收到链接，未读取网页正文</p>'
    : '<p>通知：周三只看提纲，初稿改到周五上午。</p>';
}
function receive(kind, origin = '系统分享') {
  leaveSystem();
  const back = () => {
    closeSheet();
    if (origin === '系统分享') systemView(kind === 'share' ? 'album' : 'external');
  };
  panel('存入 KeepNote', previewItem(kind) + (recOn ? '<p>当前录音会话将保留</p>' : ''), [
    [
      '保存到记录',
      (e) => {
        if (device.full) return toast('空间不足，未保存。请清理缓存后重试');
        e.currentTarget.disabled = true;
        const r = sample({ audio: 'r1', share: 'r2', receipt: 'r3' }[kind] || 'r4');
        if (r.type === 'text') {
          r.text = kind === 'url' ? 'https://example.org/notice' : '周三只看提纲，初稿改到周五上午。';
          r.title = kind === 'url' ? '通知链接' : '排期通知';
          r.summary = summarizeText(r.text);
        }
        Object.assign(r, { id: newKey(), origin, time: '刚刚', group: '今天', edited: false, pinned: false });
        if (kind === 'audio') {
          r.markTimes = [];
          r.segments.forEach((s) => (s.flagged = false));
          r.brief.forEach((b) => (b.kind = 'decision'));
        }
        if (r.type !== 'text') trackParsing(r);
        state.records.unshift(r);
        closeSheet();
        $$('.layer.open').forEach((l) => closeLayer(l.id));
        setTab(0);
        setCat(0);
        renderAll();
        openDetail(r.id);
        toast('已存入记录');
      },
      'btn-ink',
    ],
    ['取消', back],
  ]);
  drawSystemPhotos($('sheetIn'));
}
$('openVisionBtn').onclick = () =>
  panel('添加图片', '<p>选择获取原图的方式</p>', [
    [
      '系统相机',
      () => {
        closeSheet();
        systemView('camera');
      },
      'btn-ink',
    ],
    [
      '系统相册',
      () => {
        closeSheet();
        systemView('gallery');
      },
    ],
    [
      '查看提字示例 / 本机选图',
      () => {
        closeSheet();
        showVision();
      },
    ],
    ['取消', closeSheet],
  ]);

function bindSystemGestures() {
  $('osBack').onclick = () => device.back?.();
  const panel = $('system');
  let pull;
  panel.addEventListener('pointerdown', (e) => {
    pull = e.target.closest('.notifications,.quick-panel') && !e.target.closest('button') ? e.clientY : null;
  });
  panel.addEventListener('pointerup', (e) => {
    if (pull != null && pull - e.clientY > 55) device.back?.();
    pull = null;
  });
  const status = $('statusBar');
  status.setAttribute('role', 'button');
  status.tabIndex = 0;
  status.setAttribute('aria-label', '打开通知栏');
  function shade() {
    if (device.locked || ['call', 'calendar', 'permission', 'notificationPermission'].includes(device.screen))
      return;
    if (device.screen === 'tiles') return systemView('notifications');
    systemView(device.screen === 'notifications' ? 'tiles' : 'notifications');
  }
  status.onkeydown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') shade();
  };
  function gesture(element, direction, fn) {
    let start,
      swiped = false;
    element.onpointerdown = (e) => {
      if (e.button !== 0) return;
      element.setPointerCapture(e.pointerId);
      start = e.clientY;
      swiped = false;
    };
    element.onpointerup = (e) => {
      if (start != null && (e.clientY - start) * direction > 28) {
        swiped = true;
        fn();
      }
      start = null;
    };
    element.onpointercancel = () => {
      start = null;
    };
    element.onclick = (e) => {
      if (!swiped || !e.detail) fn();
      swiped = false;
    };
  }
  gesture(status, 1, shade);
  gesture($('homeBar'), -1, () => {
    if (!device.locked) systemView('home');
  });
}
