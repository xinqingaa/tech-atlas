// ===== Recording (True Voice-Recorder Experience with Orange Timestamp Pins!) =====
let recOn = false,
  recPaused = false,
  recSec = 0,
  recLast = 0,
  recRaf = null,
  recCut = false;
let recTickIdx = 0;
let recMarks = []; // { sec, tick }
const waveHist = new Array(96).fill(0.06);
// The short live demo uses the same meeting as the imported 38-second sample.
const REC_SCRIPT = initialState()
  .records.find((r) => r.id === 'r1')
  .segments.map((seg, i) => ({
    ...seg,
    at: 0.3 + i * 3,
    start: i * 3,
    end: i * 3 + 3,
  }));

function renderWave() {
  const cv = $('recWaveCv'),
    ctx = cv.getContext('2d'),
    w = cv.width,
    h = cv.height,
    mid = h / 2;
  ctx.clearRect(0, 0, w, h);

  // Subtle center timeline baseline
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, mid);
  ctx.lineTo(w, mid);
  ctx.stroke();

  // Scrolling waveform bars
  for (let i = 0; i < waveHist.length; i++) {
    const bh = Math.max(3, waveHist[i] * (h - 32));
    const x = w / 2 - (waveHist.length - 1 - i) * 4;
    if (x < 0) continue;
    ctx.fillStyle = i > waveHist.length - 14 ? 'rgba(255,255,255,0.94)' : 'rgba(255,255,255,0.34)';
    ctx.beginPath();
    ctx.roundRect(x, mid - bh / 2, 1.9, bh, 1);
    ctx.fill();
  }

  // Scrolling Orange Timestamp Pins (橙色时间钉)
  recMarks.forEach((mk) => {
    const x = w / 2 - (recTickIdx - mk.tick) * 4;
    if (x < 6 || x > w - 6) return;
    ctx.save();
    ctx.strokeStyle = '#FF9F0A';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x, 16);
    ctx.lineTo(x, h - 10);
    ctx.stroke();

    // Orange pin diamond/dot head
    ctx.fillStyle = '#FF9F0A';
    ctx.shadowColor = 'rgba(255, 159, 10, 0.7)';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(x, 14, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Tiny timestamp label
    ctx.fillStyle = '#FFB340';
    ctx.font = '600 9.5px "SF Mono", ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(fmtTime(mk.sec), x, h - 1);
    ctx.restore();
  });
}

function segHasMark(seg) {
  return recMarks.some((m) => m.sec >= Math.max(0, seg.start - 0.4) && m.sec <= seg.end + 0.4);
}

function updateRec() {
  const m = String(Math.floor(recSec / 60)).padStart(2, '0'),
    s = (recSec % 60).toFixed(1).padStart(4, '0');
  $('recClock').textContent = `${m}:${s}`;
  $('islandTime').textContent = `${m}:${String(Math.floor(recSec % 60)).padStart(2, '0')}`;
  $('island').classList.toggle('recording', recOn && !recPaused);
  $('recShutter').classList.toggle('active', recOn && !recPaused);
  $('recSaveBtn').disabled = recSec < 0.6;
  $('recMarkBtn').disabled = !(recSec >= 0.25);
  $('recMarkCnt').textContent = recMarks.length ? `已标 ${recMarks.length} 处` : '';

  const st = $('recStatus');
  st.classList.toggle('warn', recCut);
  st.textContent = recCut
    ? `采集中断 · 已保留前 ${recSec.toFixed(1)} 秒`
    : recOn && !recPaused
      ? '录音中 · 收起后继续采集'
      : recPaused
        ? '已暂停'
        : '点击录制 · 合成示例';

  updateRecordingBar();
  const done = REC_SCRIPT.filter((l) => recSec >= l.at + 1.3);
  const live = REC_SCRIPT.find((l) => recSec >= l.at && recSec < l.at + 1.3);
  $('recLyrics').innerHTML = !state.models.voice
    ? '未配置语音模型，仍可保存原声'
    : done
        .map((l) => {
          const mk = segHasMark(l);
          return `<div class="lyric-final${mk ? ' marked' : ''}"><span class="lyric-spk">${l.speaker}</span>${l.text}${mk ? '<span class="lyric-pin-tag">★ 重点</span>' : ''}</div>`;
        })
        .join('') +
      (live
        ? `<div class="lyric-live"><span class="lyric-spk">${live.speaker}</span>${live.text.slice(0, Math.max(3, Math.floor((recSec - live.at) * 14)))}</div>`
        : '');
}

function recTick(ts) {
  if (!recOn || recPaused) return;
  if (recLast) recSec += (ts - recLast) / 1000;
  recLast = ts;
  recTickIdx += 1;
  waveHist.push(0.14 + Math.abs(Math.sin(ts / 140) * Math.cos(ts / 290)) * 0.72);
  waveHist.shift();
  renderWave();
  updateRec();
  if (state.faults.recInterrupt && recSec >= 3.1 && !recCut) {
    interruptRecording();

    return;
  }
  recRaf = requestAnimationFrame(recTick);
}

function resetRec() {
  cancelAnimationFrame(recRaf);
  device.saving = false;
  recOn = false;
  recPaused = false;
  recSec = 0;
  recLast = 0;
  recCut = false;
  recTickIdx = 0;
  recMarks = [];
  waveHist.fill(0.06);
  $('island').classList.remove('recording');
  renderWave();
  updateRec();
}

$('recMarkBtn').onclick = () => {
  if (recSec < 0.25) return;
  recMarks.push({ sec: recSec, tick: recTickIdx });
  renderWave();
  updateRec();
  toast(`已钉下橙色标记 · ${fmtTime(recSec)}`);
};

$('recDiscardBtn').onclick = () => {
  if (recOn && !confirm('确定放弃本次录音？')) return;
  resetRec();
  closeLayer('layerRec');
};
function commitRecording() {
  const dur = Math.max(1, Math.ceil(recSec));
  const fin = REC_SCRIPT.filter((l) => recSec >= l.at + 1.3);
  const segs = fin.length
    ? fin.map((l) => ({
        id: l.id,
        speaker: l.speaker,
        start: Math.min(dur - 1, Math.round(l.start)),
        end: Math.min(dur, Math.round(l.end)),
        flagged: segHasMark(l),
        edited: false,
        text: l.text,
      }))
    : [
        {
          id: 'ns0',
          speaker: '我',
          start: 0,
          end: dur,
          flagged: recMarks.length > 0,
          edited: false,
          text: '未取得完整语句，请核对原声。',
        },
      ];

  // If user dropped marks but none fell inside a segment window, attach to nearest segment
  if (recMarks.length && !segs.some((s) => s.flagged)) {
    const lastMark = recMarks[recMarks.length - 1].sec;
    let nearest = segs[0],
      best = Infinity;
    segs.forEach((s) => {
      const dist = Math.abs((s.start + s.end) / 2 - lastMark);
      if (dist < best) {
        best = dist;
        nearest = s;
      }
    });
    nearest.flagged = true;
  }

  const flaggedSegs = segs.filter((s) => s.flagged);
  const conclusion = segs.find((seg) => seg.id === 's2') || segs[0];
  const brief = [
    ...flaggedSegs.map((s) => ({ kind: 'mark', text: `重点标记：${s.text}`, ts: s.start, segId: s.id })),
    { kind: 'decision', text: conclusion.text, ts: conclusion.start, segId: conclusion.id },
  ];
  const newRec = {
    id: 'r_' + Date.now(),
    type: 'voice',
    group: '今天',
    title: recCut ? '周会现场录音（中断保留）' : '周会现场录音',
    time: '刚刚',
    duration: dur,
    pinned: false,
    alert: recCut ? `中断 · 已保 ${fmtTime(dur)}` : '',
    docVersion: 1,
    edited: false,
    markTimes: recMarks.map((m) => Math.round(m.sec)),
    summary: brief.map((b) => `• ${b.text}`).join('\n'),
    brief,
    segments: segs,
  };
  state.records.unshift(newRec);
  const markCnt = flaggedSegs.length;
  trackParsing(newRec);
  resetRec();
  closeLayer('layerRec');
  renderAllCatPages();
  renderScope();
  updateStorage();
  toast(markCnt ? `已保存录音 · ${markCnt} 处重点已高亮` : '已保存录音');
}

function openRecorder() {
  if (!recOn) {
    stopPlay();
    resetRec();
  }
  openLayer('layerRec', true);
  updateRec();
}
function updateRecordingBar() {
  const status = recCut ? '录音中断' : recPaused ? '已暂停' : '录音中';
  const label = status + ' · ' + fmtTime(recSec);
  const bar = $('recordingBar');
  bar.hidden = !recOn;
  if (bar.textContent !== label + '　返回录音 ›') bar.textContent = label + '　返回录音 ›';
  if ($('noticeClock')) $('noticeClock').textContent = label;
  $('recImport').hidden = recOn;
  $('recShutter').disabled = recCut || device.saving;
  $('recShutter').setAttribute('aria-label', !recOn ? '开始录制' : recPaused ? '继续录制' : '暂停录制');
  $('recSaveBtn').disabled = device.saving || (!recCut && recSec < 0.6);
  $('recMarkBtn').disabled = recCut || recPaused || !recOn;
  $('recDiscardBtn').disabled = device.saving;
  if (device.saving) $('recStatus').textContent = '正在校验录音…';
  else if (recOn && !recPaused && device.notify === 'denied')
    $('recStatus').textContent = '录音中 · 通知已关闭，请回到应用停止';
}
function interruptRecording() {
  if (!recOn || recCut || device.saving) return;
  cancelAnimationFrame(recRaf);
  recCut = true;
  recPaused = true;
  updateRec();
  $('recSaveBtn').disabled = false;
}
function toggleCapture() {
  if (device.saving || recCut) return;
  if (!recOn && device.mic !== 'allow') return systemView('permission');
  if (!recOn && device.notify === 'ask') return systemView('notificationPermission');
  stopPlay();
  cancelAnimationFrame(recRaf);
  recPaused = recOn && !recPaused;
  recOn = true;
  recLast = 0;
  updateRec();
  if (!recPaused) recRaf = requestAnimationFrame(recTick);
}
function saveCapture(delay) {
  if (!recOn || device.saving) return;
  cancelAnimationFrame(recRaf);
  recPaused = true;
  if (device.full) {
    updateRec();
    panel('录音尚未保存', '<p>空间不足。已保留 ' + fmtTime(recSec) + ' 的可恢复片段。清理缓存后再试。</p>', [
      [
        '清理缓存并重试',
        () => {
          device.full = false;
          device.cleared = true;
          updateStorage();
          closeSheet();
          saveCapture();
        },
        'btn-ink',
      ],
      ['返回录音', closeSheet],
    ]);
    return;
  }
  device.saving = true;
  updateRec();
  device.saveTimer = setTimeout(commitRecording, typeof delay === 'number' ? delay : 650);
}
$('recShutter').onclick = toggleCapture;
$('recSaveBtn').onclick = saveCapture;
$('recordingBar').onclick = $('openRecBtn').onclick = openRecorder;
$('closeRecBtn').onclick = () => closeLayer('layerRec');
$('recImport').onclick = $('importAudioBtn').onclick = () => systemView('files');
