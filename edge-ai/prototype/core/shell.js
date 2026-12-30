document.body.insertAdjacentHTML(
  'afterbegin',
  `
<div class="stage">
    <aside id="catalog"></aside>
  <div class="phone-wrap" id="phoneWrap">
    <div class="phone" id="phone">
      <div class="status-bar" id="statusBar">
        <span class="num">9:41</span>
        <span class="os-sim">模拟</span>
        <svg class="os-signal" width="33" height="14" viewBox="0 0 33 14" fill="currentColor"><path d="M0 4Q8-2 16 4L8 13Z M18 13L30 1V13Z"/></svg>
        <svg width="22" height="12" viewBox="0 0 24 12" fill="none"><rect x="1" y="1" width="18" height="10" rx="2.6" stroke="currentColor" stroke-width="1.3"/><rect x="3.2" y="3.2" width="12" height="5.6" rx="1.1" fill="currentColor"/><path d="M21.2 4.2v3.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
      </div>
      <div class="island" id="island"><span class="island-dot"></span><span class="island-time" id="islandTime">00:00</span></div>
      <section id="system" hidden></section>
      <div class="toast" id="toast"></div>

      <!-- ===== App Root ===== -->
      <div class="app-root" id="appRoot">
        <div class="root-stage">
          <div class="root-track" id="rootTrack">
            <!-- TAB 0: RECORDS (MINIMAL DATE/SEARCH ROW + REFINED 14.5px CATEGORY RAIL) -->
            <section class="root-panel" id="panelRecords">
              <div class="home-header" id="homeHeader">
                <div class="home-meta-row">
                  <div class="home-date-pill">
                    <span class="home-date-dot"></span>
                    <span id="homeDateLabel">12月23日 周三</span>
                    <span class="home-date-cnt num" id="homeTotalCnt">· 7 条离线</span>
                  </div>
                  <div class="top-tools">
                    <button type="button" class="circle-tool" id="btnSearch" aria-label="搜索">
                      <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="8.8" cy="8.8" r="5.6"/><path d="M13.2 13.2L17 17"/></svg>
                    </button>
                    <button type="button" class="circle-tool" id="btnSelect" aria-label="多选">
                      <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" id="btnSelectIc"><rect x="3.2" y="3.2" width="13.6" height="13.6" rx="4"/><path d="M7 10.2l2 2 4-4.4"/></svg>
                    </button>
                  </div>
                </div>
                <div class="search-drawer" id="searchDrawer">
                  <div class="search-box">
                    <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" style="color:var(--ink3);"><circle cx="9" cy="9" r="6"/><path d="M13.8 13.8L17.5 17.5" stroke-linecap="round"/></svg>
                    <input type="search" id="searchInput" placeholder="搜索标题、语音转写或图片文字" />
                    <button type="button" class="search-clear" id="searchClearBtn" aria-label="清空">×</button>
                  </div>
                </div>
                <div class="cat-rail-wrap">
                  <div class="cat-tabs" id="catTabs" role="tablist" aria-label="记录分类">
                    <button type="button" class="cat-btn active" data-cat="0"><span>全部</span><span class="cat-n" data-cat-cnt="0"></span></button>
                    <button type="button" class="cat-btn" data-cat="1"><span>语音</span><span class="cat-n" data-cat-cnt="1"></span></button>
                    <button type="button" class="cat-btn" data-cat="2"><span>图像</span><span class="cat-n" data-cat-cnt="2"></span></button>
                    <button type="button" class="cat-btn" data-cat="3"><span>文字</span><span class="cat-n" data-cat-cnt="3"></span></button>
                    <div class="cat-indicator" id="catIndicator"></div>
                  </div>
                </div>
              </div>

              <!-- Finger-Tracking 4-Category Swipe Pager -->
              <button id="recordingBar" hidden></button>
              <div class="cat-stage" id="catStage">
                <div class="cat-track" id="catTrack">
                  <div class="cat-page" data-cat-page="0"></div>
                  <div class="cat-page" data-cat-page="1"></div>
                  <div class="cat-page" data-cat-page="2"></div>
                  <div class="cat-page" data-cat-page="3"></div>
                </div>
              </div>
            </section>

            <!-- TAB 1: ASK -->
            <section class="root-panel">
              <div class="sub-tab-view" id="viewAsk">
                <div class="sub-head-row">
                  <h1 class="page-h1">问答</h1>
                  <button type="button" class="head-pill-btn" id="newChatBtn">
                    <svg width="13" height="13" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 4v12M4 10h12"/></svg>
                    <span>新对话</span>
                  </button>
                </div>
                <div class="scope-wrap" id="scopeWrap">
                  <button type="button" class="scope-chip" id="scopeChip">
                    <span id="scopeText">选择记录</span>
                    <svg width="12" height="12" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 8l4 4 4-4" stroke-linecap="round" stroke-linejoin="round"/></svg>
                  </button>

                </div>
                <div class="suggestions" id="suggestions">
                  <button type="button" class="sug" data-q="初稿最终什么时候交、谁负责？">初稿什么时候交？</button>
                  <button type="button" class="sug" data-q="差旅报销票据一共多少钱？">差旅报销合计</button>
                  <button type="button" class="sug" data-q="帮我把刚才那条建成待办">刚才那条建待办</button>
                  <button type="button" class="sug" data-q="周三安排与地点定了吗？">周三安排和地点</button>
                  <button type="button" class="sug" data-q="谁负责打印材料？">谁负责打印材料？</button>
                </div>
                <div class="thread" id="thread"></div>
              </div>
            </section>

            <!-- TAB 2: ACTIONS -->
            <section class="root-panel">
              <div class="sub-tab-view" id="viewActions">
                <div class="sub-head-row">
                  <h1 class="page-h1">行动</h1>
                  <button type="button" class="circle-tool" id="addActionBtn" aria-label="新建待办">
                    <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M10 4v12M4 10h12"/></svg>
                  </button>
                </div>
                <div id="actionsWrap"></div>
              </div>
            </section>

            <!-- TAB 3: SETTINGS -->
            <section class="root-panel">
              <div class="sub-tab-view" id="viewSettings">
                <h1 class="page-h1">设置</h1>
                <div class="inset-card">
                  <button type="button" class="inset-row" id="openModelsBtn">
                    <div class="inset-left">
                      <div class="inset-ic" style="background:var(--accent-soft);color:var(--accent);"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="4" y="4" width="16" height="16" rx="3"/><rect x="9" y="9" width="6" height="6" rx="1"/></svg></div>
                      <span class="inset-name">离线模型</span>
                    </div>
                    <span class="inset-val"><span class="num" id="modelCount">4 已就绪</span> ›</span>
                  </button>
                  <button type="button" class="inset-row" id="openStorageBtn">
                    <div class="inset-left">
                      <div class="inset-ic" style="background:var(--ok-soft);color:var(--ok);"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.66 3.58 3 8 3s8-1.34 8-3V6"/></svg></div>
                      <span class="inset-name">本机空间</span>
                    </div>
                    <span class="inset-val"><span class="num" id="storageVal">2.61 GB</span> ›</span>
                  </button>
                  <div class="inset-row">
                    <div class="inset-left">
                      <div class="inset-ic" style="background:var(--fill);color:var(--ink);"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/></svg></div>
                      <span class="inset-name">深色外观</span>
                    </div>
                    <button type="button" class="sw" id="darkSw" aria-checked="false" aria-label="深色外观"></button>
                  </div>
                </div>
                <p class="hint">资料仅存本机。卸载前请保留原件。原型只在当前页面保存演示数据。</p>
                <button class="btn-soft" id="deviceSettings">系统权限</button>
                <div class="inset-lbl">开发者 · 模拟数据</div>
                <div class="inset-card">
                  <button type="button" class="inset-row" id="openDebugBtn">
                    <div class="inset-left">
                      <div class="inset-ic" style="background:#16161A;color:#30D158;"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg></div>
                      <span class="inset-name">端侧 AI 调试平台</span>
                    </div>
                    <span class="inset-val">›</span>
                  </button>
                </div>
              </div>
            </section>
          </div>
        </div>

        <!-- Home Capture Capsules -->
        <div class="capture-dock" id="captureDock">
          <button type="button" class="fab-glass fab-icon-only" id="importAudioBtn" aria-label="导入音频"><svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg></button>
          <button class="fab-glass fab-icon-only" id="openNoteBtn" aria-label="写文字"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 20h4l11-11a2 2 0 0 0-4-4L4 16v4z"/></svg></button>
          <button type="button" class="fab-glass" id="openVisionBtn"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="3"/></svg><span>拍图</span></button>
          <button type="button" class="fab-rec" id="openRecBtn"><span class="fab-rec-dot"></span><span>录音</span></button>
        </div>

        <!-- Record-scoped questions -->
        <button type="button" class="to-bottom" id="toBottomBtn">↓ 回到底部</button>
        <div class="composer hidden" id="composer">
          <button type="button" class="att-plus-btn" id="askAttachBtn" aria-label="选择已存记录">
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M10 4v12M4 10h12"/></svg>
          </button>
          <input type="text" id="askInput" placeholder="提问，或点 + 选择记录…" />
          <button type="button" class="go-btn" id="askGoBtn" aria-label="发送或停止"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" id="askGoIc"><path d="M12 19V5"/><path d="M5 12l7-7 7 7"/></svg></button>
        </div>

        <!-- Multi-Select Capsule -->
        <div class="multi-pill" id="multiPill">
          <span style="font-size:13.5px;font-weight:600;" id="multiLabel">已选 0 条</span>
          <button type="button" class="multi-go" id="multiGoBtn">合并提问</button>
        </div>

        <!-- Scrubbable Floating 4-Tab Dock -->
        <nav class="dock-wrap" id="dockWrap" aria-label="主导航">
          <div class="dock" id="dock">
            <div class="dock-thumb" id="dockThumb"></div>
            <button type="button" class="dock-btn active" data-tab="0"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"><rect x="4" y="4" width="16" height="16" rx="4.5"/><path d="M8.5 9.5h7M8.5 14h4.5"/></svg><span>记录</span></button>
            <button type="button" class="dock-btn" data-tab="1"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.5 8.5 0 0 1-12.3 7.6L3 20.5l1.4-5.2A8.5 8.5 0 1 1 21 11.5z"/></svg><span>问答</span></button>
            <button type="button" class="dock-btn" data-tab="2"><span class="dock-dot" id="actDot"></span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M8.8 12.2l2.2 2.2 4.4-4.6"/></svg><span>行动</span></button>
            <button type="button" class="dock-btn" data-tab="3"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3h.1a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8v.1a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/></svg><span>设置</span></button>
          </div>
        </nav>
      </div>

      <!-- ===== LAYER 1: RECORDING ===== -->
      <div class="layer modal-up rec-layer" id="layerRec">
        <div class="float-bar">
          <button type="button" class="glass-btn circle dark" id="closeRecBtn" aria-label="收起录音"><svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 5l10 10M15 5L5 15"/></svg></button>
          <button class="glass-btn dark" id="recImport">导入音频</button>
        </div>
        <div class="rec-body">
          <div class="rec-clock num" id="recClock">00:00.0</div>
          <div class="rec-status" id="recStatus">点击录制</div>
          <div class="rec-wave-wrap"><canvas class="rec-wave-cv" id="recWaveCv" width="393" height="128"></canvas></div>
          <div class="rec-mark-bar">
            <button type="button" class="rec-mark-btn" id="recMarkBtn" disabled>
              <svg width="13" height="13" viewBox="0 0 20 20" fill="currentColor"><path d="M5 3.5A1.5 1.5 0 0 1 6.5 2h7A1.5 1.5 0 0 1 15 3.5V17l-5-3-5 3V3.5z"/></svg>
              <span>标记重点 · 可选</span>
            </button>
            <span class="rec-mark-cnt" id="recMarkCnt"></span>
          </div>
          <div class="rec-lyrics" id="recLyrics"></div>
          <div class="rec-deck">
            <button type="button" class="rec-deck-side" id="recDiscardBtn">放弃</button>
            <button type="button" class="rec-shutter" id="recShutter" aria-label="录制"><span class="rec-shutter-core"></span></button>
            <button type="button" class="rec-deck-side save" id="recSaveBtn" disabled>结束保存</button>
          </div>
        </div>
      </div>

      <!-- ===== LAYER 2: VISION ===== -->
      <div class="layer modal-up vision-layer" id="layerVision">
        <div class="float-bar">
          <button type="button" class="glass-btn circle dark" id="closeVisionBtn" aria-label="关闭"><svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 5l10 10M15 5L5 15"/></svg></button>
          <button type="button" class="glass-btn accent" id="saveVisionBtn">存储</button>
        </div>
        <div class="vision-stage" id="visionStage">
          <input type="file" id="visionFileInput" accept="image/*" hidden />
          <div class="photo-stage-box" id="visionPhotoBox">
            <canvas id="visionCv" width="393" height="250"></canvas>
            <div class="hotspot-layer" id="visionHotspots"></div>
          </div>
          <div class="vision-pills">
            <div class="vp-group">
              <button type="button" class="vp-btn active" data-vs="whiteboard">白板</button>
              <button type="button" class="vp-btn" data-vs="receipt">票据</button>
              <button type="button" class="vp-btn" data-vs="book">书页</button>
            </div>
            <div style="display:flex;align-items:center;gap:6px;">
              <button type="button" class="vp-import" id="visionImportBtn">
                <svg width="12" height="12" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13V4M6.5 7.5L10 4l3.5 3.5"/><path d="M4 14.5v1a1.5 1.5 0 0 0 1.5 1.5h9a1.5 1.5 0 0 0 1.5-1.5v-1"/></svg>
                <span>选图</span>
              </button>
              <button type="button" class="glass-btn circle dark" id="visionZoomBtn" aria-label="缩放" style="width:30px;height:30px;"><svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="9" cy="9" r="5.5"/><path d="M13.5 13.5L17 17M9 6.5v5M6.5 9h5" stroke-linecap="round"/></svg></button>
            </div>
          </div>
        </div>
        <div class="vision-sheet">
          <div class="seg" id="vModeSeg"><div class="seg-thumb"></div><button type="button" class="seg-btn active" data-vm="ocr">快速提字</button><button type="button" class="seg-btn" data-vm="vlm">深度理解 · 实验</button></div>
          <div id="vResBar" style="margin-top:10px;display:none;">
            <div class="seg" id="vResSeg"><div class="seg-thumb"></div><button type="button" class="seg-btn active" data-vr="768">标准清晰</button><button type="button" class="seg-btn" data-vr="1024">高清</button><button type="button" class="seg-btn" data-vr="2048">原图</button></div>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;">
            <span style="font-size:12px;color:var(--ink3);" id="vMetaLine">快速提字 · 点击原图热点框可直接操作</span>
            <div style="display:flex;gap:8px;">
              <button type="button" class="text-tool" id="vStopBtn" style="color:var(--rec);display:none;">停止</button>
              <button type="button" class="text-tool" id="vReRunBtn">重新解析</button>
            </div>
          </div>
          <div id="vTableWrap"></div>
          <div class="vision-text" id="vResultText"></div>
        </div>
      </div>

      <!-- ===== LAYER 3: DETAIL (EDGE SWIPE-BACK ENABLED) ===== -->
      <div class="layer" id="layerDetail" data-edge-back="true">
        <div class="float-bar">
          <button type="button" class="glass-btn" id="closeDetailBtn"><svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12.5 4.5L7 10l5.5 5.5"/></svg><span>记录</span></button>
          <button type="button" class="glass-btn circle" id="detailDelBtn" aria-label="删除" style="color:var(--rec);"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"/></svg></button>
        </div>
        <div class="detail-scroll" id="detailScroll"></div>
        <button type="button" class="follow-pill" id="followPill">回到正在播放</button>
        <div class="detail-dock">
          <button type="button" class="dd-btn" id="dtEditBtn">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/></svg>
            <span id="dtEditLbl">校订</span>
          </button>
          <button type="button" class="dd-btn" id="dtSumBtn">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6h13M8 12h13M8 18h9M3 6h.01M3 12h.01M3 18h.01"/></svg>
            <span id="dtSumLbl">纪要</span>
          </button>
          <button type="button" class="dd-btn primary" id="dtAskBtn">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.5 8.5 0 0 1-12.3 7.6L3 20.5l1.4-5.2A8.5 8.5 0 1 1 21 11.5z"/></svg>
            <span>问这条</span>
          </button>
        </div>
        <!-- In-Context Record Q&A Drawer (Stays inside Detail without jarring tab jump!) -->
        <div class="dt-ask-drawer" id="dtAskDrawer" role="dialog" aria-label="针对本条记录提问">
          <div class="dt-ask-hd">
            <div style="min-width:0;flex:1;">
              <div class="dt-ask-title" id="dtAskTitle">针对当前记录提问</div>
            </div>
            <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
              <button type="button" class="head-pill-btn" id="dtAskExpandBtn" style="height:27px;padding:0 9px;font-size:11.5px;">完整问答 ↗</button>
              <button type="button" class="circle-tool" id="dtAskCloseBtn" aria-label="收起" style="width:28px;height:28px;">
                <svg width="13" height="13" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 5l10 10M15 5L5 15"/></svg>
              </button>
            </div>
          </div>
          <div class="dt-ask-body" id="dtAskBody"></div>
          <div class="dt-ask-bar">
            <input type="text" class="dt-ask-input" id="dtAskInput" placeholder="围绕这条记录继续问…" />
            <button type="button" class="go-btn" id="dtAskSendBtn" style="width:34px;height:34px;" aria-label="发送">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 19V5"/><path d="M5 12l7-7 7 7"/></svg>
            </button>
          </div>
        </div>
      </div>

      <!-- ===== LAYER 4: MODELS / STORAGE ===== -->
      <div class="layer" id="layerModels" data-edge-back="true">
        <div class="float-bar">
          <button type="button" class="glass-btn" id="closeModelsBtn"><svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12.5 4.5L7 10l5.5 5.5"/></svg><span>设置</span></button>
          <span style="width:36px;"></span>
        </div>
        <div class="detail-scroll" id="modelsScroll"></div>
      </div>

      <!-- ===== LAYER 5: DEBUG STUDIO ===== -->
      <div class="layer dbg-layer" id="layerDebug" data-edge-back="true">
        <div class="float-bar">
          <button type="button" class="glass-btn dark" id="closeDbgBtn"><svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12.5 4.5L7 10l5.5 5.5"/></svg><span>返回</span></button>
          <span class="mono" style="font-size:11px;color:#30D158;background:rgba(48,209,88,0.14);padding:5px 10px;border-radius:999px;">DEBUG · LOCAL</span>
        </div>
        <div style="padding:100px 16px 6px;flex-shrink:0;">
          <div class="seg" id="dbgSeg"><div class="seg-thumb"></div><button type="button" class="seg-btn active" data-dbg="metrics">五维</button><button type="button" class="seg-btn" data-dbg="audio">语音</button><button type="button" class="seg-btn" data-dbg="vision">视觉</button><button type="button" class="seg-btn" data-dbg="hw">硬件/故障</button></div>
        </div>
        <div class="dbg-scroll" id="dbgScroll"></div>
      </div>

      <!-- Drag-to-Dismiss Bottom Sheet -->
      <div class="mask" id="mask"></div>
      <div class="sheet" id="sheet">
        <div class="sheet-drag-zone" id="sheetDragZone"><div class="sheet-bar"></div></div>
        <div class="sheet-in" id="sheetIn"></div>
      </div>

      <!-- Live Text Hotspot Popover -->
      <div class="live-popover" id="livePopover" role="dialog" aria-label="识图区域快捷操作"></div>

      <!-- Apple Frosted Context Menu (Long-Press / Right-Click Card) -->
      <div class="ctx-overlay" id="ctxOverlay" role="dialog" aria-label="记录快捷菜单">
        <div class="ctx-preview" id="ctxPreview"></div>
        <div class="ctx-menu" id="ctxMenu"></div>
      </div>

      <button class="home-bar" id="homeBar" aria-label="回到桌面"></button>
      <button id="osBack" aria-label="系统返回">‹</button>
    </div>
  </div>

  <!-- Subtle External Reviewer Rail -->
  <aside class="reviewer-rail" aria-label="原型评审工具">
    <div class="rail-head">
      <div class="rail-brand"><span class="rail-dot"></span>KeepNote</div>
      <div class="rail-sub">离线交互样本 · 刷新后重置</div>
    </div>
    <div id="reviewLinks"></div>
      <div class="rail-group">
      <button type="button" class="rail-btn" id="railThemeBtn"><span>外观</span><span id="railThemeVal">浅色</span></button>
      <button type="button" class="rail-btn" id="railResetBtn"><span>重置状态</span><span>↺</span></button>
    </div>
    <div class="rail-group">
      <div class="rail-group-lbl">端侧调试平台</div>
      <button type="button" class="rail-btn" data-jump-dbg="metrics"><span>五维监视</span><span>›</span></button>
      <button type="button" class="rail-btn" data-jump-dbg="audio"><span>语音调优</span><span>›</span></button>
      <button type="button" class="rail-btn" data-jump-dbg="vision"><span>视觉调优</span><span>›</span></button>
      <button type="button" class="rail-btn" data-jump-dbg="hw"><span>硬件与故障</span><span>›</span></button>
    </div>
    <div class="rail-group">
      <div class="rail-group-lbl">故障模拟</div>
      <div class="rail-toggle-row"><span>录音中断</span><button type="button" class="sw danger" data-fault="recInterrupt" aria-checked="false"></button></div>
      <div class="rail-toggle-row"><span>深度识图内存告警</span><button type="button" class="sw danger" data-fault="vlmTrim" aria-checked="false"></button></div>
      <div class="rail-toggle-row"><span>停止排空延迟</span><button type="button" class="sw danger" data-fault="drainDelay" aria-checked="false"></button></div>
      <div class="rail-toggle-row"><span>坏模型校验</span><button type="button" class="sw danger" data-fault="badModel" aria-checked="false"></button></div>
    </div>
  </aside>
</div>
`
);
