/* gobita-game-3d.js (v1.0.0-Q266 · Approved Q266 = G3D-A, Q267 = A, Q268 = A, Q269 = A · DECISIONS.md:183)
   ==========================================================================================================
   Gobita Zero-CDN Pure WebGL 1.0 Hardware-Skinned 69-Bone Playable 3D Character Game Engine
   for Game #9: "Hành Trình Tinh Không 3D" (3D Starlight Knowledge Odyssey).

   Architectural Guarantees (Rules S1, S2, S3):
   1. 100% Zero-CDN & Lazy-Loaded (+0 Bytes on #/home):
      - Reuses live 69-bone .glb characters (`ong-pha-le-mini-69b.glb` + 8 3D bone-socketed outfits
        `BEE-OUTFIT-01..08`, and `lumi-v6-hb01/02/04-*-69b.glb` `ASTRAL-LUMI-03..05`) and static 3D
        relics (`worlds-3d/*.glb`) read-only via shared CacheStorage (`gobita-companion-3d-v3` &
        `gobita-lumi-v6-3d-v2` `?kin=4.0-T665`).
   2. Zero Mutation of #/space .GLB Files (Q267 = A):
      - Combines embedded .glb clips (`standing_relax`, `walk`, `victory_celebration`, `dance_01`) with
        compact binary sidecar `gobita-hero-moves-v1.bin` (`GBM1`, ~14 KB character-space quaternion
        deltas: `hero_sprint`, `hero_jump_launch`, `hero_wing_glide`, `hero_chest_cast`) + 60 FPS
        procedural `mulBoneCharEuler` Motion Bricks (20 Hz 4-bone crystal wing flutter, turn banking,
        landing squash-spring, and 4-vertebra breath wave).
   3. Single WebGL 1.0 Context (`creates <= 1`) + 3-Tier Multiplayer LOD (Q268 = A):
      - Tier 0 (Local Player): Full 52k-tri 69-bone hero @ 60 FPS + 3D bone-socketed props.
      - Tier 1 (Nearest <= 4 Classmates): Shared GPU VBOs/Textures (0 duplicate uploads), 30 Hz pose update.
      - Tier 2 (Classmates #5..#30): < 160-tri 3D Faceted Crystal Star Beacon + projected Name Tag.
      - Explicit VBO/Texture/Program disposal + `WEBGL_lose_context` on `destroy()`.
   4. Zero-GC 60 FPS Loop & Forgiving SME/Office Controls:
      - Pre-allocated Float32Array scratch buffers (0 heap allocations per frame inside rAF),
      - 180 ms Coyote Time + 120 ms Jump Buffer + Hold-Space Crystal Wing-Glide + Soft Checkpoint Rescue. */
(function () {
  if (window.GobitaGame3D) return;

  var CACHE_BEE = 'gobita-companion-3d-v3';
  var CACHE_LUMI = 'gobita-lumi-v6-3d-v2';
  var CACHE_WORLD = 'gobita-world-relics-3d-v1';
  var LUMI_KIN_VER = '4.0-T665';
  var MAX_JOINTS = 70; // 70 * 3 = 210 vec4 uniforms (< 256 WebGL 1.0 mobile minimum)

  var ENGINE_STATS = {
    version: '1.0.0-Q266',
    contextCreates: 0,
    contextDestroys: 0,
    glbCacheHits: 0,
    glbNetworkFetches: 0,
    sidecarLoaded: false
  };

  var HERO_ROSTER = [
    {
      id: 'ong-pha-le',
      code: 'BEE-OUTFIT-01',
      modelKind: 0,
      glbRel: 'space-companion-3d/ong-pha-le-mini-69b.glb',
      vi: 'Ong Pha Lê Sương Nắng',
      en: 'Sunlit Crystal Bee',
      badgeColor: '#F97300',
      beaconRgb: [1.0, 0.74, 0.22],
      tint: [1.0, 1.0, 1.0],
      coatBoost: 0.06
    },
    {
      id: 'lumi-sylvan',
      code: 'ASTRAL-LUMI-03',
      modelKind: 1,
      glbRel: 'space-companion-3d/lumi-v6-hb01-sylvan-69b.glb',
      vi: 'Lumi V6 · Tiên Vương Cánh Pha Lê',
      en: 'Lumi V6 · Crystal-Wing Sylvan King',
      badgeColor: '#2B8A78',
      beaconRgb: [0.46, 0.92, 0.84],
      tint: [1.0, 1.0, 1.0],
      coatBoost: 0.08
    },
    {
      id: 'lumi-starlight',
      code: 'ASTRAL-LUMI-04',
      modelKind: 1,
      glbRel: 'space-companion-3d/lumi-v6-hb02-starlight-69b.glb',
      vi: 'Lumi V6 · Hoàng Tử Lụa Đêm Sao Băng',
      en: 'Lumi V6 · Midnight Starlight Prince',
      badgeColor: '#3B5BDB',
      beaconRgb: [0.44, 0.66, 1.0],
      tint: [1.0, 1.0, 1.0],
      coatBoost: 0.06
    },
    {
      id: 'lumi-eclipse',
      code: 'ASTRAL-LUMI-05',
      modelKind: 1,
      glbRel: 'space-companion-3d/lumi-v6-hb04-eclipse-69b.glb',
      vi: 'Lumi V6 · Quốc Vương Nhật Thực Hắc Kim',
      en: 'Lumi V6 · Eclipse Obsidian Sovereign',
      badgeColor: '#8A5A18',
      beaconRgb: [0.98, 0.78, 0.32],
      tint: [1.0, 1.0, 1.0],
      coatBoost: 0.10
    }
  ];

  var BEE_OUTFITS = [
    { code: 'BEE-OUTFIT-01', vi: 'Mặc định · Pha Lê Gốc', en: 'Original Crystal', tint: [1.0, 1.0, 1.0], coatBoost: 0.02 },
    { code: 'BEE-OUTFIT-02', vi: 'Mũ Beret Họa Sĩ (Free)', en: 'Artist Beret (Free)', tint: [1.02, 0.99, 0.97], coatBoost: 0.05 },
    { code: 'BEE-OUTFIT-03', vi: 'Tai Nghe Lofi (Free)', en: 'Lofi Headphones (Free)', tint: [1.0, 1.0, 1.02], coatBoost: 0.05 },
    { code: 'BEE-OUTFIT-04', vi: 'Kính Phi Công Ánh Sao', en: 'Starlight Aviator', tint: [1.03, 1.0, 0.95], coatBoost: 0.08 },
    { code: 'BEE-OUTFIT-05', vi: 'Bếp Trưởng Bánh Mật', en: 'Honey Patissier', tint: [1.03, 0.98, 0.99], coatBoost: 0.10 },
    { code: 'BEE-OUTFIT-06', vi: 'Pháp Sư Tinh Cầu AI', en: 'Astral AI Wizard', tint: [0.98, 0.98, 1.06], coatBoost: 0.12 },
    { code: 'BEE-OUTFIT-07', vi: 'Phi Hành Gia Sao Thổ', en: 'Cosmic Saturn Halo', tint: [0.97, 1.01, 1.06], coatBoost: 0.15 },
    { code: 'BEE-OUTFIT-08', vi: 'Hoàng Đế Vương Miện 24K', en: 'Imperial 24K Crown', tint: [1.04, 1.01, 0.96], coatBoost: 0.18 }
  ];

  // ── Zero-GC Linear Algebra Scratch Helpers ──
  function mat4Identity() {
    var m = new Float32Array(16);
    m[0] = 1; m[5] = 1; m[10] = 1; m[15] = 1;
    return m;
  }
  function mat4Mul(out, a, b) {
    var a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
    var a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
    var a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
    var a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];
    var b0 = b[0], b1 = b[1], b2 = b[2], b3 = b[3];
    out[0] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
    out[1] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
    out[2] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
    out[3] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
    b0 = b[4]; b1 = b[5]; b2 = b[6]; b3 = b[7];
    out[4] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
    out[5] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
    out[6] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
    out[7] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
    b0 = b[8]; b1 = b[9]; b2 = b[10]; b3 = b[11];
    out[8] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
    out[9] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
    out[10] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
    out[11] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
    b0 = b[12]; b1 = b[13]; b2 = b[14]; b3 = b[15];
    out[12] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
    out[13] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
    out[14] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
    out[15] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
    return out;
  }
  function mat4FromTRS(out, tx, ty, tz, q, sx, sy, sz) {
    var x = q[0], y = q[1], z = q[2], w = q[3];
    var x2 = x + x, y2 = y + y, z2 = z + z;
    var xx = x * x2, xy = x * y2, xz = x * z2;
    var yy = y * y2, yz = y * z2, zz = z * z2;
    var wx = w * x2, wy = w * y2, wz = w * z2;
    out[0] = (1 - (yy + zz)) * sx; out[1] = (xy + wz) * sx; out[2] = (xz - wy) * sx; out[3] = 0;
    out[4] = (xy - wz) * sy; out[5] = (1 - (xx + zz)) * sy; out[6] = (yz + wx) * sy; out[7] = 0;
    out[8] = (xz + wy) * sz; out[9] = (yz - wx) * sz; out[10] = (1 - (xx + yy)) * sz; out[11] = 0;
    out[12] = tx; out[13] = ty; out[14] = tz; out[15] = 1;
    return out;
  }
  function mat4Perspective(out, fovy, aspect, near, far) {
    var f = 1.0 / Math.tan(fovy * 0.5), nf = 1 / (near - far);
    for (var i = 0; i < 16; i++) out[i] = 0;
    out[0] = f / aspect; out[5] = f; out[10] = (far + near) * nf; out[11] = -1; out[14] = (2 * far * near) * nf;
    return out;
  }
  function mat4LookAt(out, ex, ey, ez, cx, cy, cz) {
    var zx = ex - cx, zy = ey - cy, zz = ez - cz;
    var len = Math.hypot(zx, zy, zz) || 1; zx /= len; zy /= len; zz /= len;
    var xx = zz, xy = 0, xz = -zx;
    len = Math.hypot(xx, xy, xz) || 1; xx /= len; xy /= len; xz /= len;
    var yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    out[0] = xx; out[1] = yx; out[2] = zx; out[3] = 0;
    out[4] = xy; out[5] = yy; out[6] = zy; out[7] = 0;
    out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
    out[12] = -(xx * ex + xy * ey + xz * ez);
    out[13] = -(yx * ex + yy * ey + yz * ez);
    out[14] = -(zx * ex + zy * ey + zz * ez);
    out[15] = 1;
    return out;
  }
  function mat4Invert(out, a) {
    var a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3],
      a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7],
      a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11],
      a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15],
      b00 = a00 * a11 - a01 * a10, b01 = a00 * a12 - a02 * a10, b02 = a00 * a13 - a03 * a10,
      b03 = a01 * a12 - a02 * a11, b04 = a01 * a13 - a03 * a11, b05 = a02 * a13 - a03 * a12,
      b06 = a20 * a31 - a21 * a30, b07 = a20 * a32 - a22 * a30, b08 = a20 * a33 - a23 * a30,
      b09 = a21 * a32 - a22 * a31, b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32,
      det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;
    if (!det) {
      out[0] = 1; out[5] = 1; out[10] = 1; out[15] = 1;
      return out;
    }
    det = 1.0 / det;
    out[0] = (a11 * b11 - a12 * b10 + a13 * b09) * det;
    out[1] = (a02 * b10 - a01 * b11 - a03 * b09) * det;
    out[2] = (a31 * b05 - a32 * b04 + a33 * b03) * det;
    out[3] = (a22 * b04 - a21 * b05 - a23 * b03) * det;
    out[4] = (a12 * b08 - a10 * b11 - a13 * b07) * det;
    out[5] = (a00 * b11 - a02 * b08 + a03 * b07) * det;
    out[6] = (a32 * b02 - a30 * b05 - a33 * b01) * det;
    out[7] = (a20 * b05 - a22 * b02 + a23 * b01) * det;
    out[8] = (a10 * b10 - a11 * b08 + a13 * b06) * det;
    out[9] = (a01 * b08 - a00 * b10 - a03 * b06) * det;
    out[10] = (a30 * b04 - a31 * b02 + a33 * b00) * det;
    out[11] = (a21 * b02 - a20 * b04 - a23 * b00) * det;
    out[12] = (a11 * b07 - a10 * b09 - a12 * b06) * det;
    out[13] = (a00 * b09 - a01 * b07 + a02 * b06) * det;
    out[14] = (a31 * b01 - a30 * b03 - a32 * b00) * det;
    out[15] = (a20 * b03 - a21 * b01 + a22 * b00) * det;
    return out;
  }
  function quatSlerp(out, a, b, t) {
    var ax = a[0], ay = a[1], az = a[2], aw = a[3];
    var bx = b[0], by = b[1], bz = b[2], bw = b[3];
    var cosom = ax * bx + ay * by + az * bz + aw * bw;
    if (cosom < 0.0) { cosom = -cosom; bx = -bx; by = -by; bz = -bz; bw = -bw; }
    var s0, s1;
    if (1.0 - cosom > 0.0001) {
      var omega = Math.acos(Math.min(1, cosom)), sinom = Math.sin(omega);
      s0 = Math.sin((1.0 - t) * omega) / sinom;
      s1 = Math.sin(t * omega) / sinom;
    } else {
      s0 = 1.0 - t; s1 = t;
    }
    out[0] = s0 * ax + s1 * bx; out[1] = s0 * ay + s1 * by;
    out[2] = s0 * az + s1 * bz; out[3] = s0 * aw + s1 * bw;
    return out;
  }
  function quatMul(out, a, b) {
    var ax = a[0], ay = a[1], az = a[2], aw = a[3];
    var bx = b[0], by = b[1], bz = b[2], bw = b[3];
    out[0] = ax * bw + aw * bx + ay * bz - az * by;
    out[1] = ay * bw + aw * by + az * bx - ax * bz;
    out[2] = az * bw + aw * bz + ax * by - ay * bx;
    out[3] = aw * bw - ax * bx - ay * by - az * bz;
    return out;
  }
  function quatFromEulerXYZ(out, rx, ry, rz) {
    var cx = Math.cos(rx * 0.5), sx = Math.sin(rx * 0.5);
    var cy = Math.cos(ry * 0.5), sy = Math.sin(ry * 0.5);
    var cz = Math.cos(rz * 0.5), sz = Math.sin(rz * 0.5);
    out[0] = sx * cy * cz + cx * sy * sz;
    out[1] = cx * sy * cz - sx * cy * sz;
    out[2] = cx * cy * sz + sx * sy * cz;
    out[3] = cx * cy * cz - sx * sy * sz;
    return out;
  }
  function vec3Lerp(out, a, b, t) {
    out[0] = a[0] + (b[0] - a[0]) * t;
    out[1] = a[1] + (b[1] - a[1]) * t;
    out[2] = a[2] + (b[2] - a[2]) * t;
    return out;
  }

  // Pre-allocated module-level Zero-GC animation scratch arrays
  var _qTmpA = new Float32Array(4);
  var _qTmpB = new Float32Array(4);
  var _qDelta = new Float32Array(4);
  var _qInvW = new Float32Array(4);
  var _qConj = new Float32Array(4);
  var _qOut = new Float32Array(4);
  var _vTmp = new Float32Array(3);

  function sampleTrackZeroGC(tr, time, outArr) {
    var times = tr.times, vals = tr.vals, n = times.length;
    var stride = tr.path === 'rotation' ? 4 : 3;
    var isCubic = tr.interp === 'CUBICSPLINE';
    var vStride = isCubic ? stride * 3 : stride;
    var vOff = isCubic ? stride : 0;
    if (time <= times[0] || n === 1) {
      for (var c = 0; c < stride; c++) outArr[c] = vals[vOff + c];
      return outArr;
    }
    if (time >= times[n - 1]) {
      var lastBase = (n - 1) * vStride + vOff;
      for (var c2 = 0; c2 < stride; c2++) outArr[c2] = vals[lastBase + c2];
      return outArr;
    }
    var lo = 0, hi = n - 1;
    while (lo + 1 < hi) {
      var mid = (lo + hi) >> 1;
      if (times[mid] <= time) lo = mid; else hi = mid;
    }
    if (tr.interp === 'STEP') {
      var sb = lo * vStride + vOff;
      for (var cs = 0; cs < stride; cs++) outArr[cs] = vals[sb + cs];
      return outArr;
    }
    var t0 = times[lo], t1 = times[hi];
    var alpha = t1 > t0 ? (time - t0) / (t1 - t0) : 0;
    var b0 = lo * vStride + vOff, b1 = hi * vStride + vOff;
    if (stride === 4) {
      _qTmpA[0] = vals[b0]; _qTmpA[1] = vals[b0 + 1]; _qTmpA[2] = vals[b0 + 2]; _qTmpA[3] = vals[b0 + 3];
      _qTmpB[0] = vals[b1]; _qTmpB[1] = vals[b1 + 1]; _qTmpB[2] = vals[b1 + 2]; _qTmpB[3] = vals[b1 + 3];
      quatSlerp(outArr, _qTmpA, _qTmpB, alpha);
    } else {
      for (var k = 0; k < 3; k++) outArr[k] = vals[b0 + k] + (vals[b1 + k] - vals[b0 + k]) * alpha;
    }
    return outArr;
  }

  // ── Non-Intrusive WebAudio Celesta Game SFX (Muted when gobita_festive_muted === '1') ──
  var _sfxCtx = null;
  var _sfxMuted = true; // Silent by default until user unmutes or clicks play (Rule CB-01 / Trap 17)
  function playGameSfx(kind) {
    if (_sfxMuted) return;
    try {
      if (localStorage.getItem('gobita_festive_muted') === '1') return;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!_sfxCtx) _sfxCtx = new AC();
      if (_sfxCtx.state === 'suspended') _sfxCtx.resume().catch(function () {});
      var t0 = _sfxCtx.currentTime;
      var seq = kind === 'jump' ? [523.25, 659.25]
        : kind === 'gem' ? [783.99, 1046.5]
        : kind === 'chest' ? [523.25, 659.25, 783.99, 1046.5, 1318.5]
        : kind === 'victory' ? [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98]
        : [440, 554.37];
      for (var i = 0; i < seq.length; i++) {
        var st = t0 + i * 0.055;
        var o = _sfxCtx.createOscillator();
        var g = _sfxCtx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(seq[i], st);
        g.gain.setValueAtTime(0.0001, st);
        g.gain.linearRampToValueAtTime(0.036, st + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0006, st + 0.28);
        o.connect(g); g.connect(_sfxCtx.destination);
        o.start(st); o.stop(st + 0.30);
      }
    } catch (e) {}
  }

  // ── Shared CacheStorage Binary Fetcher (0 ms Reload From #/space!) ──
  var _rawGlbPromises = {};
  function fetchCachedBuffer(url, bucket, cacheKey) {
    if (_rawGlbPromises[cacheKey]) return _rawGlbPromises[cacheKey];
    _rawGlbPromises[cacheKey] = (async function () {
      if (typeof caches !== 'undefined' && bucket) {
        try {
          var cache = await caches.open(bucket);
          var hit = await cache.match(cacheKey);
          if (hit && hit.ok) {
            ENGINE_STATS.glbCacheHits++;
            return await hit.arrayBuffer();
          }
          var res = await fetch(url);
          if (res && res.ok) {
            ENGINE_STATS.glbNetworkFetches++;
            try { await cache.put(cacheKey, res.clone()); } catch (e0) {}
            return await res.arrayBuffer();
          }
        } catch (e1) {}
      }
      var r2 = await fetch(url);
      if (!r2.ok) throw new Error('Asset HTTP ' + r2.status + ' for ' + url);
      ENGINE_STATS.glbNetworkFetches++;
      return await r2.arrayBuffer();
    })();
    return _rawGlbPromises[cacheKey];
  }

  // ── Q267 = A: Binary Sidecar Action Loader (`gobita-hero-moves-v1.bin` · `GBM1`) ──
  var _sidecarProm = null;
  function loadHeroMovesSidecar(sidecarUrl) {
    if (!sidecarUrl) return Promise.resolve(null);
    if (_sidecarProm) return _sidecarProm;
    _sidecarProm = fetch(sidecarUrl).then(function (r) {
      if (!r.ok) return null;
      return r.arrayBuffer();
    }).then(function (buf) {
      if (!buf || buf.byteLength < 12) return null;
      var dv = new DataView(buf);
      // 'GBM1' = 0x314D4247 little-endian
      if (dv.getUint32(0, true) !== 0x314D4247) return null;
      var jsonLen = dv.getUint32(4, true);
      var meta = JSON.parse(new TextDecoder('utf-8').decode(new Uint8Array(buf, 8, jsonLen)));
      var binStart = 8 + jsonLen;
      var clips = {};
      Object.keys(meta.clips || {}).forEach(function (cname) {
        var cdef = meta.clips[cname];
        var tracks = (cdef.tracks || []).map(function (tr) {
          return {
            bone: tr.bone,
            path: 'rotation',
            interp: 'LINEAR',
            times: new Float32Array(buf, binStart + tr.timesOffset, tr.count),
            vals: new Float32Array(buf, binStart + tr.valsOffset, tr.count * 4)
          };
        });
        clips[cname] = { name: cname, duration: cdef.duration, loop: !!cdef.loop, tracks: tracks };
      });
      ENGINE_STATS.sidecarLoaded = true;
      return clips;
    }).catch(function () { return null; });
    return _sidecarProm;
  }

  // ── Binary glTF 2.0 Parser (Skinned 69-Bone Characters & Static 3D World Relics) ──
  var COMP_ARRAY = {
    5120: Int8Array, 5121: Uint8Array, 5122: Int16Array,
    5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array
  };
  var TYPE_COUNT = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };

  function readAccessor(gltf, binBuf, accIdx) {
    if (accIdx == null || accIdx < 0) return null;
    var acc = gltf.accessors[accIdx];
    var bv = gltf.bufferViews[acc.bufferView];
    var Ctor = COMP_ARRAY[acc.componentType];
    var numComp = TYPE_COUNT[acc.type] || 1;
    var byteOffset = (bv.byteOffset || 0) + (acc.byteOffset || 0);
    var count = acc.count;
    var stride = bv.byteStride || 0;
    var elemBytes = Ctor.BYTES_PER_ELEMENT * numComp;
    var raw;
    if (!stride || stride === elemBytes) {
      raw = new Ctor(binBuf, byteOffset, count * numComp);
    } else {
      raw = new Ctor(count * numComp);
      var dv = new DataView(binBuf);
      for (var i = 0; i < count; i++) {
        var base = byteOffset + i * stride;
        for (var c = 0; c < numComp; c++) {
          var off = base + c * Ctor.BYTES_PER_ELEMENT;
          if (acc.componentType === 5126) raw[i * numComp + c] = dv.getFloat32(off, true);
          else if (acc.componentType === 5123) raw[i * numComp + c] = dv.getUint16(off, true);
          else if (acc.componentType === 5121) raw[i * numComp + c] = dv.getUint8(off);
          else if (acc.componentType === 5122) raw[i * numComp + c] = dv.getInt16(off, true);
          else if (acc.componentType === 5120) raw[i * numComp + c] = dv.getInt8(off);
          else if (acc.componentType === 5125) raw[i * numComp + c] = dv.getUint32(off, true);
        }
      }
    }
    // glTF 2.0 §3.6.2.1 + KHR_mesh_quantization: dequantize normalized integer accessors to Float32Array
    if (acc.normalized && !(raw instanceof Float32Array)) {
      var fOut = new Float32Array(raw.length);
      if (acc.componentType === 5120) {
        for (var n0 = 0; n0 < raw.length; n0++) fOut[n0] = Math.max(-1.0, raw[n0] / 127.0);
      } else if (acc.componentType === 5121) {
        for (var n1 = 0; n1 < raw.length; n1++) fOut[n1] = raw[n1] / 255.0;
      } else if (acc.componentType === 5122) {
        for (var n2 = 0; n2 < raw.length; n2++) fOut[n2] = Math.max(-1.0, raw[n2] / 32767.0);
      } else if (acc.componentType === 5123) {
        for (var n3 = 0; n3 < raw.length; n3++) fOut[n3] = raw[n3] / 65535.0;
      } else {
        for (var n4 = 0; n4 < raw.length; n4++) fOut[n4] = raw[n4];
      }
      return fOut;
    }
    return raw;
  }

  function decodeGlbImage(gltf, binBuf, texInfo) {
    if (!texInfo || texInfo.index == null) return Promise.resolve(null);
    var tex = (gltf.textures || [])[texInfo.index];
    if (!tex) return Promise.resolve(null);
    var imgIdx = tex.source != null ? tex.source : (tex.extensions && tex.extensions.EXT_texture_webp && tex.extensions.EXT_texture_webp.source);
    if (imgIdx == null) return Promise.resolve(null);
    var imDef = (gltf.images || [])[imgIdx];
    if (!imDef || imDef.bufferView == null) return Promise.resolve(null);
    var bv = gltf.bufferViews[imDef.bufferView];
    var bytes = new Uint8Array(binBuf, bv.byteOffset || 0, bv.byteLength);
    var blob = new Blob([bytes], { type: imDef.mimeType || 'image/webp' });
    var url = URL.createObjectURL(blob);
    return new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = function () { URL.revokeObjectURL(url); resolve(null); };
      img.src = url;
    });
  }

  function sstep(e0, e1, x) {
    var t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
    return t * t * (3 - 2 * t);
  }

  var _parsedSkinnedCache = {};
  var _parsedStaticCache = {};

  async function parseSkinnedGlb(arrayBuf) {
    var dv = new DataView(arrayBuf);
    if (dv.getUint32(0, true) !== 0x46546C67) throw new Error('Invalid GLB magic');
    var jsonLen = dv.getUint32(12, true);
    var gltf = JSON.parse(new TextDecoder('utf-8').decode(new Uint8Array(arrayBuf, 20, jsonLen)));
    var binHeader = 20 + jsonLen;
    var binLen = dv.getUint32(binHeader, true);
    var binBuf = arrayBuf.slice(binHeader + 8, binHeader + 8 + binLen);

    var nodes = (gltf.nodes || []).map(function (n, idx) {
      var t = n.translation ? new Float32Array(n.translation) : new Float32Array([0, 0, 0]);
      var q = n.rotation ? new Float32Array(n.rotation) : new Float32Array([0, 0, 0, 1]);
      var s = n.scale ? new Float32Array(n.scale) : new Float32Array([1, 1, 1]);
      return {
        index: idx, name: n.name || ('node_' + idx),
        children: n.children || [], parent: -1,
        restT: t, restQ: q, restS: s,
        restWorldQ: new Float32Array([0, 0, 0, 1]),
        localMat: mat4Identity(), worldMat: mat4Identity(),
        mesh: n.mesh, skin: n.skin
      };
    });
    nodes.forEach(function (nd) {
      nd.children.forEach(function (cid) { if (nodes[cid]) nodes[cid].parent = nd.index; });
    });
    var topoOrder = [];
    function visitTopo(i) { topoOrder.push(i); nodes[i].children.forEach(visitTopo); }
    nodes.forEach(function (nd) { if (nd.parent === -1) visitTopo(nd.index); });

    // Precompute rest world transforms & inverse rest world for bone-socketed 3D outfits
    var nodeByName = {};
    topoOrder.forEach(function (ni) {
      var nd = nodes[ni];
      nodeByName[nd.name] = nd;
      nodeByName[nd.name.replace(':', '')] = nd;
      mat4FromTRS(nd.localMat, nd.restT[0], nd.restT[1], nd.restT[2], nd.restQ, nd.restS[0], nd.restS[1], nd.restS[2]);
      if (nd.parent >= 0) {
        mat4Mul(nd.worldMat, nodes[nd.parent].worldMat, nd.localMat);
        quatMul(nd.restWorldQ, nodes[nd.parent].restWorldQ, nd.restQ);
      } else {
        nd.worldMat.set(nd.localMat);
        nd.restWorldQ.set(nd.restQ);
      }
    });
    var invRestWorld = {};
    ['mixamorig:Head', 'mixamorig:Spine2', 'mixamorig:RightHand'].forEach(function (bn) {
      var nd = nodeByName[bn];
      if (nd) invRestWorld[bn] = mat4Invert(new Float32Array(16), nd.worldMat);
    });

    var skinDef = (gltf.skins || [])[0];
    var joints = skinDef ? skinDef.joints : [];
    var ibmRaw = skinDef && skinDef.inverseBindMatrices != null ? readAccessor(gltf, binBuf, skinDef.inverseBindMatrices) : null;
    var ibms = joints.map(function (_, j) {
      if (!ibmRaw) return mat4Identity();
      return new Float32Array(ibmRaw.buffer, ibmRaw.byteOffset + j * 64, 16);
    });

    var clips = {};
    (gltf.animations || []).forEach(function (anim) {
      var tracks = [];
      (anim.channels || []).forEach(function (ch) {
        if (!ch.target || ch.target.node == null) return;
        var samp = anim.samplers[ch.sampler];
        var times = readAccessor(gltf, binBuf, samp.input);
        var vals = readAccessor(gltf, binBuf, samp.output);
        if (!times || !vals || !times.length) return;
        tracks.push({
          nodeIdx: ch.target.node,
          path: ch.target.path,
          interp: samp.interpolation || 'LINEAR',
          times: times,
          vals: vals
        });
      });
      var dur = 0;
      tracks.forEach(function (tr) { var last = tr.times[tr.times.length - 1]; if (last > dur) dur = last; });
      clips[anim.name || ('clip_' + Object.keys(clips).length)] = { name: anim.name, duration: dur || 1.0, tracks: tracks };
    });

    var meshNode = nodes.find(function (n) { return n.mesh != null; }) || nodes[0];
    var prim = gltf.meshes[meshNode.mesh].primitives[0];
    var pos = readAccessor(gltf, binBuf, prim.attributes.POSITION);
    var norm = readAccessor(gltf, binBuf, prim.attributes.NORMAL);
    var uv = readAccessor(gltf, binBuf, prim.attributes.TEXCOORD_0);
    var jnts = readAccessor(gltf, binBuf, prim.attributes.JOINTS_0);
    var wgts = readAccessor(gltf, binBuf, prim.attributes.WEIGHTS_0);
    var indices = readAccessor(gltf, binBuf, prim.indices);

    var wgtsF32 = wgts instanceof Float32Array ? wgts : (function () {
      if (!wgts) return new Float32Array((pos.length / 3) * 4);
      var f = new Float32Array(wgts.length);
      var div = wgts instanceof Uint8Array ? 255.0 : (wgts instanceof Uint16Array ? 65535.0 : 1.0);
      for (var i = 0; i < wgts.length; i++) f[i] = wgts[i] / div;
      return f;
    })();
    var jntsF32 = new Float32Array(jnts ? jnts.length : (pos.length / 3) * 4);
    if (jnts) { for (var k = 0; k < jnts.length; k++) jntsF32[k] = jnts[k]; }

    var vCount = pos.length / 3;
    var vZone = new Float32Array(vCount * 4);
    var parsedJointRole = joints.map(function (ni) {
      var nm = (nodes[ni] && nodes[ni].name) || '';
      if (/Wing/i.test(nm)) return 1;
      if (/Head|Neck/i.test(nm)) return 2;
      if (/Shoulder|Arm|Hand|Thumb|Index|Middle|Ring|Pinky/i.test(nm)) return 3;
      if (/UpLeg|Leg|Foot|Toe/i.test(nm)) return 4;
      return 0;
    });
    for (var vi = 0; vi < vCount; vi++) {
      var py = pos[vi * 3 + 1], pz = pos[vi * 3 + 2];
      var wingW = 0, headW = 0, armW = 0, legW = 0;
      for (var wk = 0; wk < 4; wk++) {
        var jj = jntsF32[vi * 4 + wk] | 0, ww = wgtsF32[vi * 4 + wk];
        var rl = parsedJointRole[jj] || 0;
        if (rl === 1) wingW += ww;
        else if (rl === 2) headW += ww;
        else if (rl === 3) armW += ww;
        else if (rl === 4) legW += ww;
      }
      var antennaW = sstep(0.802, 0.832, py);
      var bootW = 1.0 - sstep(0.088, 0.108, py);
      var handPeachW = armW * sstep(0.198, 0.236, Math.abs(pz));
      var hoodGlass = headW * (1.0 - antennaW);
      var limbJelly = Math.min(1, armW * (1.0 - handPeachW * 0.82) + legW * (1.0 - bootW) + antennaW);
      var torsoW = Math.max(0, 1.0 - wingW - headW - armW - legW);
      var bellyGlass = torsoW * (1.0 - bootW);
      vZone[vi * 4 + 0] = wingW;
      vZone[vi * 4 + 1] = limbJelly;
      vZone[vi * 4 + 2] = Math.min(1, hoodGlass + bellyGlass);
      vZone[vi * 4 + 3] = Math.min(1, bootW + handPeachW * 0.85);
    }
    var bodyIdxArr = [], wingIdxArr = [];
    for (var ti0 = 0; ti0 < indices.length; ti0 += 3) {
      var ia = indices[ti0], ib0 = indices[ti0 + 1], ic = indices[ti0 + 2];
      var wAvg = (vZone[ia * 4] + vZone[ib0 * 4] + vZone[ic * 4]) / 3;
      if (wAvg > 0.35) wingIdxArr.push(ia, ib0, ic);
      else bodyIdxArr.push(ia, ib0, ic);
    }
    var IdxCtor = vCount > 65535 ? Uint32Array : Uint16Array;
    var matDef = (gltf.materials || [])[prim.material || 0] || {};
    var pbr = matDef.pbrMetallicRoughness || {};
    var imgs = await Promise.all([
      decodeGlbImage(gltf, binBuf, pbr.baseColorTexture),
      decodeGlbImage(gltf, binBuf, matDef.normalTexture),
      decodeGlbImage(gltf, binBuf, pbr.metallicRoughnessTexture)
    ]);

    return {
      nodes: nodes, topoOrder: topoOrder, joints: joints, ibms: ibms, clips: clips,
      invRestWorld: invRestWorld,
      triCount: Math.round(indices.length / 3),
      geom: {
        pos: pos, norm: norm, uv: uv, jnts: jntsF32, wgts: wgtsF32, zone: vZone,
        indices: indices,
        bodyIndices: new IdxCtor(bodyIdxArr),
        wingIndices: new IdxCtor(wingIdxArr)
      },
      textures: { albedo: imgs[0], normal: imgs[1], orm: imgs[2] }
    };
  }

  function createPoseRig(tpl) {
    var nodes = tpl.nodes.map(function (n) {
      return {
        index: n.index, name: n.name, parent: n.parent,
        restT: n.restT, restQ: n.restQ, restS: n.restS, restWorldQ: n.restWorldQ,
        curT: new Float32Array(n.restT),
        curQ: new Float32Array(n.restQ),
        curS: new Float32Array(n.restS),
        localMat: mat4Identity(),
        worldMat: mat4Identity()
      };
    });
    var nodeByName = {};
    nodes.forEach(function (nd) {
      nodeByName[nd.name] = nd;
      nodeByName[nd.name.replace(':', '')] = nd;
    });
    return {
      tpl: tpl,
      nodes: nodes,
      nodeByName: nodeByName,
      jointRows: new Float32Array(MAX_JOINTS * 12)
    };
  }

  function loadSkinnedTemplate(url) {
    if (!_parsedSkinnedCache[url]) {
      var isLumi = /lumi-v6-/i.test(url);
      var bucket = isLumi ? CACHE_LUMI : CACHE_BEE;
      var key = isLumi ? (url + '?kin=' + LUMI_KIN_VER) : url;
      _parsedSkinnedCache[url] = fetchCachedBuffer(url, bucket, key).then(parseSkinnedGlb).catch(function (e) {
        delete _parsedSkinnedCache[url];
        throw e;
      });
    }
    return _parsedSkinnedCache[url];
  }

  async function parseStaticRelicGlb(arrayBuf, url) {
    var dv = new DataView(arrayBuf);
    if (dv.getUint32(0, true) !== 0x46546C67) throw new Error('Invalid static GLB');
    var jsonLen = dv.getUint32(12, true);
    var gltf = JSON.parse(new TextDecoder('utf-8').decode(new Uint8Array(arrayBuf, 20, jsonLen)));
    var binHeader = 20 + jsonLen;
    var binLen = dv.getUint32(binHeader, true);
    var binBuf = arrayBuf.slice(binHeader + 8, binHeader + 8 + binLen);

    var meshDef = (gltf.meshes || [])[0];
    var prim = meshDef.primitives[0];
    var posAcc = gltf.accessors[prim.attributes.POSITION];
    var pos = readAccessor(gltf, binBuf, prim.attributes.POSITION);
    var norm = readAccessor(gltf, binBuf, prim.attributes.NORMAL);
    var uv = readAccessor(gltf, binBuf, prim.attributes.TEXCOORD_0);
    var indices = readAccessor(gltf, binBuf, prim.indices);
    var minY = (posAcc && posAcc.min) ? posAcc.min[1] : -0.44;
    var maxY = (posAcc && posAcc.max) ? posAcc.max[1] : 0.48;

    var matDef = (gltf.materials || [])[prim.material || 0] || {};
    var pbr = matDef.pbrMetallicRoughness || {};
    var imgs = await Promise.all([
      decodeGlbImage(gltf, binBuf, pbr.baseColorTexture),
      decodeGlbImage(gltf, binBuf, matDef.normalTexture),
      decodeGlbImage(gltf, binBuf, pbr.metallicRoughnessTexture)
    ]);

    var lidZone = { active: false, zMin: 0, zMax: 0, hx: 0, hy: 0 };
    if (url.indexOf('christmas-gift-chest.glb') >= 0) {
      lidZone = { active: true, zMin: -0.25, zMax: 0.165, hx: -0.17, hy: 0.095 };
    } else if (url.indexOf('relic-3-maker-box.glb') >= 0) {
      lidZone = { active: true, zMin: -0.21, zMax: 0.28, hx: -0.17, hy: 0.105 };
    }

    return {
      pos: pos, norm: norm, uv: uv, indices: indices,
      minY: minY, maxY: maxY, lidZone: lidZone,
      triCount: Math.round(indices.length / 3),
      textures: { albedo: imgs[0], normal: imgs[1], orm: imgs[2] }
    };
  }

  function loadStaticRelic(url) {
    if (!_parsedStaticCache[url]) {
      _parsedStaticCache[url] = fetchCachedBuffer(url, CACHE_WORLD, url)
        .then(function (b) { return parseStaticRelicGlb(b, url); })
        .catch(function (e) { delete _parsedStaticCache[url]; throw e; });
    }
    return _parsedStaticCache[url];
  }

  // ── Procedural 3D Geometry Builder (Islands, Bridges, Gems, Shadows, Beacons & 8 Bee Outfits) ──
  function makeProceduralBuilder() {
    var P = [], N = [], C = [], M = [], I = [];
    function addPart(verts, norms, idx, rgb, rough, metal, coat, xform) {
      var base = P.length / 3;
      for (var i = 0; i < verts.length; i += 3) {
        var vx = verts[i], vy = verts[i + 1], vz = verts[i + 2];
        var nx = norms[i], ny = norms[i + 1], nz = norms[i + 2];
        if (xform) {
          var tx = xform[0] * vx + xform[4] * vy + xform[8] * vz + xform[12];
          var ty = xform[1] * vx + xform[5] * vy + xform[9] * vz + xform[13];
          var tz = xform[2] * vx + xform[6] * vy + xform[10] * vz + xform[14];
          var tnx = xform[0] * nx + xform[4] * ny + xform[8] * nz;
          var tny = xform[1] * nx + xform[5] * ny + xform[9] * nz;
          var tnz = xform[2] * nx + xform[6] * ny + xform[10] * nz;
          var nl = Math.hypot(tnx, tny, tnz) || 1;
          vx = tx; vy = ty; vz = tz; nx = tnx / nl; ny = tny / nl; nz = tnz / nl;
        }
        P.push(vx, vy, vz); N.push(nx, ny, nz);
        C.push(rgb[0], rgb[1], rgb[2]); M.push(rough, metal, coat);
      }
      for (var k = 0; k < idx.length; k++) I.push(base + idx[k]);
    }
    function xf(tx, ty, tz, rx, ry, rz, sx, sy, sz) {
      var q = quatFromEulerXYZ(new Float32Array(4), rx || 0, ry || 0, rz || 0);
      return mat4FromTRS(new Float32Array(16), tx || 0, ty || 0, tz || 0, q, sx == null ? 1 : sx, sy == null ? 1 : sy, sz == null ? 1 : sz);
    }
    function sphere(rad, segU, segV) {
      var v = [], n = [], idx = [];
      for (var y = 0; y <= segV; y++) {
        var phi = (y / segV) * Math.PI, sp = Math.sin(phi), cp = Math.cos(phi);
        for (var x = 0; x <= segU; x++) {
          var th = (x / segU) * Math.PI * 2, ct = Math.cos(th), st = Math.sin(th);
          var nx = sp * ct, ny = cp, nz = sp * st;
          v.push(nx * rad, ny * rad, nz * rad); n.push(nx, ny, nz);
        }
      }
      for (var j = 0; j < segV; j++) {
        for (var i = 0; i < segU; i++) {
          var a = j * (segU + 1) + i, b = a + segU + 1;
          idx.push(a, b, a + 1, b, b + 1, a + 1);
        }
      }
      return { v: v, n: n, idx: idx };
    }
    function torus(R, r, segU, segV) {
      var v = [], n = [], idx = [];
      for (var i = 0; i <= segU; i++) {
        var u = (i / segU) * Math.PI * 2, cu = Math.cos(u), su = Math.sin(u);
        for (var j = 0; j <= segV; j++) {
          var w = (j / segV) * Math.PI * 2, cw = Math.cos(w), sw = Math.sin(w);
          v.push((R + r * cw) * cu, r * sw, (R + r * cw) * su);
          n.push(cu * cw, sw, su * cw);
        }
      }
      for (var a = 0; a < segU; a++) {
        for (var b = 0; b < segV; b++) {
          var p0 = a * (segV + 1) + b, p1 = p0 + segV + 1;
          idx.push(p0, p1, p0 + 1, p1, p1 + 1, p0 + 1);
        }
      }
      return { v: v, n: n, idx: idx };
    }
    function cyl(rTop, rBot, h, seg, openEnded, arcStart, arcLen) {
      var v = [], n = [], idx = [];
      var a0 = arcStart || 0, aL = arcLen || Math.PI * 2;
      var slope = (rBot - rTop) / (h || 0.001);
      for (var y = 0; y <= 1; y++) {
        var py = (y - 0.5) * h, rad = y === 0 ? rBot : rTop;
        for (var i = 0; i <= seg; i++) {
          var th = a0 + (i / seg) * aL, ct = Math.cos(th), st = Math.sin(th);
          var nl = Math.hypot(ct, slope, st) || 1;
          v.push(ct * rad, py, st * rad); n.push(ct / nl, slope / nl, st / nl);
        }
      }
      for (var k = 0; k < seg; k++) {
        var b0 = k, t0 = k + seg + 1;
        idx.push(b0, b0 + 1, t0, b0 + 1, t0 + 1, t0);
      }
      if (!openEnded && aL >= Math.PI * 1.99) {
        var cTop = v.length / 3; v.push(0, h * 0.5, 0); n.push(0, 1, 0);
        for (var t = 0; t <= seg; t++) {
          var thT = a0 + (t / seg) * aL;
          v.push(Math.cos(thT) * rTop, h * 0.5, Math.sin(thT) * rTop); n.push(0, 1, 0);
        }
        for (var ti = 0; ti < seg; ti++) idx.push(cTop, cTop + 1 + ti + 1, cTop + 1 + ti);
        var cBot = v.length / 3; v.push(0, -h * 0.5, 0); n.push(0, -1, 0);
        for (var b = 0; b <= seg; b++) {
          var thB = a0 + (b / seg) * aL;
          v.push(Math.cos(thB) * rBot, -h * 0.5, Math.sin(thB) * rBot); n.push(0, -1, 0);
        }
        for (var bi = 0; bi < seg; bi++) idx.push(cBot, cBot + 1 + bi, cBot + 1 + bi + 1);
      }
      return { v: v, n: n, idx: idx };
    }
    function box(w, h, d) {
      var hw = w * 0.5, hh = h * 0.5, hd = d * 0.5;
      var faces = [
        { n: [0, 1, 0], c: [[-hw, hh, -hd], [-hw, hh, hd], [hw, hh, hd], [hw, hh, -hd]] },
        { n: [0, -1, 0], c: [[-hw, -hh, hd], [-hw, -hh, -hd], [hw, -hh, -hd], [hw, -hh, hd]] },
        { n: [0, 0, 1], c: [[-hw, -hh, hd], [hw, -hh, hd], [hw, hh, hd], [-hw, hh, hd]] },
        { n: [0, 0, -1], c: [[hw, -hh, -hd], [-hw, -hh, -hd], [-hw, hh, -hd], [hw, hh, -hd]] },
        { n: [1, 0, 0], c: [[hw, -hh, hd], [hw, -hh, -hd], [hw, hh, -hd], [hw, hh, hd]] },
        { n: [-1, 0, 0], c: [[-hw, -hh, -hd], [-hw, -hh, hd], [-hw, hh, hd], [-hw, hh, -hd]] }
      ];
      var v = [], n = [], idx = [];
      faces.forEach(function (f, fi) {
        var b = fi * 4;
        f.c.forEach(function (pt) { v.push(pt[0], pt[1], pt[2]); n.push(f.n[0], f.n[1], f.n[2]); });
        idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
      });
      return { v: v, n: n, idx: idx };
    }
    function star5(rOut, rIn, thick) {
      var v = [0, 0, thick, 0, 0, -thick], n = [0, 0, 1, 0, 0, -1], idx = [];
      for (var i = 0; i < 10; i++) {
        var ang = (i / 10) * Math.PI * 2 - Math.PI * 0.5;
        var rad = (i % 2 === 0) ? rOut : rIn;
        var px = Math.cos(ang) * rad, py = Math.sin(ang) * rad;
        v.push(px, py, 0); n.push(px * 0.3, py * 0.3, 0.9);
      }
      for (var k = 0; k < 10; k++) {
        var cur = 2 + k, nxt = 2 + ((k + 1) % 10);
        idx.push(0, cur, nxt, 1, nxt, cur);
      }
      return { v: v, n: n, idx: idx };
    }
    function archYZ(R, r, segU, segV, arcSpan) {
      var span = arcSpan || Math.PI, start = (Math.PI - span) * 0.5;
      var v = [], n = [], idx = [];
      for (var i = 0; i <= segU; i++) {
        var u = start + (i / segU) * span, cu = Math.cos(u), su = Math.sin(u);
        for (var j = 0; j <= segV; j++) {
          var w = (j / segV) * Math.PI * 2, cw = Math.cos(w), sw = Math.sin(w);
          v.push(r * sw, (R + r * cw) * su, -(R + r * cw) * cu);
          n.push(sw, su * cw, -cu * cw);
        }
      }
      for (var a = 0; a < segU; a++) {
        for (var b = 0; b < segV; b++) {
          var p0 = a * (segV + 1) + b, p1 = p0 + segV + 1;
          idx.push(p0, p1, p0 + 1, p1, p1 + 1, p0 + 1);
        }
      }
      return { v: v, n: n, idx: idx };
    }
    return {
      add: function (geom, rgb, rough, metal, coat, xform) { addPart(geom.v, geom.n, geom.idx, rgb, rough, metal, coat, xform); },
      xf: xf, sphere: sphere, torus: torus, cyl: cyl, box: box, star5: star5, archYZ: archYZ,
      done: function () {
        var vCount = P.length / 3;
        var IdxType = vCount > 65535 ? Uint32Array : Uint16Array;
        return {
          pos: new Float32Array(P), norm: new Float32Array(N),
          col: new Float32Array(C), mat: new Float32Array(M),
          indices: new IdxType(I), count: I.length, isU32: vCount > 65535
        };
      }
    };
  }

  function uploadProcMesh(gl, mesh, socket, animTag) {
    if (!mesh || !mesh.count) return null;
    var pb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferData(gl.ARRAY_BUFFER, mesh.pos, gl.STATIC_DRAW);
    var nb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, nb); gl.bufferData(gl.ARRAY_BUFFER, mesh.norm, gl.STATIC_DRAW);
    var cb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, cb); gl.bufferData(gl.ARRAY_BUFFER, mesh.col, gl.STATIC_DRAW);
    var mb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, mb); gl.bufferData(gl.ARRAY_BUFFER, mesh.mat, gl.STATIC_DRAW);
    var ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);
    return {
      pb: pb, nb: nb, cb: cb, mb: mb, ib: ib,
      count: mesh.count,
      idxType: mesh.isU32 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT,
      socket: socket || '__WORLD__',
      animTag: animTag || ''
    };
  }

  // Exact 8 Sculpted 3D Bone-Socketed Outfits for Ong Pha Lê (`BEE-OUTFIT-01..08`)
  function buildOutfitGpuPacks(gl) {
    var GOLD = [1.0, 0.78, 0.22], CREAM = [0.99, 0.95, 0.87];
    var TERRA = [0.90, 0.36, 0.25], RUBY = [0.86, 0.11, 0.20], SAPPHIRE = [0.16, 0.76, 1.0];
    var INDIGO = [0.15, 0.23, 0.64], BERRY = [0.94, 0.40, 0.53], LEATHER = [0.58, 0.32, 0.15];
    var HONEY = [1.0, 0.68, 0.10], PEARL = [0.98, 0.97, 0.95];
    var packs = { 'BEE-OUTFIT-01': [] };

    (function () {
      var bH = makeProceduralBuilder(), bS = makeProceduralBuilder();
      bH.add(bH.sphere(0.148, 20, 14), TERRA, 0.68, 0.05, 0.25, bH.xf(0.012, 0.856, 0.044, 0.26, 0, -0.10, 1.04, 0.40, 1.04));
      bH.add(bH.torus(0.114, 0.016, 20, 10), CREAM, 0.58, 0.05, 0.25, bH.xf(0.012, 0.836, 0.038, 0.26, 0, -0.10, 1, 1, 1));
      bS.add(bS.sphere(0.026, 12, 10), GOLD, 0.20, 0.90, 0.85, bS.xf(0.186, 0.464, 0, 0, 0, 0, 0.95, 0.95, 0.95));
      bS.add(bS.sphere(0.058, 14, 10), TERRA, 0.52, 0.06, 0.40, bS.xf(0.178, 0.468, 0.052, 0, 0.18, 0.20, 0.52, 0.64, 1.18));
      bS.add(bS.sphere(0.058, 14, 10), TERRA, 0.52, 0.06, 0.40, bS.xf(0.178, 0.468, -0.052, 0, -0.18, -0.20, 0.52, 0.64, 1.18));
      packs['BEE-OUTFIT-02'] = [uploadProcMesh(gl, bH.done(), 'mixamorig:Head'), uploadProcMesh(gl, bS.done(), 'mixamorig:Spine2')];
    })();

    (function () {
      var bH = makeProceduralBuilder(), bS = makeProceduralBuilder();
      bH.add(bH.archYZ(0.222, 0.017, 26, 10, Math.PI * 0.96), GOLD, 0.22, 0.90, 0.85, bH.xf(0.010, 0.675, -0.008, 0, 0, 0, 1, 1, 1));
      [-1, 1].forEach(function (sgn) {
        var ez = -0.008 + sgn * 0.226;
        bH.add(bH.torus(0.058, 0.018, 18, 10), CREAM, 0.68, 0.04, 0.20, bH.xf(0.014, 0.672, ez - sgn * 0.012, Math.PI * 0.5, 0, 0, 1, 1, 1));
        bH.add(bH.cyl(0.068, 0.068, 0.036, 18), TERRA, 0.36, 0.18, 0.78, bH.xf(0.014, 0.672, ez + sgn * 0.006, Math.PI * 0.5, 0, 0, 1, 1, 1));
      });
      bS.add(bS.torus(0.182, 0.013, 24, 8), LEATHER, 0.65, 0.10, 0.25, bS.xf(0.022, 0.375, 0.0, 0.64, 0, 0.22, 1.08, 1.0, 1.06));
      bS.add(bS.sphere(0.072, 14, 10), LEATHER, 0.60, 0.12, 0.35, bS.xf(0.095, 0.285, -0.172, 0, -0.35, 0, 0.95, 0.85, 0.58));
      packs['BEE-OUTFIT-03'] = [uploadProcMesh(gl, bH.done(), 'mixamorig:Head'), uploadProcMesh(gl, bS.done(), 'mixamorig:Spine2')];
    })();

    (function () {
      var bH = makeProceduralBuilder(), bS = makeProceduralBuilder();
      bH.add(bH.torus(0.194, 0.014, 24, 8), LEATHER, 0.64, 0.12, 0.25, bH.xf(0.008, 0.775, -0.004, 0, 0, -0.24, 1.0, 1.0, 0.98));
      [-1, 1].forEach(function (sgn) {
        var gz = -0.004 + sgn * 0.068;
        bH.add(bH.cyl(0.052, 0.056, 0.036, 18), GOLD, 0.20, 0.92, 0.88, bH.xf(0.192, 0.812, gz, 0, 0, -Math.PI * 0.38, 1, 1, 1));
        bH.add(bH.sphere(0.045, 14, 10), SAPPHIRE, 0.08, 0.25, 1.0, bH.xf(0.205, 0.818, gz, 0, 0, -0.22, 0.38, 1, 1));
      });
      bS.add(bS.cyl(0.162, 0.242, 0.170, 22, true, Math.PI * 0.26, Math.PI * 1.48), [0.90, 0.44, 0.15], 0.55, 0.10, 0.42, bS.xf(-0.010, 0.402, 0, 0, 0, 0.08, 1, 1, 1));
      bS.add(bS.star5(0.046, 0.020, 0.016), GOLD, 0.16, 0.94, 0.95, bS.xf(0.188, 0.460, 0, 0, Math.PI * 0.5, 0, 1, 1, 1));
      packs['BEE-OUTFIT-04'] = [uploadProcMesh(gl, bH.done(), 'mixamorig:Head'), uploadProcMesh(gl, bS.done(), 'mixamorig:Spine2')];
    })();

    (function () {
      var bH = makeProceduralBuilder(), bS = makeProceduralBuilder(), bR = makeProceduralBuilder();
      bH.add(bH.cyl(0.092, 0.088, 0.064, 20), PEARL, 0.44, 0.04, 0.35, bH.xf(0.012, 0.885, -0.004, 0, 0, -0.06, 1, 1, 1));
      bH.add(bH.sphere(0.095, 16, 12), PEARL, 0.45, 0.03, 0.30, bH.xf(0.012, 0.945, -0.004, 0, 0, 0, 1.12, 0.78, 1.12));
      bS.add(bS.torus(0.156, 0.016, 20, 8), BERRY, 0.36, 0.10, 0.58, bS.xf(0.016, 0.468, 0, 0, 0, 0.05, 1, 1, 1));
      bR.add(bR.cyl(0.011, 0.011, 0.245, 10), LEATHER, 0.42, 0.18, 0.45, bR.xf(0.155, 0.365, 0.292, 0.68, 0, -0.42, 1, 1, 1));
      bR.add(bR.sphere(0.036, 14, 10), HONEY, 0.10, 0.40, 1.0, bR.xf(0.198, 0.436, 0.360, 0, 0, 0, 1, 1.2, 1));
      packs['BEE-OUTFIT-05'] = [uploadProcMesh(gl, bH.done(), 'mixamorig:Head'), uploadProcMesh(gl, bS.done(), 'mixamorig:Spine2'), uploadProcMesh(gl, bR.done(), 'mixamorig:RightHand')];
    })();

    (function () {
      var bH = makeProceduralBuilder(), bS = makeProceduralBuilder(), bR = makeProceduralBuilder();
      bH.add(bH.cyl(0.235, 0.255, 0.018, 24), INDIGO, 0.48, 0.12, 0.55, bH.xf(0.010, 0.854, -0.004, 0.05, 0, -0.08, 1, 1, 1));
      bH.add(bH.cyl(0.018, 0.122, 0.240, 18), INDIGO, 0.46, 0.12, 0.55, bH.xf(-0.008, 0.968, -0.008, 0.06, 0, -0.22, 1, 1, 1));
      bS.add(bS.cyl(0.162, 0.252, 0.195, 22, true, Math.PI * 0.22, Math.PI * 1.56), INDIGO, 0.46, 0.14, 0.55, bS.xf(-0.010, 0.390, 0, 0, 0, 0.08, 1, 1, 1));
      bR.add(bR.cyl(0.010, 0.013, 0.265, 10), GOLD, 0.18, 0.94, 0.92, bR.xf(0.158, 0.372, 0.298, 0.68, 0, -0.40, 1, 1, 1));
      bR.add(bR.star5(0.062, 0.028, 0.022), SAPPHIRE, 0.06, 0.30, 1.0, bR.xf(0.205, 0.456, 0.382, 0, Math.PI * 0.5, 0, 1, 1, 1));
      packs['BEE-OUTFIT-06'] = [uploadProcMesh(gl, bH.done(), 'mixamorig:Head'), uploadProcMesh(gl, bS.done(), 'mixamorig:Spine2'), uploadProcMesh(gl, bR.done(), 'mixamorig:RightHand')];
    })();

    (function () {
      var bH = makeProceduralBuilder(), bOrb = makeProceduralBuilder(), bS = makeProceduralBuilder();
      bH.add(bH.torus(0.186, 0.018, 24, 10), PEARL, 0.26, 0.25, 0.90, bH.xf(0.018, 0.492, -0.004, 0, 0, 0.08, 1, 1, 1));
      bOrb.add(bOrb.torus(0.338, 0.014, 30, 8), GOLD, 0.15, 0.94, 1.0, bOrb.xf(0.01, 0.340, 0, 0.22, 0, 0.16, 1, 1, 1));
      bOrb.add(bOrb.sphere(0.034, 14, 10), SAPPHIRE, 0.06, 0.30, 1.0, bOrb.xf(0.342, 0.392, 0.04, 0, 0, 0, 1, 1, 1));
      [-1, 1].forEach(function (sgn) {
        bS.add(bS.cyl(0.040, 0.046, 0.145, 14), PEARL, 0.26, 0.22, 0.88, bS.xf(-0.085, 0.365, sgn * 0.168, 0, 0, 0.06, 1, 1, 1));
      });
      packs['BEE-OUTFIT-07'] = [uploadProcMesh(gl, bH.done(), 'mixamorig:Head'), uploadProcMesh(gl, bOrb.done(), 'mixamorig:Spine2', 'orbit_saturn'), uploadProcMesh(gl, bS.done(), 'mixamorig:Spine2')];
    })();

    (function () {
      var bH = makeProceduralBuilder(), bS = makeProceduralBuilder(), bR = makeProceduralBuilder();
      bH.add(bH.cyl(0.096, 0.086, 0.064, 20), GOLD, 0.15, 0.95, 0.98, bH.xf(0.014, 0.892, -0.004, 0, 0, 0, 1, 1, 1));
      for (var s = 0; s < 6; s++) {
        var ang = (s / 6) * Math.PI * 2;
        bH.add(bH.sphere(0.017, 10, 8), s % 2 === 0 ? RUBY : SAPPHIRE, 0.08, 0.22, 1.0, bH.xf(0.014 + Math.cos(ang) * 0.089, 0.964, -0.004 + Math.sin(ang) * 0.089, 0, 0, 0, 1, 1, 1));
      }
      bS.add(bS.cyl(0.164, 0.268, 0.228, 22, true, Math.PI * 0.24, Math.PI * 1.52), RUBY, 0.48, 0.10, 0.48, bS.xf(-0.012, 0.372, 0, 0, 0, 0.08, 1, 1, 1));
      bR.add(bR.cyl(0.011, 0.014, 0.285, 10), GOLD, 0.14, 0.96, 1.0, bR.xf(0.158, 0.382, 0.302, 0.68, 0, -0.38, 1, 1, 1));
      bR.add(bR.sphere(0.038, 14, 10), RUBY, 0.06, 0.25, 1.0, bR.xf(0.205, 0.478, 0.398, 0, 0, 0, 1, 1, 1));
      packs['BEE-OUTFIT-08'] = [uploadProcMesh(gl, bH.done(), 'mixamorig:Head'), uploadProcMesh(gl, bS.done(), 'mixamorig:Spine2'), uploadProcMesh(gl, bR.done(), 'mixamorig:RightHand')];
    })();

    return packs;
  }

  // ── WebGL 1.0 Shaders (Skinning + Sunlit Atelier World/Props + Hinged 3D World Relics) ──
  var FS_COMMON_IBL = [
    'vec3 sampleAtelierEnv(vec3 dir, float rough) {',
    '  float y = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);',
    '  vec3 base = mix(vec3(0.30, 0.21, 0.14), vec3(0.96, 0.90, 0.80), y);',
    '  float sbKey  = exp(-max(0.0, 1.0 - dot(dir, normalize(vec3(-0.40, 0.76, 0.52)))) * mix(42.0, 4.5, rough));',
    '  float sbFill = exp(-max(0.0, 1.0 - dot(dir, normalize(vec3(0.62, 0.46, 0.63)))) * mix(22.0, 4.0, rough));',
    '  float sbRim  = exp(-max(0.0, 1.0 - dot(dir, normalize(vec3(0.20, 0.72, -0.66)))) * mix(30.0, 4.5, rough));',
    '  return base * 0.46 + vec3(1.0, 0.98, 0.94) * sbKey * 1.58 + vec3(1.0, 0.94, 0.84) * sbFill * 0.80 + vec3(1.0, 0.85, 0.50) * sbRim * 0.90;',
    '}',
    'vec3 pbrToneNeutral(vec3 color) {',
    '  float startCompression = 0.76;',
    '  float desaturation = 0.15;',
    '  float x = min(color.r, min(color.g, color.b));',
    '  float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;',
    '  color -= offset;',
    '  float peak = max(color.r, max(color.g, color.b));',
    '  if (peak < startCompression) return max(color, vec3(0.0));',
    '  float d = 1.0 - startCompression;',
    '  float newPeak = 1.0 - d * d / (peak + d - startCompression);',
    '  color *= newPeak / peak;',
    '  float g = 1.0 - 1.0 / (desaturation * (peak - newPeak) + 1.0);',
    '  return max(mix(color, vec3(newPeak), g), vec3(0.0));',
    '}'
  ].join('\n');

  var VS_SKIN = [
    'precision highp float;',
    'attribute vec3 aPos;',
    'attribute vec3 aNorm;',
    'attribute vec2 aUv;',
    'attribute vec4 aJoints;',
    'attribute vec4 aWeights;',
    'attribute vec4 aZone;',
    'uniform mat4 uViewProj;',
    'uniform mat4 uRootMat;',
    'uniform vec4 uJointRows[' + (MAX_JOINTS * 3) + '];',
    'varying vec3 vWorldPos;',
    'varying vec3 vWorldNorm;',
    'varying vec3 vBabyNorm;',
    'varying vec3 vLocalPos;',
    'varying vec2 vUv;',
    'varying vec4 vZone;',
    'vec3 skinPos(int j, vec4 p) {',
    '  int r = j * 3;',
    '  return vec3(dot(uJointRows[r], p), dot(uJointRows[r + 1], p), dot(uJointRows[r + 2], p));',
    '}',
    'vec3 skinDir(int j, vec3 n) {',
    '  int r = j * 3;',
    '  return vec3(dot(uJointRows[r].xyz, n), dot(uJointRows[r + 1].xyz, n), dot(uJointRows[r + 2].xyz, n));',
    '}',
    'void main() {',
    '  vec4 p4 = vec4(aPos, 1.0);',
    '  int j0 = int(aJoints.x + 0.5), j1 = int(aJoints.y + 0.5), j2 = int(aJoints.z + 0.5), j3 = int(aJoints.w + 0.5);',
    '  vec3 sp = skinPos(j0, p4) * aWeights.x + skinPos(j1, p4) * aWeights.y + skinPos(j2, p4) * aWeights.z + skinPos(j3, p4) * aWeights.w;',
    '  vec3 sn = skinDir(j0, aNorm) * aWeights.x + skinDir(j1, aNorm) * aWeights.y + skinDir(j2, aNorm) * aWeights.z + skinDir(j3, aNorm) * aWeights.w;',
    '  vec3 localBabyN = normalize(vec3(0.95, (aPos.y - 0.618) * 0.88, aPos.z * 1.02));',
    '  vec3 sbN = skinDir(j0, localBabyN) * aWeights.x + skinDir(j1, localBabyN) * aWeights.y + skinDir(j2, localBabyN) * aWeights.z + skinDir(j3, localBabyN) * aWeights.w;',
    '  vec4 wp = uRootMat * vec4(sp, 1.0);',
    '  mat3 rootRot = mat3(uRootMat[0].xyz, uRootMat[1].xyz, uRootMat[2].xyz);',
    '  vLocalPos = aPos;',
    '  vWorldPos = wp.xyz;',
    '  vWorldNorm = normalize(rootRot * sn);',
    '  vBabyNorm = normalize(rootRot * sbN);',
    '  vUv = aUv;',
    '  vZone = aZone;',
    '  gl_Position = uViewProj * wp;',
    '}'
  ].join('\n');

  function buildFsSkin(hasDeriv) {
    return [
      hasDeriv ? '#extension GL_OES_standard_derivatives : enable' : '',
      'precision highp float;',
      'uniform sampler2D uAlbedo;',
      'uniform sampler2D uOrm;',
      'uniform sampler2D uNormal;',
      'uniform vec3 uCamPos;',
      'uniform vec3 uTint;',
      'uniform float uCoatBoost;',
      'uniform int uPass;',
      'uniform int uModelKind;',
      'varying vec3 vWorldPos;',
      'varying vec3 vWorldNorm;',
      'varying vec3 vBabyNorm;',
      'varying vec3 vLocalPos;',
      'varying vec2 vUv;',
      'varying vec4 vZone;',
      FS_COMMON_IBL,
      'vec3 perturbNormal(vec3 N, vec2 uv, float strength) {',
      hasDeriv ? [
        '  vec3 mapN = texture2D(uNormal, uv).xyz * 2.0 - 1.0;',
        '  mapN.xy *= strength;',
        '  vec3 dp1 = dFdx(vWorldPos);',
        '  vec3 dp2 = dFdy(vWorldPos);',
        '  vec2 duv1 = dFdx(uv);',
        '  vec2 duv2 = dFdy(uv);',
        '  vec3 dp2perp = cross(dp2, N);',
        '  vec3 dp1perp = cross(N, dp1);',
        '  vec3 T = dp2perp * duv1.x + dp1perp * duv2.x;',
        '  vec3 B = dp2perp * duv1.y + dp1perp * duv2.y;',
        '  float invmax = inversesqrt(max(dot(T, T), dot(B, B)) + 1e-8);',
        '  return normalize(mat3(T * invmax, B * invmax, N) * mapN);'
      ].join('\n') : '  return N;',
      '}',
      'vec3 thinFilmPrism(float cosTheta, float phase) {',
      '  float p = (1.0 - cosTheta) * 6.28318 * 1.55 + phase;',
      '  return 0.5 + 0.5 * cos(p + vec3(0.0, 2.094, 4.188));',
      '}',
      'void main() {',
      '  if (uPass == 1) { gl_FragColor = vec4(0.0); return; }',
      '  vec3 srgb = texture2D(uAlbedo, vUv).rgb;',
      '  vec3 orm = texture2D(uOrm, vUv).rgb;',
      '  float maxC = max(srgb.r, max(srgb.g, srgb.b));',
      '  float minC = min(srgb.r, min(srgb.g, srgb.b));',
      '  float sat = (maxC - minC) / max(maxC, 0.001);',
      '  float lum = dot(srgb, vec3(0.299, 0.587, 0.114));',
      '  vec3 Ngeom = normalize(vWorldNorm);',
      '  if (!gl_FrontFacing) Ngeom = -Ngeom;',
      '  vec3 V = normalize(uCamPos - vWorldPos);',
      '  float headSmoothMask = smoothstep(0.485, 0.540, vLocalPos.y) * (1.0 - smoothstep(0.805, 0.835, vLocalPos.y));',
      '  vec3 N = perturbNormal(Ngeom, vUv, uPass == 3 ? 0.58 : (0.45 * (1.0 - headSmoothMask)));',
      '  float ndv = clamp(dot(N, V), 0.0, 1.0);',
      '  float ndvGeom = clamp(dot(Ngeom, V), 0.0, 1.0);',
      '  vec3 Lkey  = normalize(vec3(-0.38, 0.76, 0.54));',
      '  vec3 Lfill = normalize(vec3(0.64, 0.42, 0.64));',
      '  vec3 R = reflect(-V, N);',
      '  vec3 Hkey = normalize(Lkey + V);',
      '  vec3 Hfill = normalize(Lfill + V);',
      '  if (uPass == 3) {',
      '    float darkVein = 1.0 - smoothstep(0.50, 0.71, lum);',
      '    float warmVein = smoothstep(0.38, 0.62, sat) * (1.0 - smoothstep(0.58, 0.78, lum));',
      '    float vein = clamp(max(darkVein, warmVein) * 1.28, 0.0, 1.0);',
      '    vec2 fCell = floor(vLocalPos.yz * 22.0);',
      '    float fHash1 = fract(sin(dot(fCell, vec2(12.9898, 78.233))) * 43758.5453);',
      '    float fHash2 = fract(sin(dot(fCell + vec2(3.1, 7.4), vec2(39.346, 11.135))) * 24634.6345);',
      '    vec3 Nfacet = normalize(N + vec3(0.0, (fHash1 - 0.5) * 0.42, (fHash2 - 0.5) * 0.42));',
      '    float facetGlint = pow(clamp(dot(Nfacet, Hkey), 0.0, 1.0), 18.0);',
      '    float fresW = pow(1.0 - ndv, 2.3);',
      '    vec3 irid = thinFilmPrism(ndv, vLocalPos.y * 15.0 + abs(vLocalPos.z) * 11.0 + fHash1 * 3.8);',
      '    vec3 envW = sampleAtelierEnv(R, 0.03);',
      '    float specW = pow(max(dot(N, Hkey), 0.0), 150.0) * 1.45 + facetGlint * 0.62;',
      '    vec3 cellCol = mix(vec3(1.0, 0.94, 0.86), irid * 0.42 + vec3(0.74), 0.48) * (0.72 + 0.28 * max(dot(Nfacet, Lkey), 0.0)) + envW * (0.20 + 0.50 * fresW) + vec3(1.0) * specW;',
      '    vec3 veinCol = vec3(0.45, 0.29, 0.14) * (0.45 + 0.85 * max(dot(N, Lkey), 0.0)) + envW * vec3(1.0, 0.86, 0.60) * 0.36;',
      '    float cellAlpha = clamp(0.30 + 0.26 * fresW + 0.34 * clamp(specW, 0.0, 1.0), 0.22, 0.86);',
      '    float wingRootFade = uModelKind == 1 ? smoothstep(0.085, 0.145, abs(vLocalPos.z)) : smoothstep(0.162, 0.222, abs(vLocalPos.z));',
      '    float alpha = mix(cellAlpha, 0.95, vein) * wingRootFade;',
      '    vec3 outRgb = clamp(mix(cellCol, veinCol, vein), 0.0, 1.0);',
      '    gl_FragColor = vec4(outRgb * alpha, alpha);',
      '    return;',
      '  }',
      '  if (uModelKind == 1) {',
      '    float roughL = clamp(orm.g, 0.14, 0.92);',
      '    float metalL = clamp(orm.b, 0.0, 1.0);',
      '    float aoL = mix(1.0, clamp(orm.r, 0.48, 1.0), 0.32);',
      '    float isHeadL = smoothstep(0.455, 0.525, vLocalPos.y);',
      '    float isFaceSkinL = isHeadL * (1.0 - smoothstep(0.755, 0.805, vLocalPos.y)) * smoothstep(0.015, 0.085, vLocalPos.x) * (1.0 - metalL);',
      '    vec3 wbN = normalize(vBabyNorm); if (!gl_FrontFacing) wbN = -wbN;',
      '    vec3 Nlumi = normalize(mix(N, wbN, isFaceSkinL * 0.78));',
      '    float wrapKL = clamp((dot(Nlumi, Lkey) + 0.90) / 1.90, 0.0, 1.0);',
      '    float wrapFL = clamp((dot(Nlumi, Lfill) + 0.85) / 1.85, 0.0, 1.0);',
      '    float relL = mix(0.84 + 0.28 * wrapKL + 0.06 * wrapFL, 0.92 + 0.16 * wrapKL + 0.04 * wrapFL, isHeadL);',
      '    vec3 envL = sampleAtelierEnv(reflect(-V, Nlumi), mix(roughL, 0.18, metalL));',
      '    vec3 goldSilkSpec = envL * (metalL * 0.32 + (1.0 - isFaceSkinL) * pow(1.0 - clamp(dot(Nlumi, V), 0.0, 1.0), 4.0) * 0.06)',
      '      + vec3(1.0, 0.96, 0.84) * pow(max(dot(Nlumi, Hkey), 0.0), mix(28.0, 140.0, metalL)) * (metalL * 0.40 + 0.04);',
      '    vec3 lumiRgb = clamp(srgb * relL * mix(1.0, aoL, 1.0 - isFaceSkinL) * uTint + goldSilkSpec, 0.0, 1.0);',
      '    gl_FragColor = vec4(lumiRgb, 1.0);',
      '    return;',
      '  }',
      '  // Ong Pha Lê Sương Nắng (uModelKind == 0): 1-Island 2K Face + Beer-Lambert Honey-Champagne Glass',
      '  float isRightTile = step(0.5, vUv.x);',
      '  float faceCavityW = isRightTile * smoothstep(0.04, 0.96, orm.r);',
      '  float bootAndHandSolid = vZone.w * (1.0 - smoothstep(0.38, 0.44, vLocalPos.y));',
      '  float collarBand = smoothstep(0.388, 0.415, vLocalPos.y) * (1.0 - smoothstep(0.495, 0.525, vLocalPos.y));',
      '  float broochZone = collarBand * (1.0 - smoothstep(0.464, 0.478, vLocalPos.y)) * smoothstep(0.105, 0.132, vLocalPos.x) * (1.0 - smoothstep(0.042, 0.066, abs(vLocalPos.z)));',
      '  float sherpaW = collarBand * (1.0 - broochZone) * (1.0 - faceCavityW) * (1.0 - smoothstep(0.38, 0.56, sat)) * smoothstep(0.48, 0.66, lum);',
      '  float torsoMask = clamp(1.0 - vZone.y - smoothstep(0.395, 0.425, vLocalPos.y) - (1.0 - smoothstep(0.115, 0.145, vLocalPos.y)), 0.0, 1.0);',
      '  float s1 = smoothstep(0.215, 0.222, vLocalPos.y) * (1.0 - smoothstep(0.252, 0.259, vLocalPos.y));',
      '  float s2 = smoothstep(0.318, 0.325, vLocalPos.y) * (1.0 - smoothstep(0.350, 0.357, vLocalPos.y));',
      '  float stripeBand = clamp(s1 + s2, 0.0, 1.0) * torsoMask;',
      '  float bootGoldW = (1.0 - smoothstep(0.095, 0.112, vLocalPos.y)) * smoothstep(0.058, 0.072, vLocalPos.y) * smoothstep(0.48, 0.62, sat);',
      '  float otherGoldW = clamp(broochZone * 0.85 + bootGoldW, 0.0, 1.0) * (1.0 - faceCavityW);',
      '  float goldMetalW = clamp(stripeBand + otherGoldW, 0.0, 1.0);',
      '  float bodySolidW = clamp(bootAndHandSolid + sherpaW + goldMetalW, 0.0, 1.0) * (1.0 - faceCavityW);',
      '  float solidOpaqueW = clamp(faceCavityW + bodySolidW, 0.0, 1.0);',
      '  float honeyGlassW = clamp(1.0 - solidOpaqueW, 0.0, 1.0);',
      '  float thinJellyW = clamp(vZone.y * honeyGlassW, 0.0, 1.0);',
      '  float isAntenna = smoothstep(0.802, 0.835, vLocalPos.y);',
      '  vec3 worldBabyN = normalize(vBabyNorm); if (!gl_FrontFacing) worldBabyN = -worldBabyN;',
      '  vec3 Nface = normalize(mix(Ngeom, worldBabyN, 0.74));',
      '  float wrapFaceK = clamp((dot(Nface, Lkey) + 0.88) / 1.88, 0.0, 1.0);',
      '  vec3 face2kSrgb = clamp(srgb * (0.90 + 0.18 * wrapFaceK) * mix(vec3(1.0), uTint, 0.18), 0.0, 1.0);',
      '  vec3 baseLin = pow(max(srgb, vec3(0.001)), vec3(2.2));',
      '  float wrapKey = clamp((dot(N, Lkey) + 0.88) / 1.88, 0.0, 1.0);',
      '  vec3 bodySolidLin = baseLin * (0.68 + 0.48 * wrapKey) + sampleAtelierEnv(R, 0.25) * goldMetalW * 0.45;',
      '  vec3 bodySolidSrgb = pow(clamp(pbrToneNeutral(bodySolidLin), 0.0, 1.0), vec3(1.0 / 2.2));',
      '  float isHeadHood = smoothstep(0.470, 0.520, vLocalPos.y) * (1.0 - isAntenna) * (1.0 - thinJellyW) * honeyGlassW;',
      '  float fresG = pow(1.0 - ndvGeom, 2.6);',
      '  float optDepth = mix(mix(1.68, 0.82, thinJellyW), 1.24, isHeadHood * 0.92) * (0.84 + 0.45 * fresG);',
      '  vec3 beerLin = exp(-vec3(0.54, 1.42, 3.05) * optDepth);',
      '  vec3 volLin = (beerLin * (0.58 + 0.52 * wrapKey) + pow(vec3(0.98, 0.68, 0.18), vec3(2.2)) * 0.24) * mix(vec3(1.0), uTint, 0.55);',
      '  vec3 volSrgb = pow(clamp(pbrToneNeutral(volLin), 0.0, 1.0), vec3(1.0 / 2.2));',
      '  vec3 envGlass = sampleAtelierEnv(R, 0.026);',
      '  float gSpec = pow(max(dot(N, Hkey), 0.0), 220.0) * 1.45 + pow(max(dot(N, Hfill), 0.0), 90.0) * 0.34;',
      '  float Fcoat = 0.05 + (0.54 + uCoatBoost * 0.25) * pow(1.0 - ndv, 3.8);',
      '  vec3 coatSrgb = pow(clamp((envGlass * Fcoat + vec3(1.0, 0.99, 0.95) * gSpec) * 0.78, 0.0, 1.0), vec3(1.0 / 2.2));',
      '  float volAlpha = clamp(mix(0.84, 0.70, thinJellyW) + fresG * 0.12, 0.48, 0.95);',
      '  float coatStrength = clamp(Fcoat * 0.58 + gSpec * 0.65, 0.0, 0.88);',
      '  float glassOutAlpha = clamp(volAlpha + coatStrength * (1.0 - volAlpha), 0.50, 0.99);',
      '  vec3 glassPremul = min(volSrgb * volAlpha * (1.0 - coatStrength * 0.34) + coatSrgb * coatStrength, vec3(glassOutAlpha));',
      '  vec3 solidSrgb = mix(bodySolidSrgb, face2kSrgb, clamp(faceCavityW / max(solidOpaqueW, 0.0001), 0.0, 1.0));',
      '  gl_FragColor = vec4(mix(solidSrgb, glassPremul, honeyGlassW), mix(1.0, glassOutAlpha, honeyGlassW));',
      '}'
    ].filter(Boolean).join('\n');
  }

  var VS_PROP = [
    'precision highp float;',
    'attribute vec3 aPos;',
    'attribute vec3 aNorm;',
    'attribute vec3 aCol;',
    'attribute vec3 aMat;',
    'uniform mat4 uViewProj;',
    'uniform mat4 uModelMat;',
    'varying vec3 vWorldPos;',
    'varying vec3 vWorldNorm;',
    'varying vec3 vLocalPos;',
    'varying vec3 vCol;',
    'varying vec3 vMat;',
    'void main() {',
    '  vec4 wp = uModelMat * vec4(aPos, 1.0);',
    '  vLocalPos = aPos;',
    '  vWorldPos = wp.xyz;',
    '  vWorldNorm = normalize(mat3(uModelMat[0].xyz, uModelMat[1].xyz, uModelMat[2].xyz) * aNorm);',
    '  vCol = aCol;',
    '  vMat = aMat;',
    '  gl_Position = uViewProj * wp;',
    '}'
  ].join('\n');

  var FS_PROP = [
    'precision highp float;',
    'uniform vec3 uCamPos;',
    'uniform float uAlpha;',
    'uniform float uShadowMode;',
    'varying vec3 vWorldPos;',
    'varying vec3 vWorldNorm;',
    'varying vec3 vLocalPos;',
    'varying vec3 vCol;',
    'varying vec3 vMat;',
    FS_COMMON_IBL,
    'void main() {',
    '  if (uShadowMode > 0.5) {',
    '    float r = clamp(length(vLocalPos.xz) * 2.0, 0.0, 1.0);',
    '    float a = (1.0 - r * r) * (1.0 - r) * uAlpha;',
    '    gl_FragColor = vec4(vec3(0.18, 0.12, 0.08) * a, a);',
    '    return;',
    '  }',
    '  vec3 baseLin = pow(max(vCol, vec3(0.0)), vec3(2.2));',
    '  float rough = vMat.x, metal = vMat.y, coat = vMat.z;',
    '  vec3 N = normalize(vWorldNorm); if (!gl_FrontFacing) N = -N;',
    '  vec3 V = normalize(uCamPos - vWorldPos);',
    '  vec3 L1 = normalize(vec3(-0.38, 0.76, 0.54));',
    '  vec3 L2 = normalize(vec3(0.64, 0.42, 0.64));',
    '  float ndl1 = max(dot(N, L1), 0.0), ndl2 = max(dot(N, L2), 0.0);',
    '  vec3 hemi = mix(vec3(0.64, 0.52, 0.40), vec3(1.0, 0.98, 0.94), N.y * 0.5 + 0.5) * 0.56;',
    '  vec3 diff = baseLin * (1.0 - metal * 0.45) * (hemi + vec3(1.0, 0.98, 0.93) * ndl1 * 0.92 + vec3(1.0, 0.94, 0.85) * ndl2 * 0.40);',
    '  vec3 R = reflect(-V, N);',
    '  vec3 f0 = mix(vec3(0.045), baseLin * 1.15, metal);',
    '  float fres = pow(1.0 - max(dot(N, V), 0.0), 4.0);',
    '  vec3 spec = sampleAtelierEnv(R, rough) * mix(f0 + (1.0 - f0) * fres, baseLin * (0.85 + 0.45 * fres), metal * 0.82) * mix(0.26, 0.88, metal);',
    '  float hi = pow(max(dot(N, normalize(L1 + V)), 0.0), mix(24.0, 128.0, 1.0 - rough)) * mix(0.20, 0.86, max(metal, coat));',
    '  vec3 srgb = pow(max(pbrToneNeutral((diff + spec + vec3(1.0, 0.97, 0.90) * hi) * 1.03), vec3(0.0)), vec3(1.0 / 2.2));',
    '  gl_FragColor = vec4(srgb * uAlpha, uAlpha);',
    '}'
  ].join('\n');

  // Static 3D Relic Shader with Vertex-Shader Rear-Hinge Lid Opening (from gobita-world-3d.js)
  var VS_RELIC = [
    'precision highp float;',
    'attribute vec3 aPos;',
    'attribute vec3 aNorm;',
    'attribute vec2 aUv;',
    'uniform mat4 uViewProj;',
    'uniform mat4 uModelMat;',
    'uniform float uLidMode;',
    'uniform float uLidAngle;',
    'uniform vec4 uLidZone;',
    'varying vec3 vWorldPos;',
    'varying vec3 vWorldNorm;',
    'varying vec2 vUv;',
    'void main() {',
    '  vec3 lPos = aPos;',
    '  vec3 lNrm = aNorm;',
    '  if (uLidMode > 0.5) {',
    '    float wy = smoothstep(uLidZone.w - 0.016, uLidZone.w + 0.048, lPos.y);',
    '    float wz = smoothstep(uLidZone.x - 0.022, uLidZone.x + 0.022, lPos.z) * (1.0 - smoothstep(uLidZone.y - 0.022, uLidZone.y + 0.022, lPos.z));',
    '    float wLid = wy * wz;',
    '    if (wLid > 0.001) {',
    '      float ang = uLidAngle * wLid;',
    '      float ca = cos(ang), sa = sin(ang);',
    '      vec2 d = lPos.xy - vec2(uLidZone.z, uLidZone.w);',
    '      lPos.xy = vec2(uLidZone.z + d.x * ca - d.y * sa, uLidZone.w + d.x * sa + d.y * ca);',
    '      lNrm.xy = vec2(lNrm.x * ca - lNrm.y * sa, lNrm.x * sa + lNrm.y * ca);',
    '    }',
    '  }',
    '  vec4 wp = uModelMat * vec4(lPos, 1.0);',
    '  vWorldPos = wp.xyz;',
    '  vWorldNorm = normalize(mat3(uModelMat[0].xyz, uModelMat[1].xyz, uModelMat[2].xyz) * lNrm);',
    '  vUv = aUv;',
    '  gl_Position = uViewProj * wp;',
    '}'
  ].join('\n');

  var FS_RELIC = [
    'precision highp float;',
    'uniform sampler2D uAlbedo;',
    'uniform sampler2D uOrm;',
    'uniform vec3 uCamPos;',
    'uniform float uOpenBoost;',
    'varying vec3 vWorldPos;',
    'varying vec3 vWorldNorm;',
    'varying vec2 vUv;',
    FS_COMMON_IBL,
    'void main() {',
    '  vec3 srgb = texture2D(uAlbedo, vUv).rgb;',
    '  vec3 orm = texture2D(uOrm, vUv).rgb;',
    '  vec3 baseLin = pow(max(srgb, vec3(0.001)), vec3(2.2));',
    '  float rough = clamp(orm.g, 0.12, 0.94);',
    '  float metal = clamp(orm.b, 0.0, 1.0);',
    '  vec3 N = normalize(vWorldNorm); if (!gl_FrontFacing) N = -N;',
    '  vec3 V = normalize(uCamPos - vWorldPos);',
    '  vec3 L1 = normalize(vec3(-0.38, 0.76, 0.54));',
    '  vec3 L2 = normalize(vec3(0.64, 0.42, 0.64));',
    '  float wrap1 = clamp((dot(N, L1) + 0.55) / 1.55, 0.0, 1.0);',
    '  float wrap2 = clamp((dot(N, L2) + 0.55) / 1.55, 0.0, 1.0);',
    '  vec3 diff = baseLin * (1.0 - metal * 0.55) * (0.45 + 0.75 * wrap1 + 0.28 * wrap2);',
    '  vec3 env = sampleAtelierEnv(reflect(-V, N), rough) * mix(0.14, 0.78, metal);',
    '  vec3 glow = vec3(1.0, 0.82, 0.34) * uOpenBoost * 0.18;',
    '  vec3 outCol = pow(clamp(pbrToneNeutral(diff + env + glow), 0.0, 1.0), vec3(1.0 / 2.2));',
    '  gl_FragColor = vec4(outCol, 1.0);',
    '}'
  ].join('\n');

  function compileProgram(gl, vsSrc, fsSrc) {
    function sh(type, src) {
      var s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        throw new Error('Shader compile error: ' + gl.getShaderInfoLog(s));
      }
      return s;
    }
    var p = gl.createProgram();
    var vs = sh(gl.VERTEX_SHADER, vsSrc);
    var fs = sh(gl.FRAGMENT_SHADER, fsSrc);
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      throw new Error('Program link error: ' + gl.getProgramInfoLog(p));
    }
    return p;
  }

  function makeGlTexture(gl, img, fallbackRgba) {
    var t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    if (img) {
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      var isPot = (img.width & (img.width - 1)) === 0 && (img.height & (img.height - 1)) === 0;
      if (isPot) {
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      } else {
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      }
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      var aniso = gl.getExtension('EXT_texture_filter_anisotropic') || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
      if (aniso) {
        var maxA = gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 4;
        gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(16, maxA));
      }
    } else {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(fallbackRgba || [245, 220, 175, 255]));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    }
    return t;
  }

  // ── Sunlit Sky-Archipelago Map Definition (6 Connected Islands + 4 AI Relics + 18 Starlight Gems) ──
  function buildOdysseyLevel() {
    var platforms = [
      { id: 'plaza', cx: 0.0, cz: 0.0, topY: 0.0, rad: 3.35, thick: 0.72, checkpoint: true, labelVi: 'Đảo Khởi Hành Lục Giác', labelEn: 'Hexagon Spawn Plaza' },
      { id: 'step_a1', cx: 0.0, cz: -4.15, topY: 0.22, rad: 1.25, thick: 0.45, checkpoint: false },
      { id: 'shrine_1', cx: 0.0, cz: -7.50, topY: 0.45, rad: 2.85, thick: 0.68, checkpoint: true, labelVi: 'Đảo Hộp Bảo Bối AI #1', labelEn: 'AI Maker Box Island #1' },
      { id: 'bridge_b1', cx: 2.95, cz: -9.85, topY: 0.68, rad: 1.22, thick: 0.42, checkpoint: false },
      { id: 'bridge_b2', cx: 5.55, cz: -11.90, topY: 0.84, rad: 1.22, thick: 0.42, checkpoint: false },
      { id: 'shrine_2', cx: 8.20, cz: -14.20, topY: 1.00, rad: 2.85, thick: 0.68, checkpoint: true, labelVi: 'Đảo Lăng Kính Thấu Thị #2', labelEn: 'Crystal Prism Island #2' },
      { id: 'wing_gap_1', cx: 5.10, cz: -17.30, topY: 1.18, rad: 1.32, thick: 0.44, checkpoint: false },
      { id: 'wing_gap_2', cx: 1.85, cz: -19.80, topY: 1.34, rad: 1.32, thick: 0.44, checkpoint: false },
      { id: 'shrine_3', cx: -1.60, cz: -22.20, topY: 1.50, rad: 2.95, thick: 0.72, checkpoint: true, labelVi: 'Đảo Rương Báu Lễ Hội #3', labelEn: 'Treasure Chest Island #3' },
      { id: 'updraft_pad', cx: -1.60, cz: -26.00, topY: 1.62, rad: 1.55, thick: 0.48, checkpoint: false, isUpdraft: true },
      { id: 'summit', cx: -1.60, cz: -30.40, topY: 2.35, rad: 3.60, thick: 0.88, checkpoint: true, isSummit: true, labelVi: 'Đỉnh Hải Đăng Khai Trí Vàng', labelEn: 'Golden Lighthouse Summit' }
    ];

    var shrines = [
      {
        idx: 0, id: 'maker_box', glbRel: 'worlds-3d/relic-3-maker-box.glb',
        x: 0.0, z: -8.35, platId: 'shrine_1', scale: 1.18, yaw: -1.57,
        solved: false, lidAngle: 0, targetLid: 0, burstTimer: 0,
        titleVi: 'Trạm #1 · Hộp Bảo Bối Khung Prompt', titleEn: 'Shrine #1 · AI Maker Prompt Box'
      },
      {
        idx: 1, id: 'crystal_prism', glbRel: 'worlds-3d/relic-2-crystal-prism.glb',
        x: 8.85, z: -14.85, platId: 'shrine_2', scale: 1.20, yaw: -1.57,
        solved: false, lidAngle: 0, targetLid: 0, burstTimer: 0,
        titleVi: 'Trạm #2 · Lăng Kính Kiểm Chứng Hallucination', titleEn: 'Shrine #2 · Epistemic Prism'
      },
      {
        idx: 2, id: 'gift_chest', glbRel: 'worlds-3d/christmas-gift-chest.glb',
        x: -2.25, z: -22.90, platId: 'shrine_3', scale: 1.24, yaw: -1.57,
        solved: false, lidAngle: 0, targetLid: 0, burstTimer: 0,
        titleVi: 'Trạm #3 · Rương Kho Báu Tự Động Hóa', titleEn: 'Shrine #3 · Automation Treasure Chest'
      },
      {
        idx: 3, id: 'golden_lighthouse', glbRel: 'worlds-3d/relic-6-golden-lighthouse.glb',
        x: -1.60, z: -31.55, platId: 'summit', scale: 1.52, yaw: -1.57,
        solved: false, lidAngle: 0, targetLid: 0, burstTimer: 0, isGoal: true,
        titleVi: 'Đích · Ngọn Hải Đăng Khai Trí Gobita', titleEn: 'Goal · Gobita Golden Lighthouse'
      }
    ];

    // Place 18 Starlight Gems along the journey path
    var gemCoords = [
      [0.0, 0.55, -2.0], [0.0, 0.78, -4.15], [0.0, 1.00, -5.85],
      [1.45, 1.08, -8.65], [2.95, 1.26, -9.85], [4.25, 1.42, -10.90], [5.55, 1.42, -11.90], [6.95, 1.55, -13.10],
      [6.65, 1.72, -15.80], [5.10, 1.78, -17.30], [3.45, 1.92, -18.55], [1.85, 1.92, -19.80], [0.15, 2.04, -21.00],
      [-1.60, 2.15, -24.30], [-1.60, 2.55, -26.00], [-1.60, 3.05, -27.80],
      [-0.45, 2.95, -29.60], [-2.75, 2.95, -29.60]
    ];
    var gems = gemCoords.map(function (c, idx) {
      return { idx: idx, x: c[0], y: c[1], z: c[2], collected: false };
    });

    return { platforms: platforms, shrines: shrines, gems: gems };
  }

  function buildWorldStaticGpu(gl, level) {
    var SAND = [0.83, 0.71, 0.59], LINEN = [0.99, 0.97, 0.93], GOLD = [0.98, 0.80, 0.28];
    var TERRA_PASTEL = [0.72, 0.57, 0.45], MINT_MOSS = [0.46, 0.77, 0.64], SKY_GLASS = [0.56, 0.86, 0.96];
    var b = makeProceduralBuilder();

    level.platforms.forEach(function (p) {
      // Main sculpted hexagonal/octagonal travertine-sand floating island cliff body
      var seg = p.rad > 2.0 ? 12 : 8;
      b.add(b.cyl(p.rad, p.rad * 0.68, p.thick, seg), SAND, 0.62, 0.04, 0.22, b.xf(p.cx, p.topY - p.thick * 0.5, p.cz, 0, Math.PI / seg, 0, 1, 1, 1));
      // Warm sunlit alabaster-linen top deck
      b.add(b.cyl(p.rad * 0.95, p.rad * 0.97, 0.075, seg), p.isUpdraft ? SKY_GLASS : LINEN, p.isUpdraft ? 0.16 : 0.46, p.isUpdraft ? 0.25 : 0.04, 0.40, b.xf(p.cx, p.topY - 0.025, p.cz, 0, Math.PI / seg, 0, 1, 1, 1));
      // Flat horizontal champagne-gold rim halo (torus is already in horizontal XZ plane -> rx = 0!)
      b.add(b.torus(p.rad * 0.97, 0.042, seg * 2, 8), GOLD, 0.20, 0.90, 0.92, b.xf(p.cx, p.topY - 0.015, p.cz, 0, 0, 0, 1, 1, 1));
      // Under-island tapered crystal root spire
      b.add(b.cyl(p.rad * 0.52, 0.06, p.thick * 0.95, 6), TERRA_PASTEL, 0.66, 0.08, 0.18, b.xf(p.cx, p.topY - p.thick * 1.40, p.cz, 0, 0.3, 0, 1, 1, 1));
      if (p.checkpoint) {
        b.add(b.torus(0.76, 0.024, 20, 8), MINT_MOSS, 0.34, 0.18, 0.50, b.xf(p.cx, p.topY + 0.010, p.cz, 0, 0, 0, 1, 1, 1));
      }
      if (p.isSummit) {
        // Top 1-2-3 Victory Podium steps on Summit Island
        b.add(b.cyl(0.56, 0.60, 0.36, 8), GOLD, 0.22, 0.88, 0.92, b.xf(p.cx, p.topY + 0.18, p.cz + 0.85, 0, 0, 0, 1, 1, 1));
        b.add(b.cyl(0.48, 0.52, 0.24, 8), LINEN, 0.35, 0.32, 0.70, b.xf(p.cx - 1.05, p.topY + 0.12, p.cz + 1.05, 0, 0, 0, 1, 1, 1));
        b.add(b.cyl(0.46, 0.50, 0.18, 8), TERRA_PASTEL, 0.38, 0.45, 0.65, b.xf(p.cx + 1.05, p.topY + 0.09, p.cz + 1.05, 0, 0, 0, 1, 1, 1));
      }
    });

    var worldGpu = uploadProcMesh(gl, b.done());

    // Reusable dynamic meshes: Starlight Gem, Contact Shadow Disc, Tier-2 Peer Crystal Beacon, Shrine Ring
    var bGem = makeProceduralBuilder();
    bGem.add(bGem.star5(0.24, 0.11, 0.08), [1.0, 0.80, 0.20], 0.14, 0.94, 1.0, null);
    var gemGpu = uploadProcMesh(gl, bGem.done());

    var bShad = makeProceduralBuilder();
    bShad.add(bShad.cyl(0.5, 0.5, 0.006, 18), [0.18, 0.12, 0.08], 0.9, 0.0, 0.0, null);
    var shadowGpu = uploadProcMesh(gl, bShad.done());

    // Tier-2 Peer Beacon (< 160 tris!): 3D Faceted Octahedron Crystal + Gold Halo
    var bBeacon = makeProceduralBuilder();
    bBeacon.add(bBeacon.cyl(0.01, 0.22, 0.36, 6), [1.0, 0.82, 0.34], 0.14, 0.55, 1.0, bBeacon.xf(0, 0.64, 0, 0, 0, 0, 1, 1, 1));
    bBeacon.add(bBeacon.cyl(0.22, 0.01, 0.34, 6), [1.0, 0.82, 0.34], 0.14, 0.55, 1.0, bBeacon.xf(0, 0.29, 0, 0, 0, 0, 1, 1, 1));
    bBeacon.add(bBeacon.torus(0.29, 0.022, 14, 6), [1.0, 0.78, 0.22], 0.16, 0.92, 1.0, bBeacon.xf(0, 0.48, 0, 0.35, 0, 0.22, 1, 1, 1));
    var beaconGpu = uploadProcMesh(gl, bBeacon.done());

    var bRing = makeProceduralBuilder();
    bRing.add(bRing.torus(1.05, 0.030, 24, 6), [0.98, 0.64, 0.12], 0.18, 0.88, 0.95, bRing.xf(0, 0.018, 0, 0, 0, 0, 1, 1, 1));
    var ringGpu = uploadProcMesh(gl, bRing.done());

    return { world: worldGpu, gem: gemGpu, shadow: shadowGpu, beacon: beaconGpu, ring: ringGpu };
  }

  // ── Main Engine Instance Factory (1 WebGL Context, 60 FPS Zero-GC Loop) ──
  function mountGame(canvas, opts) {
    if (!canvas) throw new Error('GobitaGame3D.mountGame requires a <canvas> element');
    var options = opts || {};
    var materialsBase = String(options.materialsBaseUrl || './materials/').replace(/\/?$/, '/');
    var sidecarUrl = options.sidecarUrl !== undefined ? options.sidecarUrl : './gobita-hero-moves-v1.bin';

    var gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: true,
      depth: true,
      premultipliedAlpha: false,
      preserveDrawingBuffer: !!options.preserveDrawingBuffer,
      powerPreference: 'high-performance'
    });
    if (!gl) throw new Error('WebGL 1.0 unavailable');
    ENGINE_STATS.contextCreates++;

    gl.getExtension('OES_element_index_uint');
    var hasDeriv = !!gl.getExtension('OES_standard_derivatives');

    var progSkin = compileProgram(gl, VS_SKIN, buildFsSkin(hasDeriv));
    var progProp = compileProgram(gl, VS_PROP, FS_PROP);
    var progRelic = compileProgram(gl, VS_RELIC, FS_RELIC);

    var uSkin = {
      aPos: gl.getAttribLocation(progSkin, 'aPos'),
      aNorm: gl.getAttribLocation(progSkin, 'aNorm'),
      aUv: gl.getAttribLocation(progSkin, 'aUv'),
      aJoints: gl.getAttribLocation(progSkin, 'aJoints'),
      aWeights: gl.getAttribLocation(progSkin, 'aWeights'),
      aZone: gl.getAttribLocation(progSkin, 'aZone'),
      uViewProj: gl.getUniformLocation(progSkin, 'uViewProj'),
      uRootMat: gl.getUniformLocation(progSkin, 'uRootMat'),
      uJointRows: gl.getUniformLocation(progSkin, 'uJointRows[0]') || gl.getUniformLocation(progSkin, 'uJointRows'),
      uAlbedo: gl.getUniformLocation(progSkin, 'uAlbedo'),
      uOrm: gl.getUniformLocation(progSkin, 'uOrm'),
      uNormal: gl.getUniformLocation(progSkin, 'uNormal'),
      uCamPos: gl.getUniformLocation(progSkin, 'uCamPos'),
      uTint: gl.getUniformLocation(progSkin, 'uTint'),
      uCoatBoost: gl.getUniformLocation(progSkin, 'uCoatBoost'),
      uPass: gl.getUniformLocation(progSkin, 'uPass'),
      uModelKind: gl.getUniformLocation(progSkin, 'uModelKind')
    };
    var uProp = {
      aPos: gl.getAttribLocation(progProp, 'aPos'),
      aNorm: gl.getAttribLocation(progProp, 'aNorm'),
      aCol: gl.getAttribLocation(progProp, 'aCol'),
      aMat: gl.getAttribLocation(progProp, 'aMat'),
      uViewProj: gl.getUniformLocation(progProp, 'uViewProj'),
      uModelMat: gl.getUniformLocation(progProp, 'uModelMat'),
      uCamPos: gl.getUniformLocation(progProp, 'uCamPos'),
      uAlpha: gl.getUniformLocation(progProp, 'uAlpha'),
      uShadowMode: gl.getUniformLocation(progProp, 'uShadowMode')
    };
    var uRelic = {
      aPos: gl.getAttribLocation(progRelic, 'aPos'),
      aNorm: gl.getAttribLocation(progRelic, 'aNorm'),
      aUv: gl.getAttribLocation(progRelic, 'aUv'),
      uViewProj: gl.getUniformLocation(progRelic, 'uViewProj'),
      uModelMat: gl.getUniformLocation(progRelic, 'uModelMat'),
      uAlbedo: gl.getUniformLocation(progRelic, 'uAlbedo'),
      uOrm: gl.getUniformLocation(progRelic, 'uOrm'),
      uCamPos: gl.getUniformLocation(progRelic, 'uCamPos'),
      uLidMode: gl.getUniformLocation(progRelic, 'uLidMode'),
      uLidAngle: gl.getUniformLocation(progRelic, 'uLidAngle'),
      uLidZone: gl.getUniformLocation(progRelic, 'uLidZone'),
      uOpenBoost: gl.getUniformLocation(progRelic, 'uOpenBoost')
    };

    var level = buildOdysseyLevel();
    var staticGpu = buildWorldStaticGpu(gl, level);
    var outfitPacks = buildOutfitGpuPacks(gl);

    // Shared GPU Mesh Cache per GLB URL (0 duplicate VBO uploads across Player + Tier-1 Classmates!)
    var skinnedGpuCache = {};
    var relicGpuCache = {};
    var sidecarClips = null;

    function ensureSkinnedGpu(url, tpl) {
      if (skinnedGpuCache[url]) return skinnedGpuCache[url];
      var g = tpl.geom;
      var pb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferData(gl.ARRAY_BUFFER, g.pos, gl.STATIC_DRAW);
      var nb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, nb); gl.bufferData(gl.ARRAY_BUFFER, g.norm, gl.STATIC_DRAW);
      var ub = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ub); gl.bufferData(gl.ARRAY_BUFFER, g.uv, gl.STATIC_DRAW);
      var jb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, jb); gl.bufferData(gl.ARRAY_BUFFER, g.jnts, gl.STATIC_DRAW);
      var wb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, wb); gl.bufferData(gl.ARRAY_BUFFER, g.wgts, gl.STATIC_DRAW);
      var zb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, zb); gl.bufferData(gl.ARRAY_BUFFER, g.zone, gl.STATIC_DRAW);
      var ibBody = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibBody); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.bodyIndices, gl.STATIC_DRAW);
      var ibWing = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibWing); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.wingIndices, gl.STATIC_DRAW);
      skinnedGpuCache[url] = {
        tpl: tpl,
        pb: pb, nb: nb, ub: ub, jb: jb, wb: wb, zb: zb, ibBody: ibBody, ibWing: ibWing,
        bodyIndexCount: g.bodyIndices.length,
        wingIndexCount: g.wingIndices.length,
        partIndexType: g.bodyIndices instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT,
        triCount: tpl.triCount,
        texAlbedo: makeGlTexture(gl, tpl.textures.albedo, [245, 215, 160, 255]),
        texOrm: makeGlTexture(gl, tpl.textures.orm, [255, 215, 20, 255]),
        texNormal: makeGlTexture(gl, tpl.textures.normal, [128, 128, 255, 255])
      };
      return skinnedGpuCache[url];
    }

    function ensureRelicGpu(url, parsed) {
      if (relicGpuCache[url]) return relicGpuCache[url];
      var pb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferData(gl.ARRAY_BUFFER, parsed.pos, gl.STATIC_DRAW);
      var nb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, nb); gl.bufferData(gl.ARRAY_BUFFER, parsed.norm, gl.STATIC_DRAW);
      var ub = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ub); gl.bufferData(gl.ARRAY_BUFFER, parsed.uv, gl.STATIC_DRAW);
      var ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, parsed.indices, gl.STATIC_DRAW);
      relicGpuCache[url] = {
        parsed: parsed,
        pb: pb, nb: nb, ub: ub, ib: ib,
        indexCount: parsed.indices.length,
        indexType: parsed.indices instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT,
        triCount: parsed.triCount,
        texAlbedo: makeGlTexture(gl, parsed.textures.albedo, [235, 195, 120, 255]),
        texOrm: makeGlTexture(gl, parsed.textures.orm, [255, 180, 40, 255])
      };
      return relicGpuCache[url];
    }

    // ── Player, Camera, Input & 3-Tier Multiplayer State ──
    var player = {
      heroId: options.initialHeroId || 'ong-pha-le',
      outfitCode: options.initialOutfitCode || 'BEE-OUTFIT-06',
      x: 0.0, y: 0.0, z: 1.35,
      vx: 0.0, vy: 0.0, vz: 0.0,
      yaw: Math.PI * 0.5, // Facing -Z toward Shrine #1 (+X local rotated +90° around Y -> -Z world!)
      bankRoll: 0.0,
      onGround: true,
      groundY: 0.0,
      coyoteTimer: 0.18,
      jumpBuffer: 0.0,
      gliding: false,
      sprinting: false,
      wingEnergy: 100.0,
      landBounce: 0.0,
      landBounceV: 0.0,
      castTimer: 0.0,
      victoryTimer: 0.0,
      checkpointX: 0.0,
      checkpointY: 0.0,
      checkpointZ: 1.35,
      score: 0,
      gemsCollected: 0,
      shrinesSolved: 0,
      activeShrineIdx: -1,
      moveTarget: null, // Click-to-move target { x, z }
      curClip: 'standing_relax',
      prevClip: 'standing_relax',
      clipTime: 0.0,
      prevClipTime: 0.0,
      blendAlpha: 1.0,
      poseRig: null,
      gpuEntry: null
    };

    var input = {
      up: false, down: false, left: false, right: false,
      stickX: 0.0, stickZ: 0.0,
      jumpHeld: false, jumpPressed: false,
      sprint: false,
      modalOpen: false
    };

    var camera = {
      mode: 'follow', // 'follow' (3rd-person player) | 'flycam' (Teacher Live Room arena overview)
      yaw: 0.0,       // 0 = looking along -Z toward the summit!
      pitch: 0.34,
      dist: 4.35,
      curEye: new Float32Array([0, 2.2, 5.8]),
      curTarget: new Float32Array([0, 0.7, 1.35])
    };

    function snapCamera() {
      if (camera.mode === 'flycam') {
        camera.curTarget[0] = 1.6;
        camera.curTarget[1] = 1.1;
        camera.curTarget[2] = -15.2;
        camera.curEye[0] = 1.6 + Math.sin(clock * 0.16) * 16.5;
        camera.curEye[1] = 13.5;
        camera.curEye[2] = -15.2 + Math.cos(clock * 0.16) * 20.5;
      } else {
        var tx = player.x, ty = player.y + 0.64, tz = player.z;
        var hd = camera.dist * Math.cos(camera.pitch);
        camera.curTarget[0] = tx;
        camera.curTarget[1] = ty;
        camera.curTarget[2] = tz;
        camera.curEye[0] = tx + Math.sin(camera.yaw) * hd;
        camera.curEye[1] = ty + camera.dist * Math.sin(camera.pitch);
        camera.curEye[2] = tz + Math.cos(camera.yaw) * hd;
      }
    }

    // Pre-allocated render matrices (Zero-GC!)
    var projMat = mat4Identity();
    var viewMat = mat4Identity();
    var viewProjMat = mat4Identity();
    var rootMat = mat4Identity();
    var tmpMatA = mat4Identity();
    var tmpMatB = mat4Identity();
    var rootQuat = new Float32Array([0, 0, 0, 1]);
    var lidZoneVec = new Float32Array(4);

    // Multiplayer Peers (Simulated 8/25 Classmates or External Firebase `arena/$uid` Peers)
    var peers = [];
    var peerPoseRigs = {};
    var maxTier1FullPeers = 4;
    var PEER_NAMES = [
      'Minh Trần', 'Hà Linh', 'Tuấn Kiệt', 'Mai Anh', ' Quốc Bảo', 'Thảo Vy',
      'Đức Anh', 'Ngọc Diệp', 'Hoàng Nam', 'Khánh Huyền', 'Gia Huy', 'Phương Nhi',
      'Thành Đạt', 'Bảo Ngọc', 'Quang Minh', 'Thanh Trúc', 'Anh Khoa', 'Cẩm Tú',
      'Hải Đăng', 'Mỹ Tâm', 'Nhật Minh', 'Thu Hà', 'Văn Hùng', 'Lan Hương'
    ];

    var clock = 0.0;
    var frameCounter = 0;
    var fpsSmooth = 60.0;
    var activeTriangles = 0;
    var tierCounts = { tier0: 1, tier1: 0, tier2: 0 };
    var arenaBroadcastAccum = 0.0;
    var destroyed = false;
    var paused = false;
    var rafId = 0;
    var lastRafMs = 0;
    var heroLoadSeq = 0;

    function getHeroSpec(heroId) {
      return HERO_ROSTER.find(function (h) { return h.id === heroId || h.code === heroId; }) || HERO_ROSTER[0];
    }
    function getOutfitSpec(code) {
      return BEE_OUTFITS.find(function (o) { return o.code === code; }) || BEE_OUTFITS[0];
    }

    // Load Sidecar + Initial Hero + All 4 3D World Relics
    var sidecarReady = loadHeroMovesSidecar(sidecarUrl).then(function (clips) {
      sidecarClips = clips;
      return clips;
    });

    function setHero(heroId, outfitCode) {
      var spec = getHeroSpec(heroId);
      player.heroId = spec.id;
      if (outfitCode) player.outfitCode = outfitCode;
      var url = materialsBase + spec.glbRel;
      var seq = ++heroLoadSeq;
      return loadSkinnedTemplate(url).then(function (tpl) {
        if (destroyed || seq !== heroLoadSeq) return player.gpuEntry;
        var gpu = ensureSkinnedGpu(url, tpl);
        player.gpuEntry = gpu;
        player.poseRig = createPoseRig(tpl);
        return gpu;
      });
    }

    var relicsReady = Promise.all(level.shrines.map(function (sh) {
      var rUrl = materialsBase + sh.glbRel;
      return loadStaticRelic(rUrl).then(function (parsed) {
        if (destroyed) return null;
        sh.gpu = ensureRelicGpu(rUrl, parsed);
        return sh.gpu;
      }).catch(function () { return null; });
    }));

    var readyPromise = Promise.all([sidecarReady, setHero(player.heroId, player.outfitCode), relicsReady]);

    var _warmedPeerHeroes = false;
    // Preload other 3 heroes quietly in background when multiplayer peers are enabled so Tier-1 classmates show mixed heroes
    function warmAllHeroTemplates() {
      if (_warmedPeerHeroes) return;
      _warmedPeerHeroes = true;
      HERO_ROSTER.forEach(function (h) {
        var u = materialsBase + h.glbRel;
        loadSkinnedTemplate(u).then(function (tpl) {
          if (!destroyed) ensureSkinnedGpu(u, tpl);
        }).catch(function () {});
      });
    }

    function setPeerSimulationCount(count) {
      var n = Math.max(0, Math.min(30, count | 0));
      peers = [];
      if (n > 0) warmAllHeroTemplates();
      for (var i = 0; i < n; i++) {
        var hSpec = HERO_ROSTER[i % HERO_ROSTER.length];
        var wpIdx = (i * 2) % level.platforms.length;
        var pPlat = level.platforms[wpIdx];
        peers.push({
          uid: 'sim_peer_' + (i + 1),
          name: PEER_NAMES[i % PEER_NAMES.length].trim(),
          heroId: hSpec.id,
          outfitCode: BEE_OUTFITS[i % BEE_OUTFITS.length].code,
          x: pPlat.cx + Math.cos(i * 1.7) * (pPlat.rad * 0.45),
          y: pPlat.topY,
          z: pPlat.cz + Math.sin(i * 1.7) * (pPlat.rad * 0.45),
          yaw: Math.PI * 0.5,
          phase: i * 0.83,
          wpIdx: wpIdx,
          score: 120 + (i * 35) % 360,
          action: 'walk',
          distSq: 9999,
          tier: 2,
          screenX: -999,
          screenY: -999,
          screenVis: false
        });
      }
    }

    // Pose evaluation helper (works for both Player @ 60Hz and Tier-1 Shared-VBO Peers @ 30Hz!)
    function mulRigCharEuler(rig, bname, rxChar, ryChar, rzChar) {
      var nd = rig.nodeByName[bname];
      if (!nd) return;
      quatFromEulerXYZ(_qDelta, rxChar, ryChar, rzChar);
      var wq = nd.restWorldQ;
      _qInvW[0] = -wq[0]; _qInvW[1] = -wq[1]; _qInvW[2] = -wq[2]; _qInvW[3] = wq[3];
      quatMul(_qConj, _qInvW, _qDelta);
      quatMul(_qDelta, _qConj, wq);
      quatMul(_qOut, nd.curQ, _qDelta);
      nd.curQ.set(_qOut);
    }

    function mulRigLocalEuler(rig, bname, rx, ry, rz) {
      var nd = rig.nodeByName[bname];
      if (!nd) return;
      quatFromEulerXYZ(_qDelta, rx, ry, rz);
      quatMul(_qOut, nd.curQ, _qDelta);
      nd.curQ.set(_qOut);
    }

    function applyEmbeddedClip(rig, clip, t, weight) {
      if (!clip) return;
      var localT = clip.duration > 0 ? (t % clip.duration) : 0;
      for (var i = 0; i < clip.tracks.length; i++) {
        var tr = clip.tracks[i];
        var nd = rig.nodes[tr.nodeIdx];
        if (!nd) continue;
        if (tr.path === 'translation') {
          sampleTrackZeroGC(tr, localT, weight === 1 ? nd.curT : _vTmp);
          if (weight < 1) vec3Lerp(nd.curT, nd.curT, _vTmp, weight);
        } else if (tr.path === 'rotation') {
          sampleTrackZeroGC(tr, localT, weight === 1 ? nd.curQ : _qOut);
          if (weight < 1) quatSlerp(nd.curQ, nd.curQ, _qOut, weight);
        } else if (tr.path === 'scale') {
          sampleTrackZeroGC(tr, localT, weight === 1 ? nd.curS : _vTmp);
          if (weight < 1) vec3Lerp(nd.curS, nd.curS, _vTmp, weight);
        }
      }
    }

    // Q267 = A: Apply sidecar character-space quaternion delta clip (`hero_sprint`, `hero_jump_launch`, `hero_wing_glide`, `hero_chest_cast`)
    function applySidecarCharClip(rig, clipName, t, blendWeight) {
      if (!sidecarClips || !sidecarClips[clipName] || blendWeight <= 0.001) return;
      var sc = sidecarClips[clipName];
      var localT = sc.loop ? (t % sc.duration) : Math.min(sc.duration, t);
      for (var i = 0; i < sc.tracks.length; i++) {
        var tr = sc.tracks[i];
        var nd = rig.nodeByName[tr.bone];
        if (!nd) continue;
        sampleTrackZeroGC(tr, localT, _qDelta);
        if (blendWeight < 0.999) {
          _qTmpA[0] = 0; _qTmpA[1] = 0; _qTmpA[2] = 0; _qTmpA[3] = 1;
          quatSlerp(_qDelta, _qTmpA, _qDelta, blendWeight);
        }
        var wq = nd.restWorldQ;
        _qInvW[0] = -wq[0]; _qInvW[1] = -wq[1]; _qInvW[2] = -wq[2]; _qInvW[3] = wq[3];
        quatMul(_qConj, _qInvW, _qDelta);
        quatMul(_qDelta, _qConj, wq);
        quatMul(_qOut, nd.curQ, _qDelta);
        nd.curQ.set(_qOut);
      }
    }

    function evaluateCharacterRig(rig, modelKind, animState, tClock) {
      var tpl = rig.tpl;
      for (var ni = 0; ni < rig.nodes.length; ni++) {
        var n0 = rig.nodes[ni];
        n0.curT.set(n0.restT); n0.curQ.set(n0.restQ); n0.curS.set(n0.restS);
      }
      var curClipObj = tpl.clips[animState.curClip] || tpl.clips.standing_relax;
      if (animState.blendAlpha < 1.0 && tpl.clips[animState.prevClip]) {
        var s = animState.blendAlpha;
        var eff = s * s * (3.0 - 2.0 * s);
        applyEmbeddedClip(rig, tpl.clips[animState.prevClip], animState.prevClipTime, 1.0);
        applyEmbeddedClip(rig, curClipObj, animState.clipTime, eff);
      } else {
        applyEmbeddedClip(rig, curClipObj, animState.clipTime, 1.0);
      }

      // Ong Pha Lê wide-hood arm clearance guard (preserve 0.0 mm hood clipping!)
      if (modelKind === 0) {
        var gAmt = animState.curClip === 'victory_celebration' ? 0.42 : 0.30;
        var guardBones = [
          ['mixamorig:LeftShoulder', 0.52], ['mixamorig:RightShoulder', 0.52],
          ['mixamorig:LeftArm', gAmt], ['mixamorig:RightArm', gAmt]
        ];
        for (var gi = 0; gi < guardBones.length; gi++) {
          var gnd = rig.nodeByName[guardBones[gi][0]];
          if (gnd) quatSlerp(gnd.curQ, gnd.curQ, gnd.restQ, guardBones[gi][1]);
        }
      }

      // Overlay Q267=A Sidecar + Real-Time 60 FPS Motion Bricks!
      if (animState.gliding) {
        // Blend legs/arms smoothly toward aerial wing-glide posture
        var airLimbs = ['mixamorig:LeftUpLeg', 'mixamorig:RightUpLeg', 'mixamorig:LeftLeg', 'mixamorig:RightLeg', 'mixamorig:LeftArm', 'mixamorig:RightArm'];
        for (var ai = 0; ai < airLimbs.length; ai++) {
          var and0 = rig.nodeByName[airLimbs[ai]];
          if (and0) quatSlerp(and0.curQ, and0.curQ, and0.restQ, 0.78);
        }
        applySidecarCharClip(rig, 'hero_wing_glide', tClock, 0.92);
      } else if (!animState.onGround) {
        var jLimbs = ['mixamorig:LeftUpLeg', 'mixamorig:RightUpLeg', 'mixamorig:LeftLeg', 'mixamorig:RightLeg'];
        for (var ji = 0; ji < jLimbs.length; ji++) {
          var jnd = rig.nodeByName[jLimbs[ji]];
          if (jnd) quatSlerp(jnd.curQ, jnd.curQ, jnd.restQ, 0.72);
        }
        applySidecarCharClip(rig, 'hero_jump_launch', animState.airTime || 0.25, 0.88);
      } else if (animState.sprinting && animState.speedRatio > 0.55) {
        applySidecarCharClip(rig, 'hero_sprint', tClock * 1.15, 0.36);
        mulRigCharEuler(rig, 'mixamorig:Spine1', 0, 0, -0.12 * animState.speedRatio);
      } else if (animState.speedRatio < 0.08) {
        // Subtle 4-vertebra human breathing wave at rest
        var br = Math.sin(tClock * 2.1);
        mulRigCharEuler(rig, 'mixamorig:Spine1', 0, 0, br * 0.014);
        mulRigCharEuler(rig, 'mixamorig:Head', Math.sin(tClock * 1.1) * 0.016, 0, -br * 0.012);
      }

      if (animState.castTimer > 0) {
        var castProgress = 1.0 - Math.min(1.0, animState.castTimer / 0.70);
        applySidecarCharClip(rig, 'hero_chest_cast', castProgress * 0.70, 0.95);
      }

      // Dedicated 4-Bone Articulated Crystal Wing Flutter (20 Hz when gliding, 14 Hz victory, 8.5 Hz running, 2.4 Hz idle)
      var wHz = animState.gliding ? 20.0 : (!animState.onGround ? 14.0 : (animState.victoryTimer > 0 ? 15.0 : (animState.speedRatio > 0.1 ? 8.5 : 2.4)));
      var wAmp = animState.gliding ? 0.46 : (!animState.onGround ? 0.34 : (animState.victoryTimer > 0 ? 0.36 : (animState.speedRatio > 0.1 ? 0.22 : 0.09)));
      var flapU = Math.sin(tClock * wHz * 1.38) * wAmp;
      var flapL = Math.sin(tClock * wHz * 1.38 - 0.65) * (wAmp * 0.82);
      if (modelKind === 1) {
        mulRigLocalEuler(rig, 'GobitaWing_L', flapU * 0.16, 0, -flapU);
        mulRigLocalEuler(rig, 'GobitaWing_R', flapU * 0.16, 0, flapU);
        mulRigLocalEuler(rig, 'GobitaWingSub_L', flapL * 0.12, 0, -flapL);
        mulRigLocalEuler(rig, 'GobitaWingSub_R', flapL * 0.12, 0, flapL);
      } else {
        mulRigLocalEuler(rig, 'GobitaWing_L', 0, -flapU, flapU * 0.25);
        mulRigLocalEuler(rig, 'GobitaWing_R', 0, flapU, -flapU * 0.25);
        mulRigLocalEuler(rig, 'GobitaWingSub_L', 0, -flapL, flapL * 0.18);
        mulRigLocalEuler(rig, 'GobitaWingSub_R', 0, flapL, -flapL * 0.18);
      }

      // Compute world matrices & 70x3 skinning rows
      for (var ti = 0; ti < tpl.topoOrder.length; ti++) {
        var nd2 = rig.nodes[tpl.topoOrder[ti]];
        mat4FromTRS(nd2.localMat, nd2.curT[0], nd2.curT[1], nd2.curT[2], nd2.curQ, nd2.curS[0], nd2.curS[1], nd2.curS[2]);
        if (nd2.parent >= 0) mat4Mul(nd2.worldMat, rig.nodes[nd2.parent].worldMat, nd2.localMat);
        else nd2.worldMat.set(nd2.localMat);
      }
      var jCount = Math.min(MAX_JOINTS, tpl.joints.length);
      var outRows = rig.jointRows;
      for (var j = 0; j < jCount; j++) {
        var jNode = rig.nodes[tpl.joints[j]];
        mat4Mul(tmpMatA, jNode.worldMat, tpl.ibms[j]);
        var rOff = j * 12;
        outRows[rOff + 0] = tmpMatA[0]; outRows[rOff + 1] = tmpMatA[4]; outRows[rOff + 2] = tmpMatA[8];  outRows[rOff + 3] = tmpMatA[12];
        outRows[rOff + 4] = tmpMatA[1]; outRows[rOff + 5] = tmpMatA[5]; outRows[rOff + 6] = tmpMatA[9];  outRows[rOff + 7] = tmpMatA[13];
        outRows[rOff + 8] = tmpMatA[2]; outRows[rOff + 9] = tmpMatA[6]; outRows[rOff + 10] = tmpMatA[10]; outRows[rOff + 11] = tmpMatA[14];
      }
    }

    function switchPlayerClip(name) {
      if (!player.poseRig || !player.poseRig.tpl.clips[name] || player.curClip === name) return;
      player.prevClip = player.curClip;
      player.prevClipTime = player.clipTime;
      player.curClip = name;
      player.clipTime = 0.0;
      player.blendAlpha = 0.0;
    }

    // ── Forgiving Physics, Capsule-Cylinder Island Collision & Gameplay Update ──
    function findPlatformBelow(px, py, pz, radiusPad) {
      var best = null;
      for (var i = 0; i < level.platforms.length; i++) {
        var p = level.platforms[i];
        var d = Math.hypot(px - p.cx, pz - p.cz);
        if (d <= p.rad + radiusPad && py >= p.topY - 0.55) {
          if (!best || p.topY > best.topY) best = p;
        }
      }
      return best;
    }

    function updatePhysics(dt) {
      clock += dt;
      if (player.jumpBuffer > 0) player.jumpBuffer = Math.max(0, player.jumpBuffer - dt);
      if (player.castTimer > 0) player.castTimer = Math.max(0, player.castTimer - dt);
      if (player.victoryTimer > 0) player.victoryTimer = Math.max(0, player.victoryTimer - dt);

      // 1. Gather normalized movement vector (Keyboard + Mobile Virtual Thumbstick + Click-to-Move)
      var ux = 0.0, uz = 0.0;
      if (!input.modalOpen) {
        var kx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
        var kz = (input.down ? 1 : 0) - (input.up ? 1 : 0);
        ux = Math.abs(input.stickX) > Math.abs(kx) ? input.stickX : kx;
        uz = Math.abs(input.stickZ) > Math.abs(kz) ? input.stickZ : kz;
        if (Math.abs(ux) > 0.05 || Math.abs(uz) > 0.05) {
          player.moveTarget = null;
        } else if (player.moveTarget) {
          var dxT = player.moveTarget.x - player.x, dzT = player.moveTarget.z - player.z;
          var distT = Math.hypot(dxT, dzT);
          if (distT < 0.25) {
            player.moveTarget = null;
          } else {
            // Convert world direction back into camera-relative input
            var cY = Math.cos(camera.yaw), sY = Math.sin(camera.yaw);
            var wxN = dxT / distT, wzN = dzT / distT;
            ux = wxN * cY - wzN * sY;
            uz = wxN * sY + wzN * cY;
          }
        }
      }
      var uLen = Math.hypot(ux, uz);
      if (uLen > 1.0) { ux /= uLen; uz /= uLen; uLen = 1.0; }

      player.sprinting = !!(input.sprint && uLen > 0.15);
      var baseSpeed = player.sprinting ? 5.6 : 3.9;
      if (player.gliding) baseSpeed *= 1.24;

      var cosCam = Math.cos(camera.yaw), sinCam = Math.sin(camera.yaw);
      var wishVx = (ux * cosCam + uz * sinCam) * baseSpeed;
      var wishVz = (-ux * sinCam + uz * cosCam) * baseSpeed;

      var accel = player.onGround ? 18.0 : 9.5;
      player.vx += (wishVx - player.vx) * Math.min(1, dt * accel);
      player.vz += (wishVz - player.vz) * Math.min(1, dt * accel);

      // Smooth shortest-angle yaw rotation (+X local is character front -> atan2(-vz, vx)!)
      var horizSpeed = Math.hypot(player.vx, player.vz);
      if (uLen > 0.06 && horizSpeed > 0.18) {
        var targetYaw = Math.atan2(-wishVz, wishVx);
        var yawDiff = ((targetYaw - player.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
        player.yaw += yawDiff * Math.min(1, dt * 13.5);
        player.bankRoll += (Math.max(-0.18, Math.min(0.18, -yawDiff * 0.22)) - player.bankRoll) * Math.min(1, dt * 10.0);
      } else {
        player.bankRoll += (0 - player.bankRoll) * Math.min(1, dt * 10.0);
      }

      // 2. Coyote Time, Jump Launch & Crystal Wing-Glide!
      if (input.jumpPressed && !input.modalOpen) {
        player.jumpBuffer = 0.14;
        input.jumpPressed = false;
      }
      if (player.onGround) {
        player.coyoteTimer = 0.18;
        player.gliding = false;
        player.airTime = 0.0;
        player.wingEnergy = Math.min(100.0, player.wingEnergy + dt * 38.0);
      } else {
        player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
        player.airTime = (player.airTime || 0) + dt;
      }

      if (player.jumpBuffer > 0 && player.coyoteTimer > 0) {
        player.vy = 6.75;
        player.onGround = false;
        player.coyoteTimer = 0;
        player.jumpBuffer = 0;
        playGameSfx('jump');
      } else if (!player.onGround && input.jumpHeld && player.vy < 0.8 && player.wingEnergy > 2.0 && !input.modalOpen) {
        player.gliding = true;
        player.wingEnergy = Math.max(0, player.wingEnergy - dt * 18.0);
      } else {
        player.gliding = false;
      }

      // Wind Updraft Pad after Shrine #3 launches hero gracefully up toward Summit Island!
      var curPlatCheck = findPlatformBelow(player.x, player.y + 0.2, player.z, 0.15);
      if (curPlatCheck && curPlatCheck.isUpdraft) {
        var updraftBoost = level.shrines[2].solved ? 9.4 : 7.6;
        if (player.y < curPlatCheck.topY + 1.6) {
          player.vy = Math.max(player.vy, updraftBoost);
          player.onGround = false;
          player.gliding = true;
        }
      }

      var gravity = 16.4;
      player.vy -= gravity * dt;
      if (player.gliding && player.vy < -1.22) {
        player.vy = -1.22;
      }

      var prevY = player.y;
      player.x += player.vx * dt;
      player.z += player.vz * dt;
      player.y += player.vy * dt;

      // 3. Forgiving Capsule-Cylinder Island Landing & Low-Stair Auto-Step-Up (r = 0.24 m, stepUp <= 0.26 m)
      var landedPlat = null;
      for (var pi = 0; pi < level.platforms.length; pi++) {
        var pl = level.platforms[pi];
        var dHoriz = Math.hypot(player.x - pl.cx, player.z - pl.cz);
        if (dHoriz <= pl.rad + 0.24) {
          if (prevY >= pl.topY - 0.26 && player.y <= pl.topY + 0.08 && player.vy <= 0.25) {
            if (!landedPlat || pl.topY > landedPlat.topY) landedPlat = pl;
          }
        }
      }
      if (landedPlat) {
        if (!player.onGround && player.vy < -2.2) {
          player.landBounceV = Math.max(-0.55, player.vy * 0.055);
        }
        player.y = landedPlat.topY;
        player.vy = 0;
        player.onGround = true;
        player.groundY = landedPlat.topY;
        if (landedPlat.checkpoint) {
          player.checkpointX = landedPlat.cx;
          player.checkpointY = landedPlat.topY;
          player.checkpointZ = landedPlat.cz + 0.85;
        }
      } else {
        player.onGround = false;
        var shadowPlat = findPlatformBelow(player.x, player.y, player.z, 0.25);
        player.groundY = shadowPlat ? shadowPlat.topY : -6.0;
      }

      // Soft Rescue on fall (0 points lost!)
      if (player.y < -3.2) {
        player.x = player.checkpointX;
        player.y = player.checkpointY + 0.45;
        player.z = player.checkpointZ;
        player.vx = 0; player.vy = 0; player.vz = 0;
        player.wingEnergy = 100.0;
        if (typeof options.onEvent === 'function') {
          options.onEvent({ type: 'checkpoint_rescue' });
        }
      }

      // Landing spring
      player.landBounceV += (-player.landBounce * 210) * dt;
      player.landBounceV *= Math.exp(-12 * dt);
      player.landBounce += player.landBounceV * dt;

      // 4. Magnetic Starlight Gem Collection (radius = 0.88 m)
      for (var gi = 0; gi < level.gems.length; gi++) {
        var gm = level.gems[gi];
        if (gm.collected) continue;
        var dg = Math.hypot(player.x - gm.x, player.y + 0.45 - gm.y, player.z - gm.z);
        if (dg <= 0.92) {
          gm.collected = true;
          player.gemsCollected++;
          player.score += 15;
          player.wingEnergy = Math.min(100.0, player.wingEnergy + 25.0);
          playGameSfx('gem');
          if (typeof options.onEvent === 'function') {
            options.onEvent({ type: 'gem_collected', gemsCollected: player.gemsCollected, totalGems: level.gems.length, score: player.score });
          }
        }
      }

      // 5. Proximity Detection to 4 3D AI Relic Shrines + Lid Animation
      var nearIdx = -1, nearDist = 999;
      for (var si = 0; si < level.shrines.length; si++) {
        var sh = level.shrines[si];
        var shPlat = level.platforms.find(function (p) { return p.id === sh.platId; });
        var shY = shPlat ? shPlat.topY : 0;
        sh.worldY = shY;
        sh.lidAngle += (sh.targetLid - sh.lidAngle) * Math.min(1, dt * 6.5);
        if (sh.burstTimer > 0) sh.burstTimer = Math.max(0, sh.burstTimer - dt);
        var dSh = Math.hypot(player.x - sh.x, player.z - sh.z);
        if (dSh <= 1.85 && Math.abs(player.y - shY) <= 1.25 && dSh < nearDist) {
          nearDist = dSh;
          nearIdx = si;
        }
      }
      if (nearIdx !== player.activeShrineIdx) {
        player.activeShrineIdx = nearIdx;
        if (typeof options.onEvent === 'function') {
          options.onEvent({ type: 'shrine_proximity', shrineIdx: nearIdx, shrine: nearIdx >= 0 ? level.shrines[nearIdx] : null });
        }
      }

      // 6. Base Animation Selection & Smooth Cross-Fade
      var speedRatio = Math.min(1.25, horizSpeed / 3.9);
      player.speedRatio = speedRatio;
      var desiredClip = 'standing_relax';
      if (player.victoryTimer > 0) {
        desiredClip = 'victory_celebration';
      } else if (speedRatio > 0.10 && player.onGround) {
        desiredClip = 'walk';
      }
      switchPlayerClip(desiredClip);
      var clipRate = (desiredClip === 'walk') ? Math.max(0.75, speedRatio * (player.sprinting ? 1.48 : 1.12)) : 1.0;
      player.clipTime += dt * clipRate;
      player.prevClipTime += dt;
      if (player.blendAlpha < 1.0) player.blendAlpha = Math.min(1.0, player.blendAlpha + dt / 0.28);

      // 7. Update Simulated Multiplayer Peers & 3-Tier Distance Sorting (Q268 = A)
      tierCounts.tier0 = 1;
      tierCounts.tier1 = 0;
      tierCounts.tier2 = 0;
      if (peers.length > 0) {
        for (var k = 0; k < peers.length; k++) {
          var pr = peers[k];
          if (pr.uid.indexOf('sim_peer_') === 0) {
            var targetWp = level.platforms[(pr.wpIdx + 1) % level.platforms.length];
            var pdx = targetWp.cx - pr.x, pdz = targetWp.cz - pr.z;
            var pd = Math.hypot(pdx, pdz);
            if (pd < 0.75) {
              pr.wpIdx = (pr.wpIdx + 1) % level.platforms.length;
            } else {
              var pSpd = 2.55 + (k % 3) * 0.45;
              pr.x += (pdx / pd) * pSpd * dt;
              pr.z += (pdz / pd) * pSpd * dt;
              pr.yaw = Math.atan2(-(pdz / pd), pdx / pd);
              var pGround = findPlatformBelow(pr.x, pr.y + 1.0, pr.z, 0.4);
              var destY = pGround ? pGround.topY : (targetWp.topY + Math.abs(Math.sin(clock * 2.4 + pr.phase)) * 0.55);
              pr.y += (destY - pr.y) * Math.min(1, dt * 6.0);
              pr.gliding = !pGround;
            }
          }
          var ddx = pr.x - player.x, ddz = pr.z - player.z;
          pr.distSq = ddx * ddx + ddz * ddz;
        }
        peers.sort(function (a, b) { return a.distSq - b.distSq; });
        for (var m = 0; m < peers.length; m++) {
          if (m < maxTier1FullPeers) {
            peers[m].tier = 1;
            tierCounts.tier1++;
          } else {
            peers[m].tier = 2;
            tierCounts.tier2++;
          }
        }
      }

      // 8. Throttled 6 Hz Firebase `arena/$uid` Packet Callback (`<= 8 Hz` contract)
      arenaBroadcastAccum += dt;
      if (arenaBroadcastAccum >= 0.165) {
        arenaBroadcastAccum = 0.0;
        if (typeof options.onArenaBroadcast === 'function') {
          var heroMeta = getHeroSpec(player.heroId);
          options.onArenaBroadcast({
            x: Math.round(player.x * 100) / 100,
            y: Math.round(player.y * 100) / 100,
            z: Math.round(player.z * 100) / 100,
            yaw: Math.round(player.yaw * 100) / 100,
            ch3d: heroMeta.code === 'BEE-OUTFIT-01' ? player.outfitCode : heroMeta.code,
            a: player.gliding ? 'glide' : (!player.onGround ? 'jump' : (player.sprinting ? 'sprint' : (speedRatio > 0.1 ? 'walk' : 'idle'))),
            sc: player.score,
            ok: player.shrinesSolved,
            pr: player.shrinesSolved + '/4'
          });
        }
      }
    }

    // ── Single-Context WebGL 1.0 Scene Renderer ──
    var maxVertexAttribs = gl.getParameter(gl.MAX_VERTEX_ATTRIBS) || 16;
    function disableAllExtraAttribs() {
      for (var ai = 0; ai < maxVertexAttribs; ai++) {
        gl.disableVertexAttribArray(ai);
      }
    }

    function bindFloatAttrib(buf, loc, size) {
      if (loc == null || loc < 0 || !buf) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    }

    function drawProcMesh(mesh, modelMatrix, alpha, isShadow, camPosArr) {
      if (!mesh) return;
      if (uProp.uModelMat) gl.uniformMatrix4fv(uProp.uModelMat, false, modelMatrix);
      if (uProp.uAlpha) gl.uniform1f(uProp.uAlpha, alpha);
      if (uProp.uShadowMode) gl.uniform1f(uProp.uShadowMode, isShadow ? 1.0 : 0.0);
      if (uProp.uCamPos) gl.uniform3fv(uProp.uCamPos, camPosArr);
      bindFloatAttrib(mesh.pb, uProp.aPos, 3);
      bindFloatAttrib(mesh.nb, uProp.aNorm, 3);
      bindFloatAttrib(mesh.cb, uProp.aCol, 3);
      bindFloatAttrib(mesh.mb, uProp.aMat, 3);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.ib);
      gl.drawElements(gl.TRIANGLES, mesh.count, mesh.idxType, 0);
      activeTriangles += Math.round(mesh.count / 3);
    }

    function drawSkinnedHero(gpu, rig, modelKind, outfitCode, worldX, worldY, worldZ, yaw, roll, bounceY, camPosArr) {
      if (!gpu || !rig) return;
      var squash = Math.max(-0.07, Math.min(0.07, -bounceY * 1.3));
      quatFromEulerXYZ(rootQuat, 0, yaw, roll);
      mat4FromTRS(rootMat, worldX, worldY + bounceY, worldZ, rootQuat, 1 + squash * 0.45, 1 - squash, 1 + squash * 0.45);

      var outfitMeta = modelKind === 0 ? getOutfitSpec(outfitCode) : getHeroSpec(player.heroId);
      var frontFacing = (rootMat[0] * (camPosArr[0] - worldX) + rootMat[2] * (camPosArr[2] - worldZ)) >= 0;

      function bindSkin() {
        disableAllExtraAttribs();
        gl.useProgram(progSkin);
        if (uSkin.uViewProj) gl.uniformMatrix4fv(uSkin.uViewProj, false, viewProjMat);
        if (uSkin.uRootMat) gl.uniformMatrix4fv(uSkin.uRootMat, false, rootMat);
        if (uSkin.uJointRows) gl.uniform4fv(uSkin.uJointRows, rig.jointRows);
        if (uSkin.uCamPos) gl.uniform3fv(uSkin.uCamPos, camPosArr);
        if (uSkin.uTint) gl.uniform3fv(uSkin.uTint, outfitMeta.tint || [1, 1, 1]);
        if (uSkin.uCoatBoost) gl.uniform1f(uSkin.uCoatBoost, outfitMeta.coatBoost || 0.06);
        if (uSkin.uModelKind) gl.uniform1i(uSkin.uModelKind, modelKind);

        if (uSkin.uAlbedo) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, gpu.texAlbedo); gl.uniform1i(uSkin.uAlbedo, 0); }
        if (uSkin.uOrm) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, gpu.texOrm); gl.uniform1i(uSkin.uOrm, 1); }
        if (uSkin.uNormal) {
          gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, gpu.texNormal); gl.uniform1i(uSkin.uNormal, 2);
        }
        bindFloatAttrib(gpu.pb, uSkin.aPos, 3);
        bindFloatAttrib(gpu.nb, uSkin.aNorm, 3);
        bindFloatAttrib(gpu.ub, uSkin.aUv, 2);
        bindFloatAttrib(gpu.jb, uSkin.aJoints, 4);
        bindFloatAttrib(gpu.wb, uSkin.aWeights, 4);
        bindFloatAttrib(gpu.zb, uSkin.aZone, 4);
      }

      function passBody() {
        bindSkin();
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gpu.ibBody);
        gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);
        gl.colorMask(false, false, false, false); gl.depthMask(true); gl.depthFunc(gl.LESS); gl.disable(gl.BLEND);
        gl.uniform1i(uSkin.uPass, 1);
        gl.drawElements(gl.TRIANGLES, gpu.bodyIndexCount, gpu.partIndexType, 0);

        gl.colorMask(true, true, true, true); gl.depthMask(modelKind === 1); gl.depthFunc(gl.LEQUAL);
        if (modelKind === 0) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); }
        else { gl.disable(gl.BLEND); }
        gl.uniform1i(uSkin.uPass, 2);
        gl.drawElements(gl.TRIANGLES, gpu.bodyIndexCount, gpu.partIndexType, 0);
        activeTriangles += Math.round(gpu.bodyIndexCount / 3);
      }

      function passWings() {
        if (!gpu.wingIndexCount) return;
        bindSkin();
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gpu.ibWing);
        gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);
        gl.colorMask(false, false, false, false); gl.depthMask(true); gl.depthFunc(gl.LESS); gl.disable(gl.BLEND);
        gl.uniform1i(uSkin.uPass, 1);
        gl.drawElements(gl.TRIANGLES, gpu.wingIndexCount, gpu.partIndexType, 0);

        gl.colorMask(true, true, true, true); gl.depthMask(false); gl.depthFunc(gl.LEQUAL);
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.uniform1i(uSkin.uPass, 3);
        gl.drawElements(gl.TRIANGLES, gpu.wingIndexCount, gpu.partIndexType, 0);
        activeTriangles += Math.round(gpu.wingIndexCount / 3);
      }

      function passOutfits() {
        if (modelKind !== 0) return;
        var parts = outfitPacks[outfitCode] || [];
        if (!parts.length) return;
        disableAllExtraAttribs();
        gl.colorMask(true, true, true, true); gl.depthMask(true); gl.depthFunc(gl.LESS);
        gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
        gl.useProgram(progProp);
        gl.uniformMatrix4fv(uProp.uViewProj, false, viewProjMat);
        for (var pi = 0; pi < parts.length; pi++) {
          var pt = parts[pi];
          var pMat = rootMat;
          if (pt.socket !== '__WORLD__' && rig.nodeByName[pt.socket] && gpu.tpl.invRestWorld[pt.socket]) {
            mat4Mul(tmpMatA, rig.nodeByName[pt.socket].worldMat, gpu.tpl.invRestWorld[pt.socket]);
            if (pt.animTag === 'orbit_saturn') {
              quatFromEulerXYZ(rootQuat, 0, clock * 1.4, 0);
              mat4FromTRS(tmpMatB, 0, Math.sin(clock * 2.2) * 0.012, 0, rootQuat, 1, 1, 1);
              mat4Mul(tmpMatA, tmpMatA, tmpMatB);
            }
            mat4Mul(tmpMatB, rootMat, tmpMatA);
            pMat = tmpMatB;
          }
          drawProcMesh(pt, pMat, 1.0, false, camPosArr);
        }
      }

      if (frontFacing) { passWings(); passBody(); passOutfits(); }
      else { passBody(); passOutfits(); passWings(); }

      gl.colorMask(true, true, true, true);
      gl.depthMask(true);
      gl.depthFunc(gl.LESS);
      gl.disable(gl.BLEND);
      gl.disable(gl.CULL_FACE);
    }

    function projectWorldToScreen(wx, wy, wz, cw, ch, outObj) {
      var m = viewProjMat;
      var cx = m[0] * wx + m[4] * wy + m[8] * wz + m[12];
      var cy = m[1] * wx + m[5] * wy + m[9] * wz + m[13];
      var cw4 = m[3] * wx + m[7] * wy + m[11] * wz + m[15];
      if (cw4 <= 0.1) { outObj.screenVis = false; return; }
      var ndcX = cx / cw4, ndcY = cy / cw4;
      outObj.screenVis = ndcX >= -1.05 && ndcX <= 1.05 && ndcY >= -1.05 && ndcY <= 1.05;
      outObj.screenX = (ndcX * 0.5 + 0.5) * cw;
      outObj.screenY = (0.5 - ndcY * 0.5) * ch;
    }

    function renderScene(dt) {
      frameCounter++;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var cssW = canvas.clientWidth || 960;
      var cssH = canvas.clientHeight || 560;
      var targetW = Math.max(2, Math.round(cssW * dpr));
      var targetH = Math.max(2, Math.round(cssH * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      activeTriangles = 0;
      gl.viewport(0, 0, targetW, targetH);
      // Warm Sunlit Gobita Atelier Sand-Sky Background (#EADFD1) for crisp island separation
      gl.clearColor(0.918, 0.875, 0.820, 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LESS);
      gl.depthMask(true);

      // Camera Update (Smooth 3rd-Person Follow or Teacher Arena Overview Fly-Cam)
      var wantTx, wantTy, wantTz, wantEx, wantEy, wantEz;
      if (camera.mode === 'flycam') {
        wantTx = 1.6; wantTy = 1.1; wantTz = -15.2;
        wantEx = 1.6 + Math.sin(clock * 0.16) * 16.5;
        wantEy = 13.5;
        wantEz = -15.2 + Math.cos(clock * 0.16) * 20.5;
      } else {
        wantTx = player.x;
        wantTy = player.y + 0.68;
        wantTz = player.z;
        var horizD = camera.dist * Math.cos(camera.pitch);
        wantEx = wantTx + Math.sin(camera.yaw) * horizD;
        wantEy = wantTy + camera.dist * Math.sin(camera.pitch);
        wantEz = wantTz + Math.cos(camera.yaw) * horizD;
      }
      var camLerp = Math.min(1, dt * 10.0);
      camera.curTarget[0] += (wantTx - camera.curTarget[0]) * camLerp;
      camera.curTarget[1] += (wantTy - camera.curTarget[1]) * camLerp;
      camera.curTarget[2] += (wantTz - camera.curTarget[2]) * camLerp;
      camera.curEye[0] += (wantEx - camera.curEye[0]) * camLerp;
      camera.curEye[1] += (wantEy - camera.curEye[1]) * camLerp;
      camera.curEye[2] += (wantEz - camera.curEye[2]) * camLerp;

      mat4Perspective(projMat, 42 * Math.PI / 180, targetW / Math.max(1, targetH), 0.15, 95.0);
      mat4LookAt(viewMat, camera.curEye[0], camera.curEye[1], camera.curEye[2], camera.curTarget[0], camera.curTarget[1], camera.curTarget[2]);
      mat4Mul(viewProjMat, projMat, viewMat);

      // 1. Draw Sunlit Sky-Archipelago Islands & Rotating Starlight Gems
      disableAllExtraAttribs();
      gl.useProgram(progProp);
      gl.uniformMatrix4fv(uProp.uViewProj, false, viewProjMat);
      gl.disable(gl.BLEND);
      gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);

      quatFromEulerXYZ(rootQuat, 0, 0, 0);
      mat4FromTRS(tmpMatA, 0, 0, 0, rootQuat, 1, 1, 1);
      drawProcMesh(staticGpu.world, tmpMatA, 1.0, false, camera.curEye);

      // Draw uncollected 3D Starlight Gems + Shrine proximity rings
      gl.disable(gl.CULL_FACE);
      for (var gi = 0; gi < level.gems.length; gi++) {
        var gm = level.gems[gi];
        if (gm.collected) continue;
        var bob = Math.sin(clock * 3.0 + gi * 0.7) * 0.08;
        quatFromEulerXYZ(rootQuat, 0, clock * 2.1 + gi, 0);
        mat4FromTRS(tmpMatA, gm.x, gm.y + bob, gm.z, rootQuat, 1, 1, 1);
        drawProcMesh(staticGpu.gem, tmpMatA, 1.0, false, camera.curEye);
      }

      for (var ri = 0; ri < level.shrines.length; ri++) {
        var shR = level.shrines[ri];
        var pulse = (!shR.solved && player.activeShrineIdx === ri) ? (1.08 + Math.sin(clock * 6.0) * 0.06) : 0.96;
        quatFromEulerXYZ(rootQuat, 0, clock * 0.8, 0);
        mat4FromTRS(tmpMatA, shR.x, (shR.worldY || 0) + 0.015, shR.z, rootQuat, pulse, 1, pulse);
        drawProcMesh(staticGpu.ring, tmpMatA, shR.solved ? 0.45 : 0.95, false, camera.curEye);

        // Celebration bursting 3D Golden Stars when Chest opens!
        if (shR.burstTimer > 0) {
          var bt = 1.0 - (shR.burstTimer / 2.2);
          for (var bs = 0; bs < 12; bs++) {
            var bAng = (bs / 12) * Math.PI * 2 + bt * 2.4;
            var bRad = 0.25 + bt * 1.15;
            var bY = (shR.worldY || 0) + 0.55 + Math.sin(bt * Math.PI) * (0.9 + (bs % 3) * 0.25);
            quatFromEulerXYZ(rootQuat, bt * 4, bAng, 0);
            var bSc = Math.max(0.15, 0.75 * (1.0 - bt * 0.65));
            mat4FromTRS(tmpMatA, shR.x + Math.cos(bAng) * bRad, bY, shR.z + Math.sin(bAng) * bRad, rootQuat, bSc, bSc, bSc);
            drawProcMesh(staticGpu.gem, tmpMatA, 1.0, false, camera.curEye);
          }
        }
      }

      // 2. Draw All 4 Real 3D World Relics (`worlds-3d/*.glb`) with Vertex-Shader Hinged Lid Articulation!
      disableAllExtraAttribs();
      gl.useProgram(progRelic);
      gl.uniformMatrix4fv(uRelic.uViewProj, false, viewProjMat);
      gl.uniform3fv(uRelic.uCamPos, camera.curEye);
      gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);

      for (var si = 0; si < level.shrines.length; si++) {
        var sh = level.shrines[si];
        if (!sh.gpu) continue;
        var rg = sh.gpu;
        var yLift = -(rg.parsed.minY * sh.scale);
        var floatIdle = sh.id === 'crystal_prism' ? Math.sin(clock * 2.2) * 0.08 + 0.08 : 0.0;
        var spinIdle = sh.id === 'crystal_prism' ? clock * 0.65 : 0.0;
        quatFromEulerXYZ(rootQuat, 0, sh.yaw + spinIdle, 0);
        mat4FromTRS(tmpMatA, sh.x, (sh.worldY || 0) + yLift + floatIdle, sh.z, rootQuat, sh.scale, sh.scale, sh.scale);

        if (uRelic.uModelMat) gl.uniformMatrix4fv(uRelic.uModelMat, false, tmpMatA);
        var lz = rg.parsed.lidZone;
        if (uRelic.uLidMode) gl.uniform1f(uRelic.uLidMode, lz.active ? 1.0 : 0.0);
        if (uRelic.uLidAngle) gl.uniform1f(uRelic.uLidAngle, sh.lidAngle);
        lidZoneVec[0] = lz.zMin; lidZoneVec[1] = lz.zMax; lidZoneVec[2] = lz.hx; lidZoneVec[3] = lz.hy;
        if (uRelic.uLidZone) gl.uniform4fv(uRelic.uLidZone, lidZoneVec);
        if (uRelic.uOpenBoost) gl.uniform1f(uRelic.uOpenBoost, sh.solved ? 1.0 : 0.0);

        if (uRelic.uAlbedo) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, rg.texAlbedo); gl.uniform1i(uRelic.uAlbedo, 0); }
        if (uRelic.uOrm) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, rg.texOrm); gl.uniform1i(uRelic.uOrm, 1); }

        bindFloatAttrib(rg.pb, uRelic.aPos, 3);
        bindFloatAttrib(rg.nb, uRelic.aNorm, 3);
        bindFloatAttrib(rg.ub, uRelic.aUv, 2);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, rg.ib);
        gl.drawElements(gl.TRIANGLES, rg.indexCount, rg.indexType, 0);
        activeTriangles += rg.triCount;
      }

      // 3. Draw Soft Ground Contact Shadows (Player + Peers) for Crisp Jump Depth Perception
      disableAllExtraAttribs();
      gl.useProgram(progProp);
      gl.uniformMatrix4fv(uProp.uViewProj, false, viewProjMat);
      gl.disable(gl.CULL_FACE);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);

      if (player.groundY > -5.0) {
        var hAbove = Math.max(0, player.y - player.groundY);
        var shScale = Math.max(0.42, 0.92 - hAbove * 0.16);
        var shAlpha = Math.max(0.10, 0.36 - hAbove * 0.08);
        quatFromEulerXYZ(rootQuat, 0, 0, 0);
        mat4FromTRS(tmpMatA, player.x, player.groundY + 0.016, player.z, rootQuat, shScale, 1, shScale);
        drawProcMesh(staticGpu.shadow, tmpMatA, shAlpha, true, camera.curEye);
      }

      // 4. Draw Tier-2 Multiplayer Classmates (#5..#30) as 3D Faceted Crystal Beacons (< 160 tris each!)
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      for (var p2 = 0; p2 < peers.length; p2++) {
        var pr2 = peers[p2];
        projectWorldToScreen(pr2.x, pr2.y + 1.15, pr2.z, cssW, cssH, pr2);
        if (pr2.tier === 2) {
          var bobP = Math.sin(clock * 3.2 + pr2.phase) * 0.07;
          quatFromEulerXYZ(rootQuat, 0, clock * 1.8 + pr2.phase, 0);
          mat4FromTRS(tmpMatA, pr2.x, pr2.y + bobP, pr2.z, rootQuat, 1, 1, 1);
          drawProcMesh(staticGpu.beacon, tmpMatA, 1.0, false, camera.curEye);
        }
      }

      // 5. Draw Tier-1 Nearest Classmates (<= 4 Peers using Shared GPU VBOs @ 30 Hz pose update!)
      for (var p1 = 0; p1 < peers.length; p1++) {
        var pr1 = peers[p1];
        if (pr1.tier !== 1) continue;
        var pSpec = getHeroSpec(pr1.heroId);
        var pUrl = materialsBase + pSpec.glbRel;
        var pGpu = skinnedGpuCache[pUrl] || player.gpuEntry;
        if (!pGpu) continue;
        var rigKey = pr1.uid + ':' + pUrl;
        if (!peerPoseRigs[rigKey]) peerPoseRigs[rigKey] = createPoseRig(pGpu.tpl);
        var pRig = peerPoseRigs[rigKey];
        // Update Tier-1 peer bone matrices on alternating frames (30 Hz!) to save 50% CPU
        if (((frameCounter + p1) & 1) === 0 || frameCounter <= 2) {
          evaluateCharacterRig(pRig, pSpec.modelKind, {
            curClip: pr1.gliding ? 'standing_relax' : 'walk',
            prevClip: 'walk',
            clipTime: clock * 1.15 + pr1.phase,
            prevClipTime: 0,
            blendAlpha: 1.0,
            onGround: !pr1.gliding,
            gliding: !!pr1.gliding,
            sprinting: false,
            speedRatio: 0.85,
            castTimer: 0,
            victoryTimer: 0
          }, clock + pr1.phase);
        }
        drawSkinnedHero(pGpu, pRig, pSpec.modelKind, pr1.outfitCode, pr1.x, pr1.y, pr1.z, pr1.yaw, 0, 0, camera.curEye);
      }

      // 6. Draw Tier-0 Local Player Hero (Full 52k-tri 69-Bone @ 60 FPS + Bone-Socketed 3D Outfit!)
      if (player.gpuEntry && player.poseRig) {
        var mySpec = getHeroSpec(player.heroId);
        evaluateCharacterRig(player.poseRig, mySpec.modelKind, player, clock);
        drawSkinnedHero(
          player.gpuEntry, player.poseRig, mySpec.modelKind, player.outfitCode,
          player.x, player.y, player.z, player.yaw, player.bankRoll, player.landBounce, camera.curEye
        );
      }
    }

    function tick(nowMs) {
      if (destroyed) return;
      rafId = window.requestAnimationFrame(tick);
      if (paused || document.hidden) {
        lastRafMs = nowMs;
        return;
      }
      if (!lastRafMs) lastRafMs = nowMs;
      var rawDt = (nowMs - lastRafMs) * 0.001;
      lastRafMs = nowMs;
      if (rawDt > 0.001 && rawDt < 0.25) {
        var instFps = 1.0 / rawDt;
        fpsSmooth += (instFps - fpsSmooth) * 0.12;
      }
      var dt = Math.min(0.05, Math.max(0.001, rawDt || 0.016));
      updatePhysics(dt);
      renderScene(dt);
    }

    rafId = window.requestAnimationFrame(tick);

    // ── Public Imperative API (For Prototype HUD, Automated Playwright Tests & Future T-666 App Bridge) ──
    return {
      ready: readyPromise,
      getRoster: function () { return HERO_ROSTER.slice(); },
      getBeeOutfits: function () { return BEE_OUTFITS.slice(); },
      getLevel: function () { return level; },
      setHero: setHero,
      setOutfit: function (outfitCode) {
        player.outfitCode = outfitCode;
        if (player.heroId !== 'ong-pha-le') return setHero('ong-pha-le', outfitCode);
        return Promise.resolve(player.gpuEntry);
      },
      setMuted: function (m) { _sfxMuted = !!m; },
      isMuted: function () { return _sfxMuted; },
      setPaused: function (p) { paused = !!p; },
      setCameraMode: function (mode) {
        camera.mode = mode === 'flycam' ? 'flycam' : 'follow';
        snapCamera();
      },
      setCameraPose: function (yaw, pitch, dist) {
        if (yaw != null) camera.yaw = yaw;
        if (pitch != null) camera.pitch = Math.max(0.10, Math.min(1.05, pitch));
        if (dist != null) camera.dist = Math.max(2.2, Math.min(8.5, dist));
        snapCamera();
      },
      orbitCamera: function (dYaw, dPitch, dDist) {
        camera.yaw += dYaw || 0;
        camera.pitch = Math.max(0.12, Math.min(1.05, camera.pitch + (dPitch || 0)));
        if (dDist) camera.dist = Math.max(2.6, Math.min(8.5, camera.dist + dDist));
      },
      setInputState: function (patch) {
        if (!patch) return;
        Object.keys(patch).forEach(function (k) {
          if (k === 'jumpTrigger' && patch.jumpTrigger) {
            input.jumpPressed = true;
            input.jumpHeld = true;
          } else if (k in input) {
            input[k] = patch[k];
          }
        });
      },
      setClickMoveTarget: function (wx, wz) {
        player.moveTarget = { x: wx, z: wz };
      },
      setPeerSimulationCount: setPeerSimulationCount,
      setExternalPeers: function (peerArray) {
        var list = peerArray || [];
        if (list.length > 0) warmAllHeroTemplates();
        peers = list.map(function (p, idx) {
          var rawCh = String(p.ch3d || 'ong-pha-le');
          var autoOut = p.outfit || (/^BEE-OUTFIT-/.test(rawCh) ? rawCh : 'BEE-OUTFIT-01');
          return {
            uid: p.uid || ('ext_' + idx),
            name: p.n || p.name || ('HV ' + (idx + 1)),
            heroId: rawCh,
            outfitCode: autoOut,
            x: Number(p.x) || 0, y: Number(p.y) || 0, z: Number(p.z) || 0,
            yaw: Number(p.yaw) || 0,
            gliding: p.a === 'glide' || p.a === 'jump',
            score: Number(p.sc) || 0,
            phase: idx * 0.7,
            tier: 2, distSq: 0, screenX: -999, screenY: -999, screenVis: false
          };
        });
      },
      getPeerLabels: function () {
        return peers.map(function (p) {
          return { uid: p.uid, name: p.name, score: p.score, tier: p.tier, x: p.screenX, y: p.screenY, visible: p.screenVis };
        });
      },
      solveShrine: function (shrineIdx, pointsAwarded) {
        var sh = level.shrines[shrineIdx];
        if (!sh) return false;
        player.castTimer = 0.70;
        if (!sh.solved) {
          sh.solved = true;
          sh.targetLid = 0.72; // ~41.2 deg 3D hinged chest opening!
          sh.burstTimer = 2.2;
          player.shrinesSolved++;
          player.score += (pointsAwarded || 100);
          player.wingEnergy = 100.0;
          playGameSfx(sh.isGoal ? 'victory' : 'chest');
          if (sh.isGoal) {
            player.victoryTimer = 6.5;
            switchPlayerClip('victory_celebration');
          }
        }
        return true;
      },
      teleportToShrine: function (shrineIdx) {
        var sh = level.shrines[shrineIdx];
        if (!sh) return;
        var pl = level.platforms.find(function (p) { return p.id === sh.platId; }) || level.platforms[0];
        player.x = sh.x;
        player.y = pl.topY;
        player.z = sh.z + 1.25;
        player.vx = 0; player.vy = 0; player.vz = 0;
        player.yaw = Math.PI * 0.5;
        player.onGround = true;
        player.groundY = pl.topY;
        snapCamera();
      },
      resetRun: function () {
        player.x = 0; player.y = 0; player.z = 1.35;
        player.vx = 0; player.vy = 0; player.vz = 0;
        player.yaw = Math.PI * 0.5;
        player.onGround = true;
        player.groundY = 0;
        player.wingEnergy = 100;
        player.score = 0;
        player.gemsCollected = 0;
        player.shrinesSolved = 0;
        player.victoryTimer = 0;
        player.checkpointX = 0; player.checkpointY = 0; player.checkpointZ = 1.35;
        camera.yaw = 0.0;
        camera.pitch = 0.34;
        camera.dist = 4.35;
        level.gems.forEach(function (g) { g.collected = false; });
        level.shrines.forEach(function (s) { s.solved = false; s.lidAngle = 0; s.targetLid = 0; s.burstTimer = 0; });
        snapCamera();
        if (typeof options.onEvent === 'function') options.onEvent({ type: 'run_reset' });
      },
      stepDeterministic: function (dtSec, steps) {
        var n = steps || 1;
        for (var i = 0; i < n; i++) updatePhysics(dtSec);
        renderScene(dtSec);
      },
      getTelemetry: function () {
        return {
          version: ENGINE_STATS.version,
          contextCreates: ENGINE_STATS.contextCreates,
          contextDestroys: ENGINE_STATS.contextDestroys,
          glbCacheHits: ENGINE_STATS.glbCacheHits,
          glbNetworkFetches: ENGINE_STATS.glbNetworkFetches,
          sidecarLoaded: ENGINE_STATS.sidecarLoaded,
          glError: gl ? gl.getError() : -1,
          fps: Math.round(fpsSmooth * 10) / 10,
          activeTriangles: activeTriangles,
          tiers: { tier0: tierCounts.tier0, tier1: tierCounts.tier1, tier2: tierCounts.tier2 },
          peerCount: peers.length,
          cameraMode: camera.mode,
          player: {
            heroId: player.heroId,
            outfitCode: player.outfitCode,
            x: Math.round(player.x * 1000) / 1000,
            y: Math.round(player.y * 1000) / 1000,
            z: Math.round(player.z * 1000) / 1000,
            vy: Math.round(player.vy * 1000) / 1000,
            yaw: Math.round(player.yaw * 1000) / 1000,
            onGround: player.onGround,
            gliding: player.gliding,
            sprinting: player.sprinting,
            curClip: player.curClip,
            wingEnergy: Math.round(player.wingEnergy),
            score: player.score,
            gemsCollected: player.gemsCollected,
            shrinesSolved: player.shrinesSolved,
            activeShrineIdx: player.activeShrineIdx
          },
          shrines: level.shrines.map(function (s) {
            return { id: s.id, solved: s.solved, lidAngle: Math.round(s.lidAngle * 1000) / 1000 };
          })
        };
      },
      destroy: function () {
        if (destroyed) return;
        destroyed = true;
        if (rafId) window.cancelAnimationFrame(rafId);
        try {
          Object.keys(skinnedGpuCache).forEach(function (k) {
            var g = skinnedGpuCache[k];
            ['pb', 'nb', 'ub', 'jb', 'wb', 'zb', 'ibBody', 'ibWing'].forEach(function (b) { if (g[b]) gl.deleteBuffer(g[b]); });
            if (g.texAlbedo) gl.deleteTexture(g.texAlbedo);
            if (g.texOrm) gl.deleteTexture(g.texOrm);
            if (g.texNormal) gl.deleteTexture(g.texNormal);
          });
          Object.keys(relicGpuCache).forEach(function (k) {
            var r = relicGpuCache[k];
            ['pb', 'nb', 'ub', 'ib'].forEach(function (b) { if (r[b]) gl.deleteBuffer(r[b]); });
            if (r.texAlbedo) gl.deleteTexture(r.texAlbedo);
            if (r.texOrm) gl.deleteTexture(r.texOrm);
          });
          [staticGpu.world, staticGpu.gem, staticGpu.shadow, staticGpu.beacon, staticGpu.ring].forEach(function (m) {
            if (!m) return;
            ['pb', 'nb', 'cb', 'mb', 'ib'].forEach(function (b) { if (m[b]) gl.deleteBuffer(m[b]); });
          });
          Object.keys(outfitPacks).forEach(function (ok) {
            (outfitPacks[ok] || []).forEach(function (m) {
              ['pb', 'nb', 'cb', 'mb', 'ib'].forEach(function (b) { if (m[b]) gl.deleteBuffer(m[b]); });
            });
          });
          if (progSkin) gl.deleteProgram(progSkin);
          if (progProp) gl.deleteProgram(progProp);
          if (progRelic) gl.deleteProgram(progRelic);
          var lose = gl.getExtension('WEBGL_lose_context');
          if (lose) lose.loseContext();
          ENGINE_STATS.contextDestroys++;
        } catch (e) {}
      }
    };
  }

  window.GobitaGame3D = {
    VERSION: ENGINE_STATS.version,
    HERO_ROSTER: HERO_ROSTER,
    BEE_OUTFITS: BEE_OUTFITS,
    getEngineStats: function () { return Object.assign({}, ENGINE_STATS); },
    mountGame: mountGame
  };
})();
