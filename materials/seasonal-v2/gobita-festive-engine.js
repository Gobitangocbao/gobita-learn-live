/**
 * GobitaFestiveEngine v2.0 (T-625 · Q186–Q187 = A)
 * Lazy-loaded Whole-App Seasonal Atmosphere (Christmas & Spring Tet),
 * 60fps Full-Viewport Particle & Peony Firework Canvas, Animated 3D Chibi Hero Parades,
 * and Pure WebAudio Polyphonic Music + Signature Festive Sound Effects (GobitaFestiveAudio)
 * with 100% Auto-Ducking during #/lesson Video Playback and #/live Room sessions.
 *
 * 0 KB external CDN dependencies · 0 B loaded when season === 'default'.
 */
(function () {
  'use strict';
  if (window.GobitaFestiveEngine) return;

  var ASSET_BASE = './materials/seasonal-v2/';
  var SPRITES = {
    noelGarland: ASSET_BASE + 'noel-pine-garland.webp',
    noelParade: ASSET_BASE + 'noel-santa-sleigh.webp',
    tetGarland: ASSET_BASE + 'tet-mai-garland.webp',
    tetParade: ASSET_BASE + 'tet-lion-dance.webp'
  };

  var st = {
    season: 'default',
    muted: false,
    ducked: false,
    canvasPaused: false,
    lang: 'vi',
    paradeActive: false,
    paradeTimer: 0,
    autoParadeInterval: 0,
    raf: 0,
    particles: [],
    fireworks: [],
    lastFwAt: 0,
    lastSfx: '',
    audioCtx: null,
    melodyTimer: 0,
    noteStep: 0
  };

  var rootEl = null;
  var styleEl = null;
  var canvasEl = null;
  var ctx2d = null;
  var garlandLeftEl = null;
  var garlandRightEl = null;
  var scrollsWrapEl = null;
  var scrollLeftEl = null;
  var scrollRightEl = null;
  var paradeWrapEl = null;
  var paradeImgEl = null;
  var paradeCaptionEl = null;

  function prefersReducedMotion() {
    try {
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) { return false; }
  }

  function injectStylesOnce() {
    if (styleEl && styleEl.parentNode) return;
    styleEl = document.createElement('style');
    styleEl.id = 'gb-festive-v2-styles';
    styleEl.textContent = [
      'body[data-gb-season="christmas"] {',
      '  background-color: #F4F7F4 !important;',
      '  background-image: radial-gradient(1100px 440px at 12% 0%, rgba(182, 219, 206, 0.44), transparent 64%), radial-gradient(980px 400px at 88% 3%, rgba(246, 211, 142, 0.34), transparent 62%), linear-gradient(180deg, #F3F8F5 0%, #FAF5EC 48%, #F6EFE3 100%) !important;',
      '  background-attachment: scroll;',
      '}',
      'body[data-gb-season="tet"] {',
      '  background-color: #FFF8E8 !important;',
      '  background-image: radial-gradient(1150px 460px at 14% 0%, rgba(252, 211, 83, 0.38), transparent 65%), radial-gradient(960px 400px at 88% 4%, rgba(226, 78, 58, 0.16), transparent 62%), linear-gradient(180deg, #FFF9EB 0%, #FDF3DF 50%, #FAF0DA 100%) !important;',
      '  background-attachment: scroll;',
      '}',
      'body[data-gb-season="christmas"] .gb-surface-glass,',
      'body[data-gb-season="christmas"] header {',
      '  border-color: rgba(92, 142, 118, 0.28) !important;',
      '}',
      'body[data-gb-season="tet"] .gb-surface-glass,',
      'body[data-gb-season="tet"] header {',
      '  border-color: rgba(214, 152, 58, 0.36) !important;',
      '}',
      '#gb-festive-root {',
      '  position: fixed; inset: 0; width: 100%; height: 100%;',
      '  pointer-events: none; z-index: 36; overflow: hidden;',
      '}',
      '#gb-festive-root[data-festive-season="default"] { display: none !important; }',
      '#gb-festive-root[data-festive-canvas-paused="1"] .gb-festive-canvas { display: none !important; }',
      '#gb-festive-root[data-festive-canvas-paused="1"] .gb-festive-garland, #gb-festive-root[data-festive-canvas-paused="1"] .gb-festive-scrolls { display: none !important; }',
      '.gb-festive-canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }',
      '.gb-festive-garland {',
      '  position: fixed; top: 54px; width: 146px; height: auto; pointer-events: none; z-index: 37;',
      '  filter: drop-shadow(0 8px 18px rgba(58, 44, 34, 0.16));',
      '  transform-origin: top center;',
      '  animation: gbFestiveSwayL 6.4s ease-in-out infinite;',
      '}',
      '.gb-festive-garland.is-left { left: 6px; }',
      '.gb-festive-garland.is-right { right: 6px; animation-name: gbFestiveSwayR; }',
      '@keyframes gbFestiveSwayL {',
      '  0%, 100% { transform: rotate(-1.5deg); }',
      '  50% { transform: rotate(2.2deg); }',
      '}',
      '@keyframes gbFestiveSwayR {',
      '  0%, 100% { transform: scaleX(-1) rotate(-1.5deg); }',
      '  50% { transform: scaleX(-1) rotate(2.2deg); }',
      '}',
      '@media (max-width: 900px) {',
      '  .gb-festive-garland { width: 88px; top: 50px; opacity: 0.88; }',
      '}',
      '@media (max-width: 640px) {',
      '  .gb-festive-garland { display: none !important; }',
      '}',
      '.gb-festive-scrolls { display: none; pointer-events: none; }',
      '@media (min-width: 1300px) {',
      '  body[data-gb-season="tet"] .gb-festive-scrolls { display: block; }',
      '}',
      '.gb-festive-couplet {',
      '  position: fixed; top: 205px; width: 42px; padding: 12px 6px 14px;',
      '  background: linear-gradient(180deg, #B31E22 0%, #8E1418 100%);',
      '  border: 1.5px solid #F3CE6B; border-radius: 10px;',
      '  box-shadow: 0 10px 24px rgba(92, 24, 20, 0.22), inset 0 0 0 2px rgba(243, 206, 107, 0.28);',
      '  color: #FCE28B; font-family: "Montserrat", Arial, sans-serif;',
      '  font-size: 11px; font-weight: 800; line-height: 1.38; text-align: center;',
      '  letter-spacing: 0.04em; z-index: 37; pointer-events: none;',
      '  display: flex; flex-direction: column; align-items: center; gap: 5px;',
      '}',
      '.gb-festive-couplet.is-left { left: 12px; }',
      '.gb-festive-couplet.is-right { right: 12px; }',
      '.gb-festive-couplet::after {',
      '  content: ""; width: 12px; height: 18px; margin-top: 4px;',
      '  border-radius: 0 0 8px 8px; background: linear-gradient(180deg, #F3CE6B, #D89B2B);',
      '}',
      '.gb-festive-parade {',
      '  position: fixed; z-index: 39; pointer-events: none; opacity: 0;',
      '  display: flex; flex-direction: column; align-items: center; gap: 4px;',
      '  will-change: transform, opacity;',
      '}',
      '.gb-festive-parade img {',
      '  width: 240px; max-width: 54vw; height: auto; display: block;',
      '  filter: drop-shadow(0 12px 22px rgba(58, 44, 34, 0.24));',
      '}',
      '.gb-festive-parade-badge {',
      '  background: rgba(58, 44, 34, 0.86); border: 1px solid #F2CE73; color: #FFFDF9;',
      '  border-radius: 999px; padding: 4px 12px; font-family: "Montserrat", Arial, sans-serif;',
      '  font-size: 11px; font-weight: 800; max-width: min(340px, 86vw); text-align: center; line-height: 1.35;',
      '  box-shadow: 0 4px 12px rgba(58, 44, 34, 0.22);',
      '}',
      '@keyframes gbSantaFlyAcross {',
      '  0% { opacity: 0; transform: translate3d(-280px, 92px, 0) rotate(-3deg) scale(0.92); }',
      '  10% { opacity: 1; }',
      '  35% { transform: translate3d(28vw, 66px, 0) rotate(2deg) scale(1); }',
      '  68% { transform: translate3d(62vw, 84px, 0) rotate(-2deg) scale(1); }',
      '  90% { opacity: 1; }',
      '  100% { opacity: 0; transform: translate3d(calc(100vw + 280px), 58px, 0) rotate(3deg) scale(0.95); }',
      '}',
      '@keyframes gbTetLionDance {',
      '  0% { opacity: 0; transform: translate3d(calc(100vw + 240px), calc(100vh - 265px), 0) scale(0.88) rotate(3deg); }',
      '  12% { opacity: 1; transform: translate3d(calc(100vw - 365px), calc(100vh - 275px), 0) scale(1) rotate(-3deg); }',
      '  28% { transform: translate3d(calc(100vw - 390px), calc(100vh - 292px), 0) scale(1.04) rotate(3deg); }',
      '  45% { transform: translate3d(calc(100vw - 370px), calc(100vh - 272px), 0) scale(1) rotate(-2deg); }',
      '  62% { transform: translate3d(calc(100vw - 395px), calc(100vh - 290px), 0) scale(1.03) rotate(2deg); }',
      '  82% { opacity: 1; transform: translate3d(calc(100vw - 368px), calc(100vh - 274px), 0) scale(1) rotate(-2deg); }',
      '  100% { opacity: 0; transform: translate3d(calc(100vw + 250px), calc(100vh - 260px), 0) scale(0.90) rotate(3deg); }',
      '}',
      '.gb-festive-parade.run-christmas {',
      '  left: 0; top: 0; animation: gbSantaFlyAcross 7.6s cubic-bezier(0.22, 0.61, 0.36, 1) forwards;',
      '}',
      '.gb-festive-parade.run-tet {',
      '  left: 0; top: 0; animation: gbTetLionDance 7.2s ease-in-out forwards;',
      '}',
      '@media (prefers-reduced-motion: reduce) {',
      '  .gb-festive-garland { animation: none !important; }',
      '  .gb-festive-parade.run-christmas, .gb-festive-parade.run-tet { animation: none !important; opacity: 0 !important; }',
      '}'
    ].join('\n');
    document.head.appendChild(styleEl);
  }

  function ensureDom() {
    injectStylesOnce();
    if (rootEl && rootEl.parentNode) return;
    rootEl = document.createElement('div');
    rootEl.id = 'gb-festive-root';
    rootEl.setAttribute('data-festive-season', 'default');
    rootEl.setAttribute('data-festive-muted', '0');
    rootEl.setAttribute('data-festive-ducked', '0');
    rootEl.setAttribute('data-festive-audio-playing', '0');
    rootEl.setAttribute('data-festive-parade-active', '0');

    canvasEl = document.createElement('canvas');
    canvasEl.className = 'gb-festive-canvas';
    canvasEl.setAttribute('data-festive-canvas', '1');
    ctx2d = canvasEl.getContext('2d');
    rootEl.appendChild(canvasEl);

    garlandLeftEl = document.createElement('img');
    garlandLeftEl.className = 'gb-festive-garland is-left';
    garlandLeftEl.setAttribute('data-festive-garland', 'left');
    garlandLeftEl.alt = '';
    rootEl.appendChild(garlandLeftEl);

    garlandRightEl = document.createElement('img');
    garlandRightEl.className = 'gb-festive-garland is-right';
    garlandRightEl.setAttribute('data-festive-garland', 'right');
    garlandRightEl.alt = '';
    rootEl.appendChild(garlandRightEl);

    scrollsWrapEl = document.createElement('div');
    scrollsWrapEl.className = 'gb-festive-scrolls';
    scrollsWrapEl.setAttribute('data-festive-scrolls', 'tet');
    scrollLeftEl = document.createElement('div');
    scrollLeftEl.className = 'gb-festive-couplet is-left';
    scrollRightEl = document.createElement('div');
    scrollRightEl.className = 'gb-festive-couplet is-right';
    scrollsWrapEl.appendChild(scrollLeftEl);
    scrollsWrapEl.appendChild(scrollRightEl);
    rootEl.appendChild(scrollsWrapEl);

    paradeWrapEl = document.createElement('div');
    paradeWrapEl.className = 'gb-festive-parade';
    paradeWrapEl.setAttribute('data-festive-parade', '1');
    paradeImgEl = document.createElement('img');
    paradeImgEl.alt = '';
    paradeCaptionEl = document.createElement('div');
    paradeCaptionEl.className = 'gb-festive-parade-badge';
    paradeWrapEl.appendChild(paradeImgEl);
    paradeWrapEl.appendChild(paradeCaptionEl);
    rootEl.appendChild(paradeWrapEl);

    document.body.appendChild(rootEl);
  }

  function setCoupletWords(el, words) {
    if (!el) return;
    el.innerHTML = '';
    words.forEach(function (w) {
      var sp = document.createElement('span');
      sp.textContent = w;
      el.appendChild(sp);
    });
  }

  function seedParticles(season) {
    st.particles = [];
    st.fireworks = [];
    if (season === 'default') return;
    var count = season === 'christmas' ? 46 : 38;
    for (var i = 0; i < count; i++) {
      st.particles.push({
        x: Math.random(),
        y: Math.random(),
        r: season === 'christmas' ? (1.8 + Math.random() * 3.8) : (2.6 + Math.random() * 4.2),
        vy: (0.018 + Math.random() * 0.032) * (season === 'christmas' ? 1.0 : 0.88),
        vx: (Math.random() - 0.5) * 0.012,
        ph: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 1.4,
        kind: i % 5 // 0..3 snow/mai, 4 gold sparkle / peach petal
      });
    }
  }

  function spawnFirework(w, h) {
    var cx = (0.16 + Math.random() * 0.68) * w;
    var cy = (0.10 + Math.random() * 0.24) * h;
    var palette = ['#F9C846', '#FF6B5B', '#FDE68A', '#F97300', '#6EE7B7'];
    var mainCol = palette[Math.floor(Math.random() * palette.length)];
    var sparks = [];
    for (var i = 0; i < 28; i++) {
      var ang = (Math.PI * 2 * i) / 28 + (Math.random() - 0.5) * 0.12;
      var spd = 42 + Math.random() * 68;
      sparks.push({
        x: cx, y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        col: i % 3 === 0 ? '#FFF6CC' : mainCol
      });
    }
    st.fireworks.push({ age: 0, life: 1.55, sparks: sparks });
  }

  function drawSnowflake(ctx, x, y, r, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.90)';
    ctx.lineWidth = Math.max(1.1, r * 0.28);
    ctx.lineCap = 'round';
    for (var a = 0; a < 3; a++) {
      ctx.beginPath();
      ctx.moveTo(-r, 0);
      ctx.lineTo(r, 0);
      ctx.stroke();
      ctx.rotate(Math.PI / 3);
    }
    ctx.restore();
  }

  function drawBlossomPetal(ctx, x, y, r, rot, isPeach) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = isPeach ? 'rgba(248, 138, 152, 0.78)' : 'rgba(247, 198, 62, 0.84)';
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.15, r * 0.68, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = isPeach ? 'rgba(255, 228, 232, 0.85)' : 'rgba(255, 245, 196, 0.9)';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.26, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  var lastTick = 0;
  function renderLoop(now) {
    if (st.season === 'default' || st.canvasPaused || prefersReducedMotion()) {
      st.raf = 0;
      return;
    }
    st.raf = requestAnimationFrame(renderLoop);
    if (document.hidden || !canvasEl || !ctx2d) return;
    var dt = lastTick ? Math.min(0.05, (now - lastTick) * 0.001) : 0.016;
    lastTick = now;

    var w = window.innerWidth || 1280;
    var h = window.innerHeight || 800;
    if (canvasEl.width !== w || canvasEl.height !== h) {
      canvasEl.width = w;
      canvasEl.height = h;
    }
    ctx2d.clearRect(0, 0, w, h);

    for (var i = 0; i < st.particles.length; i++) {
      var p = st.particles[i];
      p.y += p.vy * dt;
      p.x += (p.vx + Math.sin(now * 0.0012 + p.ph) * 0.009) * dt;
      p.rot += p.vrot * dt;
      if (p.y > 1.04) { p.y = -0.04; p.x = Math.random(); }
      if (p.x < -0.04) p.x = 1.04;
      if (p.x > 1.04) p.x = -0.04;

      var px = p.x * w, py = p.y * h;
      if (st.season === 'christmas') {
        if (p.kind === 4) {
          ctx2d.fillStyle = 'rgba(246, 208, 112, 0.72)';
          ctx2d.beginPath();
          ctx2d.arc(px, py, p.r * 0.72, 0, Math.PI * 2);
          ctx2d.fill();
        } else if (p.r > 3.6) {
          drawSnowflake(ctx2d, px, py, p.r * 1.35, p.rot);
        } else {
          ctx2d.fillStyle = 'rgba(255, 255, 255, 0.84)';
          ctx2d.beginPath();
          ctx2d.arc(px, py, p.r, 0, Math.PI * 2);
          ctx2d.fill();
        }
      } else if (st.season === 'tet') {
        drawBlossomPetal(ctx2d, px, py, p.r, p.rot, p.kind === 4 || p.kind === 2);
      }
    }

    if (st.season === 'tet') {
      if (!st.lastFwAt || now - st.lastFwAt > 3800) {
        st.lastFwAt = now;
        spawnFirework(w, h);
      }
      for (var fi = st.fireworks.length - 1; fi >= 0; fi--) {
        var fw = st.fireworks[fi];
        fw.age += dt;
        if (fw.age >= fw.life) {
          st.fireworks.splice(fi, 1);
          continue;
        }
        var prog = fw.age / fw.life;
        var alpha = Math.max(0, 1 - prog);
        for (var si = 0; si < fw.sparks.length; si++) {
          var sp = fw.sparks[si];
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          sp.vx *= 0.975;
          sp.vy = sp.vy * 0.975 + 28 * dt;
          ctx2d.globalAlpha = alpha * 0.78;
          ctx2d.fillStyle = sp.col;
          ctx2d.beginPath();
          ctx2d.arc(sp.x, sp.y, 2.2 * (1 - prog * 0.45), 0, Math.PI * 2);
          ctx2d.fill();
        }
        ctx2d.globalAlpha = 1;
      }
    }
  }

  // ── GobitaFestiveAudio (Pure WebAudio Polyphonic Music & Signature SFX) ──
  function getAudioCtx() {
    if (st.audioCtx) {
      if (st.audioCtx.state === 'suspended') {
        try { st.audioCtx.resume(); } catch (e) {}
      }
      return st.audioCtx;
    }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      st.audioCtx = new AC();
      if (st.audioCtx.state === 'suspended') st.audioCtx.resume().catch(function () {});
    } catch (e) { st.audioCtx = null; }
    return st.audioCtx;
  }

  function makeNoiseBuffer(ac, durSec) {
    var len = Math.max(1, Math.floor(ac.sampleRate * durSec));
    var buf = ac.createBuffer(1, len, ac.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  function canPlayAudio() {
    return !st.muted && !st.ducked;
  }

  function playSleighBells(ac, t0, vol) {
    var hits = [0, 0.14, 0.28, 0.42, 0.58, 0.74];
    var partials = [2637, 3136, 3951, 4978];
    hits.forEach(function (off, hi) {
      var start = t0 + off;
      var amp = vol * (hi % 2 === 0 ? 1.0 : 0.65);
      partials.forEach(function (fr, pi) {
        var osc = ac.createOscillator();
        var g = ac.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(fr * (1 + (hi % 3) * 0.004), start);
        g.gain.setValueAtTime(0.0001, start);
        g.gain.linearRampToValueAtTime(amp * (0.026 / (pi + 1)), start + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, start + 0.19);
        osc.connect(g);
        g.connect(ac.destination);
        osc.start(start);
        osc.stop(start + 0.21);
      });
    });
  }

  function playSantaHoHoHo(ac, t0, vol) {
    // 3 jovial baritone "Ho! Ho! Ho!" syllables using dual vocal formant filters (F1=460Hz, F2=820Hz = warm rounded "OH")
    var syllables = [
      { off: 0.00, fStart: 142, fEnd: 116, dur: 0.23 },
      { off: 0.29, fStart: 150, fEnd: 120, dur: 0.23 },
      { off: 0.58, fStart: 162, fEnd: 112, dur: 0.31 }
    ];
    var noiseBuf = makeNoiseBuffer(ac, 0.04);
    syllables.forEach(function (sy) {
      var stTime = t0 + sy.off;
      // Soft initial "H" breath
      var ns = ac.createBufferSource();
      ns.buffer = noiseBuf;
      var hBp = ac.createBiquadFilter();
      hBp.type = 'bandpass';
      hBp.frequency.setValueAtTime(1350, stTime);
      hBp.Q.setValueAtTime(1.8, stTime);
      var hGain = ac.createGain();
      hGain.gain.setValueAtTime(vol * 0.032, stTime);
      hGain.gain.exponentialRampToValueAtTime(0.0001, stTime + 0.035);
      ns.connect(hBp); hBp.connect(hGain); hGain.connect(ac.destination);
      ns.start(stTime); ns.stop(stTime + 0.04);

      // Glottal sawtooth -> F1 & F2 vocal tract formants
      var glot = ac.createOscillator();
      glot.type = 'sawtooth';
      glot.frequency.setValueAtTime(sy.fStart, stTime + 0.015);
      glot.frequency.exponentialRampToValueAtTime(sy.fEnd, stTime + sy.dur);

      var f1 = ac.createBiquadFilter();
      f1.type = 'bandpass';
      f1.frequency.setValueAtTime(465, stTime);
      f1.Q.setValueAtTime(5.2, stTime);

      var f2 = ac.createBiquadFilter();
      f2.type = 'bandpass';
      f2.frequency.setValueAtTime(830, stTime);
      f2.Q.setValueAtTime(5.8, stTime);

      var env = ac.createGain();
      env.gain.setValueAtTime(0.0001, stTime + 0.01);
      env.gain.linearRampToValueAtTime(vol * 0.095, stTime + 0.045);
      env.gain.exponentialRampToValueAtTime(0.0001, stTime + sy.dur);

      glot.connect(f1); glot.connect(f2);
      f1.connect(env); f2.connect(env);
      env.connect(ac.destination);
      glot.start(stTime + 0.01);
      glot.stop(stTime + sy.dur + 0.02);
    });
  }

  function playTetFirecrackers(ac, t0, vol) {
    var snapBuf = makeNoiseBuffer(ac, 0.05);
    for (var i = 0; i < 14; i++) {
      var at = t0 + i * 0.052 + (Math.random() * 0.022);
      var src = ac.createBufferSource();
      src.buffer = snapBuf;
      var bp = ac.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1100 + Math.random() * 1900, at);
      bp.Q.setValueAtTime(1.4, at);
      var g = ac.createGain();
      g.gain.setValueAtTime(vol * (0.055 + Math.random() * 0.03), at);
      g.gain.exponentialRampToValueAtTime(0.0001, at + 0.042);
      src.connect(bp); bp.connect(g); g.connect(ac.destination);
      src.start(at); src.stop(at + 0.048);
    }
    // Rising firework whistle + soft golden bloom
    var wh = ac.createOscillator();
    var wg = ac.createGain();
    wh.type = 'sine';
    wh.frequency.setValueAtTime(420, t0 + 0.35);
    wh.frequency.exponentialRampToValueAtTime(1280, t0 + 0.78);
    wg.gain.setValueAtTime(0.0001, t0 + 0.35);
    wg.gain.linearRampToValueAtTime(vol * 0.024, t0 + 0.45);
    wg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.80);
    wh.connect(wg); wg.connect(ac.destination);
    wh.start(t0 + 0.35); wh.stop(t0 + 0.82);
  }

  function playTetLionDrum(ac, t0, vol) {
    // Rhythmic "Tùng! Tùng! Tùng-Tùng Cheng!"
    var beats = [0.00, 0.24, 0.46, 0.59, 0.76];
    beats.forEach(function (off, bi) {
      var bt = t0 + off;
      var drm = ac.createOscillator();
      var dg = ac.createGain();
      drm.type = 'triangle';
      drm.frequency.setValueAtTime(bi === 4 ? 148 : 126, bt);
      drm.frequency.exponentialRampToValueAtTime(52, bt + 0.16);
      dg.gain.setValueAtTime(vol * (bi === 4 ? 0.11 : 0.085), bt);
      dg.gain.exponentialRampToValueAtTime(0.0001, bt + 0.18);
      drm.connect(dg); dg.connect(ac.destination);
      drm.start(bt); drm.stop(bt + 0.20);
    });
    // Bronze Cymbal "Cheng!" on beat 5
    var cymBuf = makeNoiseBuffer(ac, 0.36);
    var cym = ac.createBufferSource();
    cym.buffer = cymBuf;
    var hp = ac.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(3400, t0 + 0.76);
    var cg = ac.createGain();
    cg.gain.setValueAtTime(vol * 0.055, t0 + 0.76);
    cg.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.10);
    cym.connect(hp); hp.connect(cg); cg.connect(ac.destination);
    cym.start(t0 + 0.76); cym.stop(t0 + 1.12);
  }

  function playSfx(kind) {
    st.lastSfx = String(kind || '');
    if (rootEl) rootEl.setAttribute('data-festive-last-sfx', st.lastSfx);
    if (!canPlayAudio()) return false;
    var ac = getAudioCtx();
    if (!ac) return false;
    var now = ac.currentTime;
    try {
      if (kind === 'sleigh_bells') {
        playSleighBells(ac, now, 1.0);
      } else if (kind === 'santa_hohoho') {
        playSleighBells(ac, now, 0.75);
        playSantaHoHoHo(ac, now + 0.12, 1.0);
      } else if (kind === 'tet_firecrackers') {
        playTetFirecrackers(ac, now, 1.0);
      } else if (kind === 'tet_lion_drum') {
        playTetLionDrum(ac, now, 1.0);
        playTetFirecrackers(ac, now + 0.15, 0.65);
      } else if (kind === 'chest_open_xmas' || kind === 'chest_open' || kind === 'chest_close') {
        if (kind === 'chest_open_xmas') playSleighBells(ac, now, 0.72);
        var cNotes = kind === 'chest_close' ? [659.25, 523.25] : [523.25, 659.25, 783.99, 987.77, 1174.66];
        cNotes.forEach(function (fr, idx) {
          var st2 = now + idx * 0.062;
          var o2 = ac.createOscillator();
          var g3 = ac.createGain();
          o2.type = 'sine';
          o2.frequency.setValueAtTime(fr, st2);
          g3.gain.setValueAtTime(0.0001, st2);
          g3.gain.linearRampToValueAtTime(0.048, st2 + 0.01);
          g3.gain.exponentialRampToValueAtTime(0.0001, st2 + 0.36);
          o2.connect(g3); g3.connect(ac.destination);
          o2.start(st2); o2.stop(st2 + 0.38);
        });
      }
      return true;
    } catch (e) { return false; }
  }

  var NOEL_NOTES = [523.25, 659.25, 783.99, 880.00, 783.99, 659.25, 587.33, 523.25, 659.25, 659.25, 659.25, 783.99, 1046.50, 880.00, 783.99, 659.25];
  var TET_NOTES = [587.33, 659.25, 783.99, 880.00, 987.77, 1174.66, 987.77, 880.00, 783.99, 880.00, 1174.66, 987.77, 880.00, 783.99, 659.25, 587.33];

  function playAmbientStep() {
    if (st.season === 'default' || !canPlayAudio() || document.hidden) return;
    var ac = getAudioCtx();
    if (!ac) return;
    var notes = st.season === 'christmas' ? NOEL_NOTES : TET_NOTES;
    var freq = notes[st.noteStep % notes.length];
    st.noteStep++;
    var now = ac.currentTime;
    try {
      var osc = ac.createOscillator();
      var over = ac.createOscillator();
      var g = ac.createGain();
      osc.type = st.season === 'christmas' ? 'sine' : 'triangle';
      over.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      over.frequency.setValueAtTime(freq * 2, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.016, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.46);
      osc.connect(g);
      var g2 = ac.createGain();
      g2.gain.setValueAtTime(0.004, now);
      g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      over.connect(g2);
      g2.connect(ac.destination);
      g.connect(ac.destination);
      osc.start(now); over.start(now);
      osc.stop(now + 0.48); over.stop(now + 0.26);
    } catch (e) {}
  }

  function syncAudioLoopState() {
    var shouldPlay = st.season !== 'default' && !st.muted && !st.ducked;
    if (rootEl) {
      rootEl.setAttribute('data-festive-muted', st.muted ? '1' : '0');
      rootEl.setAttribute('data-festive-ducked', st.ducked ? '1' : '0');
      rootEl.setAttribute('data-festive-audio-playing', shouldPlay ? '1' : '0');
    }
    if (shouldPlay && !st.melodyTimer) {
      st.melodyTimer = window.setInterval(playAmbientStep, 430);
    } else if (!shouldPlay && st.melodyTimer) {
      clearInterval(st.melodyTimer);
      st.melodyTimer = 0;
    }
  }

  function triggerParade(seasonOverride, withSfx) {
    ensureDom();
    var sn = seasonOverride || st.season;
    if (sn !== 'christmas' && sn !== 'tet') return;
    if (prefersReducedMotion()) {
      if (withSfx !== false) playSfx(sn === 'christmas' ? 'santa_hohoho' : 'tet_lion_drum');
      return;
    }
    clearTimeout(st.paradeTimer);
    paradeWrapEl.className = 'gb-festive-parade';
    void paradeWrapEl.offsetWidth; // restart CSS animation cleanly
    if (sn === 'christmas') {
      paradeImgEl.src = SPRITES.noelParade;
      paradeCaptionEl.textContent = st.lang === 'en'
        ? 'Ho! Ho! Ho! Peaceful Christmas · Wishing your AI journey bright joy!'
        : 'Ho! Ho! Ho! Giáng Sinh An Lành · Chúc hành trình AI của bạn rực sáng!';
      paradeWrapEl.className = 'gb-festive-parade run-christmas';
      if (withSfx !== false) playSfx('santa_hohoho');
    } else {
      paradeImgEl.src = SPRITES.tetParade;
      paradeCaptionEl.textContent = st.lang === 'en'
        ? 'Happy Lunar New Year · Mind Awakened, Boundless Breakthroughs!'
        : 'Chúc Mừng Năm Mới · Khai Trí Đầu Xuân, Vạn Sự Hanh Thông!';
      paradeWrapEl.className = 'gb-festive-parade run-tet';
      if (withSfx !== false) playSfx('tet_lion_drum');
    }
    st.paradeActive = true;
    rootEl.setAttribute('data-festive-parade-active', '1');
    st.paradeTimer = window.setTimeout(function () {
      st.paradeActive = false;
      if (rootEl) rootEl.setAttribute('data-festive-parade-active', '0');
      if (paradeWrapEl) paradeWrapEl.className = 'gb-festive-parade';
    }, 7700);
  }

  function sync(opts) {
    opts = opts || {};
    ensureDom();
    var prevSeason = st.season;
    var nextSeason = (opts.season === 'christmas' || opts.season === 'tet') ? opts.season : 'default';
    st.season = nextSeason;
    if (typeof opts.muted === 'boolean') st.muted = opts.muted;
    if (typeof opts.ducked === 'boolean') st.ducked = opts.ducked;
    if (typeof opts.canvasPaused === 'boolean') st.canvasPaused = opts.canvasPaused;
    if (opts.lang) st.lang = opts.lang === 'en' ? 'en' : 'vi';

    if (nextSeason === 'default') {
      document.body.removeAttribute('data-gb-season');
      rootEl.setAttribute('data-festive-season', 'default');
      rootEl.setAttribute('data-festive-canvas-paused', '0');
      st.particles = [];
      st.fireworks = [];
      if (st.raf) { cancelAnimationFrame(st.raf); st.raf = 0; }
      if (st.autoParadeInterval) { clearInterval(st.autoParadeInterval); st.autoParadeInterval = 0; }
      clearTimeout(st.paradeTimer);
      st.paradeActive = false;
      rootEl.setAttribute('data-festive-parade-active', '0');
      syncAudioLoopState();
      return;
    }

    document.body.setAttribute('data-gb-season', nextSeason);
    rootEl.setAttribute('data-festive-season', nextSeason);
    rootEl.setAttribute('data-festive-canvas-paused', st.canvasPaused ? '1' : '0');

    var gSrc = nextSeason === 'christmas' ? SPRITES.noelGarland : SPRITES.tetGarland;
    if (garlandLeftEl.getAttribute('src') !== gSrc) garlandLeftEl.src = gSrc;
    if (garlandRightEl.getAttribute('src') !== gSrc) garlandRightEl.src = gSrc;

    if (nextSeason === 'tet') {
      setCoupletWords(scrollLeftEl, st.lang === 'en' ? ['MIND', 'AWAKEN', 'SPRING', 'AI'] : ['KHAI', 'TRÍ', 'ĐẦU', 'XUÂN']);
      setCoupletWords(scrollRightEl, st.lang === 'en' ? ['SMOOTH', 'GROWTH', 'ALL', 'YEAR'] : ['VẠN', 'SỰ', 'HANH', 'THÔNG']);
    }

    if (st.canvasPaused) {
      if (st.raf) { cancelAnimationFrame(st.raf); st.raf = 0; }
      if (canvasEl && ctx2d) {
        try { ctx2d.clearRect(0, 0, canvasEl.width || 1, canvasEl.height || 1); } catch (e0) {}
      }
      if (canvasEl) canvasEl.style.display = 'none';
      if (st.paradeActive) {
        clearTimeout(st.paradeTimer);
        st.paradeActive = false;
        rootEl.setAttribute('data-festive-parade-active', '0');
        if (paradeWrapEl) paradeWrapEl.className = 'gb-festive-parade';
      }
    } else {
      if (canvasEl) canvasEl.style.display = 'block';
      if (prevSeason !== nextSeason || !st.particles.length) {
        seedParticles(nextSeason);
      }
      if (!st.raf && !prefersReducedMotion()) {
        lastTick = 0;
        st.raf = requestAnimationFrame(renderLoop);
      }
    }
    if (!st.autoParadeInterval) {
      st.autoParadeInterval = window.setInterval(function () {
        if (!document.hidden && st.season !== 'default' && !st.ducked && !st.canvasPaused) {
          triggerParade(st.season, false);
        }
      }, 45000);
    }

    syncAudioLoopState();

    if (!st.canvasPaused && (opts.celebrateSwitch || (prevSeason !== nextSeason && opts.silent !== true))) {
      triggerParade(nextSeason, opts.silent !== true);
    } else if (!st.ducked && opts.sfx) {
      playSfx(opts.sfx);
    }
  }

  window.GobitaFestiveEngine = {
    sync: sync,
    playSfx: playSfx,
    triggerParade: triggerParade,
    getState: function () {
      return {
        season: st.season,
        muted: st.muted,
        ducked: st.ducked,
        canvasPaused: !!st.canvasPaused,
        canvasRunning: !!st.raf,
        paradeActive: st.paradeActive,
        lastSfx: st.lastSfx,
        audioPlaying: !!(st.melodyTimer)
      };
    }
  };
})();
