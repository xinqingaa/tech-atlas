// Visible Android controls are local simulations. System events share the active app session.
const systemPaths = {
  note: 'M5 3h14v12l-6 6H5z M13 21v-6h6 M9 8h6 M9 12h3',
  mic: 'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0z M5 10v2a7 7 0 0 0 14 0v-2 M12 19v3',
  gallery: 'M3 4h18v16H3z M3 17l6-6 5 5 3-3 4 4 M17 8h.1',
  camera: 'M2 7h5l2-3h6l2 3h5v13H2z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  bell: 'M4 17h16l-2-4V9a6 6 0 0 0-12 0v4z M10 20q2 3 4 0 M12 2v1',
  gear: 'M3 7h5m4 0h9M3 17h10m4 0h4 M12 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  lock: 'M5 10h14v11H5z M8 10V7a4 4 0 1 1 8 0v3 M12 14v3',
  tiles: 'M3 4h7v6H3z M14 4h7v6h-7z M3 14h7v6H3z M14 14h7v6h-7z',
  phone: 'M4 3h4l2 5-3 2q2 5 7 7l2-3 5 2v4q0 2-3 1Q5 19 3 6q0-3 1-3Z',
  share:
    'M8 11l8-5M8 13l8 5 M8 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M22 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M22 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  message: 'M3 4h18v13H9l-6 4z M8 9h8 M8 12h5',
  link: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M3 12h18 M12 3q-8 9 0 18 8-9 0-18',
  back: 'M20 12H4l7-7m-7 7 7 7',
  expand: 'M6 9l6 6 6-6',
  calendar: 'M3 5h18v16H3z M7 3v4 M17 3v4 M3 10h18 M8 15h3',
  audio: 'M3 10v4m4-9v14m5-16v18m5-14v10m4-7v4',
  cloud: 'M7 18H6a4 4 0 0 1-1-8 7 7 0 0 1 13-1 5 5 0 0 1 0 9h-1 M12 11v4m0 3v1',
  wifi: 'M2 8q10-8 20 0M5 12q7-6 14 0M8 16q4-4 8 0M12 20h.01',
  bt: 'M6 6l12 12-6 4V2l6 4L6 18',
  check: 'M4 12l5 5 11-11',
};
function glyph(name) {
  return `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9"><path d="${systemPaths[name]}"/></svg>`;
}
const appIcon = (name) => `<i class="app-icon ic-${name}">${glyph(name)}</i>`;
const appKey = (action, icon, label, aria = label) =>
  `<button data-go="${action}" aria-label="${aria}">${appIcon(icon)}<span>${label}</span></button>`;
const sysButton = (action, icon, label) =>
  `<button data-go="${action}" aria-label="${label}">${glyph(icon)}</button>`;
const photo = (kind) =>
  `<canvas data-photo="${kind}" width="786" height="500" aria-label="${kind === 'whiteboard' ? '阶段二排期白板' : '差旅票据'}"></canvas>`;
function drawSystemPhotos(el) {
  $$('canvas[data-photo]', el).forEach((cv) => drawPhoto(cv, cv.dataset.photo));
}
function launcher(shortcuts) {
  return `<div class="launcher">
    <div class="desk-time">09:41</div><div class="desk-date">12 月 23 日　星期三</div>
    <div class="app-grid">
      ${appKey('app', 'note', 'KeepNote', '打开 KeepNote')}
      ${appKey('album', 'gallery', '相册')}
      ${appKey('audio', 'audio', '录音机')}
      ${appKey('settings', 'gear', '设置')}
    </div>
    <div class="desk-dock">
      ${appKey('text', 'message', '消息')}${appKey('url', 'link', '浏览器')}${appKey('lock', 'lock', '锁屏')}${appKey('camera', 'camera', '相机')}
    </div>
    ${
      shortcuts
        ? `<div class="shortcut-menu"><strong>KeepNote</strong>
      <button data-go="voice">${glyph('mic')}快速录音</button>
      <button data-go="photo">${glyph('camera')}拍照记录</button>
      <button data-go="write">${glyph('note')}写文字</button></div>`
        : '<button class="shortcut-guide" data-go="shortcuts" aria-label="桌面快捷操作">长按 KeepNote 查看快捷操作</button>'
    }
    </div>`;
}
function quickPanel(expanded) {
  const tile = (action, icon, text, active) =>
    `<button class="${active ? 'enabled' : ''}" data-go="${action}">${glyph(icon)}${text}</button>`;
  return `<div class="quick-panel"><div class="shade-date">12 月 23 日　周三 ${sysButton('settings', 'gear', '应用权限设置')}</div>
    <div class="quick-grid">
      ${tile('wifi', 'wifi', '互联网', !device.offline)}${tile('bt', 'bt', '蓝牙', device.bluetooth)}
      ${tile('voice', 'mic', recOn ? '回到录音' : '快速录音', recOn)}${tile('lock', 'lock', '锁屏', false)}
      ${expanded ? tile('camera', 'camera', '相机', false) + tile('permissions', 'gear', '应用权限', false) : ''}
    </div>
    <button class="expand-shade" data-go="${expanded ? 'notifications' : 'tiles'}">${expanded ? '收起快捷设置' : '展开快捷设置'}${glyph('expand')}</button></div>`;
}
function notificationPanel(expanded) {
  const hasNotice = recOn && device.notify === 'allow';
  return `${quickPanel(expanded)}<main class="notifications">
    <div class="notify-label">通知</div>
    ${
      hasNotice
        ? `<div class="notice-card">
      <div class="notice-title">${appIcon('note')}KeepNote　·　现在</div>
      <button class="notice-open" data-go="voice" aria-label="打开录音"><span id="noticeClock"></span>${glyph('audio')}</button>
      ${device.saving ? '正在保存…' : `<div class="notice-actions">${recCut ? '' : `<button data-go="pause">${recPaused ? '继续录音' : '暂停录音'}</button>`}<button data-go="stop">停止并保存</button></div>`}
    </div>`
        : `<div class="no-notice">${device.notify === 'denied' ? '通知已关闭，请在应用内控制录音。' : '暂无通知'}</div>`
    }
    <button class="return-app" data-go="app">返回 KeepNote</button></main>`;
}
function externalApps() {
  return `<h2>最近打开</h2><div class="recent-grid">
    <button data-go="album" aria-label="相册 · 排期白板">${appIcon('gallery')}相册 · 排期白板${photo('whiteboard')}</button>
    <button data-go="audio">${appIcon('audio')}录音机 · 周会音频<div class="audio-sample">${glyph('audio')} 00:38</div></button>
    <button data-go="text">${appIcon('message')}消息 · 文字通知<p>周三只看提纲，初稿改到周五上午。</p></button>
    <button data-go="url">${appIcon('link')}浏览器 · 仅链接<p>example.org/notice</p></button>
    <button data-go="revoked">${glyph('cloud')}失效的临时文件</button></div>`;
}
function albumView() {
  return `<div class="album-top">${sysButton('back', 'back', '返回')}12 月 23 日</div>
    ${photo('whiteboard')}<button class="album-share" data-go="share">${glyph('share')}分享</button>`;
}
function shareView(screen) {
  return `<div class="source-preview">${screen === 'share' ? photo('whiteboard') : previewItem(screen)}</div>
    <div class="share-sheet"><div class="sheet-handle"></div><h2>分享给</h2>
    <div class="shared-item">${screen === 'share' ? photo('whiteboard') + '<span>阶段二排期白板<br><small>1 张图片</small></span>' : previewItem(screen)}</div>
    <div class="share-targets">${appKey('receive', 'note', 'KeepNote')}${screen === 'share' ? '' : appKey('copy', 'share', screen === 'audio' ? '复制文件名' : '复制')}${appKey('cancel', 'back', '取消', '取消分享')}</div></div>`;
}
function cameraView(taken) {
  return `<div class="camera-head">${sysButton('app', 'back', '退出相机')} ${taken ? '确认照片' : '照片'} <span>4:3</span></div>
    <div class="finder">${photo(device.cameraItem || 'whiteboard')}</div>
    <div class="camera-tools">${
      taken
        ? '<button data-go="camera">重拍</button><button data-go="use">使用照片</button>'
        : `<button data-go="switch">${device.cameraItem === 'receipt' ? '换白板' : '换票据'}</button><button data-go="taken" class="shutter" aria-label="拍照"></button><button data-go="app">取消</button>`
    }</div>`;
}
function pickerView() {
  return `<h2>选择照片</h2><div class="picker-date">今天</div><div class="photo-grid">
    <button data-go="board" aria-label="选择白板">${photo('whiteboard')}</button>
    <button data-go="receipt" aria-label="选择票据">${photo('receipt')}</button>
    <button data-go="revoked">${glyph('cloud')}云端照片不可用</button></div><button data-go="app">取消</button>`;
}
