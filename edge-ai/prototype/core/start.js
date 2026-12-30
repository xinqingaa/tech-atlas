$('deviceSettings').onclick = () => systemView('settings');
$('darkSw').onclick = toggleTheme;
$('railThemeBtn').onclick = toggleTheme;
$('railResetBtn').onclick = () => location.reload();
$$('[data-jump-dbg]').forEach((b) => {
  b.onclick = () => openDbg(b.dataset.jumpDbg);
});
$$('[data-fault]').forEach((sw) => {
  sw.onclick = () => toggleFault(sw.dataset.fault);
});

$('phone').addEventListener('click', (e) => {
  if (
    $('livePopover').classList.contains('open') &&
    !e.target.closest('.hotspot-box') &&
    !e.target.closest('.live-popover')
  ) {
    closeLivePopover();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (device.screen) return device.back?.();
    closeCtxMenu();
    closeLivePopover();
    closeDetailAsk();
    closeSheet();
  }
});

function renderAll() {
  renderAllCatPages();
  renderScope();
  renderThread();
  renderActions();
  syncTracks();
  updateStorage();
}
renderAll();
requestAnimationFrame(syncTracks);

startPreview();
