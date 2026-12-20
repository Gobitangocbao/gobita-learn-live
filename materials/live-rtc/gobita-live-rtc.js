/* Gobita Live Room — Native WebRTC Stage + In-Room Mic/Voice Control Engine (T-389 · Q208=B, Q209=A, Q210=A)
 * Lazy-loaded ONLY inside #/live when a real Firebase room is active (0 B added to #/home first-load bundle).
 * Dual-Transport Architecture:
 *   1. Cloudflare Realtime Serverless SFU + TURN 443 (when RTC_WORKER_URL is configured; 900 GB/mo safety cap = $0/mo).
 *   2. Zero-Config Host Star-Bridge + Mix-Minus WebAudio Bus over existing Firebase RTDB (when RTC_WORKER_URL is empty).
 * Preserves 100% of YouTube Live + Google Meet as 1-click "Dự phòng" backup.
 */
(function () {
  'use strict';
  if (typeof window === 'undefined' || window.GobitaLiveRTC) return;

  var STUN_FALLBACK = [{ urls: 'stun:stun.cloudflare.com:3478' }];
  // T-637 (Q211 = A): Screen Share NEVER offers 270p (scaleResolutionDownBy: 4) — single full-1080p layer + maintain-resolution so text stays razor-sharp!
  var SCREEN_ENCODINGS = [
    { maxBitrate: 3000000, maxFramerate: 15, scaleResolutionDownBy: 1 }
  ];
  var CAM_SIMULCAST_ENCODINGS = [
    { rid: 'q', scaleResolutionDownBy: 4, maxBitrate: 180000 },
    { rid: 'h', scaleResolutionDownBy: 2, maxBitrate: 550000 },
    { rid: 'f', scaleResolutionDownBy: 1, maxBitrate: 1200000 }
  ];
  var _fM = "'Montserrat',Arial,sans-serif";
  var _bD = '1px solid #D9CDBC';
  var _bE = '1px solid #E3D8C8';
  var _bG = '1px solid #C9A24E';

  function nowMs() { return Date.now(); }

  async function lockScreenSenderSharp1080p(sender) {
    if (!sender || typeof sender.getParameters !== 'function' || typeof sender.setParameters !== 'function') return;
    try {
      var p = sender.getParameters() || {};
      p.degradationPreference = 'maintain-resolution';
      var curEnc = Array.isArray(p.encodings) && p.encodings.length ? p.encodings[0] : {};
      var nextEnc = Object.assign({}, curEnc, {
        active: true,
        maxBitrate: 3000000,
        maxFramerate: 15,
        scaleResolutionDownBy: 1
      });
      p.encodings = [nextEnc];
      await sender.setParameters(p);
    } catch (_) {}
  }

  function canCaptureDisplayScreen() {
    return !!(typeof window.__gbTestCreateDisplayStream === 'function'
      || (typeof navigator !== 'undefined' && navigator.mediaDevices && typeof navigator.mediaDevices.getDisplayMedia === 'function'));
  }

  function formatMmSs(totalSec) {
    var s = Math.max(0, Math.floor(Number(totalSec) || 0));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
  }

  function pickRecorderMime() {
    if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
      return { mime: '', ext: 'webm' };
    }
    var cands = [
      { mime: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', ext: 'mp4' },
      { mime: 'video/mp4;codecs=avc1,mp4a.40.2', ext: 'mp4' },
      { mime: 'video/mp4', ext: 'mp4' },
      { mime: 'video/webm;codecs=vp9,opus', ext: 'webm' },
      { mime: 'video/webm;codecs=vp8,opus', ext: 'webm' },
      { mime: 'video/webm', ext: 'webm' }
    ];
    for (var i = 0; i < cands.length; i++) {
      try { if (MediaRecorder.isTypeSupported(cands[i].mime)) return cands[i]; } catch (_) {}
    }
    return { mime: '', ext: 'webm' };
  }

  function createIdleVideoTrack() {
    try {
      var cv = document.createElement('canvas');
      cv.width = 16;
      cv.height = 9;
      var ctx = cv.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#3A2C22';
        ctx.fillRect(0, 0, 16, 9);
      }
      var st = cv.captureStream ? cv.captureStream(1) : null;
      var tr = st && st.getVideoTracks()[0];
      if (tr) {
        tr.enabled = false;
        return { canvas: cv, stream: st, track: tr };
      }
    } catch (_) {}
    return null;
  }

  function createSilentAudioTrack(audioCtx) {
    try {
      var ctx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      gain.gain.value = 0;
      var dst = ctx.createMediaStreamDestination();
      osc.connect(gain);
      gain.connect(dst);
      osc.start();
      var tr = dst.stream.getAudioTracks()[0];
      if (tr) tr.enabled = true;
      return { ctx: ctx, osc: osc, gain: gain, dest: dst, track: tr };
    } catch (_) {}
    return null;
  }

  function waitIceComplete(pc, timeoutMs) {
    if (!pc || pc.iceGatheringState === 'complete') return Promise.resolve();
    return new Promise(function (resolve) {
      var done = false;
      var minTimer = null;
      var maxTimer = null;
      var hasCand = function () {
        try { return !!(pc.localDescription && String(pc.localDescription.sdp || '').indexOf('a=candidate:') >= 0); } catch (_) { return false; }
      };
      var finish = function () {
        if (done) return;
        done = true;
        clearTimeout(minTimer);
        clearTimeout(maxTimer);
        try { pc.removeEventListener('icegatheringstatechange', onChg); } catch (_) {}
        try { pc.removeEventListener('icecandidate', onCand); } catch (_) {}
        resolve();
      };
      var onChg = function () {
        if (pc.iceGatheringState === 'complete') finish();
      };
      var onCand = function (ev) {
        if (!ev || !ev.candidate) { finish(); return; }
        if (!minTimer) minTimer = setTimeout(finish, timeoutMs || 420);
      };
      try { pc.addEventListener('icegatheringstatechange', onChg); } catch (_) {}
      try { pc.addEventListener('icecandidate', onCand); } catch (_) {}
      if (hasCand()) minTimer = setTimeout(finish, timeoutMs || 420);
      maxTimer = setTimeout(finish, Math.max(timeoutMs || 420, 2200));
    });
  }

  function isEditableTarget(el) {
    if (!el || typeof el !== 'object') return false;
    var tag = String(el.tagName || '').toUpperCase();
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON' || tag === 'A') return true;
    if (el.isContentEditable) return true;
    try {
      if (typeof el.closest === 'function' && el.closest('input,textarea,select,[contenteditable="true"]')) return true;
    } catch (_) {}
    return false;
  }

  function getSt(app) {
    if (!app._gbRtcState) {
      app._gbRtcState = {
        code: '',
        mode: '',
        myUid: '',
        busy: '',
        notice: null,
        myMicOn: false,
        myCamOn: false,
        myBlurOn: false,
        pttHolding: false,
        handVoice: false,
        myScreenOn: false,
        handScreen: false,
        lastScreenApproveAt: 0,
        screenBannerOpen: false,
        laserModeOn: false,
        hostPreviewExpanded: false,
        stuPointerModeOn: false,
        lastStuPtrPushAt: 0,
        stuPtrSeq: 0,
        recResultModalOpen: false,
        pipWindow: null,
        laserCanvasEl: null,
        hostLaserCanvasEl: null,
        laserAnimTimer: null,
        lastLaserPushAt: 0,
        laserSeq: 0,
        simulcastLayers: ['f', 'h', 'q'],
        iceRestartCount: 0,
        hiccupDetected: false,
        hiccupTimer: null,
        recActive: false,
        recStartedAt: 0,
        recElapsedSec: 0,
        recTickTimer: null,
        recFlushTimer: null,
        hostSessionBooted: false,
        hostRtcShadow: null,
        _cleanedStaleHostMeta: false,
        recorder: null,
        recMime: '',
        recExt: 'mp4',
        recCanvas: null,
        recStageVid: null,
        recPipVid: null,
        recWorker: null,
        recWorkerUrl: '',
        recFallbackTimer: null,
        recWorkerClockUsed: false,
        recKeepAliveOsc: null,
        recKeepAliveGain: null,
        recPeakMixedSources: 0,
        opfsFileHandle: null,
        opfsFileName: '',
        opfsBytesWritten: 0,
        opfsChunkCount: 0,
        opfsQueue: Promise.resolve(),
        memRecChunks: [],
        lastRecBlob: null,
        lastRecUrl: '',
        lastRecFileName: '',
        lastRecMime: '',
        lastRecBytes: 0,
        lastRecMixedSources: 0,
        recUploadingR2: false,
        recCloudUrl: '',
        r2Configured: null,
        recoverCandidate: null,
        consentDismissedAt: 0,
        toolsModalOpen: false,
        recStartBannerDismissed: false,
        autoRecOnStart: (function () { try { return localStorage.getItem('gobita_rtc_auto_rec') === '1'; } catch (_) { return false; } })(),
        speakerMuted: false,
        autoplayBlocked: false,
        hostPreviewOpen: false,
        micLevel: 0,
        speaking: false,
        lastMuteAllSeq: -1,
        lastForceMuteAt: 0,
        lastInviteAt: 0,
        inviteBannerOpen: false,
        iceServers: STUN_FALLBACK.slice(),
        rtcEpoch: 0,
        iceInitDone: false,
        iceInitPromise: null,
        transport: 'p2p',
        sfuSessionId: '',
        sfuPc: null,
        sfuBusy: false,
        sfuPending: false,
        sfuPubSeq: 0,
        sfuPublished: {},
        sfuSubscribed: {},
        sfuMidRole: {},
        sfuTrackMeta: {},
        sfuAudioEls: {},
        sfuVideoStreams: {},
        stageFrameReady: false,
        audioCtx: null,
        silentAudio: null,
        idleScreen: null,
        idleCam: null,
        micStream: null,
        micTrack: null,
        micSourceNode: null,
        micAnalyser: null,
        meterTimer: null,
        screenStream: null,
        screenTrack: null,
        tabAudioTrack: null,
        tabAudioSourceNode: null,
        camRawStream: null,
        camRawVideo: null,
        camBlurCanvas: null,
        camBlurTimer: null,
        camOutStream: null,
        camOutTrack: null,
        hostMasterDest: null,
        hostSpeakerDest: null,
        hostPeers: {},
        learnerPc: null,
        learnerAppliedRev: 0,
        learnerNegotiating: false,
        remoteStageStream: null,
        remotePipStream: null,
        remoteAudioStream: null,
        stageVideoEl: null,
        pipVideoEl: null,
        hostPreviewEl: null,
        remoteAudioEl: null,
        keyHandlersBound: false,
        onKeyDown: null,
        onKeyUp: null,
        onWinBlur: null,
        usageTimer: null,
        lastBytesRx: 0,
        overCapFallback: false,
        myPushTimer: null
      };
    }
    return app._gbRtcState;
  }

  function refreshUi(app) {
    try { if (app && typeof app.forceUpdate === 'function') app.forceUpdate(); } catch (_) {}
  }

  function setNotice(app, text, kind) {
    var st = getSt(app);
    st.notice = text ? { text: String(text), kind: kind || 'info', at: nowMs() } : null;
    refreshUi(app);
  }

  function canLearnerRequestScreen(rtc) {
    return !!(rtc && rtc.allowStuScreen !== false);
  }

  function cleanupSfuAudioEntry(st, key) {
    if (!st || !st.sfuAudioEls || !st.sfuAudioEls[key]) return;
    var it = st.sfuAudioEls[key];
    delete st.sfuAudioEls[key];
    if (it.recGain) { try { it.recGain.disconnect(); } catch (_) {} }
    if (it.recSrc) { try { it.recSrc.disconnect(); } catch (_) {} }
    if (it.el) {
      try { it.el.pause(); } catch (_) {}
      try { it.el.srcObject = null; } catch (_) {}
      try { if (it.el.parentNode) it.el.parentNode.removeChild(it.el); } catch (_) {}
    }
  }

  function cleanupAllSfuAudio(st) {
    if (!st || !st.sfuAudioEls) return;
    Object.keys(st.sfuAudioEls).forEach(function (k) { cleanupSfuAudioEntry(st, k); });
    st.sfuAudioEls = {};
  }

  function unlockAudioPlayback(app) {
    var st = getSt(app);
    ensureAudioGraph(app);
    if (st.audioCtx && st.audioCtx.state === 'suspended') {
      try { st.audioCtx.resume().catch(function () {}); } catch (_) {}
    }
    if (st.remoteAudioEl && !st.speakerMuted) {
      try { st.remoteAudioEl.play().catch(function () {}); } catch (_) {}
    }
    Object.keys(st.sfuAudioEls || {}).forEach(function (k) {
      var it = st.sfuAudioEls[k];
      if (it && it.el && !it.el.muted) {
        try {
          it.el.play().then(function () {
            if (st.autoplayBlocked) { st.autoplayBlocked = false; refreshUi(app); }
          }).catch(function () {});
        } catch (_) {}
      }
    });
  }

  function syncSfuAudioSinks(app) {
    var st = getSt(app);
    var rtc = currentRtcMeta(app);
    var stObj = (app && app.state && app.state.rtStudentsData) || {};
    var keys = Object.keys(st.sfuAudioEls || {});
    if (!keys.length) return;
    keys.forEach(function (k) {
      var it = st.sfuAudioEls[k];
      if (!it || !it.el) return;
      var allowed = true;
      if (it.uid && it.uid === st.myUid) {
        allowed = false;
      } else if (rtc && it.uid && it.uid === rtc.hostUid) {
        allowed = rtc.hostMicOn !== false;
      } else if (st.mode === 'host' && it.uid) {
        var sr = (stObj[it.uid] && stObj[it.uid].rtc) || {};
        allowed = !!sr.micOn && !isLearnerForceMuted(app, it.uid);
      } else if (it.uid && rtc && rtc.sfuTracks) {
        var loc = rtc.sfuTracks[it.uid];
        allowed = !!(loc && loc.audio);
      }
      var shouldMute = !!st.speakerMuted || !allowed;
      if (it.el.muted !== shouldMute) it.el.muted = shouldMute;
      if (it.recGain) it.recGain.gain.value = allowed ? 1 : 0;
      if (!shouldMute && it.el.paused) {
        try {
          it.el.play().then(function () {
            if (st.autoplayBlocked) { st.autoplayBlocked = false; refreshUi(app); }
          }).catch(function () {
            if (!st.autoplayBlocked) { st.autoplayBlocked = true; refreshUi(app); }
          });
        } catch (_) {}
      }
    });
  }

  function ensureAudioGraph(app) {
    var st = getSt(app);
    if (!st.audioCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        try { st.audioCtx = new AC(); } catch (_) {}
      }
    }
    if (st.audioCtx && st.audioCtx.state === 'suspended') {
      try { st.audioCtx.resume().catch(function () {}); } catch (_) {}
    }
    if (st.audioCtx && !st.silentAudio) {
      st.silentAudio = createSilentAudioTrack(st.audioCtx);
    }
    if (st.audioCtx && st.mode === 'host' && !st.hostMasterDest) {
      st.hostMasterDest = st.audioCtx.createMediaStreamDestination();
      st.hostSpeakerDest = st.audioCtx.createMediaStreamDestination();
    }
    if (!st.idleScreen) st.idleScreen = createIdleVideoTrack();
    if (!st.idleCam) st.idleCam = createIdleVideoTrack();
    return st.audioCtx;
  }

  function workerUrlOf(app) {
    var w = '';
    try {
      if (typeof window.__gbRtcWorkerUrl === 'string' && window.__gbRtcWorkerUrl.trim()) {
        w = window.__gbRtcWorkerUrl.trim();
      } else if (app && typeof app.getRtcWorkerUrl === 'function') {
        w = String(app.getRtcWorkerUrl() || '').trim();
      }
    } catch (_) {}
    return w.replace(/\/+$/, '');
  }

  async function callWorker(app, method, path, body) {
    var base = workerUrlOf(app);
    if (!base) return null;
    var r = app.state && app.state.rt;
    var sess = String((app.state && app.state.cloudSession) || '');
    var headers = {
      'Content-Type': 'application/json',
      'X-Gobita-Session': sess,
      'X-Gobita-Room': (r && r.code) || ''
    };
    var init = { method: method, headers: headers };
    if (body !== undefined && method !== 'GET') init.body = JSON.stringify(body);
    var res = await fetch(base + path, init);
    var data = await res.json().catch(function () { return null; });
    return { status: res.status, ok: res.ok && !!(data && data.ok !== false), data: data || {} };
  }

  async function initIceAndTransport(app) {
    var st = getSt(app);
    var base = workerUrlOf(app);
    if (!base) {
      st.transport = 'p2p';
      st.iceServers = STUN_FALLBACK.slice();
      return;
    }
    try {
      var pair = await Promise.all([
        callWorker(app, 'GET', '/health').catch(function () { return null; }),
        callWorker(app, 'POST', '/ice', {}).catch(function () { return null; })
      ]);
      var sfuTest = pair[0];
      var iceRes = pair[1];
      if (sfuTest && sfuTest.data && typeof sfuTest.data.r2Configured === 'boolean') {
        st.r2Configured = sfuTest.data.r2Configured;
      }
      if (iceRes && iceRes.status === 429 && iceRes.data && iceRes.data.error === 'monthly_cap_reached') {
        st.overCapFallback = true;
        st.transport = 'p2p';
        var en = app.state.lang === 'en';
        setNotice(app, en
          ? 'Cloudflare free 900 GB safety cap reached for this month ($0 protected) — running on direct bridge or tap Backup to use YouTube/Meet.'
          : 'Đã chạm khóa an toàn 900 GB/tháng miễn phí ($0 phát sinh phí) — đang dùng cầu nối dự phòng hoặc bấm Chuyển sang Dự phòng Meet / YouTube.', 'warn');
        return;
      }
      if (iceRes && iceRes.ok && Array.isArray(iceRes.data.iceServers)) {
        st.iceServers = iceRes.data.iceServers;
        st.transport = (sfuTest && sfuTest.data && sfuTest.data.sfuConfigured) ? 'sfu' : 'p2p';
        startUsageHeartbeat(app);
        return;
      }
    } catch (_) {}
    st.transport = 'p2p';
    st.iceServers = STUN_FALLBACK.slice();
  }

  function ensureIceReady(app) {
    var st = getSt(app);
    if (st.iceInitDone) return Promise.resolve();
    if (st.iceInitPromise) return st.iceInitPromise;
    st.iceInitPromise = initIceAndTransport(app).then(function () {
      st.iceInitDone = true;
    }).catch(function () {}).then(function () {
      st.iceInitPromise = null;
    });
    return st.iceInitPromise;
  }

  function startUsageHeartbeat(app) {
    var st = getSt(app);
    clearInterval(st.usageTimer);
    if (!workerUrlOf(app)) return;
    st.usageTimer = setInterval(function () {
      collectAndSendBytesDelta(app).catch(function () {});
    }, 30000);
  }

  async function collectAndSendBytesDelta(app) {
    var st = getSt(app);
    if (!workerUrlOf(app)) return;
    var pcs = [];
    if (st.sfuPc) pcs.push(st.sfuPc);
    if (st.learnerPc) pcs.push(st.learnerPc);
    Object.keys(st.hostPeers || {}).forEach(function (u) {
      if (st.hostPeers[u] && st.hostPeers[u].pc) pcs.push(st.hostPeers[u].pc);
    });
    if (!pcs.length) return;
    var totalRx = 0;
    for (var i = 0; i < pcs.length; i++) {
      try {
        var stats = await pcs[i].getStats();
        stats.forEach(function (rep) {
          if (rep && rep.type === 'inbound-rtp' && typeof rep.bytesReceived === 'number') {
            totalRx += rep.bytesReceived;
          }
        });
      } catch (_) {}
    }
    var delta = Math.max(0, totalRx - (st.lastBytesRx || 0));
    st.lastBytesRx = totalRx;
    if (delta > 0) {
      await callWorker(app, 'POST', '/usage/heartbeat', { deltaBytes: delta });
    }
  }

  function startMicMeter(app) {
    var st = getSt(app);
    clearInterval(st.meterTimer);
    if (!st.micStream || !st.audioCtx) return;
    try {
      if (st.micSourceNode) { try { st.micSourceNode.disconnect(); } catch (_) {} }
      st.micSourceNode = st.audioCtx.createMediaStreamSource(st.micStream);
      st.micAnalyser = st.audioCtx.createAnalyser();
      st.micAnalyser.fftSize = 256;
      st.micSourceNode.connect(st.micAnalyser);
      rebuildHostAudioRouting(app);
      var buf = new Uint8Array(st.micAnalyser.frequencyBinCount);
      st.meterTimer = setInterval(function () {
        if (!st.micAnalyser || !st.myMicOn || !st.micTrack || !st.micTrack.enabled) {
          if (st.micLevel !== 0 || st.speaking) {
            st.micLevel = 0;
            st.speaking = false;
            refreshUi(app);
          }
          return;
        }
        st.micAnalyser.getByteTimeDomainData(buf);
        var sumSq = 0;
        for (var i = 0; i < buf.length; i++) {
          var v = (buf[i] - 128) / 128;
          sumSq += v * v;
        }
        var rms = Math.sqrt(sumSq / buf.length);
        var lvl = Math.min(100, Math.round(rms * 340));
        var spk = lvl >= 7;
        if (Math.abs(lvl - st.micLevel) >= 5 || spk !== st.speaking) {
          var spkChanged = spk !== st.speaking;
          st.micLevel = lvl;
          st.speaking = spk;
          if (spkChanged && st.mode === 'learner') scheduleLearnerRtcPush(app);
          refreshUi(app);
        }
      }, 180);
    } catch (_) {}
  }

  async function acquireMic(app) {
    var st = getSt(app);
    ensureAudioGraph(app);
    if (st.micTrack && st.micTrack.readyState === 'live') return st.micTrack;
    if (typeof window.__gbTestCreateMicStream === 'function') {
      st.micStream = await window.__gbTestCreateMicStream(st.mode);
    } else {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('no_gum');
      }
      st.micStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          channelCount: 1
        },
        video: false
      });
    }
    st.micTrack = st.micStream.getAudioTracks()[0] || null;
    if (st.micTrack) {
      st.micTrack.enabled = !!st.myMicOn;
      startMicMeter(app);
    }
    return st.micTrack;
  }

  async function acquireDisplayScreen(app) {
    var st = getSt(app);
    ensureAudioGraph(app);
    stopScreenCapture(app, true);
    var stream = null;
    if (typeof window.__gbTestCreateDisplayStream === 'function') {
      stream = await window.__gbTestCreateDisplayStream(st.mode);
    } else {
      if (!navigator.mediaDevices || typeof navigator.mediaDevices.getDisplayMedia !== 'function') {
        throw new Error('mobile_no_display_media');
      }
      stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          width: { ideal: 1920, max: 1920 },
          height: { ideal: 1080, max: 1080 },
          frameRate: { ideal: 15, max: 24 }
        },
        audio: true
      });
    }
    st.screenStream = stream;
    st.screenTrack = stream.getVideoTracks()[0] || null;
    st.tabAudioTrack = stream.getAudioTracks()[0] || null;
    if (st.screenTrack) {
      try { if ('contentHint' in st.screenTrack) st.screenTrack.contentHint = 'detail'; } catch (_) {}
      st.screenTrack.addEventListener('ended', function () {
        if (st.mode === 'host') stopHostScreenOnly(app);
        else learnerStopScreen(app, false);
      });
    }
    if (st.tabAudioTrack && st.audioCtx) {
      try {
        st.tabAudioSourceNode = st.audioCtx.createMediaStreamSource(new MediaStream([st.tabAudioTrack]));
      } catch (_) {}
    }
    rebuildHostAudioRouting(app);
    syncAllVideoSenders(app);
    bindMediaElements(app);
    if (st.transport === 'sfu' && !st.busy) syncSfuSession(app).catch(function () {});
    return st.screenTrack;
  }

  function stopScreenCapture(app, silent) {
    var st = getSt(app);
    if (st.tabAudioSourceNode) {
      try { st.tabAudioSourceNode.disconnect(); } catch (_) {}
      st.tabAudioSourceNode = null;
    }
    if (st.screenStream) {
      try { st.screenStream.getTracks().forEach(function (t) { t.stop(); }); } catch (_) {}
    }
    st.screenStream = null;
    st.screenTrack = null;
    st.tabAudioTrack = null;
    if (!silent) {
      rebuildHostAudioRouting(app);
      syncAllVideoSenders(app);
      bindMediaElements(app);
      if (st.transport === 'sfu') syncSfuSession(app).catch(function () {});
    }
  }

  async function toggleLocalCamera(app) {
    var st = getSt(app);
    var en = app.state.lang === 'en';
    if (st.myCamOn) {
      stopLocalCamera(app);
      if (st.mode === 'host') await patchHostRtcMeta(app, { hostCamOn: false });
      else scheduleLearnerRtcPush(app);
      if (st.transport === 'sfu') syncSfuSession(app).catch(function () {});
      refreshUi(app);
      return;
    }
    try {
      ensureAudioGraph(app);
      var raw = null;
      if (typeof window.__gbTestCreateCamStream === 'function') {
        raw = await window.__gbTestCreateCamStream(st.mode);
      } else {
        raw = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 320, max: 480 }, height: { ideal: 240, max: 360 }, frameRate: { ideal: 15, max: 20 } },
          audio: false
        });
      }
      st.camRawStream = raw;
      st.myCamOn = true;
      buildCamOutputPipeline(app);
      syncAllVideoSenders(app);
      bindMediaElements(app);
      if (st.mode === 'host') await patchHostRtcMeta(app, { hostCamOn: true, hostBlurOn: !!st.myBlurOn });
      else scheduleLearnerRtcPush(app);
      if (st.transport === 'sfu') syncSfuSession(app).catch(function () {});
      refreshUi(app);
    } catch (_) {
      setNotice(app, en
        ? 'Camera permission denied — please allow Camera in the browser address bar.'
        : 'Chưa mở được Camera — hãy cho phép quyền Máy ảnh trên thanh địa chỉ trình duyệt.', 'warn');
    }
  }

  function buildCamOutputPipeline(app) {
    var st = getSt(app);
    clearInterval(st.camBlurTimer);
    st.camBlurTimer = null;
    if (!st.camRawStream || !st.myCamOn) {
      st.camOutStream = null;
      st.camOutTrack = null;
      return;
    }
    if (!st.myBlurOn) {
      st.camOutStream = st.camRawStream;
      st.camOutTrack = st.camRawStream.getVideoTracks()[0] || null;
      return;
    }
    try {
      var vid = st.camRawVideo || document.createElement('video');
      vid.muted = true;
      vid.playsInline = true;
      vid.autoplay = true;
      vid.srcObject = st.camRawStream;
      vid.play().catch(function () {});
      st.camRawVideo = vid;
      var cv = st.camBlurCanvas || document.createElement('canvas');
      cv.width = 320;
      cv.height = 240;
      st.camBlurCanvas = cv;
      var ctx = cv.getContext('2d');
      var drawFrame = function () {
        if (!ctx || !st.myCamOn || !st.camRawVideo) return;
        try {
          ctx.save();
          ctx.filter = 'blur(12px)';
          ctx.drawImage(st.camRawVideo, -12, -12, 344, 264);
          ctx.restore();
          ctx.save();
          ctx.beginPath();
          ctx.ellipse(160, 124, 92, 104, 0, 0, Math.PI * 2);
          ctx.clip();
          ctx.drawImage(st.camRawVideo, 0, 0, 320, 240);
          ctx.restore();
        } catch (_) {}
      };
      drawFrame();
      st.camBlurTimer = setInterval(drawFrame, 66);
      st.camOutStream = cv.captureStream ? cv.captureStream(15) : st.camRawStream;
      st.camOutTrack = st.camOutStream.getVideoTracks()[0] || st.camRawStream.getVideoTracks()[0] || null;
    } catch (_) {
      st.camOutStream = st.camRawStream;
      st.camOutTrack = st.camRawStream.getVideoTracks()[0] || null;
    }
  }

  function stopLocalCamera(app) {
    var st = getSt(app);
    clearInterval(st.camBlurTimer);
    st.camBlurTimer = null;
    if (st.camRawVideo) {
      try { st.camRawVideo.srcObject = null; } catch (_) {}
      st.camRawVideo = null;
    }
    if (st.camRawStream) {
      try { st.camRawStream.getTracks().forEach(function (t) { t.stop(); }); } catch (_) {}
    }
    st.camRawStream = null;
    st.camOutStream = null;
    st.camOutTrack = null;
    st.myCamOn = false;
    syncAllVideoSenders(app);
    bindMediaElements(app);
  }

  async function toggleCamBlur(app) {
    var st = getSt(app);
    st.myBlurOn = !st.myBlurOn;
    if (st.myCamOn) {
      buildCamOutputPipeline(app);
      syncAllVideoSenders(app);
      bindMediaElements(app);
    }
    if (st.mode === 'host') await patchHostRtcMeta(app, { hostBlurOn: st.myBlurOn });
    if (st.transport === 'sfu') syncSfuSession(app).catch(function () {});
    refreshUi(app);
  }

  function currentRtcMeta(app) {
    var m = (app && app.state && app.state.rtMetaData) || {};
    var raw = (m.rtc && typeof m.rtc === 'object') ? m.rtc : null;
    var st = app && app._gbRtcState;
    if (st && st.mode === 'host' && st.hostSessionBooted && st.hostRtcShadow) {
      return raw ? Object.assign({}, raw, st.hostRtcShadow) : st.hostRtcShadow;
    }
    return raw;
  }

  async function patchHostRtcMeta(app, partial, expectedEpoch) {
    var st = getSt(app);
    if (expectedEpoch !== undefined && st.rtcEpoch !== expectedEpoch) return;
    var r = app.state && app.state.rt;
    if (!r || r.mode !== 'host' || app.rtEnded()) return;
    var cur = Object.assign({}, currentRtcMeta(app) || {}, st.hostRtcShadow || {});
    var next = Object.assign({}, cur, partial, { updatedAt: nowMs() });
    if (st.hostSessionBooted) st.hostRtcShadow = next;
    app._rtMetaWriteSeq = (app._rtMetaWriteSeq || 0) + 1;
    app.setState(function (prev) {
      if (expectedEpoch !== undefined && getSt(app).rtcEpoch !== expectedEpoch) return {};
      var m0 = prev.rtMetaData || {};
      return { rtMetaData: Object.assign({}, m0, { rtc: next }) };
    });
    if (expectedEpoch !== undefined && st.rtcEpoch !== expectedEpoch) return;
    if (st.busy === 'stage' || st.busy === 'voice') return;
    await app.rtReq('PATCH', 'rooms/' + r.code + '/meta', { rtc: next }).catch(function () {});
  }

  function isLearnerForceMuted(app, uid) {
    var rtc = currentRtcMeta(app);
    if (!rtc) return false;
    if (rtc.mutedUids && rtc.mutedUids[uid]) {
      var stObj = (app.state && app.state.rtStudentsData) || {};
      var stuRtc = (stObj[uid] && stObj[uid].rtc) || {};
      if (!stuRtc.unmutedAt || Number(rtc.mutedUids[uid]) >= Number(stuRtc.unmutedAt)) return true;
    }
    if (rtc.voiceMode === 'hand' && !(rtc.invitedUids && rtc.invitedUids[uid])) return true;
    return false;
  }

  /* Rebuild Host Mix-Minus WebAudio Graph:
   * - Host hears all active unmuted learners via st.hostSpeakerDest.
   * - Each learner peer U hears: Host Mic (if myMicOn) + Tab Audio + all OTHER unmuted learners != U (0% self-echo!).
   * - Master recording bus st.hostMasterDest receives: Host Mic + Tab Audio + ALL unmuted learners (ready for 2-way MP4 recorder!).
   */
  function rebuildHostAudioRouting(app) {
    var st = getSt(app);
    if (st.mode !== 'host' || !st.audioCtx) return;
    ensureAudioGraph(app);
    var peers = st.hostPeers || {};
    var peerUids = Object.keys(peers);

    if (st.micSourceNode) {
      try { st.micSourceNode.disconnect(); } catch (_) {}
      if (st.micAnalyser) {
        try { st.micSourceNode.connect(st.micAnalyser); } catch (_) {}
      }
      if (st.myMicOn && st.micTrack && st.micTrack.enabled) {
        if (st.hostMasterDest) { try { st.micSourceNode.connect(st.hostMasterDest); } catch (_) {} }
        peerUids.forEach(function (u) {
          if (peers[u] && peers[u].mixDest) {
            try { st.micSourceNode.connect(peers[u].mixDest); } catch (_) {}
          }
        });
      }
    }

    if (st.tabAudioSourceNode) {
      try { st.tabAudioSourceNode.disconnect(); } catch (_) {}
      if (st.hostMasterDest) { try { st.tabAudioSourceNode.connect(st.hostMasterDest); } catch (_) {} }
      peerUids.forEach(function (u) {
        if (peers[u] && peers[u].mixDest) {
          try { st.tabAudioSourceNode.connect(peers[u].mixDest); } catch (_) {}
        }
      });
    }

    var stObj = (app.state && app.state.rtStudentsData) || {};
    peerUids.forEach(function (srcUid) {
      var p = peers[srcUid];
      if (!p || !p.remoteAudioSource || !p.remoteGain) return;
      try { p.remoteGain.disconnect(); } catch (_) {}
      var stuRtc = (stObj[srcUid] && stObj[srcUid].rtc) || {};
      var allowed = !!stuRtc.micOn && !isLearnerForceMuted(app, srcUid);
      p.remoteGain.gain.value = allowed ? 1 : 0;
      if (allowed) {
        if (st.hostSpeakerDest) { try { p.remoteGain.connect(st.hostSpeakerDest); } catch (_) {} }
        if (st.hostMasterDest) { try { p.remoteGain.connect(st.hostMasterDest); } catch (_) {} }
        peerUids.forEach(function (dstUid) {
          if (dstUid !== srcUid && peers[dstUid] && peers[dstUid].mixDest) {
            try { p.remoteGain.connect(peers[dstUid].mixDest); } catch (_) {}
          }
        });
      }
    });

    syncSfuAudioSinks(app);
    if (st.transport !== 'sfu' && st.hostSpeakerDest) {
      st.remoteAudioStream = st.hostSpeakerDest.stream;
      bindMediaElements(app);
    }
  }

  function activeHostStageVideoTrack(app) {
    var st = getSt(app);
    var rtc = currentRtcMeta(app);
    if (rtc && rtc.presenterUid && rtc.presenterUid !== st.myUid) {
      var presPeer = st.hostPeers && st.hostPeers[rtc.presenterUid];
      if (presPeer && presPeer.remoteStageTrack && presPeer.remoteStageTrack.readyState === 'live') {
        return presPeer.remoteStageTrack;
      }
    }
    if (st.screenTrack && st.screenTrack.readyState === 'live') return st.screenTrack;
    return (st.idleScreen && st.idleScreen.track) || null;
  }

  function activeHostCamVideoTrack(app) {
    var st = getSt(app);
    if (st.myCamOn && st.camOutTrack && st.camOutTrack.readyState === 'live') return st.camOutTrack;
    return (st.idleCam && st.idleCam.track) || null;
  }

  function syncAllVideoSenders(app) {
    var st = getSt(app);
    if (st.mode === 'host') {
      var rtc = currentRtcMeta(app) || {};
      var presUid = (rtc.presenterUid && rtc.presenterUid !== st.myUid) ? String(rtc.presenterUid) : '';
      var stgTrack = activeHostStageVideoTrack(app);
      var idleStg = (st.idleScreen && st.idleScreen.track) || null;
      var camTrack = activeHostCamVideoTrack(app);
      Object.keys(st.hostPeers || {}).forEach(function (u) {
        var p = st.hostPeers[u];
        if (!p) return;
        var targetStage = (presUid && u === presUid) ? (idleStg || stgTrack) : stgTrack;
        if (p.stageSender && targetStage) {
          try {
            p.stageSender.replaceTrack(targetStage).then(function () {
              lockScreenSenderSharp1080p(p.stageSender);
            }).catch(function () {});
          } catch (_) {}
        }
        if (p.camSender && camTrack) {
          try { p.camSender.replaceTrack(camTrack).catch(function () {}); } catch (_) {}
        }
      });
    } else if (st.learnerPc) {
      var trs = st.learnerPc.getTransceivers ? st.learnerPc.getTransceivers() : [];
      var aTrack = (st.myMicOn && st.micTrack && st.micTrack.readyState === 'live')
        ? st.micTrack
        : (st.silentAudio && st.silentAudio.track);
      var sTrack = (st.myScreenOn && st.screenTrack && st.screenTrack.readyState === 'live')
        ? st.screenTrack
        : (st.idleScreen && st.idleScreen.track);
      var cTrack = (st.myCamOn && st.camOutTrack && st.camOutTrack.readyState === 'live')
        ? st.camOutTrack
        : (st.idleCam && st.idleCam.track);
      if (trs[0] && trs[0].sender && aTrack) {
        try { trs[0].sender.replaceTrack(aTrack).catch(function () {}); } catch (_) {}
      }
      if (trs[1] && trs[1].sender && sTrack) {
        try {
          trs[1].sender.replaceTrack(sTrack).then(function () {
            if (st.myScreenOn) lockScreenSenderSharp1080p(trs[1].sender);
          }).catch(function () {});
        } catch (_) {}
      }
      if (trs[2] && trs[2].sender && cTrack) {
        try { trs[2].sender.replaceTrack(cTrack).catch(function () {}); } catch (_) {}
      }
    }
    // Keep warm SFU RTP senders immediately synced via replaceTrack (< 20 ms)
    if (st.sfuPc && st.sfuPublished) {
      var sfuAud = (st.myMicOn && st.micTrack && st.micTrack.readyState === 'live')
        ? st.micTrack
        : (st.silentAudio && st.silentAudio.track);
      if (st.sfuPublished.audio && st.sfuPublished.audio.sender && sfuAud && st.sfuPublished.audio.sender.track !== sfuAud) {
        try { st.sfuPublished.audio.sender.replaceTrack(sfuAud).catch(function () {}); } catch (_) {}
      }
      var sfuScr = (st.screenTrack && st.screenTrack.readyState === 'live') ? st.screenTrack : null;
      if (st.sfuPublished.screen && st.sfuPublished.screen.sender && sfuScr && st.sfuPublished.screen.sender.track !== sfuScr) {
        try {
          st.sfuPublished.screen.sender.replaceTrack(sfuScr).then(function () {
            lockScreenSenderSharp1080p(st.sfuPublished.screen.sender);
          }).catch(function () {});
        } catch (_) {}
      }
      var sfuCam = (st.myCamOn && st.camOutTrack && st.camOutTrack.readyState === 'live') ? st.camOutTrack : null;
      if (st.sfuPublished.cam && st.sfuPublished.cam.sender && sfuCam && st.sfuPublished.cam.sender.track !== sfuCam) {
        try { st.sfuPublished.cam.sender.replaceTrack(sfuCam).catch(function () {}); } catch (_) {}
      }
    }
  }

  async function syncSfuSession(app) {
    var st = getSt(app);
    var rtc = currentRtcMeta(app);
    if (!rtc || (!rtc.voiceOn && !rtc.stageOn) || st.transport !== 'sfu') return;
    if (st.sfuBusy) {
      st.sfuPending = true;
      return;
    }
    var myEpoch = st.rtcEpoch;
    st.sfuBusy = true;
    st.sfuPending = false;
    try {
      ensureAudioGraph(app);
      if (!st.sfuPc || !st.sfuSessionId) {
        cleanupAllSfuAudio(st);
        st.sfuVideoStreams = {};
        var pc = new RTCPeerConnection({ iceServers: st.iceServers, bundlePolicy: 'max-bundle' });
        st.sfuPc = pc;
        st.sfuPublished = {};
        st.sfuSubscribed = {};
        st.sfuMidRole = {};
        st.sfuTrackMeta = {};
        attachIceMonitor(app, pc, '');
        pc.ontrack = function (ev) {
          var tr = ev.track;
          var mid = ev.transceiver ? String(ev.transceiver.mid || '') : '';
          var metaInfo = st.sfuTrackMeta[mid] || { subKey: 'mid_' + (mid || tr.id), uid: '', role: st.sfuMidRole[mid] || tr.kind };
          var role = metaInfo.role || st.sfuMidRole[mid] || tr.kind;
          var sinkKey = metaInfo.subKey || ('mid_' + (mid || tr.id));
          if (tr.kind === 'audio') {
            cleanupSfuAudioEntry(st, sinkKey);
            var oneStream = new MediaStream([tr]);
            var aEl = document.createElement('audio');
            aEl.autoplay = true;
            aEl.playsInline = true;
            aEl.setAttribute('data-rt-sfu-audio', sinkKey);
            aEl.style.display = 'none';
            aEl.srcObject = oneStream;
            try { if (document && document.body) document.body.appendChild(aEl); } catch (_) {}
            var recSrc = null;
            var recGain = null;
            if (st.mode === 'host' && st.audioCtx) {
              try {
                recSrc = st.audioCtx.createMediaStreamSource(oneStream);
                recGain = st.audioCtx.createGain();
                recSrc.connect(recGain);
                if (st.hostMasterDest) recGain.connect(st.hostMasterDest);
              } catch (_) {}
            }
            st.sfuAudioEls[sinkKey] = {
              el: aEl,
              stream: oneStream,
              track: tr,
              uid: metaInfo.uid || '',
              mid: mid,
              recSrc: recSrc,
              recGain: recGain
            };
            syncSfuAudioSinks(app);
            refreshUi(app);
          } else if (tr.kind === 'video') {
            var vStream = new MediaStream([tr]);
            st.sfuVideoStreams[sinkKey] = vStream;
            if (role === 'cam') st.remotePipStream = vStream;
            else st.remoteStageStream = vStream;
            bindMediaElements(app);
            refreshUi(app);
          }
        };
        var sRes = await callWorker(app, 'POST', '/sfu/sessions/new', {});
        if (st.rtcEpoch !== myEpoch) {
          try { pc.close(); } catch (_) {}
          if (st.sfuPc === pc) st.sfuPc = null;
          return;
        }
        if (!sRes || !sRes.ok || !sRes.data.sessionId) {
          st.transport = 'p2p';
          try { pc.close(); } catch (_) {}
          st.sfuPc = null;
          return;
        }
        st.sfuSessionId = String(sRes.data.sessionId);
      }

      // 1. Publish local tracks when needed (keep audio transceiver warm across mute/unmute; unique pubSeq for screen/cam)
      var toPub = [];
      if ((st.mode === 'host' && st.micTrack) || (st.mode === 'learner' && st.myMicOn && st.micTrack)) {
        if (!st.sfuPublished.audio) {
          st.sfuPubSeq = (st.sfuPubSeq || 0) + 1;
          var tA = st.sfuPc.addTransceiver(st.micTrack, { direction: 'sendonly' });
          toPub.push({ key: 'audio', tr: tA, name: st.myUid + '_a' + st.sfuPubSeq });
        } else if (st.sfuPublished.audio.sender && st.sfuPublished.audio.sender.track !== st.micTrack) {
          try { await st.sfuPublished.audio.sender.replaceTrack(st.micTrack); } catch (_) {}
        }
      } else if (st.sfuPublished.audio && st.sfuPublished.audio.sender) {
        var silTr = st.silentAudio && st.silentAudio.track;
        if (silTr && st.sfuPublished.audio.sender.track !== silTr) {
          try { await st.sfuPublished.audio.sender.replaceTrack(silTr); } catch (_) {}
        }
      }

      var wantScreen = ((st.mode === 'host' && rtc.stageOn) || (st.mode === 'learner' && st.myScreenOn)) && !!st.screenTrack;
      if (wantScreen && !st.sfuPublished.screen) {
        st.sfuPubSeq = (st.sfuPubSeq || 0) + 1;
        var tS = st.sfuPc.addTransceiver(st.screenTrack, {
          direction: 'sendonly',
          sendEncodings: SCREEN_ENCODINGS
        });
        lockScreenSenderSharp1080p(tS.sender);
        toPub.push({ key: 'screen', tr: tS, name: st.myUid + '_s' + st.sfuPubSeq });
      } else if (wantScreen && st.sfuPublished.screen && st.sfuPublished.screen.sender && st.sfuPublished.screen.sender.track !== st.screenTrack) {
        try {
          await st.sfuPublished.screen.sender.replaceTrack(st.screenTrack);
          await lockScreenSenderSharp1080p(st.sfuPublished.screen.sender);
        } catch (_) {}
      } else if (!wantScreen && st.sfuPublished.screen) {
        var oldScrMid = st.sfuPublished.screen.mid;
        delete st.sfuPublished.screen;
        await callWorker(app, 'PUT', '/sfu/sessions/' + st.sfuSessionId + '/tracks/close', {
          tracks: [{ mid: oldScrMid }], force: false
        }).catch(function () {});
        if (st.rtcEpoch !== myEpoch) return;
      }

      var wantCam = !!(st.myCamOn && st.camOutTrack);
      if (wantCam && !st.sfuPublished.cam) {
        st.sfuPubSeq = (st.sfuPubSeq || 0) + 1;
        var tC = st.sfuPc.addTransceiver(st.camOutTrack, { direction: 'sendonly', sendEncodings: CAM_SIMULCAST_ENCODINGS });
        toPub.push({ key: 'cam', tr: tC, name: st.myUid + '_c' + st.sfuPubSeq });
      } else if (wantCam && st.sfuPublished.cam && st.sfuPublished.cam.sender && st.sfuPublished.cam.sender.track !== st.camOutTrack) {
        try { await st.sfuPublished.cam.sender.replaceTrack(st.camOutTrack); } catch (_) {}
      } else if (!wantCam && st.sfuPublished.cam) {
        var oldCamMid = st.sfuPublished.cam.mid;
        delete st.sfuPublished.cam;
        await callWorker(app, 'PUT', '/sfu/sessions/' + st.sfuSessionId + '/tracks/close', {
          tracks: [{ mid: oldCamMid }], force: false
        }).catch(function () {});
        if (st.rtcEpoch !== myEpoch) return;
      }

      if (toPub.length) {
        var off = await st.sfuPc.createOffer();
        await st.sfuPc.setLocalDescription(off);
        await waitIceComplete(st.sfuPc, 140);
        var pubDesc = st.sfuPc.localDescription || off;
        var pubTracks = toPub.map(function (it) {
          return { location: 'local', mid: String(it.tr.mid), trackName: it.name };
        });
        var pRes = await callWorker(app, 'POST', '/sfu/sessions/' + st.sfuSessionId + '/tracks/new', {
          sessionDescription: { type: pubDesc.type, sdp: pubDesc.sdp },
          tracks: pubTracks
        });
        if (st.rtcEpoch !== myEpoch || !st.sfuPc) return;
        if (pRes && pRes.ok && pRes.data.sessionDescription) {
          await st.sfuPc.setRemoteDescription(new RTCSessionDescription(pRes.data.sessionDescription));
          toPub.forEach(function (it) {
            st.sfuPublished[it.key] = { mid: String(it.tr.mid), name: it.name, sender: it.tr.sender };
            if (it.key === 'screen' && it.tr && it.tr.sender) lockScreenSenderSharp1080p(it.tr.sender);
          });
        }
      }

      if (st.rtcEpoch !== myEpoch) return;
      var myLoc = {
        sid: st.sfuSessionId,
        audio: (st.sfuPublished.audio && st.sfuPublished.audio.name) || '',
        screen: (st.sfuPublished.screen && st.sfuPublished.screen.name) || '',
        cam: (st.sfuPublished.cam && st.sfuPublished.cam.name) || ''
      };
      if (st.mode === 'host') {
        rtc = currentRtcMeta(app) || rtc;
        var map = {};
        map[st.myUid] = myLoc;
        var stObj = (app.state && app.state.rtStudentsData) || {};
        Object.keys(stObj).forEach(function (u) {
          var sr = (stObj[u] && stObj[u].rtc) || {};
          var allowAudio = !!(sr.micOn && !isLearnerForceMuted(app, u));
          var allowScreen = !!(sr.screenOn && (rtc.approvedScreenUid === u || rtc.presenterUid === u));
          if (sr.sfu && sr.sfu.sid && (allowAudio || allowScreen)) {
            map[u] = {
              sid: sr.sfu.sid,
              audio: allowAudio ? (sr.sfu.audio || '') : '',
              screen: allowScreen ? (sr.sfu.screen || '') : '',
              cam: allowAudio ? (sr.sfu.cam || '') : ''
            };
          }
        });
        if (JSON.stringify(map) !== JSON.stringify(rtc.sfuTracks || {})) {
          await patchHostRtcMeta(app, { sfuTracks: map }, myEpoch);
          if (st.rtcEpoch !== myEpoch) return;
        }
        rtc = currentRtcMeta(app) || Object.assign({}, rtc, { sfuTracks: map });
      } else {
        var prevSfuJson = JSON.stringify(st._lastLearnerSfu || null);
        st._lastLearnerSfu = myLoc;
        scheduleLearnerRtcPush(app, null, toPub.length > 0 || JSON.stringify(myLoc) !== prevSfuJson);
      }

      // Prune ended audio tracks or old session IDs when a peer reloaded (F5)
      var remMap = (rtc && rtc.sfuTracks) || {};
      Object.keys(st.sfuAudioEls || {}).forEach(function (k) {
        var it = st.sfuAudioEls[k];
        if (!it) return;
        var ended = !!(it.track && it.track.readyState === 'ended');
        var peerLoc = it.uid ? remMap[it.uid] : null;
        var sidChanged = !!(peerLoc && peerLoc.sid && k.indexOf(peerLoc.sid + ':') !== 0);
        if (ended || sidChanged) {
          cleanupSfuAudioEntry(st, k);
          delete st.sfuSubscribed[k];
        }
      });

      // 2. Subscribe to remote tracks listed in meta.rtc.sfuTracks
      var reqRem = [];
      Object.keys(remMap).forEach(function (u) {
        if (u === st.myUid) return;
        var loc = remMap[u];
        if (!loc || !loc.sid) return;
        ['audio', 'screen', 'cam'].forEach(function (role) {
          var tName = loc[role];
          if (!tName) return;
          var subKey = loc.sid + ':' + tName;
          if (!st.sfuSubscribed[subKey]) {
            reqRem.push({ subKey: subKey, uid: u, role: role, sessionId: loc.sid, trackName: tName });
          }
        });
      });
      if (reqRem.length) {
        var rRes = await callWorker(app, 'POST', '/sfu/sessions/' + st.sfuSessionId + '/tracks/new', {
          tracks: reqRem.map(function (r) {
            return r.role === 'screen'
              ? { location: 'remote', sessionId: r.sessionId, trackName: r.trackName, simulcast: { preferredRid: 'f' } }
              : { location: 'remote', sessionId: r.sessionId, trackName: r.trackName };
          })
        });
        if (st.rtcEpoch !== myEpoch || !st.sfuPc) return;
        if (rRes && rRes.ok) {
          var retTracks = Array.isArray(rRes.data.tracks) ? rRes.data.tracks : [];
          var hasTransientErr = false;
          reqRem.forEach(function (r, idx) {
            var ti = retTracks[idx];
            if (ti && !ti.errorCode && ti.mid !== undefined && String(ti.mid) !== '') {
              st.sfuSubscribed[r.subKey] = true;
              var midStr = String(ti.mid);
              st.sfuMidRole[midStr] = r.role;
              st.sfuTrackMeta[midStr] = { subKey: r.subKey, uid: r.uid, role: r.role };
            } else {
              delete st.sfuSubscribed[r.subKey];
              hasTransientErr = true;
            }
          });
          if (rRes.data.requiresImmediateRenegotiation && rRes.data.sessionDescription) {
            await st.sfuPc.setRemoteDescription(new RTCSessionDescription(rRes.data.sessionDescription));
            var rAns = await st.sfuPc.createAnswer();
            await st.sfuPc.setLocalDescription(rAns);
            await waitIceComplete(st.sfuPc, 140);
            var subAns = st.sfuPc.localDescription || rAns;
            await callWorker(app, 'PUT', '/sfu/sessions/' + st.sfuSessionId + '/renegotiate', {
              sessionDescription: { type: subAns.type, sdp: subAns.sdp }
            });
          }
          if (hasTransientErr && st.rtcEpoch === myEpoch) {
            st.sfuRetryCount = (st.sfuRetryCount || 0) + 1;
            if (st.sfuRetryCount <= 18) {
              clearTimeout(st.sfuRetryTimer);
              st.sfuRetryTimer = setTimeout(function () {
                st.sfuRetryTimer = null;
                if (st.rtcEpoch === myEpoch) syncSfuSession(app).catch(function () {});
              }, 320);
            }
          } else {
            st.sfuRetryCount = 0;
            clearTimeout(st.sfuRetryTimer);
            st.sfuRetryTimer = null;
          }
        }
      }
      syncSfuAudioSinks(app);
      bindMediaElements(app);
    } catch (_) {
    } finally {
      st.sfuBusy = false;
      if (st.sfuPending && st.rtcEpoch === myEpoch) {
        st.sfuPending = false;
        var rtcNext = currentRtcMeta(app);
        if (rtcNext && (rtcNext.voiceOn || rtcNext.stageOn) && st.transport === 'sfu') {
          setTimeout(function () { syncSfuSession(app).catch(function () {}); }, 10);
        }
      }
    }
  }

  async function ensureHostPeersConnected(app) {
    var st = getSt(app);
    var r = app.state && app.state.rt;
    var rtc = currentRtcMeta(app);
    if (!r || r.mode !== 'host' || !rtc || (!rtc.voiceOn && !rtc.stageOn)) return;
    if (st.transport === 'sfu') { await syncSfuSession(app); return; }
    ensureAudioGraph(app);
    var stObj = (app.state && app.state.rtStudentsData) || {};
    var stuUids = Object.keys(stObj).filter(function (u) { return stObj[u] && stObj[u].name !== undefined; });
    var peersMeta = Object.assign({}, rtc.peers || {});
    var metaDirty = false;

    for (var i = 0; i < stuUids.length; i++) {
      var uid = stuUids[i];
      var entry = st.hostPeers[uid];
      if (!entry) {
        var pc = new RTCPeerConnection({ iceServers: st.iceServers });
        var mixDest = st.audioCtx ? st.audioCtx.createMediaStreamDestination() : null;
        var outAudioTrack = (mixDest && mixDest.stream.getAudioTracks()[0]) || (st.silentAudio && st.silentAudio.track);
        var tAudio = pc.addTransceiver(outAudioTrack || 'audio', { direction: 'sendrecv' });
        var tStage = pc.addTransceiver(activeHostStageVideoTrack(app) || 'video', {
          direction: 'sendrecv',
          sendEncodings: SCREEN_ENCODINGS
        });
        lockScreenSenderSharp1080p(tStage.sender);
        var tCam = pc.addTransceiver(activeHostCamVideoTrack(app) || 'video', { direction: 'sendrecv' });

        entry = {
          uid: uid,
          pc: pc,
          rev: ((peersMeta[uid] && Number(peersMeta[uid].rev)) || 0) + 1,
          mixDest: mixDest,
          audioSender: tAudio.sender,
          stageSender: tStage.sender,
          camSender: tCam.sender,
          remoteAudioStream: null,
          remoteAudioSink: null,
          remoteAudioSource: null,
          remoteGain: null,
          remoteStageTrack: null,
          remoteStageStream: null,
          remoteStageSink: null,
          remoteCamStream: null,
          answeredRev: 0
        };
        st.hostPeers[uid] = entry;
        attachIceMonitor(app, pc, uid);

        (function (peerEntry) {
          pc.ontrack = function (ev) {
            var tr = ev.track;
            var mid = ev.transceiver ? String(ev.transceiver.mid || '') : '';
            if (tr.kind === 'audio') {
              var aStream = new MediaStream([tr]);
              peerEntry.remoteAudioStream = aStream;
              try {
                var sink = new Audio();
                sink.muted = true;
                sink.srcObject = aStream;
                sink.play().catch(function () {});
                peerEntry.remoteAudioSink = sink;
              } catch (_) {}
              if (st.audioCtx) {
                try {
                  peerEntry.remoteAudioSource = st.audioCtx.createMediaStreamSource(aStream);
                  peerEntry.remoteGain = st.audioCtx.createGain();
                  peerEntry.remoteAudioSource.connect(peerEntry.remoteGain);
                  rebuildHostAudioRouting(app);
                } catch (_) {}
              }
            } else if (tr.kind === 'video' && mid === '1') {
              peerEntry.remoteStageTrack = tr;
              peerEntry.remoteStageStream = new MediaStream([tr]);
              try {
                var vSink = document.createElement('video');
                vSink.muted = true;
                vSink.playsInline = true;
                vSink.autoplay = true;
                vSink.srcObject = peerEntry.remoteStageStream;
                vSink.play().catch(function () {});
                peerEntry.remoteStageSink = vSink;
              } catch (_) {}
              syncAllVideoSenders(app);
              bindMediaElements(app);
              refreshUi(app);
            } else if (tr.kind === 'video' && mid === '2') {
              peerEntry.remoteCamStream = new MediaStream([tr]);
              refreshUi(app);
            }
          };
        })(entry);

        rebuildHostAudioRouting(app);
        try {
          var offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          await waitIceComplete(pc, 420);
          peersMeta[uid] = {
            rev: entry.rev,
            sdp: { type: pc.localDescription.type, sdp: pc.localDescription.sdp },
            at: nowMs()
          };
          metaDirty = true;
        } catch (_) {}
      }

      var stuSig = stObj[uid] && stObj[uid].rtc && stObj[uid].rtc.sig;
      if (entry && stuSig && Number(stuSig.rev) === entry.rev && stuSig.sdp && entry.answeredRev !== entry.rev) {
        if (entry.pc.signalingState === 'have-local-offer') {
          entry.answeredRev = entry.rev;
          try {
            await entry.pc.setRemoteDescription(new RTCSessionDescription(stuSig.sdp));
            await lockScreenSenderSharp1080p(entry.stageSender);
            rebuildHostAudioRouting(app);
          } catch (_) {
            entry.answeredRev = 0;
          }
        }
      }
    }

    // Clean up departed learners
    Object.keys(st.hostPeers).forEach(function (u) {
      if (!stObj[u]) {
        closeHostPeer(st.hostPeers[u]);
        delete st.hostPeers[u];
        if (peersMeta[u]) {
          delete peersMeta[u];
          metaDirty = true;
        }
      }
    });

    if (metaDirty) {
      await patchHostRtcMeta(app, { peers: peersMeta });
    }
  }

  function closeHostPeer(p) {
    if (!p) return;
    if (p.remoteGain) { try { p.remoteGain.disconnect(); } catch (_) {} }
    if (p.remoteAudioSource) { try { p.remoteAudioSource.disconnect(); } catch (_) {} }
    if (p.remoteAudioSink) { try { p.remoteAudioSink.srcObject = null; } catch (_) {} }
    if (p.remoteStageSink) { try { p.remoteStageSink.srcObject = null; } catch (_) {} }
    if (p.pc) { try { p.pc.close(); } catch (_) {} }
  }

  /* ── T-390: Automatic ICE Restart + Hiccup Rescue Detector ── */
  function attachIceMonitor(app, pc, peerUid) {
    if (!pc) return;
    var onIceState = function () {
      var state = String(pc.iceConnectionState || pc.connectionState || '');
      var st = getSt(app);
      if (state === 'connected' || state === 'completed') {
        clearTimeout(st.hiccupTimer);
        st.hiccupTimer = null;
        if (st.hiccupDetected) {
          st.hiccupDetected = false;
          refreshUi(app);
        }
      } else if (state === 'disconnected' || state === 'failed') {
        attemptIceRestart(app, peerUid).catch(function () {});
        if (!st.hiccupTimer) {
          st.hiccupTimer = setTimeout(function () {
            st.hiccupTimer = null;
            if (pc.iceConnectionState === 'disconnected' || pc.iceConnectionState === 'failed') {
              st.hiccupDetected = true;
              refreshUi(app);
            }
          }, 4200);
        }
      }
    };
    try { pc.addEventListener('iceconnectionstatechange', onIceState); } catch (_) {}
  }

  async function attemptIceRestart(app, peerUid) {
    var st = getSt(app);
    st.iceRestartCount = (st.iceRestartCount || 0) + 1;
    if (st.mode === 'host' && peerUid && st.hostPeers && st.hostPeers[peerUid]) {
      var entry = st.hostPeers[peerUid];
      var pc = entry.pc;
      if (!pc) return;
      try { if (typeof pc.restartIce === 'function') pc.restartIce(); } catch (_) {}
      try {
        entry.rev = (entry.rev || 1) + 1;
        entry.answeredRev = 0;
        var offer = await pc.createOffer({ iceRestart: true });
        await pc.setLocalDescription(offer);
        await waitIceComplete(pc, 420);
        var cur = currentRtcMeta(app) || {};
        var peersMeta = Object.assign({}, cur.peers || {});
        peersMeta[peerUid] = {
          rev: entry.rev,
          sdp: { type: pc.localDescription.type, sdp: pc.localDescription.sdp },
          at: nowMs()
        };
        await patchHostRtcMeta(app, { peers: peersMeta });
      } catch (_) {}
    } else if (st.learnerPc) {
      try { if (typeof st.learnerPc.restartIce === 'function') st.learnerPc.restartIce(); } catch (_) {}
    } else if (st.sfuPc) {
      try { if (typeof st.sfuPc.restartIce === 'function') st.sfuPc.restartIce(); } catch (_) {}
    }
  }

  async function simulateNetworkHiccup(app) {
    var st = getSt(app);
    var firstUid = Object.keys(st.hostPeers || {})[0] || '';
    await attemptIceRestart(app, firstUid);
    st.hiccupDetected = true;
    refreshUi(app);
    return {
      iceRestartCount: st.iceRestartCount,
      simulcastLayers: st.simulcastLayers.slice(),
      hiccupDetected: st.hiccupDetected
    };
  }

  async function syncLearnerConnection(app) {
    var st = getSt(app);
    var r = app.state && app.state.rt;
    var rtc = currentRtcMeta(app);
    if (!r || r.mode !== 'learner' || app.rtEnded()) return;
    if (!st.myUid && app._rtAuth && app._rtAuth.uid) st.myUid = app._rtAuth.uid;
    if (!st.myUid) {
      try {
        var tok = await app.rtToken();
        st.myUid = (tok && tok.uid) || '';
      } catch (_) {}
    }
    if (!rtc || (!rtc.voiceOn && !rtc.stageOn)) {
      clearTimeout(st.sfuRetryTimer);
      st.sfuRetryTimer = null;
      st.sfuRetryCount = 0;
      cleanupAllSfuAudio(st);
      st.sfuVideoStreams = {};
      st.stageFrameReady = false;
      if (st.sfuPc) {
        try { st.sfuPc.close(); } catch (_) {}
        st.sfuPc = null;
        st.sfuSessionId = '';
        st.sfuPublished = {};
        st.sfuSubscribed = {};
      }
      if (st.learnerPc) {
        try { st.learnerPc.close(); } catch (_) {}
        st.learnerPc = null;
        st.learnerAppliedRev = 0;
        st.remoteStageStream = null;
        st.remotePipStream = null;
        st.remoteAudioStream = null;
      }
      st.remoteStageStream = null;
      st.remotePipStream = null;
      bindMediaElements(app);
      if (st.myMicOn || st.pttHolding) {
        forceLocalLearnerMute(app, '');
      }
      if (st.myScreenOn) {
        learnerStopScreen(app, true);
      }
      return;
    }

    // 1. Check Force-Mute All & Individual Mute & TA _rtc_cmd
    var mSeq = Number(rtc.muteAllSeq || 0);
    if (st.lastMuteAllSeq < 0) st.lastMuteAllSeq = mSeq;
    else if (mSeq > st.lastMuteAllSeq) {
      st.lastMuteAllSeq = mSeq;
      if (st.myMicOn || st.pttHolding) {
        forceLocalLearnerMute(app, app.state.lang === 'en' ? 'Your teacher muted all microphones.' : 'Giáo viên đã tắt mic cả lớp.');
      }
    }

    var fMuteAt = Number((rtc.mutedUids && st.myUid && rtc.mutedUids[st.myUid]) || 0);
    var taCmd = ((app.state && app.state.rtHintsData) || {})._rtc_cmd;
    if (taCmd && taCmd.cmd === 'mute' && Number(taCmd.at || 0) > fMuteAt) {
      fMuteAt = Number(taCmd.at || 0);
    }
    if (st.lastForceMuteAt === 0 && fMuteAt > 0 && !st.myMicOn) {
      st.lastForceMuteAt = fMuteAt;
    } else if (fMuteAt > st.lastForceMuteAt) {
      st.lastForceMuteAt = fMuteAt;
      if (st.myMicOn || st.pttHolding) {
        forceLocalLearnerMute(app, app.state.lang === 'en' ? 'Your microphone was muted by the teacher/TA.' : 'Giáo viên / Trợ giảng đã tắt mic của bạn.');
      }
    }

    if (rtc.voiceMode === 'hand' && !(rtc.invitedUids && st.myUid && rtc.invitedUids[st.myUid]) && st.myMicOn) {
      forceLocalLearnerMute(app, app.state.lang === 'en' ? 'Class switched to Raise-Hand mode.' : 'Lớp đang bật chế độ Giơ tay xin phát biểu.');
    }

    // 2. Check Invite-to-Unmute from Host or TA
    var invAt = Number((rtc.invitedUids && st.myUid && rtc.invitedUids[st.myUid]) || 0);
    if (taCmd && taCmd.cmd === 'invite_mic' && Number(taCmd.at || 0) > invAt) {
      invAt = Number(taCmd.at || 0);
    }
    if (st.lastInviteAt === 0 && invAt > 0 && nowMs() - invAt > 30000) {
      st.lastInviteAt = invAt;
    } else if (invAt > st.lastInviteAt) {
      st.lastInviteAt = invAt;
      if (!st.myMicOn) {
        st.inviteBannerOpen = true;
        refreshUi(app);
      }
    }

    // 2b. Check Screen-Share Approval / Reclaim from Host or TA (T-390)
    var appUid = String(rtc.approvedScreenUid || '');
    var appAt = Number(rtc.approvedScreenAt || 0);
    if (taCmd && taCmd.cmd === 'approve_screen' && Number(taCmd.at || 0) > appAt) {
      appUid = st.myUid;
      appAt = Number(taCmd.at || 0);
    }
    if (appUid === st.myUid && appAt > st.lastScreenApproveAt) {
      st.lastScreenApproveAt = appAt;
      if (!st.myScreenOn) {
        st.screenBannerOpen = true;
        refreshUi(app);
      }
    } else if (st.myScreenOn && appUid !== st.myUid && rtc.presenterUid !== st.myUid) {
      learnerStopScreen(app, true);
    }

    // 3. Negotiate SFU or Star-Bridge WebRTC Answer
    if (workerUrlOf(app)) await ensureIceReady(app);
    if (rtc.transport === 'sfu' && workerUrlOf(app) && !st.overCapFallback) {
      st.transport = 'sfu';
    }
    if (st.transport === 'sfu') { await syncSfuSession(app); return; }
    var myOffer = rtc.peers && st.myUid ? rtc.peers[st.myUid] : null;
    if (!myOffer || !myOffer.sdp || !Number(myOffer.rev)) return;
    if (st.learnerNegotiating || st.learnerAppliedRev === Number(myOffer.rev)) return;

    st.learnerNegotiating = true;
    try {
      ensureAudioGraph(app);
      if (st.sfuPc) {
      try { st.sfuPc.close(); } catch (_) {}
      st.sfuPc = null;
      st.sfuSessionId = '';
    }
    if (st.learnerPc) {
        try { st.learnerPc.close(); } catch (_) {}
      }
      var pc = new RTCPeerConnection({ iceServers: st.iceServers });
      st.learnerPc = pc;
      attachIceMonitor(app, pc, '');
      pc.ontrack = function (ev) {
        var tr = ev.track;
        var mid = ev.transceiver ? String(ev.transceiver.mid || '') : '';
        if (tr.kind === 'audio') {
          st.remoteAudioStream = new MediaStream([tr]);
          bindMediaElements(app);
          refreshUi(app);
        } else if (tr.kind === 'video') {
          if (mid === '2') {
            st.remotePipStream = new MediaStream([tr]);
          } else {
            st.remoteStageStream = new MediaStream([tr]);
          }
          bindMediaElements(app);
          refreshUi(app);
        }
      };

      await pc.setRemoteDescription(new RTCSessionDescription(myOffer.sdp));
      var trs = pc.getTransceivers ? pc.getTransceivers() : [];
      if (trs[0]) {
        trs[0].direction = 'sendrecv';
        var aTr = (st.myMicOn && st.micTrack) ? st.micTrack : (st.silentAudio && st.silentAudio.track);
        if (aTr && trs[0].sender) await trs[0].sender.replaceTrack(aTr).catch(function () {});
      }
      if (trs[1]) {
        trs[1].direction = 'sendrecv';
        var sTr = (st.myScreenOn && st.screenTrack) ? st.screenTrack : (st.idleScreen && st.idleScreen.track);
        if (sTr && trs[1].sender) {
          await trs[1].sender.replaceTrack(sTr).catch(function () {});
          if (st.myScreenOn) await lockScreenSenderSharp1080p(trs[1].sender);
        }
      }
      if (trs[2]) {
        trs[2].direction = 'sendrecv';
        var cTr = (st.myCamOn && st.camOutTrack) ? st.camOutTrack : (st.idleCam && st.idleCam.track);
        if (cTr && trs[2].sender) await trs[2].sender.replaceTrack(cTr).catch(function () {});
      }

      var ans = await pc.createAnswer();
      await pc.setLocalDescription(ans);
      await waitIceComplete(pc, 420);
      st.learnerAppliedRev = Number(myOffer.rev);
      scheduleLearnerRtcPush(app, {
        rev: st.learnerAppliedRev,
        sdp: { type: pc.localDescription.type, sdp: pc.localDescription.sdp },
        at: nowMs()
      });
    } catch (_) {
    } finally {
      st.learnerNegotiating = false;
    }
  }

  function forceLocalLearnerMute(app, msg) {
    var st = getSt(app);
    st.myMicOn = false;
    st.pttHolding = false;
    st.speaking = false;
    st.micLevel = 0;
    if (st.micTrack) st.micTrack.enabled = false;
    syncAllVideoSenders(app);
    scheduleLearnerRtcPush(app);
    if (st.transport === 'sfu') syncSfuSession(app).catch(function () {});
    if (msg) setNotice(app, msg, 'info');
    else refreshUi(app);
  }

  function scheduleLearnerRtcPush(app, sigOverride, immediate) {
    var st = getSt(app);
    if (sigOverride) st._lastLearnerSig = sigOverride;
    clearTimeout(st.myPushTimer);
    var flush = function () {
      var r = app.state && app.state.rt;
      if (!r || r.mode !== 'learner' || app.rtEnded()) return;
      var payload = {
        micOn: !!st.myMicOn,
        camOn: !!st.myCamOn,
        speaking: !!(st.myMicOn && st.speaking),
        pttActive: !!st.pttHolding,
        handVoice: !!st.handVoice,
        handScreen: !!st.handScreen,
        screenOn: !!st.myScreenOn,
        unmutedAt: st.myMicOn ? (st._myUnmutedAt || nowMs()) : 0,
        at: nowMs()
      };
      if (st._lastLearnerSig) payload.sig = st._lastLearnerSig;
      if (st._lastLearnerSfu) payload.sfu = st._lastLearnerSfu;
      app.rtMine({ rtc: payload }).catch(function () {});
    };
    if (immediate) flush();
    else st.myPushTimer = setTimeout(flush, 35);
  }

  /* ── Host Actions ── */
  async function hostStartStage(app, withScreen) {
    var st = getSt(app);
    var en = app.state.lang === 'en';
    if (st.busy) return;
    var myEpoch = (st.rtcEpoch = (st.rtcEpoch || 0) + 1);
    st.busy = withScreen ? 'stage' : 'voice';
    st.hostSessionBooted = true;
    st._cleanedStaleHostMeta = true;
    unlockAudioPlayback(app);
    try {
      // T-645 (Q230 = A · 1a): Call getDisplayMedia at 0 ms SYNCHRONOUSLY inside click gesture while pre-warming ICE, Mic & Auth in parallel!
      var screenTask = withScreen ? acquireDisplayScreen(app) : Promise.resolve(null);
      var iceTask = ensureIceReady(app);
      st.myMicOn = true;
      var micTask = acquireMic(app).then(function () {
        if (st.micTrack) st.micTrack.enabled = true;
      }).catch(function () {
        st.myMicOn = false;
      });
      var tokTask = app.rtToken();
      refreshUi(app);

      await screenTask;
      if (st.rtcEpoch !== myEpoch) return;
      await Promise.all([iceTask, micTask]);
      var a = await tokTask;
      if (st.rtcEpoch !== myEpoch) return;
      st.myUid = a.uid;
      var cur = currentRtcMeta(app) || {};
      var nextRtc = Object.assign({}, cur, {
        voiceOn: true,
        stageOn: !!withScreen || !!st.screenTrack,
        transport: st.transport,
        voiceMode: cur.voiceMode || 'open',
        hostUid: a.uid,
        hostName: String(app.state.name || 'Giáo viên').slice(0, 60),
        hostMicOn: !!st.myMicOn,
        hostCamOn: !!st.myCamOn,
        hostBlurOn: !!st.myBlurOn,
        presenterUid: a.uid,
        presenterName: String(app.state.name || 'Giáo viên').slice(0, 60),
        muteAllSeq: Number(cur.muteAllSeq || 0),
        mutedUids: cur.mutedUids || {},
        invitedUids: cur.invitedUids || {},
        peers: cur.peers || {},
        updatedAt: nowMs()
      });
      // T-656: Lock authoritative hostRtcShadow & bump _rtMetaWriteSeq synchronously so concurrent rtSyncMeta / React 18 batching can NEVER drop voiceOn/stageOn during syncSfuSession
      st.hostRtcShadow = nextRtc;
      app._rtMetaWriteSeq = (app._rtMetaWriteSeq || 0) + 1;
      app.setState(function (prev) {
        if (st.rtcEpoch !== myEpoch) return {};
        return { rtMetaData: Object.assign({}, prev.rtMetaData || {}, { rtc: nextRtc, backupMode: false, autoMeet: false, meetStage: false }), rtStreamBarCollapsed: true };
      });
      rebuildHostAudioRouting(app);
      if (st.transport === 'sfu') {
        await syncSfuSession(app);
        if (st.rtcEpoch !== myEpoch) return;
      }
      nextRtc = Object.assign({}, nextRtc, st.hostRtcShadow || {}, {
        voiceOn: true,
        stageOn: !!withScreen || !!st.screenTrack,
        transport: st.transport,
        hostUid: a.uid,
        updatedAt: nowMs()
      });
      st.hostRtcShadow = nextRtc;
      app._rtMetaWriteSeq = (app._rtMetaWriteSeq || 0) + 1;
      app.setState(function (prev) {
        if (st.rtcEpoch !== myEpoch) return {};
        return { rtMetaData: Object.assign({}, prev.rtMetaData || {}, { rtc: nextRtc, backupMode: false, autoMeet: false, meetStage: false }), rtStreamBarCollapsed: true };
      });
      // Suppress backupMode / autoMeet while In-Room Voice is active so learners have 0% double-audio echo (1 automatic 350ms retry on transient network hiccup)
      try {
        await app.rtReq('PATCH', 'rooms/' + app.state.rt.code + '/meta', { rtc: nextRtc, backupMode: false, autoMeet: false, meetStage: false });
      } catch (_patchErr) {
        await new Promise(function (res) { setTimeout(res, 350); });
        if (st.rtcEpoch !== myEpoch) return;
        await app.rtReq('PATCH', 'rooms/' + app.state.rt.code + '/meta', { rtc: nextRtc, backupMode: false, autoMeet: false, meetStage: false });
      }
      if (st.rtcEpoch !== myEpoch) return;
      if (st.transport !== 'sfu') {
        await ensureHostPeersConnected(app);
      }
      if (st.rtcEpoch !== myEpoch) return;
      if (st.autoRecOnStart && !st.recActive) {
        await hostStartRecording(app);
      } else {
        setNotice(app, withScreen
          ? (en ? 'Live Screen 1080p + In-Room Voice started (< 0.25s).' : 'Đã bật phát màn hình 1080p sắc nét + Âm thanh trực tiếp trong phòng (< 0,25s).')
          : (en ? 'In-Room Voice & Mic Control is ON.' : 'Đã bật Âm thanh & Điều khiển Mic ngay trong phòng học.'), 'info');
      }
    } catch (err) {
      if (st.micStream && !(currentRtcMeta(app) && currentRtcMeta(app).voiceOn)) {
        try { st.micStream.getTracks().forEach(function (t) { t.stop(); }); } catch (_) {}
        st.micStream = null;
        st.micTrack = null;
        st.myMicOn = false;
        clearInterval(st.meterTimer);
        st.meterTimer = null;
      }
      var code = String((err && err.message) || '');
      if (code === 'mobile_no_display_media') {
        setNotice(app, en
          ? 'Mobile browsers do not support screen sharing — starting In-Room Voice only, or present from a computer.'
          : 'Trình duyệt điện thoại chưa hỗ trợ phát màn hình — vui lòng chiếu màn hình trên máy tính hoặc dùng Chỉ bật Âm thanh phòng.', 'warn');
      } else if (!/AbortError|NotAllowedError/i.test(String(err && err.name))) {
        setNotice(app, en ? 'Could not start screen/audio — please allow screen & microphone permissions.' : 'Chưa bật được màn hình / mic — vui lòng bấm Cho phép chia sẻ màn hình & Micro.', 'warn');
      }
    } finally {
      st.busy = '';
      refreshUi(app);
    }
  }

  async function stopHostScreenOnly(app) {
    stopScreenCapture(app, false);
    var cur = currentRtcMeta(app);
    if (cur && cur.stageOn) {
      await patchHostRtcMeta(app, { stageOn: false });
    }
    refreshUi(app);
  }

  async function hostStopAllRtc(app, switchToBackup) {
    var st = getSt(app);
    var en = app.state.lang === 'en';
    st.rtcEpoch = (st.rtcEpoch || 0) + 1;
    st.sfuPending = false;
    st.hostSessionBooted = false;
    st.hostRtcShadow = null;
    if (st.recActive) {
      await hostStopRecording(app);
    }
    stopScreenCapture(app, true);
    stopLocalCamera(app);
    if (st.micStream) {
      try { st.micStream.getTracks().forEach(function (t) { t.stop(); }); } catch (_) {}
    }
    st.micStream = null;
    st.micTrack = null;
    st.myMicOn = false;
    clearInterval(st.meterTimer);
    st.meterTimer = null;
    Object.keys(st.hostPeers || {}).forEach(function (u) { closeHostPeer(st.hostPeers[u]); });
    st.hostPeers = {};
    clearTimeout(st.sfuRetryTimer);
    st.sfuRetryTimer = null;
    st.sfuRetryCount = 0;
    cleanupAllSfuAudio(st);
    st.sfuVideoStreams = {};
    if (st.sfuPc) {
      try { st.sfuPc.close(); } catch (_) {}
      st.sfuPc = null;
      st.sfuSessionId = '';
      st.sfuPublished = {};
      st.sfuSubscribed = {};
      st.sfuMidRole = {};
      st.sfuTrackMeta = {};
    }
    var r = app.state && app.state.rt;
    if (r && r.mode === 'host' && !app.rtEnded()) {
      var s = app.state || {};
      var meta = s.rtMetaData || {};
      var ts = nowMs();
      var patch = {
        rtc: {
          voiceOn: false,
          stageOn: false,
          voiceMode: (currentRtcMeta(app) && currentRtcMeta(app).voiceMode) || 'open',
          muteAllSeq: Number((currentRtcMeta(app) && currentRtcMeta(app).muteAllSeq) || 0) + 1,
          sfuTracks: {},
          peers: {},
          updatedAt: ts
        }
      };
      var validMeet = String(meta.meet || '').trim();
      var finalYt = /^[\w-]{11}$/.test(String(meta.yt || '')) ? String(meta.yt) : '';
      if (switchToBackup) {
        var rawMeetDraft = s.rtMeetDraft !== undefined ? String(s.rtMeetDraft).trim() : validMeet;
        if (!rawMeetDraft) validMeet = '';
        else if (/^https:\/\/meet\.google\.com\/[\w-]+/i.test(rawMeetDraft)) validMeet = rawMeetDraft;
        if (s.rtYtDraft !== undefined) {
          var rawYtDraft = String(s.rtYtDraft).trim();
          finalYt = rawYtDraft ? (typeof app.rtYtId === 'function' ? app.rtYtId(rawYtDraft) : '') : '';
        }
        if (validMeet && typeof app.rtLastMeet === 'function') app.rtLastMeet(validMeet);
        patch.backupMode = true;
        patch.backupSeq = ts;
        patch.autoMeet = true;
        patch.meet = validMeet;
        patch.yt = finalYt;
        patch.meetStage = !!(validMeet && (meta.meetStage || !finalYt));
      }
      app._rtMetaWriteSeq = (app._rtMetaWriteSeq || 0) + 1;
      app.setState(function (prev) {
        return {
          rtMetaData: Object.assign({}, prev.rtMetaData || {}, patch),
          ...(switchToBackup ? {
            rtStreamBarCollapsed: false,
            rtMeetDraft: validMeet,
            rtYtDraft: finalYt ? ('https://youtu.be/' + finalYt) : ''
          } : {})
        };
      });
      await app.rtReq('PATCH', 'rooms/' + r.code + '/meta', patch).catch(function () {});
    }
    if (switchToBackup) {
      setNotice(app, en
        ? 'Switched class to Backup mode (YouTube Live / Google Meet) below.'
        : 'Đã chuyển toàn bộ lớp sang chế độ Dự phòng (YouTube Live / Google Meet) bên dưới.', 'info');
    } else {
      setNotice(app, null);
    }
    refreshUi(app);
  }

  async function hostToggleMic(app) {
    var st = getSt(app);
    unlockAudioPlayback(app);
    if (!st.myMicOn) {
      try {
        st.myMicOn = true;
        await acquireMic(app);
        if (st.micTrack) st.micTrack.enabled = true;
      } catch (_) {
        st.myMicOn = false;
      }
    } else {
      st.myMicOn = false;
      if (st.micTrack) st.micTrack.enabled = false;
    }
    syncAllVideoSenders(app);
    rebuildHostAudioRouting(app);
    await patchHostRtcMeta(app, { hostMicOn: st.myMicOn });
    if (st.transport === 'sfu') syncSfuSession(app).catch(function () {});
    refreshUi(app);
  }

  async function hostMuteAll(app) {
    var st = getSt(app);
    var cur = currentRtcMeta(app) || {};
    var nextSeq = Number(cur.muteAllSeq || 0) + 1;
    var stObj = (app.state && app.state.rtStudentsData) || {};
    var mutedMap = Object.assign({}, cur.mutedUids || {});
    var ts = nowMs();
    Object.keys(stObj).forEach(function (u) { mutedMap[u] = ts; });
    await patchHostRtcMeta(app, { muteAllSeq: nextSeq, mutedUids: mutedMap, invitedUids: {} });
    rebuildHostAudioRouting(app);
    if (st.transport === 'sfu') syncSfuSession(app).catch(function () {});
    var en = app.state.lang === 'en';
    setNotice(app, en ? 'Muted all learner microphones.' : 'Đã tắt mic toàn bộ học viên trong lớp.', 'info');
  }

  async function hostMuteLearner(app, uid) {
    if (!uid) return;
    var st = getSt(app);
    var cur = currentRtcMeta(app) || {};
    var mutedMap = Object.assign({}, cur.mutedUids || {});
    var invMap = Object.assign({}, cur.invitedUids || {});
    mutedMap[uid] = nowMs();
    delete invMap[uid];
    await patchHostRtcMeta(app, { mutedUids: mutedMap, invitedUids: invMap });
    rebuildHostAudioRouting(app);
    if (st.transport === 'sfu') syncSfuSession(app).catch(function () {});
    refreshUi(app);
  }

  async function hostInviteLearnerMic(app, uid) {
    if (!uid) return;
    var cur = currentRtcMeta(app) || {};
    var invMap = Object.assign({}, cur.invitedUids || {});
    var mutedMap = Object.assign({}, cur.mutedUids || {});
    invMap[uid] = nowMs();
    delete mutedMap[uid];
    await patchHostRtcMeta(app, { invitedUids: invMap, mutedUids: mutedMap });
    refreshUi(app);
  }

  async function hostSetVoiceMode(app, vmode) {
    if (vmode !== 'open' && vmode !== 'ptt' && vmode !== 'hand') return;
    var st = getSt(app);
    var patch = { voiceMode: vmode };
    if (vmode === 'hand') {
      patch.invitedUids = {};
    }
    await patchHostRtcMeta(app, patch);
    rebuildHostAudioRouting(app);
    if (st.transport === 'sfu') syncSfuSession(app).catch(function () {});
    refreshUi(app);
  }

  /* ── T-390: Student Screen-Share Approval / Reclaim + Teacher Laser Pointer ── */
  async function hostApproveLearnerScreen(app, uid) {
    if (!uid) return;
    var st = getSt(app);
    st.hostPreviewOpen = true;
    await patchHostRtcMeta(app, {
      stageOn: true,
      approvedScreenUid: uid,
      approvedScreenAt: nowMs()
    });
    if (st.transport === 'sfu') syncSfuSession(app).catch(function () {});
    refreshUi(app);
  }

  async function hostReclaimStage(app) {
    var st = getSt(app);
    var hostName = String(app.state.name || 'Giáo viên').slice(0, 60);
    await patchHostRtcMeta(app, {
      presenterUid: st.myUid,
      presenterName: hostName,
      approvedScreenUid: '',
      approvedScreenAt: 0,
      stageOn: !!st.screenTrack
    });
    syncAllVideoSenders(app);
    bindMediaElements(app);
    if (st.transport === 'sfu') syncSfuSession(app).catch(function () {});
    refreshUi(app);
  }

  function syncHostStudentPresenter(app) {
    var st = getSt(app);
    if (st.mode !== 'host') return;
    var rtc = currentRtcMeta(app);
    if (!rtc || (!rtc.voiceOn && !rtc.stageOn)) return;
    var stObj = (app.state && app.state.rtStudentsData) || {};
    var appUid = String(rtc.approvedScreenUid || '');
    if (appUid && stObj[appUid]) {
      var aRtc = stObj[appUid].rtc || {};
      if (aRtc.screenOn && rtc.presenterUid !== appUid) {
        st.hostPreviewOpen = true;
        var nm = String(stObj[appUid].name || 'Học viên').slice(0, 60);
        patchHostRtcMeta(app, {
          stageOn: true,
          presenterUid: appUid,
          presenterName: nm
        }).then(function () {
          syncAllVideoSenders(app);
          bindMediaElements(app);
          if (st.transport === 'sfu') syncSfuSession(app).catch(function () {});
          refreshUi(app);
        });
        return;
      } else if (!aRtc.screenOn && rtc.presenterUid === appUid) {
        hostReclaimStage(app);
        return;
      }
    }
    syncAllVideoSenders(app);
    bindMediaElements(app);
  }

  function hostToggleLaser(app) {
    var st = getSt(app);
    st.laserModeOn = !st.laserModeOn;
    if (st.laserModeOn) st.hostPreviewOpen = true;
    refreshUi(app);
  }

  async function emitLaserPoint(app, x, y, kind) {
    var st = getSt(app);
    if (st.mode !== 'host') return;
    var nx = Math.max(0, Math.min(1, Math.round(Number(x || 0) * 10000) / 10000));
    var ny = Math.max(0, Math.min(1, Math.round(Number(y || 0) * 10000) / 10000));
    var pt = { x: nx, y: ny, kind: kind || 'ring', seq: ++st.laserSeq, at: nowMs() };
    startLaserLoop(app);
    await patchHostRtcMeta(app, { laser: pt });
    drawLaserFrame(app);
  }

  function startLaserLoop(app) {
    var st = getSt(app);
    if (st.laserAnimTimer) return;
    st.laserAnimTimer = setInterval(function () {
      drawLaserFrame(app);
    }, 55);
  }

  function collectActiveLearnerPointers(app) {
    var arObj = (app && app.state && app.state.rtArenaData) || {};
    var now = nowMs();
    var out = [];
    Object.keys(arObj).forEach(function (uid) {
      var ar = arObj[uid];
      var p = ar && ar.rtcPtr;
      if (!p || typeof p.x !== 'number' || typeof p.y !== 'number') return;
      var age = now - Number(p.at || 0);
      if (age >= -5000 && age <= 3500) {
        out.push({
          uid: uid,
          x: Math.max(0, Math.min(1, p.x)),
          y: Math.max(0, Math.min(1, p.y)),
          name: String(p.name || 'Học viên').slice(0, 32),
          age: Math.max(0, age)
        });
      }
    });
    return out;
  }

  async function emitLearnerPointer(app, x, y) {
    var st = getSt(app);
    var r = app && app.state && app.state.rt;
    var rtc = currentRtcMeta(app);
    if (!r || r.mode !== 'learner' || !rtc || !rtc.allowStuPointer || app.rtEnded()) return;
    if (!st.myUid && app._rtAuth && app._rtAuth.uid) st.myUid = app._rtAuth.uid;
    if (!st.myUid) {
      try {
        var tok = await app.rtToken();
        st.myUid = (tok && tok.uid) || '';
      } catch (_) {}
    }
    if (!st.myUid) return;
    var nx = Math.max(0, Math.min(1, Math.round(Number(x || 0) * 10000) / 10000));
    var ny = Math.max(0, Math.min(1, Math.round(Number(y || 0) * 10000) / 10000));
    var pt = {
      x: nx,
      y: ny,
      name: String((app.state && app.state.name) || 'Học viên').slice(0, 32),
      seq: ++st.stuPtrSeq,
      at: nowMs()
    };
    app.setState(function (prev) {
      var prevAr = (prev && prev.rtArenaData) || {};
      var mine = Object.assign({}, prevAr[st.myUid] || {}, { rtcPtr: pt });
      var nextAr = Object.assign({}, prevAr);
      nextAr[st.myUid] = mine;
      return { rtArenaData: nextAr };
    });
    startLaserLoop(app);
    drawLaserFrame(app);
    await app.rtReq('PATCH', 'rooms/' + r.code + '/arena/' + st.myUid, { rtcPtr: pt }).catch(function () {});
  }

  async function openFloatingPipWindow(app) {
    var st = getSt(app);
    var en = app.state.lang === 'en';
    try {
      if (typeof window !== 'undefined' && window.documentPictureInPicture && typeof window.documentPictureInPicture.requestWindow === 'function') {
        if (st.pipWindow && !st.pipWindow.closed) {
          try { st.pipWindow.focus(); } catch (_) {}
          return;
        }
        var pw = await window.documentPictureInPicture.requestWindow({ width: 420, height: 310 });
        st.pipWindow = pw;
        var doc = pw.document;
        doc.body.style.margin = '0';
        doc.body.style.background = '#3A2C22';
        doc.body.style.color = '#F7F2EB';
        doc.body.style.fontFamily = _fM;
        doc.body.style.display = 'flex';
        doc.body.style.flexDirection = 'column';
        doc.body.style.height = '100vh';
        var bar = doc.createElement('div');
        bar.style.cssText = 'display:flex;gap:6px;padding:8px 10px;background:#52382B;align-items:center;justify-content:space-between;flex-wrap:wrap;';
        var bMic = doc.createElement('button');
        bMic.textContent = en ? 'Toggle Teacher Mic' : 'Bật/Tắt Mic GV';
        bMic.style.cssText = 'background:#F2CE73;color:#3A2C22;border:none;border-radius:999px;padding:5px 11px;font-weight:800;font-size:11px;cursor:pointer;';
        bMic.onclick = function () { hostToggleMic(app); };
        var bMuteAll = doc.createElement('button');
        bMuteAll.textContent = en ? 'Mute All' : 'Tắt mic cả lớp';
        bMuteAll.style.cssText = 'background:#FCE8E6;color:#D72638;border:1px solid #D72638;border-radius:999px;padding:5px 11px;font-weight:800;font-size:11px;cursor:pointer;';
        bMuteAll.onclick = function () { hostMuteAll(app); };
        bar.appendChild(bMic);
        bar.appendChild(bMuteAll);
        var vid = doc.createElement('video');
        vid.autoplay = true;
        vid.muted = true;
        vid.playsInline = true;
        vid.style.cssText = 'width:100%;flex:1;min-height:0;object-fit:contain;background:#3A2C22;';
        vid.srcObject = (st.hostPreviewEl && st.hostPreviewEl.srcObject) || st.screenStream || st.camOutStream || null;
        vid.play().catch(function () {});
        doc.body.appendChild(bar);
        doc.body.appendChild(vid);
        return;
      }
      if (st.hostPreviewEl && typeof st.hostPreviewEl.requestPictureInPicture === 'function') {
        if (document.pictureInPictureElement) await document.exitPictureInPicture();
        else await st.hostPreviewEl.requestPictureInPicture();
        return;
      }
    } catch (_) {}
    setNotice(app, en
      ? 'Floating PiP window requires desktop Chrome/Edge with an active video preview.'
      : 'Cửa sổ nổi cần trình duyệt Chrome / Edge trên máy tính khi đang mở khung màn chiếu.', 'info');
  }

  function drawLaserFrame(app) {
    var st = getSt(app);
    var rtc = currentRtcMeta(app);
    var lz = rtc && rtc.laser;
    var stuPtrs = collectActiveLearnerPointers(app);
    var canvases = [st.laserCanvasEl, st.hostLaserCanvasEl].filter(Boolean);
    var clearAll = function () {
      canvases.forEach(function (cv) {
        var ctx = cv.getContext && cv.getContext('2d');
        if (ctx) ctx.clearRect(0, 0, cv.width, cv.height);
      });
    };
    var lzAge = (lz && typeof lz.x === 'number' && typeof lz.y === 'number') ? (nowMs() - Number(lz.at || 0)) : 999999;
    var hasHostLaser = lzAge >= -5000 && lzAge <= 2800;
    if (!hasHostLaser && !stuPtrs.length) {
      clearAll();
      clearInterval(st.laserAnimTimer);
      st.laserAnimTimer = null;
      return;
    }
    var alpha = hasHostLaser ? Math.max(0, 1 - (Math.max(0, lzAge) / 2800)) : 0;
    canvases.forEach(function (cv) {
      var ctx = cv.getContext && cv.getContext('2d');
      if (!ctx) return;
      var w = cv.width || 640;
      var h = cv.height || 360;
      ctx.clearRect(0, 0, w, h);

      if (hasHostLaser) {
        var px = lz.x * w;
        var py = lz.y * h;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(px, py, 20, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(249, 115, 0, 0.26)';
        ctx.fill();
        if (lz.kind !== 'dot') {
          var pulseR = 20 + ((Math.max(0, lzAge) % 700) / 700) * 14;
          ctx.beginPath();
          ctx.arc(px, py, pulseR, 0, Math.PI * 2);
          ctx.strokeStyle = '#D72638';
          ctx.lineWidth = 3.5;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(px, py, 14, 0, Math.PI * 2);
          ctx.strokeStyle = '#FAD45C';
          ctx.lineWidth = 1.8;
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(px, py, 7.5, 0, Math.PI * 2);
        ctx.fillStyle = '#D72638';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(px, py, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.restore();
      }

      stuPtrs.forEach(function (sp) {
        var sx = sp.x * w;
        var sy = sp.y * h;
        var sAlpha = Math.max(0, 1 - (sp.age / 3500));
        var sPulse = 18 + ((sp.age % 750) / 750) * 14;
        ctx.save();
        ctx.globalAlpha = sAlpha;
        ctx.beginPath();
        ctx.arc(sx, sy, 21, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(20, 184, 166, 0.34)';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(sx, sy, sPulse, 0, Math.PI * 2);
        ctx.strokeStyle = '#14B8A6';
        ctx.lineWidth = 3.5;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(sx, sy, 8, 0, Math.PI * 2);
        ctx.fillStyle = '#14B8A6';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = '#F2CE73';
        ctx.fill();
        // Learner Name Tag Pill
        ctx.font = 'bold 12px Montserrat, Arial, sans-serif';
        var tagTxt = sp.name;
        var tw = Math.min(200, Math.max(48, ctx.measureText(tagTxt).width + 16));
        var bx = Math.min(w - tw - 6, Math.max(6, sx + 12));
        var by = sy > 36 ? (sy - 28) : (sy + 14);
        ctx.fillStyle = '#3A2C22';
        ctx.fillRect(bx, by, tw, 22);
        ctx.strokeStyle = '#14B8A6';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(bx, by, tw, 22);
        ctx.fillStyle = '#F2CE73';
        ctx.fillText(tagTxt, bx + 8, by + 15);
        ctx.restore();
      });
    });
  }

  /* ── T-391: 2-Way Composite 1080p/720p Canvas + WebAudio Mixer Recorder + Crash-Safe OPFS + R2 Multipart Upload ── */
  async function getOpfsRecDir() {
    try {
      if (typeof navigator === 'undefined' || !navigator.storage || typeof navigator.storage.getDirectory !== 'function') return null;
      var root = await navigator.storage.getDirectory();
      return await root.getDirectoryHandle('gobita-live-recordings', { create: true });
    } catch (_) {
      return null;
    }
  }

  async function writeOpfsMeta(metaObj) {
    try {
      var dir = await getOpfsRecDir();
      if (!dir) return;
      var fh = await dir.getFileHandle('meta_unfinished.json', { create: true });
      var w = await fh.createWritable();
      await w.write(JSON.stringify(metaObj));
      await w.close();
    } catch (_) {}
  }

  async function clearOpfsMeta() {
    try {
      var dir = await getOpfsRecDir();
      if (!dir) return;
      await dir.removeEntry('meta_unfinished.json');
    } catch (_) {}
  }

  async function checkOpfsCrashRecovery(app) {
    var st = getSt(app);
    if (st.mode !== 'host' || st.recActive) return;
    try {
      var dir = await getOpfsRecDir();
      if (!dir) return;
      var mfh = await dir.getFileHandle('meta_unfinished.json', { create: false });
      var mf = await mfh.getFile();
      var txt = await mf.text();
      var meta = JSON.parse(txt || '{}');
      if (!meta || !meta.fileName) return;
      var rfh = await dir.getFileHandle(meta.fileName, { create: false });
      var rf = await rfh.getFile();
      if (rf && rf.size > 0) {
        st.recoverCandidate = {
          fileName: meta.fileName,
          roomCode: meta.roomCode || '',
          startedAt: Number(meta.startedAt || 0),
          mimeType: meta.mimeType || 'video/mp4',
          ext: meta.ext || 'mp4',
          bytes: rf.size
        };
        refreshUi(app);
      }
    } catch (_) {}
  }

  async function recoverOpfsRecording(app) {
    var st = getSt(app);
    var cand = st.recoverCandidate;
    if (!cand) return;
    try {
      var dir = await getOpfsRecDir();
      if (!dir) return;
      var rfh = await dir.getFileHandle(cand.fileName, { create: false });
      var rf = await rfh.getFile();
      var blob = new Blob([rf], { type: cand.mimeType || 'video/mp4' });
      if (st.lastRecUrl) { try { URL.revokeObjectURL(st.lastRecUrl); } catch (_) {} }
      st.lastRecBlob = blob;
      st.lastRecUrl = URL.createObjectURL(blob);
      st.lastRecFileName = cand.fileName;
      st.lastRecMime = cand.mimeType || 'video/mp4';
      st.lastRecBytes = blob.size;
      st.recCloudUrl = '';
      st.recoverCandidate = null;
      st.recResultModalOpen = true;
      await clearOpfsMeta();
      triggerLocalBlobDownload(st.lastRecUrl, st.lastRecFileName);
      refreshUi(app);
    } catch (_) {}
  }

  async function discardOpfsRecovery(app) {
    var st = getSt(app);
    var cand = st.recoverCandidate;
    st.recoverCandidate = null;
    try {
      var dir = await getOpfsRecDir();
      if (dir && cand && cand.fileName) {
        await dir.removeEntry(cand.fileName).catch(function () {});
      }
    } catch (_) {}
    await clearOpfsMeta();
    refreshUi(app);
  }

  function triggerLocalBlobDownload(url, fileName) {
    if (!url || (typeof window !== 'undefined' && window.__gbSuppressAutoDownload)) return;
    try {
      var a = document.createElement('a');
      a.href = url;
      a.download = fileName || 'gobita-live-recording.mp4';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { try { a.remove(); } catch (_) {} }, 500);
    } catch (_) {}
  }

  function appendOpfsChunk(app, chunkBlob) {
    var st = getSt(app);
    if (!chunkBlob || !chunkBlob.size) return;
    st.opfsQueue = st.opfsQueue.then(async function () {
      if (st.opfsFileHandle && typeof st.opfsFileHandle.createWritable === 'function') {
        try {
          var w = await st.opfsFileHandle.createWritable({ keepExistingData: true });
          await w.seek(st.opfsBytesWritten);
          await w.write(chunkBlob);
          await w.close();
          var nextBytes = st.opfsBytesWritten + chunkBlob.size;
          var nextChunks = st.opfsChunkCount + 1;
          await writeOpfsMeta({
            fileName: st.opfsFileName,
            roomCode: st.code,
            startedAt: st.recStartedAt,
            mimeType: st.recMime,
            ext: st.recExt,
            bytesWritten: nextBytes,
            chunkCount: nextChunks
          });
          st.opfsBytesWritten = nextBytes;
          st.opfsChunkCount = nextChunks;
          return;
        } catch (_) {}
      }
      st.memRecChunks.push(chunkBlob);
      st.opfsBytesWritten += chunkBlob.size;
      st.opfsChunkCount += 1;
    });
  }

  function countMixedAudioSources(app) {
    var st = getSt(app);
    var n = 0;
    if (st.myMicOn && st.micTrack && st.micTrack.readyState === 'live' && st.micTrack.enabled) n++;
    if (st.tabAudioTrack && st.tabAudioTrack.readyState === 'live') n++;
    var stObj = (app.state && app.state.rtStudentsData) || {};
    Object.keys(st.hostPeers || {}).forEach(function (uid) {
      var p = st.hostPeers[uid];
      var sr = (stObj[uid] && stObj[uid].rtc) || {};
      if (p && p.remoteAudioStream && sr.micOn && !isLearnerForceMuted(app, uid)) n++;
    });
    if (st.transport === 'sfu' && ((st.remoteAudioStream && st.remoteAudioStream.getAudioTracks().length) || Object.keys(st.sfuAudioEls || {}).length > 0)) {
      Object.keys(stObj).forEach(function (uid) {
        var sr = (stObj[uid] && stObj[uid].rtc) || {};
        if (sr.micOn && !isLearnerForceMuted(app, uid)) n++;
      });
    }
    return n;
  }

  function resolveSfuVideoStream(st, rtc, ownerUid, role) {
    if (!st || !st.sfuVideoStreams || !rtc || !rtc.sfuTracks || !ownerUid) return null;
    var loc = rtc.sfuTracks[ownerUid];
    if (!loc || !loc.sid || !loc[role]) return null;
    return st.sfuVideoStreams[loc.sid + ':' + loc[role]] || null;
  }

  function syncRecorderSourceVideos(app) {
    var st = getSt(app);
    if (!st.recActive) return;
    var rtc = currentRtcMeta(app) || {};
    var presUid = (rtc.presenterUid && rtc.presenterUid !== st.myUid) ? String(rtc.presenterUid) : '';
    var stuStage = (presUid && st.hostPeers && st.hostPeers[presUid] && st.hostPeers[presUid].remoteStageStream)
      || (presUid ? resolveSfuVideoStream(st, rtc, presUid, 'screen') : null)
      || null;
    var targetStage = stuStage || st.screenStream || st.remoteStageStream || null;
    if (st.recStageVid) {
      if (targetStage && st.recStageVid.srcObject !== targetStage) {
        st.recStageVid.srcObject = targetStage;
        st.recStageVid.play().catch(function () {});
      } else if (!targetStage && st.recStageVid.srcObject) {
        st.recStageVid.srcObject = null;
      }
    }
    var targetPip = st.camOutStream || st.remotePipStream || null;
    if (!targetPip) {
      var spkPeerUid = Object.keys(st.hostPeers || {}).find(function (u) {
        return st.hostPeers[u] && st.hostPeers[u].remoteCamStream;
      });
      if (spkPeerUid) targetPip = st.hostPeers[spkPeerUid].remoteCamStream;
    }
    if (st.recPipVid) {
      if (targetPip && st.recPipVid.srcObject !== targetPip) {
        st.recPipVid.srcObject = targetPip;
        st.recPipVid.play().catch(function () {});
      } else if (!targetPip && st.recPipVid.srcObject) {
        st.recPipVid.srcObject = null;
      }
    }
  }

  function drawCompositeRecFrame(app) {
    var st = getSt(app);
    if (!st.recActive || !st.recCanvas) return;
    syncRecorderSourceVideos(app);
    st.recPeakMixedSources = Math.max(st.recPeakMixedSources || 0, countMixedAudioSources(app));
    var ctx = st.recCanvas.getContext('2d');
    if (!ctx) return;
    var W = st.recCanvas.width;
    var H = st.recCanvas.height;
    ctx.fillStyle = '#3A2C22';
    ctx.fillRect(0, 0, W, H);

    var sv = st.recStageVid;
    if (sv && sv.srcObject && sv.readyState >= 2 && sv.videoWidth > 0) {
      var vr = sv.videoWidth / sv.videoHeight;
      var cr = W / H;
      var dw = W, dh = H, dx = 0, dy = 0;
      if (vr > cr) { dh = W / vr; dy = (H - dh) / 2; }
      else { dw = H * vr; dx = (W - dw) / 2; }
      try { ctx.drawImage(sv, dx, dy, dw, dh); } catch (_) {}
    } else {
      ctx.fillStyle = '#52382B';
      ctx.fillRect(80, 120, W - 160, H - 240);
      ctx.fillStyle = '#F2CE73';
      ctx.font = 'bold 34px Montserrat, sans-serif';
      ctx.fillText('GOBITA LIVE ROOM · ' + (st.code || ''), 130, 340);
      ctx.fillStyle = '#EDE4D8';
      ctx.font = '600 22px Montserrat, sans-serif';
      ctx.fillText('Ghi âm & đàm thoại 2 chiều toàn lớp (Giáo viên + Học viên)', 130, 392);
    }

    // Composite live Teacher Laser Pointer onto recording!
    var rtc = currentRtcMeta(app) || {};
    var lz = rtc.laser;
    if (lz && typeof lz.x === 'number' && typeof lz.y === 'number') {
      var age = nowMs() - Number(lz.at || 0);
      if (age >= 0 && age <= 2800) {
        var lx = lz.x * W, ly = lz.y * H;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - age / 2800);
        ctx.beginPath(); ctx.arc(lx, ly, 32, 0, Math.PI * 2);
        ctx.strokeStyle = '#D72638'; ctx.lineWidth = 5; ctx.stroke();
        ctx.beginPath(); ctx.arc(lx, ly, 10, 0, Math.PI * 2);
        ctx.fillStyle = '#D72638'; ctx.fill();
        ctx.restore();
      }
    }

    // Composite Spotlight Camera PiP in bottom-right corner
    var pv = st.recPipVid;
    if (pv && pv.srcObject && pv.readyState >= 2 && pv.videoWidth > 0) {
      var pw = 240, ph = 180, px = W - pw - 24, py = H - ph - 24;
      ctx.save();
      ctx.fillStyle = '#3A2C22';
      ctx.fillRect(px - 3, py - 3, pw + 6, ph + 6);
      ctx.strokeStyle = '#F2CE73';
      ctx.lineWidth = 3;
      ctx.strokeRect(px - 2, py - 2, pw + 4, ph + 4);
      try { ctx.drawImage(pv, px, py, pw, ph); } catch (_) {}
      ctx.restore();
    }

    // Top-right live recording timecode pill (ensures frame progression + clear replay timestamp)
    var recAgeMs = Math.max(0, nowMs() - (st.recStartedAt || nowMs()));
    var recClock = 'REC ' + formatMmSs(Math.floor(recAgeMs / 1000));
    ctx.save();
    ctx.fillStyle = (Math.floor(recAgeMs / 500) % 2 === 0) ? '#D72638' : '#B81D2C';
    ctx.fillRect(W - 148, 20, 124, 30);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 14px Montserrat, sans-serif';
    ctx.fillText(recClock, W - 128, 40);
    ctx.restore();

    // Active speakers caption bar (proves 2-way voice attribution on replay)
    var spkNames = [];
    if (st.myMicOn) spkNames.push(String(rtc.hostName || app.state.name || 'GV'));
    var stObj = (app.state && app.state.rtStudentsData) || {};
    Object.keys(stObj).forEach(function (u) {
      var sr = (stObj[u] && stObj[u].rtc) || {};
      if (sr.micOn && !isLearnerForceMuted(app, u)) {
        spkNames.push(String(stObj[u].name || 'HV'));
      }
    });
    if (spkNames.length) {
      var label = 'Mic 2 chiều: ' + spkNames.slice(0, 4).join(' · ');
      ctx.save();
      ctx.fillStyle = 'rgba(58, 44, 34, 0.82)';
      ctx.fillRect(24, H - 56, Math.min(W - 300, Math.max(240, label.length * 10 + 36)), 36);
      ctx.fillStyle = '#F2CE73';
      ctx.font = 'bold 16px Montserrat, sans-serif';
      ctx.fillText(label, 38, H - 32);
      ctx.restore();
    }
  }

  function startUnthrottledRecClock(app) {
    var st = getSt(app);
    stopUnthrottledRecClock(app);
    var fastTest = (typeof window !== 'undefined' && Number(window.__gbRecTimesliceMs) > 0 && Number(window.__gbRecTimesliceMs) <= 1000);
    var tickMs = fastTest ? 32 : 41; // 24fps prod (100-frame H.264 GOP flushes every ~4.1s to OPFS), 31fps fast-test (~3.2s/GOP)
    try {
      var blob = new Blob([
        'var t=null;onmessage=function(e){clearInterval(t);if(e.data&&e.data.cmd==="start"){t=setInterval(function(){postMessage(1);},e.data.ms||41);}};'
      ], { type: 'text/javascript' });
      st.recWorkerUrl = URL.createObjectURL(blob);
      st.recWorker = new Worker(st.recWorkerUrl);
      st.recWorker.onmessage = function () { drawCompositeRecFrame(app); };
      st.recWorker.postMessage({ cmd: 'start', ms: tickMs });
      st.recWorkerClockUsed = true;
      return;
    } catch (_) {}
    st.recWorkerClockUsed = false;
    st.recFallbackTimer = setInterval(function () { drawCompositeRecFrame(app); }, tickMs);
  }

  function stopUnthrottledRecClock(app) {
    var st = getSt(app);
    if (st.recWorker) {
      try { st.recWorker.postMessage('stop'); st.recWorker.terminate(); } catch (_) {}
      st.recWorker = null;
    }
    if (st.recWorkerUrl) {
      try { URL.revokeObjectURL(st.recWorkerUrl); } catch (_) {}
      st.recWorkerUrl = '';
    }
    clearInterval(st.recFallbackTimer);
    st.recFallbackTimer = null;
  }

  async function hostToggleRecording(app) {
    var st = getSt(app);
    if (st.recActive) await hostStopRecording(app);
    else await hostStartRecording(app);
  }

  async function hostStartRecording(app) {
    var st = getSt(app);
    var en = app.state.lang === 'en';
    if (st.recActive || st.mode !== 'host') return;
    if (typeof MediaRecorder === 'undefined') {
      setNotice(app, en ? 'This browser does not support MediaRecorder.' : 'Trình duyệt này chưa hỗ trợ ghi hình trực tiếp.', 'warn');
      return;
    }
    ensureAudioGraph(app);
    rebuildHostAudioRouting(app);

    // Attach 0-gain keep-alive oscillator to hostMasterDest so audio clock stays continuous even during silence
    if (st.audioCtx && st.hostMasterDest && !st.recKeepAliveOsc) {
      try {
        var osc = st.audioCtx.createOscillator();
        var g = st.audioCtx.createGain();
        g.gain.value = 0;
        osc.connect(g);
        g.connect(st.hostMasterDest);
        osc.start();
        st.recKeepAliveOsc = osc;
        st.recKeepAliveGain = g;
      } catch (_) {}
    }

    var picked = pickRecorderMime();
    var ts = nowMs();
    var dNow = new Date(ts);
    var p2 = function (n) { return String(n).padStart(2, '0'); };
    var rawCohort = String(((app.state && app.state.rtMetaData) || {}).cohortName || st.code || 'Lop').normalize ? String(((app.state && app.state.rtMetaData) || {}).cohortName || st.code || 'Lop').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D') : String(st.code || 'Lop');
    var cleanSlug = rawCohort.replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 28) || (st.code || 'Live');
    var fName = 'Gobita_' + cleanSlug + '_' + dNow.getFullYear() + '-' + p2(dNow.getMonth() + 1) + '-' + p2(dNow.getDate()) + '_' + p2(dNow.getHours()) + '-' + p2(dNow.getMinutes()) + '-' + p2(dNow.getSeconds()) + '.' + picked.ext;
    st.recMime = picked.mime || (picked.ext === 'mp4' ? 'video/mp4' : 'video/webm');
    st.recExt = picked.ext;
    st.opfsFileName = fName;
    st.opfsBytesWritten = 0;
    st.opfsChunkCount = 0;
    st.memRecChunks = [];
    st.opfsFileHandle = null;
    st.opfsQueue = Promise.resolve();
    st.recPeakMixedSources = countMixedAudioSources(app);
    st.recCloudUrl = '';

    try {
      var dir = await getOpfsRecDir();
      if (dir) {
        st.opfsFileHandle = await dir.getFileHandle(fName, { create: true });
        await writeOpfsMeta({
          fileName: fName,
          roomCode: st.code,
          startedAt: ts,
          mimeType: st.recMime,
          ext: st.recExt,
          bytesWritten: 0,
          chunkCount: 0
        });
      }
    } catch (_) {
      st.opfsFileHandle = null;
    }

    var cv = document.createElement('canvas');
    cv.width = 1280;
    cv.height = 720;
    st.recCanvas = cv;
    var sv = document.createElement('video');
    sv.muted = true; sv.playsInline = true; sv.autoplay = true;
    st.recStageVid = sv;
    var pv = document.createElement('video');
    pv.muted = true; pv.playsInline = true; pv.autoplay = true;
    st.recPipVid = pv;

    st.recActive = true;
    st.recStartedAt = ts;
    st.recElapsedSec = 0;
    st.recStartBannerDismissed = false;
    drawCompositeRecFrame(app);
    startUnthrottledRecClock(app);

    var fastFps = (typeof window !== 'undefined' && Number(window.__gbRecTimesliceMs) > 0 && Number(window.__gbRecTimesliceMs) <= 1000) ? 30 : 24;
    var vStream = cv.captureStream(fastFps);
    var aTracks = (st.hostMasterDest && st.hostMasterDest.stream) ? st.hostMasterDest.stream.getAudioTracks() : [];
    var combined = new MediaStream([].concat(vStream.getVideoTracks(), aTracks));
    var mr = null;
    try {
      mr = picked.mime
        ? new MediaRecorder(combined, { mimeType: picked.mime, videoBitsPerSecond: 1800000, audioBitsPerSecond: 128000 })
        : new MediaRecorder(combined);
    } catch (_) {
      mr = new MediaRecorder(combined);
      st.recMime = mr.mimeType || 'video/webm';
    }
    st.recorder = mr;
    mr.ondataavailable = function (ev) {
      if (ev && ev.data && ev.data.size > 0) appendOpfsChunk(app, ev.data);
    };
    var sliceMs = (typeof window !== 'undefined' && Number(window.__gbRecTimesliceMs) >= 150)
      ? Number(window.__gbRecTimesliceMs)
      : 5000;
    mr.start(sliceMs);

    clearInterval(st.recTickTimer);
    st.recTickTimer = setInterval(function () {
      if (!st.recActive) return;
      st.recElapsedSec = Math.max(0, Math.floor((nowMs() - st.recStartedAt) / 1000));
      refreshUi(app);
    }, 1000);

    await patchHostRtcMeta(app, { recActive: true, recStartedAt: ts });
    try {
      if (app && typeof app.ssFlashMsg === 'function') {
        app.ssFlashMsg(en
          ? 'Class recording started! Capturing shared screen & class audio (.MP4)'
          : 'Đã bắt đầu ghi lại buổi học! Đang thu màn hình chiếu & tiếng cả lớp (.MP4)');
      }
    } catch (_) {}
    refreshUi(app);
  }

  async function hostStopRecording(app) {
    var st = getSt(app);
    if (!st.recActive) return;
    st.recActive = false;
    clearInterval(st.recTickTimer);
    st.recTickTimer = null;
    clearInterval(st.recFlushTimer);
    st.recFlushTimer = null;
    drawCompositeRecFrame(app);

    var mr = st.recorder;
    st.recorder = null;
    if (mr && mr.state !== 'inactive') {
      await new Promise(function (resolve) {
        var done = false;
        var finish = function () { if (!done) { done = true; resolve(); } };
        mr.addEventListener('stop', finish, { once: true });
        setTimeout(finish, 1800);
        try { mr.stop(); } catch (_) { finish(); }
      });
    }
    stopUnthrottledRecClock(app);
    if (st.recStageVid) { try { st.recStageVid.srcObject = null; } catch (_) {} st.recStageVid = null; }
    if (st.recPipVid) { try { st.recPipVid.srcObject = null; } catch (_) {} st.recPipVid = null; }
    st.recCanvas = null;

    await st.opfsQueue.catch(function () {});
    var finalBlob = null;
    if (st.opfsFileHandle) {
      try {
        var f = await st.opfsFileHandle.getFile();
        finalBlob = new Blob([f], { type: st.recMime || 'video/mp4' });
      } catch (_) {}
    }
    if (!finalBlob) {
      finalBlob = new Blob(st.memRecChunks, { type: st.recMime || 'video/webm' });
    }
    st.memRecChunks = [];
    if (st.lastRecUrl) { try { URL.revokeObjectURL(st.lastRecUrl); } catch (_) {} }
    st.lastRecBlob = finalBlob;
    st.lastRecUrl = URL.createObjectURL(finalBlob);
    st.lastRecFileName = st.opfsFileName || ('gobita_live_' + nowMs() + '.' + st.recExt);
    st.lastRecMime = st.recMime;
    st.lastRecBytes = finalBlob.size;
    st.lastRecMixedSources = Math.max(st.recPeakMixedSources || 0, countMixedAudioSources(app));

    await clearOpfsMeta();
    await patchHostRtcMeta(app, { recActive: false });
    st.recResultModalOpen = true;
    triggerLocalBlobDownload(st.lastRecUrl, st.lastRecFileName);
    refreshUi(app);

    if (workerUrlOf(app) && st.r2Configured === true && finalBlob.size > 0) {
      uploadRecordingToR2(app).catch(function () {});
    }
  }

  async function uploadRecordingToR2(app) {
    var st = getSt(app);
    var en = app.state.lang === 'en';
    var base = workerUrlOf(app);
    if (!st.lastRecBlob || st.recUploadingR2) return;
    if (!base) {
      setNotice(app, en
        ? 'Recording saved on your computer. Set RTC_WORKER_URL (Cloudflare R2) to enable 1-click cloud upload.'
        : 'Bản ghi đã lưu về máy. Điền RTC_WORKER_URL (Cloudflare R2) nếu muốn tải tự động lên đám mây.', 'info');
      return;
    }
    st.recUploadingR2 = true;
    refreshUi(app);
    try {
      var cRes = await callWorker(app, 'POST', '/r2/multipart/create', {
        fileName: st.lastRecFileName || 'recording.mp4',
        mimeType: st.lastRecMime || 'video/mp4'
      });
      if (!cRes || !cRes.ok || !cRes.data.key || !cRes.data.uploadId) {
        throw new Error('r2_create_failed');
      }
      var key = cRes.data.key;
      var uploadId = cRes.data.uploadId;
      var PART_SIZE = 5 * 1024 * 1024 + 262144; // 5.25 MiB (>= R2 5 MiB minimum for multi-part)
      var total = st.lastRecBlob.size;
      var parts = [];
      var partNo = 1;
      var sess = String((app.state && app.state.cloudSession) || '');
      var roomCode = (app.state && app.state.rt && app.state.rt.code) || '';
      for (var offset = 0; offset < total || (total === 0 && partNo === 1); offset += PART_SIZE) {
        var slice = st.lastRecBlob.slice(offset, Math.min(total, offset + PART_SIZE));
        var pUrl = base + '/r2/multipart/part?key=' + encodeURIComponent(key) + '&uploadId=' + encodeURIComponent(uploadId) + '&partNumber=' + partNo;
        var pHttp = await fetch(pUrl, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/octet-stream',
            'X-Gobita-Session': sess,
            'X-Gobita-Room': roomCode
          },
          body: slice
        });
        var pData = await pHttp.json().catch(function () { return null; });
        if (!pHttp.ok || !pData || !pData.etag) throw new Error('r2_part_failed');
        parts.push({ partNumber: partNo, etag: pData.etag });
        partNo++;
        if (total === 0) break;
      }
      var doneRes = await callWorker(app, 'POST', '/r2/multipart/complete', {
        key: key,
        uploadId: uploadId,
        parts: parts
      });
      if (!doneRes || !doneRes.ok || !doneRes.data.replayPath) throw new Error('r2_complete_failed');
      st.recCloudUrl = base + doneRes.data.replayPath;
      await patchHostRtcMeta(app, { lastReplayUrl: st.recCloudUrl });
      setNotice(app, en ? 'Uploaded 2-way class recording to Gobita Cloud R2!' : 'Đã tải bản ghi 2 chiều lên kho đám mây R2 của lớp!', 'info');
    } catch (_) {
      setNotice(app, en ? 'Cloud R2 upload unavailable — your local recording file is safe.' : 'Chưa đẩy lên R2 — tệp bản ghi trên máy tính của bạn vẫn an toàn 100%.', 'warn');
    } finally {
      st.recUploadingR2 = false;
      refreshUi(app);
    }
  }

  /* ── TA Scoped Mic Control Actions (writes to rooms/{code}/hints/{uid}/_rtc_cmd — 100% enforced by database.rules.json) ── */
  async function taSendRtcCmd(app, uid, cmd) {
    var r = app.state && app.state.rt;
    if (!r || !uid) return;
    var rec = { cmd: cmd, by: String(app.state.name || 'TA').slice(0, 50), at: nowMs() };
    await app.rtReq('PUT', 'rooms/' + r.code + '/hints/' + uid + '/_rtc_cmd', rec).catch(function () {});
  }

  /* ── Learner Actions ── */
  async function learnerSetMic(app, nextOn, fromPtt) {
    var st = getSt(app);
    var en = app.state.lang === 'en';
    var rtc = currentRtcMeta(app);
    if (!rtc || !rtc.voiceOn) return;
    var vmode = rtc.voiceMode || 'open';
    var isInvited = !!(rtc.invitedUids && st.myUid && rtc.invitedUids[st.myUid]);
    if (nextOn) {
      if (vmode === 'hand' && !isInvited) {
        st.handVoice = true;
        scheduleLearnerRtcPush(app);
        setNotice(app, en ? 'Raised hand to speak — waiting for teacher approval.' : 'Đã giơ tay xin phát biểu — chờ Giáo viên mời bật mic.', 'info');
        return;
      }
      if (vmode === 'ptt' && !fromPtt && !isInvited) {
        setNotice(app, en ? 'Hold Spacebar (or press & hold the Talk button) to speak.' : 'Hãy nhấn giữ phím dài Space (hoặc nhấn giữ nút Giữ để nói) khi phát biểu.', 'info');
        return;
      }
      try {
        unlockAudioPlayback(app);
        st._myUnmutedAt = nowMs();
        st.myMicOn = true;
        st.pttHolding = !!fromPtt;
        st.handVoice = false;
        st.inviteBannerOpen = false;
        await acquireMic(app);
        if (st.micTrack) st.micTrack.enabled = true;
        syncAllVideoSenders(app);
        if (st.transport === 'sfu') {
          await syncSfuSession(app);
          scheduleLearnerRtcPush(app, null, true);
        } else {
          scheduleLearnerRtcPush(app);
        }
        refreshUi(app);
      } catch (_) {
        st.myMicOn = false;
        st.pttHolding = false;
        setNotice(app, en ? 'Microphone blocked — allow Microphone in your browser address bar.' : 'Chưa cấp quyền Micro — hãy bấm ổ khóa trên thanh địa chỉ để Cho phép Micro.', 'warn');
      }
    } else {
      st.myMicOn = false;
      st.pttHolding = false;
      st.speaking = false;
      st.micLevel = 0;
      if (st.micTrack) st.micTrack.enabled = false;
      syncAllVideoSenders(app);
      scheduleLearnerRtcPush(app);
      if (st.transport === 'sfu') syncSfuSession(app).catch(function () {});
      refreshUi(app);
    }
  }

  function learnerToggleHand(app) {
    var st = getSt(app);
    st.handVoice = !st.handVoice;
    scheduleLearnerRtcPush(app);
    refreshUi(app);
  }

  function learnerRequestScreen(app) {
    var st = getSt(app);
    var en = app.state.lang === 'en';
    if (!canCaptureDisplayScreen()) {
      setNotice(app, en
        ? 'Mobile browsers do not support screen sharing — please use a computer or paste a screenshot into the Workspace.'
        : 'Trình duyệt điện thoại chưa hỗ trợ chiếu màn hình — hãy mở trên máy tính hoặc dán ảnh chụp màn hình vào Khu làm việc.', 'warn');
      return;
    }
    var rtc = currentRtcMeta(app);
    if (rtc && rtc.approvedScreenUid === st.myUid && !st.myScreenOn) {
      st.screenBannerOpen = true;
      refreshUi(app);
      return;
    }
    st.handScreen = !st.handScreen;
    scheduleLearnerRtcPush(app);
    setNotice(app, st.handScreen
      ? (en ? 'Requested to share screen for review — waiting for teacher approval.' : 'Đã xin chiếu màn hình sửa bài — chờ Giáo viên bấm duyệt.')
      : null, 'info');
  }

  async function learnerStartApprovedScreen(app) {
    var st = getSt(app);
    var en = app.state.lang === 'en';
    if (!canCaptureDisplayScreen()) {
      learnerRequestScreen(app);
      return;
    }
    try {
      await acquireDisplayScreen(app);
      st.myScreenOn = true;
      st.handScreen = false;
      st.screenBannerOpen = false;
      syncAllVideoSenders(app);
      bindMediaElements(app);
      scheduleLearnerRtcPush(app);
      if (st.transport === 'sfu') syncSfuSession(app).catch(function () {});
      refreshUi(app);
    } catch (_) {
      setNotice(app, en
        ? 'Screen share cancelled or blocked by browser.'
        : 'Chưa bật được chiếu màn hình — hãy chọn cửa sổ/màn hình rồi bấm Chia sẻ.', 'warn');
    }
  }

  function learnerStopScreen(app, silent) {
    var st = getSt(app);
    st.myScreenOn = false;
    st.handScreen = false;
    st.screenBannerOpen = false;
    stopScreenCapture(app, true);
    syncAllVideoSenders(app);
    bindMediaElements(app);
    scheduleLearnerRtcPush(app);
    if (st.transport === 'sfu') syncSfuSession(app).catch(function () {});
    if (!silent) refreshUi(app);
  }

  function bindKeyboardPtt(app) {
    var st = getSt(app);
    if (st.keyHandlersBound) return;
    st.keyHandlersBound = true;
    st.onKeyDown = function (ev) {
      if (!ev || ev.code !== 'Space' || ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (!app.state || app.state.screen !== 'live' || !app.state.rt || app.state.rt.mode !== 'learner' || app.rtEnded()) return;
      if (isEditableTarget(ev.target) || isEditableTarget(document.activeElement)) return;
      var rtc = currentRtcMeta(app);
      if (!rtc || !rtc.voiceOn) return;
      var vmode = rtc.voiceMode || 'open';
      var isInvited = !!(rtc.invitedUids && st.myUid && rtc.invitedUids[st.myUid]);
      if (vmode === 'hand' && !isInvited) return;
      ev.preventDefault();
      if (!st.pttHolding) {
        learnerSetMic(app, true, true);
      }
    };
    st.onKeyUp = function (ev) {
      if (!ev || ev.code !== 'Space') return;
      if (st.pttHolding) {
        ev.preventDefault();
        learnerSetMic(app, false, false);
      }
    };
    st.onWinBlur = function () {
      if (st.pttHolding) learnerSetMic(app, false, false);
    };
    window.addEventListener('keydown', st.onKeyDown);
    window.addEventListener('keyup', st.onKeyUp);
    window.addEventListener('blur', st.onWinBlur);
  }

  function unbindKeyboardPtt(app) {
    var st = getSt(app);
    if (!st.keyHandlersBound) return;
    st.keyHandlersBound = false;
    if (st.onKeyDown) window.removeEventListener('keydown', st.onKeyDown);
    if (st.onKeyUp) window.removeEventListener('keyup', st.onKeyUp);
    if (st.onWinBlur) window.removeEventListener('blur', st.onWinBlur);
  }

  function bindMediaElements(app) {
    var st = getSt(app);
    var rtc = currentRtcMeta(app) || {};
    var presUid = (rtc.presenterUid && rtc.presenterUid !== st.myUid) ? String(rtc.presenterUid) : '';
    var sfuRemoteStage = null;
    if (st.transport === 'sfu') {
      var targetPresUid = String(rtc.presenterUid || rtc.hostUid || '');
      sfuRemoteStage = resolveSfuVideoStream(st, rtc, targetPresUid, 'screen')
        || resolveSfuVideoStream(st, rtc, String(rtc.hostUid || ''), 'screen');
    }
    if (st.stageVideoEl) {
      var stgStream = st.mode === 'host'
        ? st.screenStream
        : ((rtc.presenterUid === st.myUid && st.myScreenOn && st.screenStream) ? st.screenStream : (sfuRemoteStage || st.remoteStageStream));
      if (stgStream && st.stageVideoEl.srcObject !== stgStream) {
        st.stageFrameReady = false;
        st.stageVideoEl.srcObject = stgStream;
        st.stageVideoEl.play().catch(function () {});
      } else if (!stgStream && st.stageVideoEl.srcObject) {
        st.stageFrameReady = false;
        st.stageVideoEl.srcObject = null;
      }
      if (stgStream && !st.stageFrameReady && st.stageVideoEl.readyState >= 2 && st.stageVideoEl.videoWidth > 0) {
        st.stageFrameReady = true;
      }
    }
    if (st.pipVideoEl) {
      var sfuHostCam = (st.transport === 'sfu' && rtc.hostCamOn && rtc.hostUid)
        ? resolveSfuVideoStream(st, rtc, String(rtc.hostUid), 'cam')
        : null;
      var pipStream = st.mode === 'host'
        ? st.camOutStream
        : (st.myCamOn && st.camOutStream ? st.camOutStream : (rtc.hostCamOn ? (sfuHostCam || st.remotePipStream) : null));
      if (pipStream && st.pipVideoEl.srcObject !== pipStream) {
        st.pipVideoEl.srcObject = pipStream;
        st.pipVideoEl.play().catch(function () {});
      } else if (!pipStream && st.pipVideoEl.srcObject) {
        st.pipVideoEl.srcObject = null;
      }
    }
    if (st.hostPreviewEl) {
      var stuRemoteStage = (presUid && st.hostPeers && st.hostPeers[presUid] && st.hostPeers[presUid].remoteStageStream)
        || (presUid ? resolveSfuVideoStream(st, rtc, presUid, 'screen') : null)
        || null;
      var prevStream = stuRemoteStage || st.screenStream || st.camOutStream;
      if (prevStream && st.hostPreviewEl.srcObject !== prevStream) {
        st.hostPreviewEl.srcObject = prevStream;
        st.hostPreviewEl.play().catch(function () {});
      }
    }
    syncSfuAudioSinks(app);
    if (st.remoteAudioEl && st.transport !== 'sfu') {
      st.remoteAudioEl.muted = !!st.speakerMuted;
      if (st.remoteAudioStream && st.remoteAudioEl.srcObject !== st.remoteAudioStream) {
        st.remoteAudioEl.srcObject = st.remoteAudioStream;
        st.remoteAudioEl.play().then(function () {
          if (st.autoplayBlocked) { st.autoplayBlocked = false; refreshUi(app); }
        }).catch(function () {
          st.autoplayBlocked = true;
          refreshUi(app);
        });
      }
    }
  }

  /* ── Lifecycle Hooks Called from src/app.ts ── */
  function onRoomEnter(app, r) {
    var st = getSt(app);
    onRoomLeave(app, true);
    st.code = (r && r.code) || '';
    st.mode = (r && r.mode) || 'learner';
    st.lastMuteAllSeq = -1;
    st.lastForceMuteAt = 0;
    st.lastInviteAt = 0;
    st.inviteBannerOpen = false;
    if (workerUrlOf(app)) {
      ensureIceReady(app); // Pre-warm ICE + SFU transport immediately on room entry (<0.1s stage picker later!)
    }
    if (st.mode === 'learner') {
      bindKeyboardPtt(app);
    } else if (st.mode === 'host') {
      checkOpfsCrashRecovery(app);
    }
    app.rtToken().then(function (a) {
      if (a && a.uid) st.myUid = a.uid;
      onRtState(app);
    }).catch(function () {});
  }

  function onRoomLeave(app, keepObj) {
    var st = app && app._gbRtcState;
    if (!st) return;
    st.rtcEpoch = (st.rtcEpoch || 0) + 1;
    st.sfuPending = false;
    unbindKeyboardPtt(app);
    clearInterval(st.meterTimer); st.meterTimer = null;
    clearInterval(st.camBlurTimer); st.camBlurTimer = null;
    clearInterval(st.usageTimer); st.usageTimer = null;
    clearInterval(st.laserAnimTimer); st.laserAnimTimer = null;
    clearInterval(st.recTickTimer); st.recTickTimer = null;
    clearInterval(st.recFlushTimer); st.recFlushTimer = null;
    clearTimeout(st.hiccupTimer); st.hiccupTimer = null;
    clearTimeout(st.myPushTimer); st.myPushTimer = null;
    stopUnthrottledRecClock(app);
    if (st.recorder && st.recorder.state !== 'inactive') {
      try { st.recorder.stop(); } catch (_) {}
      st.recorder = null;
    }
    if (st.recKeepAliveOsc) {
      try { st.recKeepAliveOsc.stop(); } catch (_) {}
      st.recKeepAliveOsc = null;
      st.recKeepAliveGain = null;
    }
    if (st.lastRecUrl && !keepObj) {
      try { URL.revokeObjectURL(st.lastRecUrl); } catch (_) {}
      st.lastRecUrl = '';
    }
    stopScreenCapture(app, true);
    stopLocalCamera(app);
    if (st.micStream) {
      try { st.micStream.getTracks().forEach(function (t) { t.stop(); }); } catch (_) {}
      st.micStream = null;
      st.micTrack = null;
    }
    Object.keys(st.hostPeers || {}).forEach(function (u) { closeHostPeer(st.hostPeers[u]); });
    st.hostPeers = {};
    clearTimeout(st.sfuRetryTimer);
    st.sfuRetryTimer = null;
    st.sfuRetryCount = 0;
    cleanupAllSfuAudio(st);
    st.sfuVideoStreams = {};
    st.stageFrameReady = false;
    st.iceInitDone = false;
    st.iceInitPromise = null;
    if (st.sfuPc) {
      try { st.sfuPc.close(); } catch (_) {}
      st.sfuPc = null;
      st.sfuSessionId = '';
      st.sfuPublished = {};
      st.sfuSubscribed = {};
      st.sfuMidRole = {};
      st.sfuTrackMeta = {};
    }
    if (st.learnerPc) {
      try { st.learnerPc.close(); } catch (_) {}
      st.learnerPc = null;
    }
    if (st.silentAudio && st.silentAudio.osc) {
      try { st.silentAudio.osc.stop(); } catch (_) {}
      st.silentAudio = null;
    }
    if (st.audioCtx) {
      try { st.audioCtx.close().catch(function () {}); } catch (_) {}
      st.audioCtx = null;
    }
    st.hostMasterDest = null;
    st.hostSpeakerDest = null;
    st.learnerAppliedRev = 0;
    st.myMicOn = false;
    st.myCamOn = false;
    st.myScreenOn = false;
    st.handScreen = false;
    st.screenBannerOpen = false;
    st.laserModeOn = false;
    st.hostPreviewExpanded = false;
    st.stuPointerModeOn = false;
    st.toolsModalOpen = false;
    st.recResultModalOpen = false;
    if (st.pipWindow && !st.pipWindow.closed) {
      try { st.pipWindow.close(); } catch (_) {}
    }
    st.pipWindow = null;
    st.hiccupDetected = false;
    st.recActive = false;
    st.hostSessionBooted = false;
    st.hostRtcShadow = null;
    st._cleanedStaleHostMeta = false;
    st.pttHolding = false;
    st.handVoice = false;
    if (!keepObj) app._gbRtcState = null;
  }

  function onRtState(app) {
    if (!app || !app.state || !app.state.rt) return;
    var st = getSt(app);
    st.mode = app.state.rt.mode;
    var rtc = currentRtcMeta(app);
    var activeStuPtrs = collectActiveLearnerPointers(app);
    if ((rtc && rtc.laser && nowMs() - Number(rtc.laser.at || 0) < 2800) || activeStuPtrs.length > 0) {
      startLaserLoop(app);
      drawLaserFrame(app);
    }
    if (st.mode !== 'host' && (!rtc || !rtc.allowStuPointer) && st.stuPointerModeOn) {
      st.stuPointerModeOn = false;
    }
    if (st.mode === 'host') {
      if (!st.hostSessionBooted && !st.busy && !st._cleanedStaleHostMeta && rtc && (rtc.voiceOn || rtc.stageOn || rtc.recActive)) {
        st._cleanedStaleHostMeta = true;
        patchHostRtcMeta(app, { voiceOn: false, stageOn: false, recActive: false, peers: {} });
        checkOpfsCrashRecovery(app);
        return;
      }
      rebuildHostAudioRouting(app);
      syncHostStudentPresenter(app);
      ensureHostPeersConnected(app).catch(function () {});
    } else {
      bindKeyboardPtt(app);
      syncLearnerConnection(app).catch(function () {});
    }
  }

  /* ── UI Renderers (100% Gobita Warm Storybook Design System · Vector Icons Only · 0 Emojis) ── */
  function btnStyle(bg, color, pad, fs, border, extra) {
    return Object.assign({
      background: bg,
      color: color,
      border: border || 'none',
      borderRadius: '999px',
      padding: pad || '7px 13px',
      fontFamily: _fM,
      fontSize: fs || '11.5px',
      fontWeight: 800,
      cursor: 'pointer',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      lineHeight: 1.25,
      textAlign: 'left'
    }, extra || {});
  }

  function renderAudioSinkEl(app, h) {
    var st = getSt(app);
    return h('audio', {
      'data-rt': 'rtc-remote-audio',
      autoPlay: true,
      playsInline: true,
      muted: !!st.speakerMuted,
      style: { display: 'none' },
      ref: function (el) {
        st.remoteAudioEl = el;
        if (el) bindMediaElements(app);
      }
    });
  }

  function renderLaserCanvas(app, h, isHostInteractive) {
    var st = getSt(app);
    var rtc = currentRtcMeta(app) || {};
    var isLearnerInteractive = !isHostInteractive && st.mode === 'learner' && !!rtc.allowStuPointer && !!st.stuPointerModeOn;
    var canInteract = (isHostInteractive && st.laserModeOn) || isLearnerInteractive;
    var onPtr = function (ev, kind) {
      if (!canInteract || !ev || !ev.currentTarget) return;
      var rect = ev.currentTarget.getBoundingClientRect();
      if (!rect || !rect.width || !rect.height) return;
      var x = (ev.clientX - rect.left) / rect.width;
      var y = (ev.clientY - rect.top) / rect.height;
      if (isHostInteractive) {
        if (kind === 'dot' && nowMs() - (st.lastLaserPushAt || 0) < 110) return;
        st.lastLaserPushAt = nowMs();
        emitLaserPoint(app, x, y, kind);
      } else if (isLearnerInteractive) {
        if (kind === 'dot' && nowMs() - (st.lastStuPtrPushAt || 0) < 85) return;
        st.lastStuPtrPushAt = nowMs();
        emitLearnerPointer(app, x, y);
      }
    };
    return h('canvas', {
      'data-rt': 'rtc-laser-canvas',
      width: 640,
      height: 360,
      onClick: canInteract ? function (e) { onPtr(e, 'ring'); } : undefined,
      onMouseMove: canInteract ? function (e) { if (e.buttons === 1) onPtr(e, 'dot'); } : undefined,
      style: {
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: canInteract ? 'auto' : 'none',
        cursor: canInteract ? 'crosshair' : 'default',
        zIndex: 3
      },
      ref: function (el) {
        if (isHostInteractive) st.hostLaserCanvasEl = el;
        else st.laserCanvasEl = el;
        if (el) drawLaserFrame(app);
      }
    });
  }

  function renderRecBadge(app, h, en, rtc) {
    var st = getSt(app);
    var on = !!(st.recActive || (rtc && rtc.recActive));
    if (!on) return null;
    var started = Number((rtc && rtc.recStartedAt) || st.recStartedAt || nowMs());
    var sec = st.recActive ? st.recElapsedSec : Math.max(0, Math.floor((nowMs() - started) / 1000));
    return h('span', {
      'data-rt': 'rtc-rec-badge',
      style: {
        background: '#D72638',
        color: '#fff',
        borderRadius: '999px',
        padding: '3px 10px',
        fontSize: '10.5px',
        fontWeight: 800,
        letterSpacing: '.05em',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '5px'
      }
    },
      h('span', { style: { width: '7px', height: '7px', borderRadius: '99px', background: '#fff', display: 'inline-block' } }),
      h('span', null, (en ? 'RECORDING CLASS · ' : 'ĐANG GHI BUỔI HỌC · ') + formatMmSs(sec))
    );
  }

  function toggleAutoRecOnStart(app) {
    var st = getSt(app);
    st.autoRecOnStart = !st.autoRecOnStart;
    try { localStorage.setItem('gobita_rtc_auto_rec', st.autoRecOnStart ? '1' : '0'); } catch (_) {}
    refreshUi(app);
  }

  function renderHostToolsModal(app, h, en, rtc, active) {
    var st = getSt(app);
    if (!st.toolsModalOpen) return null;
    var s = app.state || {};
    var meta = s.rtMetaData || {};
    var vmode = rtc.voiceMode || 'open';
    var meetVal = s.rtMeetDraft !== undefined ? s.rtMeetDraft : String(meta.meet || '');
    var ytId = /^[\w-]{11}$/.test(String(meta.yt || '')) ? String(meta.yt) : '';
    var ytVal = s.rtYtDraft !== undefined ? s.rtYtDraft : (ytId ? 'https://youtu.be/' + ytId : '');

    var switchRow = function (attr, onVal, titleVi, titleEn, descVi, descEn, onToggle) {
      return h('div', {
        style: {
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          background: '#fff',
          border: onVal ? '1.5px solid #F97300' : _bE,
          borderRadius: '12px',
          padding: '9px 12px'
        }
      },
        h('div', { style: { display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0, flex: 1 } },
          h('span', { style: { fontSize: '12px', fontWeight: 800, color: '#3A2C22' } }, en ? titleEn : titleVi),
          h('span', { style: { fontSize: '10.5px', fontWeight: 600, color: '#6F6152', lineHeight: 1.35 } }, en ? descEn : descVi)
        ),
        h('button', {
          type: 'button',
          'data-rt': attr,
          'data-on': onVal ? '1' : '0',
          onClick: onToggle,
          style: btnStyle(onVal ? '#F97300' : '#EDE4D8', onVal ? '#fff' : '#3A2C22', '6px 13px', '11px', 'none', { flexShrink: 0 })
        }, onVal ? (en ? 'ON ✓' : 'ĐANG BẬT ✓') : (en ? 'OFF' : 'ĐANG TẮT'))
      );
    };

    return h('div', {
      'data-rt': 'rtc-tools-modal',
      onClick: function () { st.toolsModalOpen = false; refreshUi(app); },
      style: {
        position: 'fixed',
        inset: 0,
        zIndex: 9980,
        background: 'rgba(35, 26, 20, 0.56)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        boxSizing: 'border-box'
      }
    },
      h('div', {
        onClick: function (e) { e.stopPropagation(); },
        style: {
          background: '#F7F2EB',
          border: _bG,
          borderRadius: '18px',
          padding: '16px 18px',
          width: '100%',
          maxWidth: '560px',
          maxHeight: '88vh',
          overflowY: 'auto',
          boxShadow: '0 16px 44px rgba(35,26,20,.32)',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          boxSizing: 'border-box'
        }
      },
        h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' } },
          h('div', { style: { display: 'flex', flexDirection: 'column', gap: '2px' } },
            h('span', { style: { fontSize: '14px', fontWeight: 800, color: '#3A2C22' } },
              en ? 'Stage Tools, Learner Permissions & Backup' : 'Công cụ phụ, Quyền Học viên & Dự phòng'),
            h('span', { style: { fontSize: '11px', fontWeight: 600, color: '#6F6152' } },
              en ? 'Secondary features stay tucked here so the main teaching desk stays clean.' : 'Các tính năng phụ cất gọn tại đây để mặt bàn dạy học luôn thoáng sạch.')
          ),
          h('button', {
            type: 'button',
            'data-rt': 'rtc-tools-close',
            onClick: function () { st.toolsModalOpen = false; refreshUi(app); },
            style: btnStyle('#fff', '#3A2C22', '5px 11px', '12px', _bD)
          }, '✕')
        ),

        // Section 1: Teacher Secondary Tools
        h('div', { style: { background: '#EDE4D8', borderRadius: '14px', padding: '11px 13px', display: 'flex', flexDirection: 'column', gap: '8px' } },
          h('span', { style: { fontSize: '10.5px', fontWeight: 800, letterSpacing: '.07em', textTransform: 'uppercase', color: '#6B5044' } },
            en ? '1 · Teacher Stage & Camera Tools' : '1 · Công cụ trình chiếu phụ của Giáo viên'),
          h('div', { style: { display: 'flex', gap: '7px', flexWrap: 'wrap', alignItems: 'center' } },
            !active ? h('button', {
              type: 'button',
              'data-rt': 'rtc-start-voice',
              disabled: !!st.busy,
              onClick: function () { st.toolsModalOpen = false; hostStartStage(app, false); },
              style: btnStyle('#3A2C22', '#F2CE73', '7px 13px', '11.5px', 'none')
            }, app.ico('mic', 13), h('span', null, en ? 'Start Audio & Mic Only (no screen)' : 'Chỉ bật Âm thanh & Mic (không chiếu màn hình)')) : null,
            active && !rtc.stageOn ? h('button', {
              type: 'button',
              'data-rt': 'rtc-add-screen',
              onClick: function () { st.toolsModalOpen = false; hostStartStage(app, true); },
              style: btnStyle('#FBF4E6', '#3A2C22', '7px 12px', '11.5px', _bG)
            }, app.ico('monitor', 14), h('span', null, en ? '+ Share Teacher Screen' : '+ Bật chiếu màn hình GV')) : null,
            active && rtc.stageOn ? h('button', {
              type: 'button',
              'data-rt': 'rtc-change-screen',
              onClick: function () { st.toolsModalOpen = false; acquireDisplayScreen(app).catch(function () {}); },
              style: btnStyle('#FCFAF6', '#3A2C22', '7px 12px', '11.5px', _bD)
            }, app.ico('monitor', 14), h('span', null, en ? 'Switch shared window/screen' : 'Đổi cửa sổ / màn chiếu')) : null,
            active ? h('button', {
              type: 'button',
              'data-rt': 'rtc-modal-cam-toggle',
              onClick: function () { toggleLocalCamera(app); },
              style: btnStyle(st.myCamOn ? '#3A2C22' : '#FCFAF6', st.myCamOn ? '#F2CE73' : '#3A2C22', '7px 12px', '11.5px', _bD)
            }, app.ico('camera', 14), h('span', null, st.myCamOn ? (en ? 'Teacher Cam: ON' : 'Hình GV: Đang bật') : (en ? 'Turn on Teacher Cam' : 'Bật hình GV'))) : null,
            active && st.myCamOn ? h('button', {
              type: 'button',
              'data-rt': 'rtc-blur-toggle',
              onClick: function () { toggleCamBlur(app); },
              style: btnStyle(st.myBlurOn ? '#FBF4E6' : '#FCFAF6', '#3A2C22', '6px 11px', '11px', st.myBlurOn ? _bG : _bD)
            }, h('span', null, st.myBlurOn ? (en ? '✓ Background blur ON' : '✓ Đang làm mờ nền') : (en ? 'Blur background' : 'Làm mờ nền'))) : null,
            active && rtc.stageOn ? h('button', {
              type: 'button',
              'data-rt': 'rtc-laser-toggle',
              'data-laser-on': st.laserModeOn ? '1' : '0',
              onClick: function () { hostToggleLaser(app); },
              style: btnStyle(st.laserModeOn ? '#D72638' : '#FCFAF6', st.laserModeOn ? '#fff' : '#3A2C22', '7px 12px', '11.5px', st.laserModeOn ? 'none' : _bD)
            }, app.ico('target', 13), h('span', null, st.laserModeOn ? (en ? 'Laser Pointer: ON' : 'Bút chỉ Laser: Đang bật') : (en ? 'Laser Pointer' : 'Bật Bút chỉ Laser'))) : null,
            active && (rtc.stageOn || st.myCamOn) ? h('button', {
              type: 'button',
              'data-rt': 'rtc-preview-toggle',
              onClick: function () { st.hostPreviewOpen = !st.hostPreviewOpen; refreshUi(app); },
              style: btnStyle('#FCFAF6', '#3A2C22', '6px 11px', '11px', _bD)
            }, h('span', null, st.hostPreviewOpen ? (en ? 'Hide Laser stage preview' : 'Ẩn khung xem màn chiếu') : (en ? 'Show Laser stage preview' : 'Hiện khung xem màn chiếu'))) : null
          ),
          switchRow(
            'rtc-auto-rec-toggle',
            !!st.autoRecOnStart,
            'Tự động ghi lại buổi học mỗi khi bấm Phát màn hình',
            'Auto-record class whenever screen sharing starts',
            'Khỏi lo quên bấm Ghi lại buổi học — dừng phát sẽ tự tải tệp .MP4 về máy.',
            'Never forget to hit Record — stopping automatically saves the .MP4 file.',
            function () { toggleAutoRecOnStart(app); }
          )
        ),

        // Section 2: Learner Controls & Mic Lock
        h('div', { style: { background: '#EDE4D8', borderRadius: '14px', padding: '11px 13px', display: 'flex', flexDirection: 'column', gap: '8px' } },
          h('span', { style: { fontSize: '10.5px', fontWeight: 800, letterSpacing: '.07em', textTransform: 'uppercase', color: '#6B5044' } },
            en ? '2 · Learner Controls (Default: 3 clean buttons — Mic · Share Screen · Fullscreen)' : '2 · Quyền trên màn Học viên (Mặc định 3 nút gọn: Bật Mic · Chia sẻ màn hình · Toàn màn hình)'),
          switchRow(
            'rtc-perm-screen',
            canLearnerRequestScreen(rtc),
            'Hiện nút "Chia sẻ màn hình" cho Học viên',
            'Show "Share Screen" button to Learners',
            'Mặc định BẬT để học viên biết bấm xin chia sẻ màn hình; Tắt nếu muốn khóa hẳn nút này.',
            'Default ON so learners can request screen sharing; turn OFF to hide this button completely.',
            function () { patchHostRtcMeta(app, { allowStuScreen: !canLearnerRequestScreen(rtc) }); }
          ),
          switchRow(
            'rtc-perm-pointer',
            !!rtc.allowStuPointer,
            'Hiện nút "Chỉ điểm hỏi GV" trên màn chiếu cho Học viên',
            'Allow Learners to point/circle questions on the shared screen',
            'Học viên chấm vào dòng chưa hiểu sẽ hiện vòng sáng kèm tên thật của bạn đó.',
            'Learners can tap the shared screen to highlight a spot with their real name tag.',
            function () { patchHostRtcMeta(app, { allowStuPointer: !rtc.allowStuPointer }); }
          ),
          switchRow(
            'rtc-perm-hand',
            vmode === 'hand',
            'Khóa Mic cả lớp (Học viên phải Giơ tay xin nói)',
            'Lock all Learner Mics (Learners must Raise Hand to speak)',
            'Tắt = học viên tự bật/tắt Mic khi cần hỏi; Bật = khóa cứng Mic tới khi GV bấm Mời nói.',
            'OFF = learners can unmute freely; ON = mics stay locked until Teacher invites.',
            function () { hostSetVoiceMode(app, vmode === 'hand' ? 'open' : 'hand'); }
          )
        ),

        // Section 3: Backup Google Meet / YouTube Failover
        h('div', { style: { background: '#FBF4E6', border: _bG, borderRadius: '14px', padding: '11px 13px', display: 'flex', flexDirection: 'column', gap: '8px' } },
          h('span', { style: { fontSize: '10.5px', fontWeight: 800, letterSpacing: '.07em', textTransform: 'uppercase', color: '#8F3D18' } },
            en ? '3 · Backup Failover (Google Meet / YouTube Live)' : '3 · Dự phòng khi đường truyền chính gặp sự cố'),
          h('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' } },
            h('input', {
              'data-rt': 'rtc-modal-meetlink',
              value: meetVal,
              onChange: function (e) { app.setState({ rtMeetDraft: e.target.value }); },
              placeholder: 'https://meet.google.com/abc-defg-hij',
              style: { flex: 1, minWidth: '180px', background: '#fff', border: _bE, borderRadius: '999px', padding: '7px 13px', fontFamily: 'ui-monospace,Menlo,monospace', fontSize: '11.5px', fontWeight: 700, color: '#3A2C22', outline: 'none' }
            }),
            h('button', {
              type: 'button',
              onClick: function () { app.rtMeetSave(); },
              style: btnStyle('#FCFAF6', '#3A2C22', '6px 13px', '11px', _bD)
            }, en ? 'Save Meet' : 'Lưu Meet')
          ),
          h('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' } },
            h('input', {
              'data-rt': 'rtc-modal-ytlink',
              value: ytVal,
              onChange: function (e) { app.setState({ rtYtDraft: e.target.value }); },
              placeholder: 'https://youtube.com/live/…',
              style: { flex: 1, minWidth: '180px', background: '#fff', border: _bE, borderRadius: '999px', padding: '7px 13px', fontFamily: 'ui-monospace,Menlo,monospace', fontSize: '11.5px', fontWeight: 700, color: '#3A2C22', outline: 'none' }
            }),
            h('button', {
              type: 'button',
              onClick: function () { app.rtYtSave(); },
              style: btnStyle('#FCFAF6', '#3A2C22', '6px 13px', '11px', _bD)
            }, en ? 'Save YouTube' : 'Lưu YouTube')
          ),
          h('button', {
            type: 'button',
            'data-rt': 'rtc-switch-backup',
            onClick: function () { st.toolsModalOpen = false; hostStopAllRtc(app, true); },
            style: btnStyle('#3A2C22', '#F2CE73', '8px 14px', '11.5px', 'none')
          }, app.ico('link', 13), h('span', null, en ? 'Switch Class to Backup (Google Meet / YouTube) Now' : 'Chuyển cả lớp sang Dự phòng (Google Meet / YouTube)'))
        )
      )
    );
  }

  function renderRescueBanner(app, h, en, isHost) {
    var st = getSt(app);
    if (!st.hiccupDetected) return null;
    return h('div', {
      'data-rt': 'rtc-rescue-backup',
      style: {
        background: '#FCE8E6',
        border: '1.5px solid #D72638',
        borderRadius: '12px',
        padding: '8px 12px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '8px',
        flexWrap: 'wrap'
      }
    },
      h('span', { style: { fontSize: '11.5px', fontWeight: 800, color: '#3A2C22' } },
        isHost
          ? (en ? 'Network hiccup detected (auto ICE restart attempted) — switch class to YouTube / Google Meet Backup in 1 tap:' : 'Đường truyền trực tiếp đang chập chờn (đã tự thử nối lại ICE) — chuyển cả lớp sang Dự phòng YouTube / Meet 1 chạm:')
          : (en ? 'Reconnecting live stream automatically… Teacher may switch to Backup Meet / YouTube if network stays weak.' : 'Đang tự động nối lại đường truyền… Nếu mạng yếu, Giáo viên sẽ chuyển sang Dự phòng Meet / YouTube.')),
      isHost ? h('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap' } },
        h('button', {
          type: 'button',
          'data-rt': 'rtc-rescue-switch-btn',
          onClick: function () { st.hiccupDetected = false; hostStopAllRtc(app, true); },
          style: btnStyle('#D72638', '#fff', '6px 12px', '11px', 'none')
        }, app.ico('link', 12), h('span', null, en ? 'Switch to Backup Now' : 'Chuyển ngay sang Dự phòng Meet / YouTube')),
        h('button', {
          type: 'button',
          'data-rt': 'rtc-rescue-retry-btn',
          onClick: function () {
            st.hiccupDetected = false;
            var u0 = Object.keys(st.hostPeers || {})[0] || '';
            attemptIceRestart(app, u0);
            refreshUi(app);
          },
          style: btnStyle('#FCFAF6', '#3A2C22', '6px 11px', '11px', _bD)
        }, en ? 'Retry ICE' : 'Thử nối lại')
      ) : null
    );
  }

  function formatRecSize(bytes) {
    var b = Math.max(0, Number(bytes) || 0);
    if (b >= 1048576) return (b / 1048576).toFixed(2).replace('.', ',') + ' MB';
    return Math.max(1, Math.round(b / 1024)) + ' KB';
  }

  function renderPostRecResultModal(app, h, en) {
    var st = getSt(app);
    if (!st.recResultModalOpen || !st.lastRecUrl) return null;
    var isUnder20Mb = (st.lastRecBytes || 0) <= 20 * 1024 * 1024;
    return h('div', {
      'data-rt': 'rtc-rec-result-modal',
      onClick: function () { st.recResultModalOpen = false; refreshUi(app); },
      style: {
        position: 'fixed',
        inset: 0,
        zIndex: 9985,
        background: 'rgba(35, 26, 20, 0.62)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        boxSizing: 'border-box'
      }
    },
      h('div', {
        onClick: function (e) { e.stopPropagation(); },
        style: {
          background: '#F7F2EB',
          border: '1.5px solid #F97300',
          borderRadius: '18px',
          padding: '18px 20px',
          width: '100%',
          maxWidth: '580px',
          maxHeight: '90vh',
          overflowY: 'auto',
          boxShadow: '0 18px 48px rgba(35,26,20,.36)',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          boxSizing: 'border-box'
        }
      },
        h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' } },
          h('div', { style: { display: 'inline-flex', alignItems: 'center', gap: '7px' } },
            app.ico('verify', 16),
            h('span', { style: { fontSize: '14.5px', fontWeight: 800, color: '#3A2C22' } },
              en ? 'Class Recording Saved Successfully!' : 'Đã lưu xong video ghi lại buổi học!')
          ),
          h('button', {
            type: 'button',
            'data-rt': 'rtc-rec-modal-close',
            onClick: function () { st.recResultModalOpen = false; refreshUi(app); },
            style: btnStyle('#fff', '#3A2C22', '5px 11px', '12px', _bD)
          }, '✕')
        ),

        h('video', {
          'data-rt': 'rtc-rec-preview-video',
          src: st.lastRecUrl,
          controls: true,
          playsInline: true,
          style: {
            width: '100%',
            maxHeight: '250px',
            borderRadius: '12px',
            background: '#3A2C22',
            display: 'block'
          }
        }),

        h('div', {
          style: {
            background: '#FBF4E6',
            border: _bG,
            borderRadius: '13px',
            padding: '10px 13px',
            display: 'flex',
            flexDirection: 'column',
            gap: '5px'
          }
        },
          h('div', { style: { fontSize: '12px', fontWeight: 800, color: '#3A2C22', wordBreak: 'break-word' } },
            (en ? 'Saved to your computer\'s "Downloads" folder: ' : '✓ Video đã lưu trong thư mục "Tải xuống" (Downloads) trên máy tính: ')
            + st.lastRecFileName + ' (' + formatRecSize(st.lastRecBytes) + ')'),
          h('div', { style: { fontSize: '11px', fontWeight: 600, color: '#5C4336', lineHeight: 1.45 } },
            isUnder20Mb
              ? (en
                  ? ' Video does not auto-publish silently — click the orange button below to upload it straight to your Class Lesson (Library) with download protection.'
                  : 'Video không tự đăng ngầm lên web để Giáo viên kiểm duyệt trước — bấm nút cam bên dưới để đưa thẳng lên Bài giảng của Lớp (tự khóa chống học viên tải về).')
              : (en
                  ? 'Full-length recordings (> 20 MB) are saved locally at $0 cost: click the orange button below to open the Class Lesson editor, drag this .MP4 from Downloads into Google Drive / YouTube Unlisted, and paste the link (Gobita locks learner downloads).'
                  : 'Bản ghi dài (> 20 MB) lưu về máy với chi phí $0: bấm nút cam bên dưới để mở sẵn Bài giảng của Lớp → kéo tệp .MP4 từ thư mục Downloads vào Google Drive / YouTube Không công khai → dán link để Gobita tự khóa chống học viên tải về.'))
        ),

        h('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' } },
          h('button', {
            type: 'button',
            'data-rt': 'rtc-rec-to-library',
            onClick: function () {
              st.recResultModalOpen = false;
              if (app && typeof app.openLibraryUploadFromRecording === 'function') {
                app.openLibraryUploadFromRecording({
                  blob: st.lastRecBlob,
                  fileName: st.lastRecFileName,
                  mime: st.lastRecMime,
                  bytes: st.lastRecBytes
                });
              }
            },
            style: btnStyle('#F97300', '#fff', '9px 16px', '12px', 'none')
          }, app.ico('upload', 14), h('span', null, en ? 'Publish to Class Lesson (Library) →' : 'Đưa lên Bài giảng của Lớp (Thư viện) →')),
          h('a', {
            'data-rt': 'rtc-rec-dl',
            href: st.lastRecUrl,
            download: st.lastRecFileName,
            style: Object.assign(btnStyle('#3A2C22', '#F2CE73', '9px 14px', '11.5px', 'none'), { textDecoration: 'none' })
          }, app.ico('download', 13), h('span', null, en ? 'Download .MP4 again' : 'Tải lại tệp .MP4 về máy'))
        )
      )
    );
  }

  function renderHostBar(app) {
    var s = app.state;
    if (!app.rtOn() || !s.rt || s.rt.mode !== 'host' || app.rtEnded()) return null;
    var h = React.createElement;
    var en = s.lang === 'en';
    var st = getSt(app);
    var rtc = currentRtcMeta(app) || {};
    var active = !!(rtc.voiceOn || rtc.stageOn);
    var vmode = rtc.voiceMode || 'open';
    var stObj = s.rtStudentsData || {};

    var openSpeakers = [];
    var raisedHands = [];
    var screenReqs = [];
    var studentPresenting = !!(rtc.presenterUid && rtc.presenterUid !== st.myUid);
    Object.keys(stObj).forEach(function (uid) {
      var stu = stObj[uid] || {};
      var sr = stu.rtc || {};
      var nm = String(stu.name || (en ? 'Learner' : 'Học viên'));
      if (sr.micOn && !isLearnerForceMuted(app, uid)) {
        openSpeakers.push({ uid: uid, name: nm, speaking: !!sr.speaking });
      }
      if (sr.handVoice && !(rtc.invitedUids && rtc.invitedUids[uid])) {
        raisedHands.push({ uid: uid, name: nm });
      }
      if (sr.handScreen && rtc.approvedScreenUid !== uid && rtc.presenterUid !== uid) {
        screenReqs.push({ uid: uid, name: nm });
      }
    });

    var activeExtrasCount = (st.laserModeOn ? 1 : 0) + (!canLearnerRequestScreen(rtc) ? 1 : 0) + (rtc.allowStuPointer ? 1 : 0) + (vmode === 'hand' ? 1 : 0);

    return h('div', {
      'data-rt': 'rtc-host-bar',
      style: {
        background: '#EDE4D8',
        border: active ? '1.5px solid #F97300' : _bG,
        borderRadius: '16px',
        padding: '12px 16px',
        marginBottom: '12px',
        boxShadow: '0 2px 8px rgba(58,44,34,.08)',
        display: 'flex',
        flexDirection: 'column',
        gap: '9px',
        minWidth: 0,
        boxSizing: 'border-box'
      }
    },
      renderAudioSinkEl(app, h),
      renderHostToolsModal(app, h, en, rtc, active),
      renderPostRecResultModal(app, h, en),
      renderRescueBanner(app, h, en, true),
      (st.recActive && !st.recStartBannerDismissed) ? h('div', {
        'data-rt': 'rtc-rec-started-banner',
        style: {
          background: '#FCE8E6',
          border: '1.5px solid #D72638',
          borderRadius: '12px',
          padding: '7px 12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          flexWrap: 'wrap'
        }
      },
        h('span', { style: { fontSize: '11.5px', fontWeight: 800, color: '#3A2C22' } },
          en
            ? ('Class recording started (' + formatMmSs(st.recElapsedSec) + ') — capturing shared screen & class voices. Click "Stop recording" anytime to get the .MP4 video.')
            : ('Đã bắt đầu ghi lại buổi học (' + formatMmSs(st.recElapsedSec) + ') — đang thu màn hình chiếu và tiếng nói của cả lớp. Bấm "Dừng ghi" khi muốn lưu tệp .MP4.')),
        h('button', {
          type: 'button',
          onClick: function () { st.recStartBannerDismissed = true; refreshUi(app); },
          style: { background: 'transparent', border: 'none', color: '#6B5044', fontWeight: 800, cursor: 'pointer', fontSize: '12px' }
        }, '✕')
      ) : null,
      st.recoverCandidate ? h('div', {
        'data-rt': 'rtc-rec-recover',
        style: {
          background: '#FBF4E6',
          border: '1.5px solid #F97300',
          borderRadius: '12px',
          padding: '8px 12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          flexWrap: 'wrap'
        }
      },
        h('span', { style: { fontSize: '11.5px', fontWeight: 800, color: '#3A2C22' } },
          (en ? 'Crash-safe OPFS recovery found an unsaved class recording (' : 'Phát hiện bản ghi buổi học chưa kịp tải về từ phiên trước (')
          + Math.max(1, Math.round((st.recoverCandidate.bytes || 0) / 1024)) + ' KB):'),
        h('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap' } },
          h('button', {
            type: 'button',
            'data-rt': 'rtc-rec-recover-dl',
            onClick: function () { recoverOpfsRecording(app); },
            style: btnStyle('#F97300', '#fff', '6px 12px', '11px', 'none')
          }, app.ico('download', 12), h('span', null, en ? 'Recover & Download Now' : 'Khôi phục & Tải ngay')),
          h('button', {
            type: 'button',
            'data-rt': 'rtc-rec-recover-discard',
            onClick: function () { discardOpfsRecovery(app); },
            style: btnStyle('transparent', '#6B5044', '6px 10px', '11px', _bD)
          }, en ? 'Discard' : 'Bỏ qua')
        )
      ) : null,
      h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' } },
        h('div', { style: { display: 'inline-flex', alignItems: 'center', gap: '7px', flexWrap: 'wrap', minWidth: 0 } },
          h('span', {
            style: {
              background: active ? '#F97300' : '#3A2C22',
              color: active ? '#fff' : '#F2CE73',
              borderRadius: '999px',
              padding: '3px 10px',
              fontSize: '10.5px',
              fontWeight: 800,
              letterSpacing: '.06em',
              textTransform: 'uppercase'
            }
          }, active ? (en ? 'LIVE IN-ROOM' : 'TRỰC TIẾP TRONG PHÒNG') : (en ? 'NATIVE STAGE & MIC' : 'SÂN KHẤU & MIC TRỰC TIẾP')),
          renderRecBadge(app, h, en, rtc),
          h('span', { style: { fontSize: '12px', fontWeight: 800, color: '#3A2C22' } },
            active
              ? (rtc.stageOn
                  ? (en ? '1080p sharp screen + 2-way class audio (< 0.25s)' : 'Đang chiếu màn hình 1080p sắc nét + Tiếng cả lớp (< 0,25s)')
                  : (en ? 'In-room class audio active' : 'Đang bật Âm thanh & Mic trực tiếp trong phòng'))
              : (en ? 'Present 1080p screen & control class mics right here' : 'Chiếu màn hình 1080p sắc nét & điều khiển mic cả lớp ngay tại đây')
          )
        ),
        active ? h('button', {
          type: 'button',
          'data-rt': 'rtc-stop-all',
          onClick: function () { hostStopAllRtc(app, false); },
          style: btnStyle('transparent', '#D72638', '5px 11px', '11px', '1px solid #D72638')
        }, app.ico('close', 12), h('span', null, en ? 'Stop' : 'Dừng phát')) : null
      ),

      !active ? h('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' } },
        h('button', {
          type: 'button',
          'data-rt': 'rtc-start-stage',
          disabled: !!st.busy,
          onClick: function () { hostStartStage(app, true); },
          style: btnStyle('#F97300', '#fff', '9px 16px', '12px', 'none')
        }, app.ico('monitor', 15), h('span', null, st.busy === 'stage'
          ? (en ? 'Starting stage…' : 'Đang mở sân khấu…')
          : (en ? 'Share Screen & Turn On Class Audio' : 'Phát màn hình & Bật tiếng lớp'))),
        h('button', {
          type: 'button',
          'data-rt': 'rtc-tools-btn',
          onClick: function () { st.toolsModalOpen = true; refreshUi(app); },
          style: btnStyle('#FCFAF6', '#3A2C22', '9px 14px', '11.5px', _bD)
        }, app.ico('settings', 14), h('span', null, en ? 'Tools & Backup' : 'Công cụ & Dự phòng'))
      ) : h('div', { style: { display: 'flex', flexDirection: 'column', gap: '8px' } },
        h('div', { style: { display: 'flex', gap: '7px', flexWrap: 'wrap', alignItems: 'center' } },
          h('button', {
            type: 'button',
            'data-rt': 'rtc-host-mic',
            'data-mic-on': st.myMicOn ? '1' : '0',
            onClick: function () { hostToggleMic(app); },
            style: btnStyle(st.myMicOn ? '#3A2C22' : '#FCE8E6', st.myMicOn ? '#F2CE73' : '#D72638', '7px 13px', '11.5px', st.myMicOn ? 'none' : '1px solid #D72638')
          }, app.ico(st.myMicOn ? 'mic' : 'mute', 14),
            h('span', null, st.myMicOn ? (en ? 'Teacher Mic: ON' : 'Mic GV: Đang bật') : (en ? 'Teacher Mic: MUTED' : 'Mic GV: Đang tắt')),
            st.myMicOn ? h('span', {
              'data-rt': 'rtc-host-meter',
              style: { width: '28px', height: '6px', borderRadius: '99px', background: '#52382B', overflow: 'hidden', display: 'inline-block' }
            }, h('span', { style: { display: 'block', height: '100%', width: Math.max(14, st.micLevel) + '%', background: '#F2CE73' } })) : null
          ),
          h('button', {
            type: 'button',
            'data-rt': 'rtc-cam-toggle',
            'data-cam-on': st.myCamOn ? '1' : '0',
            onClick: function () { toggleLocalCamera(app); },
            style: btnStyle(st.myCamOn ? '#3A2C22' : '#FCFAF6', st.myCamOn ? '#F2CE73' : '#3A2C22', '7px 13px', '11.5px', st.myCamOn ? 'none' : _bD)
          }, app.ico('camera', 14), h('span', null, st.myCamOn ? (en ? 'Teacher Cam: ON' : 'Hình GV: Đang bật') : (en ? 'Teacher Cam' : 'Bật hình GV'))),
          h('button', {
            type: 'button',
            'data-rt': 'rtc-mute-all',
            onClick: function () { hostMuteAll(app); },
            style: btnStyle('#FCFAF6', '#D72638', '7px 13px', '11.5px', '1px solid #D72638')
          }, app.ico('mute', 14), h('span', null, en ? 'Mute All Learners' : 'Tắt mic cả lớp')),
          h('button', {
            type: 'button',
            'data-rt': 'rtc-rec-toggle',
            'data-rec-on': st.recActive ? '1' : '0',
            title: en ? 'Save class video (.MP4) including shared screen and all class voices' : 'Lưu video buổi học (.MP4) gồm cả màn hình chiếu và tiếng nói của cả lớp',
            onClick: function () { hostToggleRecording(app); },
            style: btnStyle(st.recActive ? '#D72638' : '#FCFAF6', st.recActive ? '#fff' : '#3A2C22', '7px 13px', '11.5px', st.recActive ? 'none' : _bD)
          }, app.ico('video', 14), h('span', null, st.recActive
            ? ((en ? 'Stop recording (' : 'Dừng ghi (') + formatMmSs(st.recElapsedSec) + ')')
            : (en ? 'Record class' : 'Ghi lại buổi học'))),
          studentPresenting ? h('button', {
            type: 'button',
            'data-rt': 'rtc-reclaim-stage',
            onClick: function () { hostReclaimStage(app); },
            style: btnStyle('#F97300', '#fff', '7px 13px', '11.5px', 'none')
          }, app.ico('monitor', 13), h('span', null, en ? 'Reclaim Teacher Screen' : 'Thu hồi về màn Giáo viên')) : null,
          h('button', {
            type: 'button',
            'data-rt': 'rtc-tools-btn',
            onClick: function () { st.toolsModalOpen = true; refreshUi(app); },
            style: btnStyle(activeExtrasCount > 0 ? '#FBF4E6' : '#FCFAF6', '#3A2C22', '7px 13px', '11.5px', activeExtrasCount > 0 ? _bG : _bD)
          }, app.ico('settings', 14), h('span', null, (en ? 'Tools & Backup' : 'Công cụ & Dự phòng') + (activeExtrasCount > 0 ? ' (' + activeExtrasCount + ')' : '')))
        ),

        openSpeakers.length > 0 ? h('div', {
          'data-rt': 'rtc-speakers',
          style: { display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center', background: '#F7F2EB', border: _bE, borderRadius: '12px', padding: '7px 10px' }
        },
          h('span', { style: { fontSize: '11px', fontWeight: 800, color: '#3A2C22' } },
            (en ? 'Open mics (' : 'Đang mở mic (') + openSpeakers.length + '):'),
          openSpeakers.map(function (sp) {
            return h('span', {
              key: sp.uid,
              'data-rt-speaker': sp.uid,
              style: { display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#fff', border: sp.speaking ? '1.5px solid #F97300' : _bD, borderRadius: '999px', padding: '3px 5px 3px 10px', fontSize: '11.5px', fontWeight: 800, color: '#3A2C22' }
            },
              app.ico('mic', 12),
              h('span', null, sp.name),
              h('button', {
                type: 'button',
                'data-rt-mute-uid': sp.uid,
                onClick: function () { hostMuteLearner(app, sp.uid); },
                style: btnStyle('#FCE8E6', '#D72638', '3px 9px', '10.5px', '1px solid #D72638')
              }, en ? 'Mute' : 'Tắt mic')
            );
          })
        ) : null,

        raisedHands.length > 0 ? h('div', {
          'data-rt': 'rtc-hands',
          style: { display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center', background: '#FBF4E6', border: _bG, borderRadius: '12px', padding: '7px 10px' }
        },
          h('span', { style: { fontSize: '11px', fontWeight: 800, color: '#3A2C22' } },
            (en ? 'Asking to speak (' : 'Xin bật mic (') + raisedHands.length + '):'),
          raisedHands.map(function (rh) {
            return h('span', {
              key: rh.uid,
              style: { display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#fff', border: _bG, borderRadius: '999px', padding: '3px 5px 3px 10px', fontSize: '11.5px', fontWeight: 800, color: '#3A2C22' }
            },
              app.ico('hand', 12),
              h('span', null, rh.name),
              h('button', {
                type: 'button',
                'data-rt-invite-mic': rh.uid,
                onClick: function () { hostInviteLearnerMic(app, rh.uid); },
                style: btnStyle('#F97300', '#fff', '3px 10px', '10.5px', 'none')
              }, en ? 'Invite to speak' : 'Mời nói')
            );
          })
        ) : null,

        screenReqs.length > 0 ? h('div', {
          'data-rt': 'rtc-screen-reqs',
          style: { display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center', background: '#FBF4E6', border: _bG, borderRadius: '12px', padding: '7px 10px' }
        },
          h('span', { style: { fontSize: '11px', fontWeight: 800, color: '#3A2C22' } },
            (en ? 'Screen-share requests (' : 'Xin chiếu màn hình sửa bài (') + screenReqs.length + '):'),
          screenReqs.map(function (sr) {
            return h('span', {
              key: sr.uid,
              style: { display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#fff', border: _bG, borderRadius: '999px', padding: '3px 5px 3px 10px', fontSize: '11.5px', fontWeight: 800, color: '#3A2C22' }
            },
              app.ico('monitor', 12),
              h('span', null, sr.name),
              h('button', {
                type: 'button',
                'data-rt-approve-screen': sr.uid,
                onClick: function () { hostApproveLearnerScreen(app, sr.uid); },
                style: btnStyle('#F97300', '#fff', '3px 10px', '10.5px', 'none')
              }, en ? 'View learner screen' : 'Xem màn bạn này')
            );
          })
        ) : null,

        st.hostPreviewOpen ? h('div', {
          'data-rt': 'rtc-host-preview',
          style: st.hostPreviewExpanded
            ? {
                position: 'fixed',
                inset: '16px',
                zIndex: 9975,
                background: '#3A2C22',
                borderRadius: '16px',
                padding: '12px 14px',
                boxShadow: '0 20px 60px rgba(0,0,0,.55)',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                boxSizing: 'border-box'
              }
            : {
                background: '#3A2C22',
                borderRadius: '12px',
                padding: '10px 12px',
                width: '100%',
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
                gap: '7px'
              }
        },
          h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' } },
            h('div', { style: { display: 'inline-flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } },
              h('button', {
                type: 'button',
                'data-rt': 'rtc-preview-laser-btn',
                onClick: function () { st.laserModeOn = !st.laserModeOn; refreshUi(app); },
                style: btnStyle(st.laserModeOn ? '#D72638' : '#52382B', st.laserModeOn ? '#fff' : '#F2CE73', '4px 11px', '11px', 'none')
              }, app.ico('target', 12), h('span', null, st.laserModeOn ? (en ? 'Laser: ON (Click/drag below)' : 'Bút Laser: Đang bật (Bấm/khoanh bên dưới)') : (en ? 'Turn On Laser' : 'Bật Bút Laser'))),
              h('span', { style: { fontSize: '10.5px', fontWeight: 700, color: '#EDE4D8' } },
                rtc.allowStuPointer
                  ? (en ? '2-Way Learner Pointer: ON (learners can highlight questions)' : 'Chỉ điểm 2 chiều HV: Đang bật (hiện tên học viên khi chấm hỏi)')
                  : (en ? 'Wide Stage Preview' : 'Khung sân khấu rộng (bấm Phóng to để khoanh chữ nhỏ rõ nét)'))
            ),
            h('div', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' } },
              h('button', {
                type: 'button',
                'data-rt': 'rtc-pip-float',
                onClick: function () { openFloatingPipWindow(app); },
                style: btnStyle('#52382B', '#F2CE73', '4px 10px', '11px', '1px solid #C9A24E')
              }, app.ico('pin', 12), h('span', null, en ? 'Floating Mini Window' : 'Cửa sổ nổi')),
              h('button', {
                type: 'button',
                'data-rt': 'rtc-host-preview-expand',
                onClick: function () { st.hostPreviewExpanded = !st.hostPreviewExpanded; refreshUi(app); },
                style: btnStyle('#F2CE73', '#3A2C22', '4px 11px', '11px', 'none')
              }, app.ico(st.hostPreviewExpanded ? 'minimize' : 'maximize', 12), h('span', null, st.hostPreviewExpanded ? (en ? 'Exit Full View (Esc)' : 'Thu nhỏ (Esc)') : (en ? 'Expand Stage' : 'Phóng to khung Laser')))
            )
          ),
          h('div', {
            style: st.hostPreviewExpanded
              ? { position: 'relative', width: '100%', flex: 1, minHeight: 0, borderRadius: '10px', overflow: 'hidden', background: '#231A14' }
              : { position: 'relative', width: '100%', aspectRatio: '16/9', borderRadius: '8px', overflow: 'hidden', background: '#3A2C22' }
          },
            h('video', {
              'data-rt': 'rtc-host-preview-video',
              muted: true,
              autoPlay: true,
              playsInline: true,
              style: { width: '100%', height: '100%', display: 'block', background: '#3A2C22', objectFit: 'contain' },
              ref: function (el) {
                st.hostPreviewEl = el;
                if (el) bindMediaElements(app);
              }
            }),
            renderLaserCanvas(app, h, true)
          )
        ) : null
      ),

      st.lastRecUrl ? h('div', {
        'data-rt': 'rtc-rec-ready',
        style: {
          background: '#F7F2EB',
          border: _bG,
          borderRadius: '11px',
          padding: '7px 11px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          flexWrap: 'wrap'
        }
      },
        h('span', { style: { fontSize: '11.5px', fontWeight: 800, color: '#3A2C22' } },
          (en ? 'Saved in Downloads: ' : 'Đã lưu trong Tải xuống (Downloads): ') + st.lastRecFileName + ' (' + formatRecSize(st.lastRecBytes) + ')'),
        h('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' } },
          h('button', {
            type: 'button',
            'data-rt': 'rtc-rec-open-modal',
            onClick: function () { st.recResultModalOpen = true; refreshUi(app); },
            style: btnStyle('#F97300', '#fff', '5px 12px', '11px', 'none')
          }, app.ico('upload', 12), h('span', null, en ? 'Preview & Publish to Class →' : 'Xem thử & Đưa lên Bài giảng Lớp →')),
          h('a', {
            'data-rt': 'rtc-rec-dl',
            href: st.lastRecUrl,
            download: st.lastRecFileName,
            style: Object.assign(btnStyle('#3A2C22', '#F2CE73', '5px 11px', '11px', 'none'), { textDecoration: 'none' })
          }, app.ico('download', 12), h('span', null, en ? 'Download .MP4' : 'Tải lại .MP4')),
          !st.recCloudUrl ? (st.r2Configured === false ? null : h('button', {
            type: 'button',
            'data-rt': 'rtc-rec-upload-r2',
            disabled: !!st.recUploadingR2,
            onClick: function () { uploadRecordingToR2(app); },
            style: btnStyle('#FBF4E6', '#3A2C22', '5px 11px', '11px', _bG)
          }, app.ico('cloud', 12), h('span', null, st.recUploadingR2 ? (en ? 'Uploading R2…' : 'Đang tải lên R2…') : (en ? 'Save to Cloud R2' : 'Lưu lên đám mây R2')))) : h('a', {
            'data-rt': 'rtc-rec-cloud-link',
            href: st.recCloudUrl,
            target: '_blank',
            rel: 'noopener noreferrer',
            style: Object.assign(btnStyle('#FBF4E6', '#3A2C22', '5px 11px', '11px', _bG), { textDecoration: 'none' })
          }, app.ico('link', 12), h('span', null, en ? 'Cloud Replay Link ↗' : 'Link xem lại trên R2 ↗'))
        )
      ) : null,

      st.notice ? h('div', {
        'data-rt': 'rtc-notice',
        style: {
          background: st.notice.kind === 'warn' ? '#FCE8E6' : '#FBF4E6',
          border: st.notice.kind === 'warn' ? '1px solid #D72638' : _bG,
          borderRadius: '10px',
          padding: '6px 11px',
          fontSize: '11.5px',
          fontWeight: 700,
          color: '#3A2C22',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px'
        }
      },
        h('span', null, st.notice.text),
        h('button', {
          type: 'button',
          onClick: function () { setNotice(app, null); },
          style: { background: 'transparent', border: 'none', color: '#6B5044', fontWeight: 800, cursor: 'pointer', fontSize: '12px' }
        }, '✕')
      ) : null
    );
  }

  function renderLearnerBar(app) {
    var s = app.state;
    if (!app.rtOn() || !s.rt || s.rt.mode !== 'learner' || app.rtEnded()) return null;
    var rtc = currentRtcMeta(app);
    if (!rtc || (!rtc.voiceOn && !rtc.stageOn)) return null;
    var h = React.createElement;
    var en = s.lang === 'en';
    var st = getSt(app);
    var vmode = rtc.voiceMode || 'open';
    var isInvited = !!(rtc.invitedUids && st.myUid && rtc.invitedUids[st.myUid]);

    var micControlEl = null;
    if (vmode === 'hand' && !isInvited && !st.myMicOn) {
      micControlEl = h('button', {
        type: 'button',
        'data-rt': 'rtc-hand-voice',
        'data-hand-on': st.handVoice ? '1' : '0',
        onClick: function () { learnerToggleHand(app); },
        style: btnStyle(st.handVoice ? '#F97300' : '#FCFAF6', st.handVoice ? '#fff' : '#3A2C22', '6px 13px', '11.5px', st.handVoice ? 'none' : _bG)
      }, app.ico('hand', 14), h('span', null, st.handVoice ? (en ? 'Hand raised ✓' : 'Đã xin bật mic ✓') : (en ? 'Ask to speak' : 'Xin bật mic')));
    } else if (vmode === 'ptt' && !isInvited) {
      micControlEl = h('button', {
        type: 'button',
        'data-rt': 'rtc-ptt-hold',
        'data-mic-on': st.myMicOn ? '1' : '0',
        onMouseDown: function () { learnerSetMic(app, true, true); },
        onMouseUp: function () { learnerSetMic(app, false, false); },
        onMouseLeave: function () { if (st.pttHolding) learnerSetMic(app, false, false); },
        onTouchStart: function (e) { e.preventDefault(); learnerSetMic(app, true, true); },
        onTouchEnd: function (e) { e.preventDefault(); learnerSetMic(app, false, false); },
        style: btnStyle(st.myMicOn ? '#F97300' : '#FCFAF6', st.myMicOn ? '#fff' : '#3A2C22', '6px 13px', '11.5px', st.myMicOn ? 'none' : _bG)
      }, app.ico(st.myMicOn ? 'mic' : 'mute', 14), h('span', null, st.myMicOn ? (en ? 'Speaking (release to mute)…' : 'Đang nói (nhả ra tự tắt)…') : (en ? 'Hold Space or Hold here to talk' : 'Giữ phím Space hoặc nhấn giữ để nói')));
    } else {
      micControlEl = h('button', {
        type: 'button',
        'data-rt': 'rtc-my-mic',
        'data-mic-on': st.myMicOn ? '1' : '0',
        onClick: function () { learnerSetMic(app, !st.myMicOn, false); },
        style: btnStyle(st.myMicOn ? '#F97300' : '#FCFAF6', st.myMicOn ? '#fff' : '#3A2C22', '6px 13px', '11.5px', st.myMicOn ? 'none' : _bG)
      }, app.ico(st.myMicOn ? 'mic' : 'mute', 14),
        h('span', null, st.myMicOn
          ? (en ? 'Mic ON (Tap to mute)' : 'Mic đang bật (Bấm để tắt)')
          : (en ? 'Unmute Mic' : 'Bật Mic nói'))
      );
    }

    return h('div', {
      'data-rt': 'rtc-learner-bar',
      style: {
        background: '#FBF4E6',
        border: _bG,
        borderRadius: '14px',
        padding: '7px 12px',
        marginBottom: '10px',
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        boxSizing: 'border-box'
      }
    },
      renderAudioSinkEl(app, h),
      renderRescueBanner(app, h, en, false),
      (rtc.recActive && st.consentDismissedAt !== Number(rtc.recStartedAt || 1)) ? h('div', {
        'data-rt': 'rtc-rec-consent',
        style: {
          background: '#FCE8E6',
          border: '1px solid #D72638',
          borderRadius: '10px',
          padding: '6px 10px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          flexWrap: 'wrap'
        }
      },
        h('span', { style: { fontSize: '11px', fontWeight: 700, color: '#3A2C22' } },
          en
            ? 'This class is being recorded (2-way screen & audio) for internal review under Law 91/2025/QH15. You may mute your Mic/Cam anytime.'
            : 'Buổi học đang được ghi hình 2 chiều phục vụ ôn tập nội bộ lớp (Luật 91/2025/QH15). Bạn có quyền tắt Mic / Camera bất cứ lúc nào.'),
        h('button', {
          type: 'button',
          'data-rt': 'rtc-rec-consent-ok',
          onClick: function () { st.consentDismissedAt = Number(rtc.recStartedAt || 1); refreshUi(app); },
          style: btnStyle('#3A2C22', '#F2CE73', '4px 10px', '10.5px', 'none')
        }, en ? 'Got it' : 'Đã hiểu')
      ) : null,
      st.screenBannerOpen ? h('div', {
        'data-rt': 'rtc-screen-banner',
        style: {
          background: '#3A2C22',
          color: '#F2CE73',
          borderRadius: '11px',
          padding: '7px 12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          flexWrap: 'wrap'
        }
      },
        h('span', { style: { fontSize: '12px', fontWeight: 800 } },
          en ? 'Your teacher approved your screen share — tap once to show your screen to the class:' : 'Giáo viên mời bạn chiếu màn hình sửa bài — bấm 1 chạm để bắt đầu chiếu:'),
        h('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap' } },
          h('button', {
            type: 'button',
            'data-rt': 'rtc-start-my-screen',
            onClick: function () { learnerStartApprovedScreen(app); },
            style: btnStyle('#F97300', '#fff', '6px 13px', '11.5px', 'none')
          }, app.ico('monitor', 13), h('span', null, en ? 'Share My Screen Now' : 'Chiếu màn hình ngay')),
          h('button', {
            type: 'button',
            'data-rt': 'rtc-cancel-my-screen',
            onClick: function () { st.screenBannerOpen = false; refreshUi(app); },
            style: btnStyle('transparent', '#EDE4D8', '5px 10px', '11px', '1px solid #B3A595')
          }, en ? 'Cancel' : 'Hủy')
        )
      ) : null,
      st.inviteBannerOpen ? h('div', {
        'data-rt': 'rtc-invite-banner',
        style: {
          background: '#3A2C22',
          color: '#F2CE73',
          borderRadius: '11px',
          padding: '7px 12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          flexWrap: 'wrap'
        }
      },
        h('span', { style: { fontSize: '12px', fontWeight: 800 } },
          en ? 'Your teacher invited you to speak — tap once to turn on your microphone:' : 'Giáo viên mời bạn phát biểu — bấm 1 chạm để Bật Mic nói ngay:'),
        h('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap' } },
          h('button', {
            type: 'button',
            'data-rt': 'rtc-accept-invite',
            onClick: function () { st.inviteBannerOpen = false; learnerSetMic(app, true, false); },
            style: btnStyle('#F97300', '#fff', '6px 13px', '11.5px', 'none')
          }, app.ico('mic', 13), h('span', null, en ? 'Turn On Mic Now' : 'Bật Mic nói ngay')),
          h('button', {
            type: 'button',
            'data-rt': 'rtc-decline-invite',
            onClick: function () { st.inviteBannerOpen = false; refreshUi(app); },
            style: btnStyle('transparent', '#EDE4D8', '5px 10px', '11px', '1px solid #B3A595')
          }, en ? 'Later' : 'Để sau')
        )
      ) : null,

      h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' } },
        h('div', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' } },
          renderRecBadge(app, h, en, rtc),
          (st.autoplayBlocked || st.speakerMuted) ? h('button', {
            type: 'button',
            'data-rt': 'rtc-speaker-btn',
            onClick: function () {
              st.speakerMuted = false;
              st.autoplayBlocked = false;
              unlockAudioPlayback(app);
              bindMediaElements(app);
              refreshUi(app);
            },
            style: btnStyle('#F97300', '#fff', '5px 11px', '11px', 'none')
          }, app.ico('audio', 13), h('span', null, en ? 'Tap to enable class audio' : 'Chạm để bật loa nghe lớp')) : null,
          rtc.voiceOn ? micControlEl : null
        ),
        h('div', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' } },
          (rtc.allowStuPointer && rtc.stageOn) ? h('button', {
            type: 'button',
            'data-rt': 'rtc-stu-pointer-toggle',
            'data-ptr-on': st.stuPointerModeOn ? '1' : '0',
            onClick: function () {
              st.stuPointerModeOn = !st.stuPointerModeOn;
              setNotice(app, st.stuPointerModeOn
                ? (en ? 'Tap or drag on the live screen below to highlight a question with your name.' : 'Hãy chấm hoặc khoanh trực tiếp lên màn hình bài giảng bên dưới để hỏi Giáo viên.')
                : null, 'info');
            },
            style: btnStyle(st.stuPointerModeOn ? '#3A2C22' : '#FCFAF6', st.stuPointerModeOn ? '#F2CE73' : '#3A2C22', '5px 11px', '11px', st.stuPointerModeOn ? 'none' : _bG)
          }, app.ico('target', 13), h('span', null, st.stuPointerModeOn ? (en ? 'Pointing ON ✓ (Tap screen)' : 'Đang bật Chỉ điểm ✓') : (en ? 'Point to ask Teacher' : 'Chỉ điểm hỏi GV'))) : null,
          st.myScreenOn ? h('button', {
            type: 'button',
            'data-rt': 'rtc-stop-my-screen',
            onClick: function () { learnerStopScreen(app, false); },
            style: btnStyle('#D72638', '#fff', '5px 11px', '11px', 'none')
          }, app.ico('close', 12), h('span', null, en ? 'Stop Sharing' : 'Dừng chia sẻ màn hình')) : (canLearnerRequestScreen(rtc) ? h('button', {
            type: 'button',
            'data-rt': 'rtc-req-screen',
            'data-req-on': st.handScreen ? '1' : '0',
            onClick: function () { learnerRequestScreen(app); },
            style: btnStyle(st.handScreen ? '#3A2C22' : '#FCFAF6', st.handScreen ? '#F2CE73' : '#3A2C22', '5px 11px', '11px', _bD)
          }, app.ico('monitor', 13), h('span', null, st.handScreen ? (en ? 'Screen share requested ✓' : 'Đã xin chia sẻ màn hình ✓') : (en ? 'Share Screen' : 'Chia sẻ màn hình'))) : null),
          (rtc.allowStuCam && (st.myMicOn || isInvited)) ? h('button', {
            type: 'button',
            'data-rt': 'rtc-my-cam',
            onClick: function () { toggleLocalCamera(app); },
            style: btnStyle(st.myCamOn ? '#3A2C22' : '#FCFAF6', st.myCamOn ? '#F2CE73' : '#3A2C22', '5px 11px', '11px', _bD)
          }, app.ico('camera', 13), h('span', null, st.myCamOn ? (en ? 'Cam ON' : 'Tắt Camera') : (en ? 'Open Cam' : 'Mở Camera'))) : null,
          (rtc.allowStuCam && st.myCamOn) ? h('button', {
            type: 'button',
            'data-rt': 'rtc-my-blur',
            onClick: function () { toggleCamBlur(app); },
            style: btnStyle(st.myBlurOn ? '#ECD8AC' : '#FCFAF6', '#3A2C22', '5px 10px', '10.5px', _bD)
          }, st.myBlurOn ? (en ? '✓ Blur' : '✓ Mờ nền') : (en ? 'Blur' : 'Mờ nền')) : null,
          st.notice ? h('span', { 'data-rt': 'rtc-learner-notice', style: { fontSize: '11px', fontWeight: 700, color: '#6B5044' } }, st.notice.text) : null
        )
      )
    );
  }

  function renderStageCard(app, side) {
    var s = app.state;
    if (!app.rtOn() || !s.rt || s.rt.mode !== 'learner' || app.rtEnded()) return null;
    var rtc = currentRtcMeta(app);
    if (!rtc || !rtc.stageOn) return null;
    var h = React.createElement;
    var en = s.lang === 'en';
    var st = getSt(app);
    var showPip = !!(rtc.hostCamOn || st.myCamOn);
    var presName = String(rtc.presenterName || rtc.hostName || (en ? 'Teacher' : 'Giáo viên'));

    return h('div', {
      'data-rt': 'rtc-stage-card',
      style: {
        background: '#EDE4D8',
        borderRadius: '16px',
        padding: '12px 14px',
        boxShadow: '0 2px 8px rgba(58,44,34,.08)',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        minWidth: 0
      }
    },
      h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' } },
        h('div', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: 800, letterSpacing: '.09em', textTransform: 'uppercase', color: '#3A2C22' } },
          app.ico('monitor', 14),
          h('span', null, (en ? 'LIVE SCREEN · ' : 'MÀN HÌNH TRỰC TIẾP · ') + presName),
          h('span', { style: { background: '#3A2C22', color: '#F2CE73', borderRadius: '999px', padding: '2px 8px', fontSize: '10px', letterSpacing: 0, textTransform: 'none' } }, '< 0,25s')
        ),
        h('div', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' } },
          h('button', {
            type: 'button',
            'data-rt': 'rtc-fullscreen',
            onClick: function () {
              var v = st.stageVideoEl && st.stageVideoEl.parentElement;
              if (!v) return;
              try {
                if (document.fullscreenElement) document.exitFullscreen();
                else if (v.requestFullscreen) v.requestFullscreen();
              } catch (_) {}
            },
            style: btnStyle('#FCFAF6', '#3A2C22', '4px 10px', '11px', _bD)
          }, app.ico('maximize', 12), h('span', null, en ? 'Fullscreen' : 'Toàn màn hình'))
        )
      ),
      h('div', {
        'data-rt': 'rtc-stage-wrap',
        style: {
          position: 'relative',
          width: side ? 'min(100%, calc((100vh - 262px) * 16 / 9))' : 'min(100%, calc(62vh * 16 / 9))',
          margin: '0 auto',
          aspectRatio: '16/9',
          borderRadius: '12px',
          overflow: 'hidden',
          background: '#3A2C22'
        }
      },
        !st.stageFrameReady ? h('div', {
          'data-rt': 'rtc-stage-connecting',
          style: {
            position: 'absolute',
            inset: 0,
            zIndex: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            textAlign: 'center',
            pointerEvents: 'none',
            color: '#EDE4D8',
            fontSize: '12px',
            fontWeight: 700
          }
        }, en ? 'Connecting live screen from Teacher…' : 'Đang kết nối tín hiệu màn hình Giáo viên…') : null,
        h('video', {
          'data-rt': 'rtc-video',
          autoPlay: true,
          playsInline: true,
          muted: true,
          onLoadedData: function () { if (!st.stageFrameReady) { st.stageFrameReady = true; refreshUi(app); } },
          onPlaying: function () { if (!st.stageFrameReady) { st.stageFrameReady = true; refreshUi(app); } },
          style: { width: '100%', height: '100%', display: 'block', objectFit: 'contain', background: '#3A2C22' },
          ref: function (el) {
            st.stageVideoEl = el;
            if (el) bindMediaElements(app);
          }
        }),
        renderLaserCanvas(app, h, false),
        showPip ? h('div', {
          'data-rt': 'rtc-pip',
          style: {
            position: 'absolute',
            right: '10px',
            bottom: '10px',
            width: '22%',
            minWidth: '108px',
            maxWidth: '176px',
            aspectRatio: '4/3',
            borderRadius: '10px',
            overflow: 'hidden',
            border: '1.5px solid #F2CE73',
            background: '#3A2C22',
            boxShadow: '0 4px 14px rgba(58,44,34,.35)'
          }
        },
          h('video', {
            'data-rt': 'rtc-pip-video',
            autoPlay: true,
            playsInline: true,
            muted: true,
            style: { width: '100%', height: '100%', display: 'block', objectFit: 'cover' },
            ref: function (el) {
              st.pipVideoEl = el;
              if (el) bindMediaElements(app);
            }
          })
        ) : null
      )
    );
  }

  function renderTaMicRow(app, uid) {
    var s = app.state;
    var rtc = currentRtcMeta(app);
    if (!rtc || !rtc.voiceOn || !uid) return null;
    var h = React.createElement;
    var en = s.lang === 'en';
    var stu = ((s.rtTaStudents || {})[uid]) || {};
    var sr = stu.rtc || {};
    return h('div', {
      'data-rt-ta-rtc': uid,
      style: { display: 'flex', gap: '5px', flexWrap: 'wrap', marginTop: '5px' }
    },
      sr.micOn ? h('button', {
        type: 'button',
        'data-rt-ta-mute': uid,
        onClick: function (e) { e.stopPropagation(); taSendRtcCmd(app, uid, 'mute'); },
        style: btnStyle('#FCE8E6', '#D72638', '2px 8px', '10px', '1px solid #D72638')
      }, app.ico('mute', 11), h('span', null, en ? 'Mute mic' : 'Tắt mic')) : null,
      h('button', {
        type: 'button',
        'data-rt-ta-invite': uid,
        onClick: function (e) { e.stopPropagation(); taSendRtcCmd(app, uid, 'invite_mic'); },
        style: btnStyle('#FBF4E6', '#3A2C22', '2px 8px', '10px', _bG)
      }, app.ico('mic', 11), h('span', null, en ? 'Invite mic' : 'Mời nói')),
      sr.handScreen ? h('button', {
        type: 'button',
        'data-rt-ta-screen': uid,
        onClick: function (e) { e.stopPropagation(); taSendRtcCmd(app, uid, 'approve_screen'); },
        style: btnStyle('#F97300', '#fff', '2px 8px', '10px', 'none')
      }, app.ico('monitor', 11), h('span', null, en ? 'View screen' : 'Mời chiếu màn')) : null
    );
  }

  function handleEsc(app) {
    var st = app && app._gbRtcState;
    if (!st) return false;
    if (st.recResultModalOpen) {
      st.recResultModalOpen = false;
      refreshUi(app);
      return true;
    }
    if (st.toolsModalOpen) {
      st.toolsModalOpen = false;
      refreshUi(app);
      return true;
    }
    if (st.hostPreviewExpanded) {
      st.hostPreviewExpanded = false;
      refreshUi(app);
      return true;
    }
    return false;
  }

  window.GobitaLiveRTC = {
    version: '2.2.0-t645',
    handleEsc: handleEsc,
    unlockAudio: unlockAudioPlayback,
    onRoomEnter: onRoomEnter,
    onRoomLeave: onRoomLeave,
    onRtState: onRtState,
    renderHostBar: renderHostBar,
    renderLearnerBar: renderLearnerBar,
    renderStageCard: renderStageCard,
    renderTaMicRow: renderTaMicRow,
    hostStartStage: hostStartStage,
    hostStopAllRtc: hostStopAllRtc,
    hostMuteAll: hostMuteAll,
    hostMuteLearner: hostMuteLearner,
    hostInviteLearnerMic: hostInviteLearnerMic,
    hostApproveLearnerScreen: hostApproveLearnerScreen,
    hostReclaimStage: hostReclaimStage,
    hostToggleLaser: hostToggleLaser,
    emitLaserPoint: emitLaserPoint,
    simulateNetworkHiccup: simulateNetworkHiccup,
    hostToggleRecording: hostToggleRecording,
    uploadRecordingToR2: uploadRecordingToR2,
    recoverOpfsRecording: recoverOpfsRecording,
    learnerSetMic: learnerSetMic,
    learnerRequestScreen: learnerRequestScreen
  };
})();
