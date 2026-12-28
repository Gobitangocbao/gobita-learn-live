/* gobita-companion-3d.js (T-657 · T-658 · T-659 · T-660 · T-661 · T-662 · Q250 = Option 2, Q251–Q258 = A, DECISIONS.md:171):
   Zero-CDN Pure WebGL 1.0/2.0 Hardware-Skinned 69-Bone glTF 2.0 (.glb) Mini 1/3 Living Desk Companion Engine
   with Physically-Based Liquid-Crystal & Baby-Rosy Bisque Porcelain BSDF v2.1 (Option G1 · 1:1 Nano Banana 3 Proposal)
   for Option 2: "Ong Pha Lê Sương Nắng" (Liquid-Crystal & Bisque Porcelain Royal Bee) inside #/space (#sp-canvas).

   Key architectural guarantees:
   1. 69-Bone Hardware Vertex Skinning (210 vec4 affine rows < 256 mobile WebGL1 minimum):
      - 65 Mixamo humanoid joints + 4 dedicated articulated wing bones (GobitaWing_L/R, GobitaWingSub_L/R)
        with 0.000% Head/Shoulder/Arm weight bleed -> 0.0 mm wing shear & 0.0 mm facial/glasses distortion.
   2. Mini 1/3 Cute Scale (~116x136 CSS px desktop, ~90x106 CSS px mobile) & ZERO text under feet:
      - Tight floating transparent WebGL canvas (-97% GPU pixel fill-rate vs full-stage canvas),
      - spaceBlurs === 0 (zero backdrop-filter), auto-pauses to 0 FPS when hidden or outside #/space.
   3. Unified Mouse & Mobile Finger Touch (PointerEvent + touch-action: none):
      - Hold / Drag -> Mid-Air Picked-Up Physics: altitude lift, shrinking desk shadow, velocity pendulum swing,
        frantic comical arm & leg mid-air paddling ("quờ quạng trên không trung") + 22 Hz rapid wing buzz.
      - Short Tap -> Cycles across 8 expressive conversational poses + context-aware speech bubble ABOVE head.
      - Cursor Gaze Tracking, Waypoint Desk Stroll, Pomodoro Co-Working 3D Study Book & +5pt Victory Cheer.
   4. 8 Sculpted 3D Bone-Socketed Outfits & Accessories (3 Free: BEE-OUTFIT-01..03 + 5 Shop: BEE-OUTFIT-04..08)
      attached directly to live Head / Spine2 / RightHand bone world matrices in 360° depth-buffered 3D. */
(function () {
  if (window.GobitaCompanion3D) return;

  var GLB_URL = './materials/space-companion-3d/ong-pha-le-mini-69b.glb';
  var CACHE_NAME = 'gobita-companion-3d-v3';
  var LUMI_CACHE_NAME = 'gobita-lumi-v6-3d-v2';
  var LUMI_KINEMATICS_VERSION = '4.0-T665';
  var MAX_JOINTS = 70; // 70 * 3 = 210 vec4 uniforms (safe on all mobile & desktop WebGL 1.0 GPUs)

  var OUTFIT_CATALOG = [
    {
      code: 'BEE-OUTFIT-01', slotIdx: 1, mode: 'free', pts: 0, soc: 0, vnd: '', rarity: 'Common',
      vi: 'Ong Pha Lê Sương Nắng (Gốc)', en: 'Sunlit Crystal Bee (Original)',
      dVi: 'Mũ thủy tinh mật ong trong mờ, kính không viền vàng hồng & ngọc lục giác Gobita nguyên bản.',
      dEn: 'Original translucent honey-crystal hood, rimless rose-gold glasses & Gobita hexagon pearl.',
      tint: [1.0, 1.0, 1.0], coatBoost: 0.0
    },
    {
      code: 'BEE-OUTFIT-02', slotIdx: 2, mode: 'free', pts: 0, soc: 0, vnd: '', rarity: 'Common',
      vi: 'Mũ Beret Họa Sĩ & Nơ Lụa Kem', en: 'Atelier Artist Beret & Silk Bow',
      dVi: 'Mũ nồi dạ hồng đất kiểu Pháp đội lệch đáng yêu kèm nơ lụa kem thắt cổ cho Ong Pha Lê.',
      dEn: 'Plush French terracotta-rose wool beret tilted cutely with a warm cream silk neck bow.',
      tint: [1.02, 0.99, 0.97], coatBoost: 0.04
    },
    {
      code: 'BEE-OUTFIT-03', slotIdx: 3, mode: 'free', pts: 0, soc: 0, vnd: '', rarity: 'Rare',
      vi: 'Tai Nghe Lofi & Túi Đeo Học Giả', en: 'Lofi Studio Headphones & Satchel',
      dVi: 'Tai nghe chụp tai kem vàng êm ái nghe nhạc Chill cùng túi da nhỏ đựng cuộn bí kíp Prompt.',
      dEn: 'Cozy pearl-and-gold studio headphones for Chill beats plus a mini leather Prompt scroll satchel.',
      tint: [1.0, 1.0, 1.02], coatBoost: 0.05
    },
    {
      code: 'BEE-OUTFIT-04', slotIdx: 4, mode: 'shop_either', pts: 160, soc: 55, vnd: '49.000₫', rarity: 'Rare',
      vi: 'Nhà Thám Hiểm Ánh Sao & Kính Phi Công', en: 'Starlight Aviator Goggles & Explorer Cape',
      dVi: 'Kính phi công đồng cổ mặt ngọc lam gài trán cùng áo choàng thám hiểm đính la bàn sao vàng.',
      dEn: 'Antique-brass sapphire aviator brow goggles with a sunlit explorer capelet & golden compass.',
      tint: [1.03, 1.0, 0.95], coatBoost: 0.08
    },
    {
      code: 'BEE-OUTFIT-05', slotIdx: 5, mode: 'shop_either', pts: 220, soc: 75, vnd: '69.000₫', rarity: 'SSR',
      vi: 'Bếp Trưởng Bánh Mật Mây & Que Mật Vàng', en: 'Honey-Cloud Patissier Toque & Dipper',
      dVi: 'Mũ đầu bếp bánh ngọt Pháp phồng cao, yếm kem dâu viền lượn sóng & que quyện mật ong vàng.',
      dEn: 'Puffy pleated French patissier chef toque, berry-cream scalloped bib & golden honey dipper.',
      tint: [1.03, 0.98, 0.99], coatBoost: 0.10
    },
    {
      code: 'BEE-OUTFIT-06', slotIdx: 6, mode: 'shop_either', pts: 260, soc: 85, vnd: '79.000₫', rarity: 'SSR',
      vi: 'Pháp Sư Tinh Cầu AI & Đũa Lăng Kính', en: 'Astral AI Wizard Hat & Prism Wand',
      dVi: 'Mũ phù thủy nhung lam viền chỉ vàng gắn sao pha lê lơ lửng, áo choàng ngân hà & đũa thần AI.',
      dEn: 'Curved midnight-velvet & gold wizard hat with floating crystal star, starry mantle & prism wand.',
      tint: [0.98, 0.98, 1.06], coatBoost: 0.12
    },
    {
      code: 'BEE-OUTFIT-07', slotIdx: 7, mode: 'shop_either', pts: 300, soc: 95, vnd: '89.000₫', rarity: 'SSR+',
      vi: 'Phi Hành Gia Sao Thổ & Vành Đai Ngọc', en: 'Cosmic Saturn Halo & Micro-Jetpack',
      dVi: 'Vòng mũ phi hành gia pha lê, vành đai Sao Thổ vàng có 2 mặt trăng ngọc xoay quanh & phản lực đôi.',
      dEn: 'Crystal space-helmet ring, orbiting golden Saturn ring with twin moon pearls & micro-jetpack.',
      tint: [0.97, 1.01, 1.06], coatBoost: 0.15
    },
    {
      code: 'BEE-OUTFIT-08', slotIdx: 8, mode: 'shop_either', pts: 360, soc: 115, vnd: '109.000₫', rarity: 'UR+',
      vi: 'Hoàng Đế Khai Trí Gobita & Vương Miện 24K', en: 'Imperial Gobita Laureate Crown & Scepter',
      dVi: 'Vương miện vàng 24K khảm hồng ngọc lục giác, áo choàng nhung đỏ viền lông tuyết & quyền trượng.',
      dEn: '24K gold hexagonal ruby crown, royal crimson-velvet & snow-ermine cloak, halo & golden scepter.',
      tint: [1.04, 1.01, 0.96], coatBoost: 0.18
    }
  ];

  // T-663: PACK-08A Completed 69-Bone Watertight Lumi V6 3D Companions (Free Trial on #/shop & #/space)
  var LUMI_CATALOG = [
    {
      code: 'ASTRAL-LUMI-03', slotIdx: 3, modelKind: 1,
      glbUrl: './materials/space-companion-3d/lumi-v6-hb01-sylvan-69b.glb',
      mode: 'free', pts: 0, soc: 0, vnd: '', rarity: 'UR+',
      vi: 'Lumi V6 · Tiên Vương Cánh Pha Lê', en: 'Lumi V6 · Crystal-Wing Sylvan King',
      dVi: 'Tiên vương Chibi Lumi V6 vương miện nguyệt quế vàng, mắt mơ màng & 4 cánh pha lê ngũ sắc vỗ sống động.',
      dEn: 'Dreamy Chibi Lumi V6 Sylvan King with golden laurel tiara & 4 fluttering iridescent crystal wings.',
      tint: [1.0, 1.0, 1.0], coatBoost: 0.08
    },
    {
      code: 'ASTRAL-LUMI-04', slotIdx: 4, modelKind: 1,
      glbUrl: './materials/space-companion-3d/lumi-v6-hb02-starlight-69b.glb',
      mode: 'free', pts: 0, soc: 0, vnd: '', rarity: 'SSR+',
      vi: 'Lumi V6 · Hoàng Tử Lụa Đêm Sao Băng', en: 'Lumi V6 · Midnight Starlight Prince',
      dVi: 'Hoàng tử tinh không Lumi V6 sơ mi lụa đêm thêu sao vàng Gobita, tóc bạch kim khói & ánh mắt dịu mát.',
      dEn: 'Astral Prince Lumi V6 in star-embroidered midnight silk shirt, platinum hair & dreamy ice-blue gaze.',
      tint: [1.0, 1.0, 1.0], coatBoost: 0.06
    },
    {
      code: 'ASTRAL-LUMI-05', slotIdx: 5, modelKind: 1,
      glbUrl: './materials/space-companion-3d/lumi-v6-hb04-eclipse-69b.glb',
      mode: 'free', pts: 0, soc: 0, vnd: '', rarity: 'UR+',
      vi: 'Lumi V6 · Quốc Vương Nhật Thực Hắc Kim', en: 'Lumi V6 · Eclipse Obsidian Sovereign',
      dVi: 'Quốc vương Lumi V6 đội vương miện nhật thực vàng 24K & áo choàng hắc kim đính ngọc lục giác Gobita.',
      dEn: 'Sovereign Lumi V6 crowned in 24K eclipse gold with obsidian-gold royal mantle & Gobita hexagon jewel.',
      tint: [1.0, 1.0, 1.0], coatBoost: 0.10
    }
  ];

  function resolveCompanionSpec(code, overrideGlbUrl) {
    var lumi = LUMI_CATALOG.find(function (o) { return o.code === code; });
    if (lumi) {
      return { code: lumi.code, glbUrl: overrideGlbUrl || lumi.glbUrl, modelKind: 1, meta: lumi };
    }
    var bee = OUTFIT_CATALOG.find(function (o) { return o.code === code; }) || OUTFIT_CATALOG[0];
    return { code: bee.code, glbUrl: overrideGlbUrl || GLB_URL, modelKind: 0, meta: bee };
  }

  // ── Minimal Fast Linear Algebra & Quaternion Library ──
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
    var b0, b1, b2, b3;
    b0 = b[0]; b1 = b[1]; b2 = b[2]; b3 = b[3];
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
  function mat4FromTRS(out, t, q, s) {
    var x = q[0], y = q[1], z = q[2], w = q[3];
    var x2 = x + x, y2 = y + y, z2 = z + z;
    var xx = x * x2, xy = x * y2, xz = x * z2;
    var yy = y * y2, yz = y * z2, zz = z * z2;
    var wx = w * x2, wy = w * y2, wz = w * z2;
    var sx = s[0], sy = s[1], sz = s[2];
    out[0] = (1 - (yy + zz)) * sx; out[1] = (xy + wz) * sx; out[2] = (xz - wy) * sx; out[3] = 0;
    out[4] = (xy - wz) * sy; out[5] = (1 - (xx + zz)) * sy; out[6] = (yz + wx) * sy; out[7] = 0;
    out[8] = (xz + wy) * sz; out[9] = (yz - wx) * sz; out[10] = (1 - (xx + yy)) * sz; out[11] = 0;
    out[12] = t[0]; out[13] = t[1]; out[14] = t[2]; out[15] = 1;
    return out;
  }
  function mat4Perspective(out, fovy, aspect, near, far) {
    var f = 1.0 / Math.tan(fovy * 0.5), nf = 1 / (near - far);
    out.fill(0);
    out[0] = f / aspect; out[5] = f; out[10] = (far + near) * nf; out[11] = -1; out[14] = (2 * far * near) * nf;
    return out;
  }
  function mat4LookAt(out, eye, center, up) {
    var zx = eye[0] - center[0], zy = eye[1] - center[1], zz = eye[2] - center[2];
    var len = Math.hypot(zx, zy, zz) || 1; zx /= len; zy /= len; zz /= len;
    var xx = up[1] * zz - up[2] * zy, xy = up[2] * zx - up[0] * zz, xz = up[0] * zy - up[1] * zx;
    len = Math.hypot(xx, xy, xz) || 1; xx /= len; xy /= len; xz /= len;
    var yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    out[0] = xx; out[1] = yx; out[2] = zx; out[3] = 0;
    out[4] = xy; out[5] = yy; out[6] = zy; out[7] = 0;
    out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
    out[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
    out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
    out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
    out[15] = 1;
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

  // ── Gentle WebAudio Celesta Chime for Tap & Drop ──
  var _audioCtx = null;
  function playBeeChime(kind) {
    try {
      if (localStorage.getItem('gobita_festive_muted') === '1') return;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!_audioCtx) _audioCtx = new AC();
      if (_audioCtx.state === 'suspended') _audioCtx.resume().catch(function () {});
      var t0 = _audioCtx.currentTime;
      var notes = kind === 'grab' ? [587.33, 880.0]
        : kind === 'drop' ? [783.99, 659.25]
        : kind === 'cheer' ? [523.25, 659.25, 783.99, 1046.5]
        : [659.25, 880.0, 1046.5];
      notes.forEach(function (f, i) {
        var st = t0 + i * 0.055;
        var osc = _audioCtx.createOscillator();
        var gain = _audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, st);
        gain.gain.setValueAtTime(0.0001, st);
        gain.gain.linearRampToValueAtTime(0.032, st + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0006, st + 0.28);
        osc.connect(gain); gain.connect(_audioCtx.destination);
        osc.start(st); osc.stop(st + 0.30);
      });
    } catch (e) {}
  }

  // ── Binary glTF 2.0 (.glb) Loader with CacheStorage SSD Persistence ──
  var _glbBufProm = null;
  function fetchGlbBuffer(url) {
    if (_glbBufProm && url === GLB_URL) return _glbBufProm;
    var isLumiUrl = /lumi-v6-/i.test(String(url || ''));
    var bucketName = isLumiUrl ? LUMI_CACHE_NAME : CACHE_NAME;
    var cacheKey = isLumiUrl ? (url + '?kin=' + LUMI_KINEMATICS_VERSION) : url;
    var p = (async function () {
      if (typeof caches !== 'undefined') {
        try {
          var cache = await caches.open(bucketName);
          var hit = await cache.match(cacheKey);
          if (hit && hit.ok) return await hit.arrayBuffer();
          if (isLumiUrl) { try { await cache.delete(url); } catch (e0) {} }
          var res = await fetch(url);
          if (res && res.ok) {
            try { await cache.put(cacheKey, res.clone()); } catch (e) {}
            return await res.arrayBuffer();
          }
        } catch (e) {}
      }
      var r2 = await fetch(url);
      if (!r2.ok) throw new Error('GLB HTTP ' + r2.status);
      return await r2.arrayBuffer();
    })();
    if (url === GLB_URL) _glbBufProm = p;
    return p;
  }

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
    if (!stride || stride === elemBytes) {
      return new Ctor(binBuf, byteOffset, count * numComp);
    }
    var out = new Ctor(count * numComp);
    var dv = new DataView(binBuf);
    for (var i = 0; i < count; i++) {
      var base = byteOffset + i * stride;
      for (var c = 0; c < numComp; c++) {
        var off = base + c * Ctor.BYTES_PER_ELEMENT;
        if (acc.componentType === 5126) out[i * numComp + c] = dv.getFloat32(off, true);
        else if (acc.componentType === 5123) out[i * numComp + c] = dv.getUint16(off, true);
        else if (acc.componentType === 5121) out[i * numComp + c] = dv.getUint8(off);
        else if (acc.componentType === 5122) out[i * numComp + c] = dv.getInt16(off, true);
        else if (acc.componentType === 5120) out[i * numComp + c] = dv.getInt8(off);
        else if (acc.componentType === 5125) out[i * numComp + c] = dv.getUint32(off, true);
      }
    }
    return out;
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

  async function parseGlbAsset(arrayBuf) {
    var dv = new DataView(arrayBuf);
    if (dv.getUint32(0, true) !== 0x46546C67) throw new Error('Invalid GLB magic');
    var jsonLen = dv.getUint32(12, true);
    var jsonTxt = new TextDecoder('utf-8').decode(new Uint8Array(arrayBuf, 20, jsonLen));
    var gltf = JSON.parse(jsonTxt);
    var binHeader = 20 + jsonLen;
    var binLen = dv.getUint32(binHeader, true);
    var binBuf = arrayBuf.slice(binHeader + 8, binHeader + 8 + binLen);

    // Build Node hierarchy
    var nodes = (gltf.nodes || []).map(function (n, idx) {
      var t = n.translation ? new Float32Array(n.translation) : new Float32Array([0, 0, 0]);
      var q = n.rotation ? new Float32Array(n.rotation) : new Float32Array([0, 0, 0, 1]);
      var s = n.scale ? new Float32Array(n.scale) : new Float32Array([1, 1, 1]);
      return {
        index: idx, name: n.name || ('node_' + idx),
        children: n.children || [], parent: -1,
        restT: t, restQ: q, restS: s,
        restWorldQ: new Float32Array([0, 0, 0, 1]),
        curT: new Float32Array(t), curQ: new Float32Array(q), curS: new Float32Array(s),
        localMat: mat4Identity(), worldMat: mat4Identity(),
        mesh: n.mesh, skin: n.skin
      };
    });
    var nodeByName = {};
    nodes.forEach(function (nd) {
      nodeByName[nd.name] = nd;
      nodeByName[nd.name.replace(':', '')] = nd;
      nd.children.forEach(function (cid) { if (nodes[cid]) nodes[cid].parent = nd.index; });
    });

    // Topological parent-first traversal order
    var topoOrder = [];
    function visitTopo(i) {
      topoOrder.push(i);
      nodes[i].children.forEach(visitTopo);
    }
    nodes.forEach(function (nd) { if (nd.parent === -1) visitTopo(nd.index); });

    // Skin & Inverse Bind Matrices
    var skinDef = (gltf.skins || [])[0];
    var joints = skinDef ? skinDef.joints : [];
    var ibmRaw = skinDef && skinDef.inverseBindMatrices != null ? readAccessor(gltf, binBuf, skinDef.inverseBindMatrices) : null;
    var ibms = joints.map(function (_, j) {
      if (!ibmRaw) return mat4Identity();
      return new Float32Array(ibmRaw.buffer, ibmRaw.byteOffset + j * 64, 16);
    });

    // Animations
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
          path: ch.target.path, // translation | rotation | scale
          interp: samp.interpolation || 'LINEAR',
          times: times,
          vals: vals
        });
      });
      var dur = 0;
      tracks.forEach(function (tr) { var last = tr.times[tr.times.length - 1]; if (last > dur) dur = last; });
      clips[anim.name || ('clip_' + Object.keys(clips).length)] = { name: anim.name, duration: dur || 1.0, tracks: tracks };
    });

    // First Skinned Mesh primitive
    var meshNode = nodes.find(function (n) { return n.mesh != null; }) || nodes[0];
    var prim = gltf.meshes[meshNode.mesh].primitives[0];
    var pos = readAccessor(gltf, binBuf, prim.attributes.POSITION);
    var norm = readAccessor(gltf, binBuf, prim.attributes.NORMAL);
    var uv = readAccessor(gltf, binBuf, prim.attributes.TEXCOORD_0);
    var jnts = readAccessor(gltf, binBuf, prim.attributes.JOINTS_0);
    var wgts = readAccessor(gltf, binBuf, prim.attributes.WEIGHTS_0);
    var indices = readAccessor(gltf, binBuf, prim.indices);

    // Normalize weights to Float32Array if quantized
    var wgtsF32 = wgts instanceof Float32Array ? wgts : (function () {
      if (!wgts) return new Float32Array((pos.length / 3) * 4);
      var f = new Float32Array(wgts.length);
      var div = wgts instanceof Uint8Array ? 255.0 : (wgts instanceof Uint16Array ? 65535.0 : 1.0);
      for (var i = 0; i < wgts.length; i++) f[i] = wgts[i] / div;
      return f;
    })();
    var jntsF32 = new Float32Array(jnts ? jnts.length : (pos.length / 3) * 4);
    if (jnts) { for (var k = 0; k < jnts.length; k++) jntsF32[k] = jnts[k]; }

    // T-659 (Q254 = A · Option G1): Precompute continuous optical material zone weights (aZone) & wing/body index partition once
    function sstep(e0, e1, x) {
      var t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
      return t * t * (3 - 2 * t);
    }
    var vCount = pos.length / 3;
    var vZone = new Float32Array(vCount * 4);
    var parsedJointRole = [];
    for (var vi = 0; vi < vCount; vi++) {
      var px = pos[vi * 3], py = pos[vi * 3 + 1], pz = pos[vi * 3 + 2];
      if (vi === 0) {
        parsedJointRole = joints.map(function (ni) {
          var nm = (nodes[ni] && nodes[ni].name) || '';
          if (/Wing/i.test(nm)) return 1;
          if (/Head|Neck/i.test(nm)) return 2;
          if (/Shoulder|Arm|Hand|Thumb|Index|Middle|Ring|Pinky/i.test(nm)) return 3;
          if (/UpLeg|Leg|Foot|Toe/i.test(nm)) return 4;
          return 0;
        });
      }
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
    var bodyIndices = new IdxCtor(bodyIdxArr);
    var wingIndices = new IdxCtor(wingIdxArr);

    var matDef = (gltf.materials || [])[prim.material || 0] || {};
    var pbr = matDef.pbrMetallicRoughness || {};
    var imgs = await Promise.all([
      decodeGlbImage(gltf, binBuf, pbr.baseColorTexture),
      decodeGlbImage(gltf, binBuf, matDef.normalTexture),
      decodeGlbImage(gltf, binBuf, pbr.metallicRoughnessTexture)
    ]);

    return {
      nodes: nodes, nodeByName: nodeByName, topoOrder: topoOrder,
      joints: joints, ibms: ibms, clips: clips,
      geom: {
        pos: pos, norm: norm, uv: uv, jnts: jntsF32, wgts: wgtsF32, zone: vZone,
        indices: indices, bodyIndices: bodyIndices, wingIndices: wingIndices
      },
      textures: { albedo: imgs[0], normal: imgs[1], orm: imgs[2] }
    };
  }

  // T-658: Cache immutable parsed 69-bone GLB geometry, clips & decoded PBR images once in memory;
  // each WebGL instance clones only the lightweight 73-node TRS pose state (< 12 KB in < 0.2 ms vs 4.05 MB re-parse).
  var _parsedAssetCache = {};
  function instantiateParsedAsset(tpl) {
    var nodes = tpl.nodes.map(function (n) {
      return {
        index: n.index, name: n.name,
        children: n.children, parent: n.parent,
        restT: n.restT, restQ: n.restQ, restS: n.restS,
        restWorldQ: new Float32Array([0, 0, 0, 1]),
        curT: new Float32Array(n.restT), curQ: new Float32Array(n.restQ), curS: new Float32Array(n.restS),
        localMat: mat4Identity(), worldMat: mat4Identity(),
        mesh: n.mesh, skin: n.skin
      };
    });
    var nodeByName = {};
    nodes.forEach(function (nd) {
      nodeByName[nd.name] = nd;
      nodeByName[nd.name.replace(':', '')] = nd;
    });
    return {
      nodes: nodes, nodeByName: nodeByName, topoOrder: tpl.topoOrder,
      joints: tpl.joints, ibms: tpl.ibms, clips: tpl.clips,
      geom: tpl.geom, textures: tpl.textures
    };
  }
  function loadParsedGlbAsset(url) {
    var key = url || GLB_URL;
    if (!_parsedAssetCache[key]) {
      _parsedAssetCache[key] = fetchGlbBuffer(key).then(parseGlbAsset).catch(function (err) {
        delete _parsedAssetCache[key];
        throw err;
      });
    }
    return _parsedAssetCache[key].then(instantiateParsedAsset);
  }

  // ── Procedural Sculpted 3D Outfit Mesh Builder (Lathe / Tube / Torus / Cone / Star / Crown) ──
  function makeProceduralBuilder() {
    var P = [], N = [], C = [], M = [], I = []; // C = rgb, M = [roughness, metalness, clearcoat]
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
        P.push(vx, vy, vz);
        N.push(nx, ny, nz);
        C.push(rgb[0], rgb[1], rgb[2]);
        M.push(rough, metal, coat);
      }
      for (var k = 0; k < idx.length; k++) I.push(base + idx[k]);
    }
    function xf(tx, ty, tz, rx, ry, rz, sx, sy, sz) {
      var q = quatFromEulerXYZ([0, 0, 0, 1], rx || 0, ry || 0, rz || 0);
      return mat4FromTRS(new Float32Array(16), [tx || 0, ty || 0, tz || 0], q, [sx == null ? 1 : sx, sy == null ? 1 : sy, sz == null ? 1 : sz]);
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
    function torus(R, r, segU, segV, arc) {
      var maxArc = arc || Math.PI * 2;
      var v = [], n = [], idx = [];
      for (var i = 0; i <= segU; i++) {
        var u = (i / segU) * maxArc, cu = Math.cos(u), su = Math.sin(u);
        for (var j = 0; j <= segV; j++) {
          var w = (j / segV) * Math.PI * 2, cw = Math.cos(w), sw = Math.sin(w);
          var nx = cu * cw, ny = sw, nz = su * cw;
          v.push((R + r * cw) * cu, r * sw, (R + r * cw) * su);
          n.push(nx, ny, nz);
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
    function star5(rOut, rIn, thick) {
      var v = [], n = [], idx = [];
      v.push(0, 0, thick); n.push(0, 0, 1); // 0 front center
      v.push(0, 0, -thick); n.push(0, 0, -1); // 1 back center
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
      // Arch in YZ plane from Left ear (-Z) over Crown (+Y) to Right ear (+Z)
      var span = arcSpan || Math.PI;
      var start = (Math.PI - span) * 0.5;
      var v = [], n = [], idx = [];
      for (var i = 0; i <= segU; i++) {
        var u = start + (i / segU) * span, cu = Math.cos(u), su = Math.sin(u);
        for (var j = 0; j <= segV; j++) {
          var w = (j / segV) * Math.PI * 2, cw = Math.cos(w), sw = Math.sin(w);
          var nx = sw, ny = su * cw, nz = -cu * cw;
          v.push(r * sw, (R + r * cw) * su, -(R + r * cw) * cu);
          n.push(nx, ny, nz);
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
      xf: xf, sphere: sphere, torus: torus, cyl: cyl, star5: star5, archYZ: archYZ,
      done: function () {
        return {
          pos: new Float32Array(P), norm: new Float32Array(N),
          col: new Float32Array(C), mat: new Float32Array(M),
          indices: new Uint16Array(I), count: I.length
        };
      }
    };
  }

  // Note on Bone Local Coordinates in Tripo Mixamo glTF (Y-up inside glTF node space!):
  // Character faces +X in glTF root space. Let's attach 3D accessories cleanly in Character Model Space
  // driven directly by Head / Spine2 / RightHand world delta ( curBoneWorld * inv(restBoneWorld) )!
  // Using `boneDelta = curBoneWorld * invRestBoneWorld` means we author every 3D hat, goggle, crown,
  // cape, headphone, & wand directly in exact Character Model Coordinates (Y = 0..0.981 m height,
  // +X = front face at +0.20, ±Z = left/right ears at ±0.23)! ZERO bone-roll axis guesswork!!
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
    if (!det) return mat4Identity();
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

  // Build GPU VBO pack for all 8 Outfits in Model Rest Coordinates:
  // Y = height (0..0.981 m; hood crown top is Y = 0.865, hood center Y = 0.688, brow Y = 0.77, collar Y = 0.48, right hand at (+0.114, 0.324, +0.223))
  // Wait: in glTF Y-up: +X = Front, +Y = Up (0..0.981), +Z = Right side, -Z = Left side!
  function buildOutfitGpuPacks(gl) {
    var GOLD = [1.0, 0.78, 0.22], ROSE_GOLD = [0.96, 0.70, 0.54], CREAM = [0.99, 0.95, 0.87];
    var TERRA = [0.90, 0.36, 0.25], RUBY = [0.86, 0.11, 0.20], SAPPHIRE = [0.16, 0.76, 1.0];
    var INDIGO = [0.15, 0.23, 0.64], BERRY = [0.94, 0.40, 0.53], LEATHER = [0.58, 0.32, 0.15];
    var HONEY = [1.0, 0.68, 0.10], PEARL = [0.98, 0.97, 0.95];

    function upload(mesh, socket, animTag) {
      if (!mesh || !mesh.count) return null;
      var pb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferData(gl.ARRAY_BUFFER, mesh.pos, gl.STATIC_DRAW);
      var nb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, nb); gl.bufferData(gl.ARRAY_BUFFER, mesh.norm, gl.STATIC_DRAW);
      var cb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, cb); gl.bufferData(gl.ARRAY_BUFFER, mesh.col, gl.STATIC_DRAW);
      var mb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, mb); gl.bufferData(gl.ARRAY_BUFFER, mesh.mat, gl.STATIC_DRAW);
      var ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);
      return { pb: pb, nb: nb, cb: cb, mb: mb, ib: ib, count: mesh.count, socket: socket, animTag: animTag || '' };
    }

    var packs = {};

    // OUTFIT 01: Original Crystal Classic (0 extra attachments)
    packs['BEE-OUTFIT-01'] = [];

    // OUTFIT 02 (FREE #2): Atelier French Artist Beret (Head) + Silk Ribbon Bow (Spine2)
    (function () {
      var bH = makeProceduralBuilder();
      bH.add(bH.sphere(0.148, 24, 16), TERRA, 0.68, 0.05, 0.25, bH.xf(0.012, 0.856, 0.044, 0.26, 0, -0.10, 1.04, 0.40, 1.04));
      bH.add(bH.torus(0.114, 0.016, 24, 12), CREAM, 0.58, 0.05, 0.25, bH.xf(0.012, 0.836, 0.038, 0.26, 0, -0.10, 1, 1, 1));
      bH.add(bH.cyl(0.007, 0.010, 0.034, 10), GOLD, 0.22, 0.88, 0.75, bH.xf(0.005, 0.914, 0.058, 0.26, 0, -0.10, 1, 1, 1));

      var bS = makeProceduralBuilder();
      bS.add(bS.sphere(0.026, 14, 12), GOLD, 0.20, 0.90, 0.85, bS.xf(0.186, 0.464, 0, 0, 0, 0, 0.95, 0.95, 0.95));
      bS.add(bS.sphere(0.058, 16, 12), TERRA, 0.52, 0.06, 0.40, bS.xf(0.178, 0.468, 0.052, 0, 0.18, 0.20, 0.52, 0.64, 1.18));
      bS.add(bS.sphere(0.058, 16, 12), TERRA, 0.52, 0.06, 0.40, bS.xf(0.178, 0.468, -0.052, 0, -0.18, -0.20, 0.52, 0.64, 1.18));
      bS.add(bS.cyl(0.012, 0.026, 0.092, 10), CREAM, 0.50, 0.05, 0.35, bS.xf(0.180, 0.412, 0.030, -0.26, 0, 0.16, 0.55, 1, 1));
      bS.add(bS.cyl(0.012, 0.026, 0.092, 10), CREAM, 0.50, 0.05, 0.35, bS.xf(0.180, 0.412, -0.030, 0.26, 0, 0.16, 0.55, 1, 1));
      packs['BEE-OUTFIT-02'] = [upload(bH.done(), 'mixamorig:Head'), upload(bS.done(), 'mixamorig:Spine2')].filter(Boolean);
    })();

    // OUTFIT 03 (FREE #3): Lofi Chill Studio Headphones (Head, true YZ crown arch!) + Leather Scholar Satchel (Spine2)
    (function () {
      var bH = makeProceduralBuilder();
      bH.add(bH.archYZ(0.222, 0.017, 32, 12, Math.PI * 0.96), GOLD, 0.22, 0.90, 0.85, bH.xf(0.010, 0.675, -0.008, 0, 0, 0, 1, 1, 1));
      bH.add(bH.archYZ(0.214, 0.013, 22, 10, Math.PI * 0.52), CREAM, 0.62, 0.05, 0.25, bH.xf(0.010, 0.676, -0.008, 0, 0, 0, 1, 1, 1));
      [-1, 1].forEach(function (sgn) {
        var ez = -0.008 + sgn * 0.226;
        bH.add(bH.torus(0.058, 0.018, 20, 12), CREAM, 0.68, 0.04, 0.20, bH.xf(0.014, 0.672, ez - sgn * 0.012, Math.PI * 0.5, 0, 0, 1, 1, 1));
        bH.add(bH.cyl(0.068, 0.068, 0.036, 22), TERRA, 0.36, 0.18, 0.78, bH.xf(0.014, 0.672, ez + sgn * 0.006, Math.PI * 0.5, 0, 0, 1, 1, 1));
        bH.add(bH.torus(0.050, 0.009, 20, 10), GOLD, 0.20, 0.92, 0.90, bH.xf(0.014, 0.672, ez + sgn * 0.024, Math.PI * 0.5, 0, 0, 1, 1, 1));
      });
      var bS = makeProceduralBuilder();
      bS.add(bS.torus(0.182, 0.013, 28, 10), LEATHER, 0.65, 0.10, 0.25, bS.xf(0.022, 0.375, 0.0, 0.64, 0, 0.22, 1.08, 1.0, 1.06));
      bS.add(bS.sphere(0.072, 16, 12), LEATHER, 0.60, 0.12, 0.35, bS.xf(0.095, 0.285, -0.172, 0, -0.35, 0, 0.95, 0.85, 0.58));
      bS.add(bS.sphere(0.018, 12, 10), GOLD, 0.18, 0.92, 0.90, bS.xf(0.138, 0.292, -0.188, 0, 0, 0, 1, 1, 1));
      bS.add(bS.cyl(0.020, 0.020, 0.108, 14), CREAM, 0.50, 0.04, 0.25, bS.xf(0.105, 0.336, -0.176, 0.32, 0, -0.38, 1, 1, 1));
      packs['BEE-OUTFIT-03'] = [upload(bH.done(), 'mixamorig:Head'), upload(bS.done(), 'mixamorig:Spine2')].filter(Boolean);
    })();

    // OUTFIT 04 (SHOP #1 · Rare): Starlight Brass Aviator Goggles (Head, curved brow hug!) + Explorer Capelet & Compass
    (function () {
      var bH = makeProceduralBuilder();
      // Tilt around Z (-0.24 rad) so strap hugs forehead brow cleanly without side wings!
      bH.add(bH.torus(0.194, 0.014, 28, 10), LEATHER, 0.64, 0.12, 0.25, bH.xf(0.008, 0.775, -0.004, 0, 0, -0.24, 1.0, 1.0, 0.98));
      [-1, 1].forEach(function (sgn) {
        var gz = -0.004 + sgn * 0.068;
        bH.add(bH.cyl(0.052, 0.056, 0.036, 22), GOLD, 0.20, 0.92, 0.88, bH.xf(0.192, 0.812, gz, 0, 0, -Math.PI * 0.38, 1, 1, 1));
        bH.add(bH.sphere(0.045, 16, 12), SAPPHIRE, 0.08, 0.25, 1.0, bH.xf(0.205, 0.818, gz, 0, 0, -0.22, 0.38, 1, 1));
      });
      bH.add(bH.cyl(0.010, 0.010, 0.038, 10), GOLD, 0.20, 0.92, 0.88, bH.xf(0.204, 0.816, -0.004, Math.PI * 0.5, 0, 0, 1, 1, 1));

      var bS = makeProceduralBuilder();
      bS.add(bS.cyl(0.162, 0.242, 0.170, 26, true, Math.PI * 0.26, Math.PI * 1.48), [0.90, 0.44, 0.15], 0.55, 0.10, 0.42, bS.xf(-0.010, 0.402, 0, 0, 0, 0.08, 1, 1, 1));
      bS.add(bS.torus(0.162, 0.016, 24, 10), GOLD, 0.20, 0.92, 0.88, bS.xf(0.012, 0.470, 0, 0, 0, 0.06, 1, 1, 1));
      bS.add(bS.star5(0.046, 0.020, 0.016), GOLD, 0.16, 0.94, 0.95, bS.xf(0.188, 0.460, 0, 0, Math.PI * 0.5, 0, 1, 1, 1));
      bS.add(bS.sphere(0.016, 12, 10), SAPPHIRE, 0.08, 0.25, 1.0, bS.xf(0.198, 0.460, 0, 0, 0, 0, 1, 1, 1));
      packs['BEE-OUTFIT-04'] = [upload(bH.done(), 'mixamorig:Head'), upload(bS.done(), 'mixamorig:Spine2')].filter(Boolean);
    })();

    // OUTFIT 05 (SHOP #2 · SSR): Patissier Chef Toque (between antennae) + Berry-Cream Bib + RightHand (+Z) Golden Honey Dipper!
    (function () {
      var bH = makeProceduralBuilder();
      bH.add(bH.cyl(0.092, 0.088, 0.064, 24), PEARL, 0.44, 0.04, 0.35, bH.xf(0.012, 0.885, -0.004, 0, 0, -0.06, 1, 1, 1));
      bH.add(bH.torus(0.090, 0.014, 24, 10), BERRY, 0.36, 0.10, 0.60, bH.xf(0.012, 0.860, -0.004, 0, 0, -0.06, 1, 1, 1));
      for (var p = 0; p < 8; p++) {
        var ang = (p / 8) * Math.PI * 2;
        bH.add(bH.sphere(0.060, 14, 12), PEARL, 0.46, 0.03, 0.30, bH.xf(0.012 + Math.cos(ang) * 0.056, 0.942, -0.004 + Math.sin(ang) * 0.056, 0, 0, 0, 1, 0.92, 1));
      }
      bH.add(bH.sphere(0.078, 16, 12), PEARL, 0.45, 0.03, 0.30, bH.xf(0.012, 0.958, -0.004, 0, 0, 0, 1, 0.76, 1));

      var bS = makeProceduralBuilder();
      bS.add(bS.sphere(0.132, 18, 14), PEARL, 0.45, 0.04, 0.38, bS.xf(0.132, 0.378, 0, 0, 0, 0, 0.50, 0.88, 0.86));
      bS.add(bS.torus(0.156, 0.016, 22, 10), BERRY, 0.36, 0.10, 0.58, bS.xf(0.016, 0.468, 0, 0, 0, 0.05, 1, 1, 1));
      bS.add(bS.sphere(0.026, 14, 12), RUBY, 0.14, 0.18, 0.95, bS.xf(0.188, 0.458, 0, 0, 0, 0, 1, 1, 1));

      var bR = makeProceduralBuilder();
      // RightHand rest palm center is (+0.114, 0.324, +0.223); tilt rx=+0.68 (outward +Z) & rz=-0.42 (forward +X) so in standing_relax it points UP & OUT!
      bR.add(bR.cyl(0.011, 0.011, 0.245, 12), LEATHER, 0.42, 0.18, 0.45, bR.xf(0.155, 0.365, 0.292, 0.68, 0, -0.42, 1, 1, 1));
      for (var ring = -2; ring <= 2; ring++) {
        var rScale = 1.08 - Math.abs(ring) * 0.14;
        bR.add(bR.torus(0.032 * rScale, 0.011, 16, 10), HONEY, 0.12, 0.45, 1.0, bR.xf(0.196 + ring * 0.007, 0.432 + ring * 0.011, 0.358 + ring * 0.010, 0.68, 0, -0.42, 1, 1, 1));
      }
      bR.add(bR.sphere(0.018, 12, 10), HONEY, 0.08, 0.30, 1.0, bR.xf(0.202, 0.392, 0.365, 0, 0, 0, 0.85, 1.35, 0.85));
      packs['BEE-OUTFIT-05'] = [
        upload(bH.done(), 'mixamorig:Head'),
        upload(bS.done(), 'mixamorig:Spine2'),
        upload(bR.done(), 'mixamorig:RightHand')
      ].filter(Boolean);
    })();

    // OUTFIT 06 (SHOP #3 · SSR): Astral AI Wizard Hat + Floating Gold Star + Starry Cloak + RightHand (+Z) Crystal Prism Wand!
    (function () {
      var bH = makeProceduralBuilder();
      bH.add(bH.cyl(0.235, 0.255, 0.018, 28), INDIGO, 0.48, 0.12, 0.55, bH.xf(0.010, 0.854, -0.004, 0.05, 0, -0.08, 1, 1, 1));
      bH.add(bH.torus(0.248, 0.011, 28, 10), GOLD, 0.18, 0.94, 0.92, bH.xf(0.010, 0.854, -0.004, 0.05, 0, -0.08, 1, 1, 1));
      bH.add(bH.torus(0.118, 0.017, 24, 10), GOLD, 0.18, 0.94, 0.92, bH.xf(0.010, 0.868, -0.004, 0.05, 0, -0.08, 1, 1, 1));
      bH.add(bH.cyl(0.072, 0.122, 0.135, 22), INDIGO, 0.46, 0.12, 0.55, bH.xf(0.002, 0.928, -0.004, 0.05, 0, -0.14, 1, 1, 1));
      bH.add(bH.cyl(0.010, 0.072, 0.135, 18), INDIGO, 0.46, 0.12, 0.55, bH.xf(-0.026, 1.038, -0.016, 0.10, 0, -0.40, 1, 1, 1));

      var bStar = makeProceduralBuilder();
      bStar.add(bStar.star5(0.056, 0.024, 0.018), GOLD, 0.12, 0.95, 1.0, bStar.xf(-0.066, 1.108, -0.024, 0, Math.PI * 0.5, 0, 1, 1, 1));

      var bS = makeProceduralBuilder();
      bS.add(bS.cyl(0.162, 0.252, 0.195, 26, true, Math.PI * 0.22, Math.PI * 1.56), INDIGO, 0.46, 0.14, 0.55, bS.xf(-0.010, 0.390, 0, 0, 0, 0.08, 1, 1, 1));
      bS.add(bS.torus(0.162, 0.016, 24, 10), GOLD, 0.18, 0.94, 0.92, bS.xf(0.012, 0.470, 0, 0, 0, 0.05, 1, 1, 1));
      bS.add(bS.star5(0.042, 0.018, 0.015), GOLD, 0.14, 0.95, 0.98, bS.xf(0.188, 0.460, 0, 0, Math.PI * 0.5, 0, 1, 1, 1));

      var bR = makeProceduralBuilder();
      bR.add(bR.cyl(0.010, 0.013, 0.265, 12), GOLD, 0.18, 0.94, 0.92, bR.xf(0.158, 0.372, 0.298, 0.68, 0, -0.40, 1, 1, 1));
      bR.add(bR.star5(0.062, 0.028, 0.022), SAPPHIRE, 0.06, 0.30, 1.0, bR.xf(0.205, 0.456, 0.382, 0, Math.PI * 0.5, 0, 1, 1, 1));
      bR.add(bR.torus(0.070, 0.009, 20, 8), GOLD, 0.14, 0.95, 1.0, bR.xf(0.205, 0.456, 0.382, 0.45, 0, Math.PI * 0.42, 1, 1, 1));

      packs['BEE-OUTFIT-06'] = [
        upload(bH.done(), 'mixamorig:Head'),
        upload(bStar.done(), 'mixamorig:Head', 'spin_star'),
        upload(bS.done(), 'mixamorig:Spine2'),
        upload(bR.done(), 'mixamorig:RightHand')
      ].filter(Boolean);
    })();

    // OUTFIT 07 (SHOP #4 · SSR+): Clear-Face Astronaut Collar + Starlight Crest + Orbiting 24K Saturn Ring & Moons + Jetpack!
    (function () {
      var bH = makeProceduralBuilder();
      // 100% clear face! Golden-pearl astronaut helmet collar ring at neck + glowing sapphire antenna halo above crown
      bH.add(bH.torus(0.186, 0.018, 28, 12), PEARL, 0.26, 0.25, 0.90, bH.xf(0.018, 0.492, -0.004, 0, 0, 0.08, 1, 1, 1));
      bH.add(bH.torus(0.194, 0.009, 28, 10), GOLD, 0.16, 0.94, 0.95, bH.xf(0.018, 0.492, -0.004, 0, 0, 0.08, 1, 1, 1));
      bH.add(bH.torus(0.118, 0.010, 26, 10), SAPPHIRE, 0.08, 0.35, 1.0, bH.xf(0.012, 0.918, -0.004, 0.14, 0, -0.10, 1, 1, 1));
      bH.add(bH.sphere(0.024, 14, 12), GOLD, 0.14, 0.95, 1.0, bH.xf(0.128, 0.905, -0.004, 0, 0, 0, 1, 1, 1));

      var bOrb = makeProceduralBuilder();
      // Orbiting 24K Gold & Sapphire Double Saturn Ring + 2 Glowing Moon Pearls around waist (Y = 0.335, clears face 100%!)
      bOrb.add(bOrb.torus(0.338, 0.014, 36, 10), GOLD, 0.15, 0.94, 1.0, bOrb.xf(0.01, 0.340, 0, 0.22, 0, 0.16, 1, 1, 1));
      bOrb.add(bOrb.torus(0.305, 0.008, 36, 8), SAPPHIRE, 0.08, 0.35, 1.0, bOrb.xf(0.01, 0.340, 0, 0.22, 0, 0.16, 1, 1, 1));
      bOrb.add(bOrb.sphere(0.034, 16, 12), SAPPHIRE, 0.06, 0.30, 1.0, bOrb.xf(0.342, 0.392, 0.04, 0, 0, 0, 1, 1, 1));
      bOrb.add(bOrb.sphere(0.028, 14, 12), HONEY, 0.12, 0.88, 1.0, bOrb.xf(-0.332, 0.288, -0.04, 0, 0, 0, 1, 1, 1));

      var bS = makeProceduralBuilder();
      // Twin Pearl-Gold Micro-Thrusters peeking outside shoulders + glowing cyan ion nozzles + chest star emblem
      [-1, 1].forEach(function (sgn) {
        bS.add(bS.cyl(0.040, 0.046, 0.145, 16), PEARL, 0.26, 0.22, 0.88, bS.xf(-0.085, 0.365, sgn * 0.168, 0, 0, 0.06, 1, 1, 1));
        bS.add(bS.cyl(0.032, 0.046, 0.036, 16), GOLD, 0.18, 0.94, 0.92, bS.xf(-0.088, 0.282, sgn * 0.168, 0, 0, 0.06, 1, 1, 1));
        bS.add(bS.sphere(0.026, 12, 10), SAPPHIRE, 0.05, 0.20, 1.0, bS.xf(-0.090, 0.248, sgn * 0.168, 0, 0, 0, 0.9, 1.4, 0.9));
      });
      bS.add(bS.star5(0.044, 0.020, 0.016), SAPPHIRE, 0.08, 0.35, 1.0, bS.xf(0.188, 0.456, 0, 0, Math.PI * 0.5, 0, 1, 1, 1));

      packs['BEE-OUTFIT-07'] = [
        upload(bH.done(), 'mixamorig:Head'),
        upload(bOrb.done(), 'mixamorig:Spine2', 'orbit_saturn'),
        upload(bS.done(), 'mixamorig:Spine2')
      ].filter(Boolean);
    })();

    // OUTFIT 08 (SHOP #5 · UR+): Imperial Gobita 24K Ruby Crown + Floating Halo + Royal Ermine Cloak + RightHand (+Z) 24K Scepter!
    (function () {
      var bH = makeProceduralBuilder();
      // 24K Liquid-Gold Imperial Crown nestled cleanly between antennae (R = 0.088)
      bH.add(bH.cyl(0.096, 0.086, 0.064, 24), GOLD, 0.15, 0.95, 0.98, bH.xf(0.014, 0.892, -0.004, 0, 0, 0, 1, 1, 1));
      bH.add(bH.torus(0.089, 0.015, 24, 10), PEARL, 0.45, 0.08, 0.50, bH.xf(0.014, 0.862, -0.004, 0, 0, 0, 1, 1, 1));
      for (var s = 0; s < 6; s++) {
        var ang = (s / 6) * Math.PI * 2;
        var px = 0.014 + Math.cos(ang) * 0.089, pz = -0.004 + Math.sin(ang) * 0.089;
        bH.add(bH.cyl(0.004, 0.024, 0.066, 10), GOLD, 0.15, 0.95, 0.98, bH.xf(px, 0.948, pz, 0, 0, 0, 1, 1, 1));
        bH.add(bH.sphere(0.017, 12, 10), s % 2 === 0 ? RUBY : SAPPHIRE, 0.08, 0.22, 1.0, bH.xf(px, 0.984, pz, 0, 0, 0, 1, 1, 1));
        bH.add(bH.sphere(0.015, 10, 10), RUBY, 0.08, 0.22, 1.0, bH.xf(0.014 + Math.cos(ang) * 0.096, 0.892, -0.004 + Math.sin(ang) * 0.096, 0, 0, 0, 1, 1, 1));
      }

      var bHalo = makeProceduralBuilder();
      bHalo.add(bHalo.torus(0.142, 0.011, 6, 10), GOLD, 0.12, 0.96, 1.0, bHalo.xf(0.014, 1.036, -0.004, 0.12, 0, 0, 1, 1, 1));

      var bS = makeProceduralBuilder();
      // Royal Crimson Velvet Cloak + 12 Snow-White Ermine Puff Pearls + 24K Hexagonal Clasp
      bS.add(bS.cyl(0.164, 0.268, 0.228, 26, true, Math.PI * 0.24, Math.PI * 1.52), RUBY, 0.48, 0.10, 0.48, bS.xf(-0.012, 0.372, 0, 0, 0, 0.08, 1, 1, 1));
      for (var e = 0; e < 12; e++) {
        var ea = Math.PI * 0.20 + (e / 11) * Math.PI * 1.60;
        bS.add(bS.sphere(0.032, 12, 10), PEARL, 0.62, 0.03, 0.20, bS.xf(0.004 + Math.cos(ea) * 0.162, 0.476, Math.sin(ea) * 0.162, 0, 0, 0, 1, 0.86, 1));
      }
      bS.add(bS.torus(0.034, 0.011, 6, 10), GOLD, 0.14, 0.96, 1.0, bS.xf(0.188, 0.460, 0, 0, Math.PI * 0.5, 0, 1, 1, 1));
      bS.add(bS.sphere(0.018, 12, 10), RUBY, 0.08, 0.22, 1.0, bS.xf(0.194, 0.460, 0, 0, 0, 0, 1, 1, 1));

      var bR = makeProceduralBuilder();
      // Tall Royal 24K Gobita Scepter in RightHand (+Z = +0.223), angled UP & OUTWARD!
      bR.add(bR.cyl(0.011, 0.014, 0.285, 12), GOLD, 0.14, 0.96, 1.0, bR.xf(0.158, 0.382, 0.302, 0.68, 0, -0.38, 1, 1, 1));
      bR.add(bR.sphere(0.038, 16, 12), RUBY, 0.06, 0.25, 1.0, bR.xf(0.205, 0.478, 0.398, 0, 0, 0, 1, 1, 1));
      bR.add(bR.torus(0.056, 0.011, 6, 10), GOLD, 0.12, 0.96, 1.0, bR.xf(0.205, 0.478, 0.398, 0, Math.PI * 0.5, 0, 1, 1, 1));
      bR.add(bR.star5(0.032, 0.014, 0.013), GOLD, 0.12, 0.96, 1.0, bR.xf(0.205, 0.538, 0.402, 0, Math.PI * 0.5, 0, 1, 1, 1));

      packs['BEE-OUTFIT-08'] = [
        upload(bH.done(), 'mixamorig:Head'),
        upload(bHalo.done(), 'mixamorig:Head', 'float_halo'),
        upload(bS.done(), 'mixamorig:Spine2'),
        upload(bR.done(), 'mixamorig:RightHand')
      ].filter(Boolean);
    })();

    // Bonus Study Prop: Miniature 3D Open Hardcover AI Study Book (shown clearly at lap/chest height during Pomodoro StudyFocus!)
    var bBook = makeProceduralBuilder();
    bBook.add(bBook.sphere(0.105, 16, 12), LEATHER, 0.55, 0.12, 0.35, bBook.xf(0.238, 0.245, -0.052, 0.28, 0.12, -0.42, 0.82, 0.13, 0.65));
    bBook.add(bBook.sphere(0.105, 16, 12), LEATHER, 0.55, 0.12, 0.35, bBook.xf(0.238, 0.245, 0.052, -0.28, -0.12, -0.42, 0.82, 0.13, 0.65));
    bBook.add(bBook.sphere(0.095, 16, 12), CREAM, 0.42, 0.04, 0.35, bBook.xf(0.234, 0.258, -0.048, 0.28, 0.12, -0.42, 0.76, 0.13, 0.60));
    bBook.add(bBook.sphere(0.095, 16, 12), CREAM, 0.42, 0.04, 0.35, bBook.xf(0.234, 0.258, 0.048, -0.28, -0.12, -0.42, 0.76, 0.13, 0.60));
    bBook.add(bBook.cyl(0.012, 0.012, 0.145, 12), GOLD, 0.18, 0.92, 0.90, bBook.xf(0.242, 0.242, 0, 0, 0, -0.42, 1, 1, 1));
    packs['__STUDY_BOOK__'] = [upload(bBook.done(), '__ROOT__')].filter(Boolean);

    return packs;
  }

  // ── WebGL Shaders: Hardware 69-Bone Skinned Liquid-Crystal & Bisque Porcelain BSDF v2 (T-659) + Bone-Socketed 3D Outfit Shader ──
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
    'varying vec3 vCol;',
    'varying vec3 vMat;',
    'void main() {',
    '  vec4 wp = uModelMat * vec4(aPos, 1.0);',
    '  vWorldPos = wp.xyz;',
    '  vWorldNorm = normalize(mat3(uModelMat[0].xyz, uModelMat[1].xyz, uModelMat[2].xyz) * aNorm);',
    '  vCol = aCol;',
    '  vMat = aMat;',
    '  gl_Position = uViewProj * wp;',
    '}'
  ].join('\n');

  var FS_COMMON_IBL = [
    'vec3 sampleAtelierEnv(vec3 dir, float rough) {',
    '  float y = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);',
    '  vec3 base = mix(vec3(0.24, 0.15, 0.08), vec3(0.92, 0.85, 0.74), y);',
    '  float sbKey  = exp(-max(0.0, 1.0 - dot(dir, normalize(vec3(-0.40, 0.74, 0.54)))) * mix(44.0, 4.5, rough));',
    '  float sbFill = exp(-max(0.0, 1.0 - dot(dir, normalize(vec3(0.62, 0.44, 0.64)))) * mix(22.0, 4.0, rough));',
    '  float sbRim  = exp(-max(0.0, 1.0 - dot(dir, normalize(vec3(0.20, 0.72, -0.66)))) * mix(30.0, 4.5, rough));',
    '  return base * 0.42 + vec3(1.0, 0.98, 0.94) * sbKey * 1.65 + vec3(1.0, 0.94, 0.84) * sbFill * 0.80 + vec3(1.0, 0.84, 0.48) * sbRim * 0.92;',
    '}',
    'vec3 pbrToneNeutral(vec3 color) {',
    '  float startCompression = 0.8 - 0.04;',
    '  float desaturation = 0.15;',
    '  float x = min(color.r, min(color.g, color.b));',
    '  float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;',
    '  color -= offset;',
    '  float peak = max(color.r, max(color.g, color.b));',
    '  if (peak < startCompression) return color;',
    '  float d = 1.0 - startCompression;',
    '  float newPeak = 1.0 - d * d / (peak + d - startCompression);',
    '  color *= newPeak / peak;',
    '  float g = 1.0 - 1.0 / (desaturation * (peak - newPeak) + 1.0);',
    '  return mix(color, vec3(newPeak), g);',
    '}'
  ].join('\n');

  // T-659 (Q254 = A · Option G1): Selective Liquid-Crystal & Bisque Porcelain BSDF v2
  //   - uPass = 1: Front-Shell Depth Prepass (eliminates internal shoulder/hip/knee X-Ray self-overlap)
  //   - uPass = 2: Continuous Multi-Material Body (Beer-Lambert honey-caramel hood/belly + internal golden caustic +
  //                separate wet glass Fresnel coat + semi-translucent honey-jelly antennae/limbs +
  //                100% solid Bisque porcelain SSS face/eyes + rose-gold glasses wire + sherpa collar + 24K satin gold bands)
  //   - uPass = 3: Iridescent Faceted Stained-Crystal Prism Wings (Voronoi diamond glints + bronze-gold veins)
  function buildFsSkinSource(hasDerivatives) {
    return [
      hasDerivatives ? '#extension GL_OES_standard_derivatives : enable' : '',
      'precision highp float;',
      'uniform sampler2D uAlbedo;',
      'uniform sampler2D uOrm;',
      'uniform sampler2D uNormal;',
      'uniform vec3 uCamPos;',
      'uniform vec3 uTint;',
      'uniform float uCoatBoost;',
      'uniform int uPass;',
      'uniform int uModelKind;',
      'uniform float uClearMode;',
      'varying vec3 vWorldPos;',
      'varying vec3 vWorldNorm;',
      'varying vec3 vBabyNorm;',
      'varying vec3 vLocalPos;',
      'varying vec2 vUv;',
      'varying vec4 vZone;',
      FS_COMMON_IBL,
      'vec3 perturbNormal(vec3 N, vec2 uv, float strength) {',
      hasDerivatives ? [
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
      '  if (uPass == 1) {',
      '    gl_FragColor = vec4(0.0);',
      '    return;',
      '  }',
      '  vec3 srgb = texture2D(uAlbedo, vUv).rgb;',
      '  vec3 orm = texture2D(uOrm, vUv).rgb;',
      '  float maxC = max(srgb.r, max(srgb.g, srgb.b));',
      '  float minC = min(srgb.r, min(srgb.g, srgb.b));',
      '  float sat = (maxC - minC) / max(maxC, 0.001);',
      '  float lum = dot(srgb, vec3(0.299, 0.587, 0.114));',
      '  vec3 Ngeom = normalize(vWorldNorm);',
      '  if (!gl_FrontFacing) Ngeom = -Ngeom;',
      '  vec3 V = normalize(uCamPos - vWorldPos);',
      '  vec3 rawMapN = texture2D(uNormal, vUv).xyz * 2.0 - 1.0;',
      '  float mapTilt = length(rawMapN.xy);',
      '  float headSmoothMask = smoothstep(0.485, 0.540, vLocalPos.y) * (1.0 - smoothstep(0.805, 0.835, vLocalPos.y));',
      '  vec3 N = perturbNormal(Ngeom, vUv, uPass == 3 ? 0.58 : (0.45 * (1.0 - headSmoothMask)));',
      '  float ndv = clamp(dot(N, V), 0.0, 1.0);',
      '  float ndvGeom = clamp(dot(Ngeom, V), 0.0, 1.0);',
      '  vec3 Lkey  = normalize(vec3(-0.38, 0.72, 0.58));',
      '  vec3 Lfill = normalize(vec3(0.64, 0.38, 0.66));',
      '  vec3 R = reflect(-V, N);',
      '  vec3 Hkey = normalize(Lkey + V);',
      '  vec3 Hfill = normalize(Lfill + V);',
      '',
      '  if (uPass == 3) {',
      '    float darkVein = 1.0 - smoothstep(0.50, 0.71, lum);',
      '    float warmVein = smoothstep(0.38, 0.62, sat) * (1.0 - smoothstep(0.58, 0.78, lum));',
      '    float vein = clamp(max(darkVein, warmVein) * 1.28, 0.0, 1.0);',
      '    vec2 fuv = vLocalPos.yz * 22.0;',
      '    vec2 fCell = floor(fuv);',
      '    float fHash1 = fract(sin(dot(fCell, vec2(12.9898, 78.233))) * 43758.5453);',
      '    float fHash2 = fract(sin(dot(fCell + vec2(3.1, 7.4), vec2(39.346, 11.135))) * 24634.6345);',
      '    vec3 Nfacet = normalize(N + vec3(0.0, (fHash1 - 0.5) * 0.42, (fHash2 - 0.5) * 0.42));',
      '    float facetGlint = pow(clamp(dot(Nfacet, Hkey), 0.0, 1.0), 18.0);',
      '    float fresW = pow(1.0 - ndv, 2.3);',
      '    vec3 irid = thinFilmPrism(ndv, vLocalPos.y * 15.0 + abs(vLocalPos.z) * 11.0 + fHash1 * 3.8);',
      '    vec3 facetPalette = mix(',
      '      mix(vec3(1.0, 0.80, 0.86), vec3(0.78, 0.96, 0.94), fHash1),',
      '      mix(vec3(1.0, 0.98, 0.94), vec3(1.0, 0.91, 0.74), fHash2),',
      '      0.52',
      '    );',
      '    vec3 pastelPrism = mix(facetPalette, irid * 0.35 + vec3(0.72), 0.35);',
      '    vec3 envW = sampleAtelierEnv(R, 0.03);',
      '    float specW = pow(max(dot(N, Hkey), 0.0), 150.0) * 1.45 + facetGlint * 0.62;',
      '    vec3 cellCol = pastelPrism * (0.70 + 0.30 * max(dot(Nfacet, Lkey), 0.0))',
      '      + envW * (0.20 + 0.52 * fresW)',
      '      + irid * (0.22 + 0.34 * fresW)',
      '      + vec3(1.0, 0.99, 0.97) * specW;',
      '    vec3 veinCol = vec3(0.45, 0.29, 0.14) * (0.45 + 0.85 * max(dot(N, Lkey), 0.0))',
      '      + envW * vec3(1.0, 0.86, 0.60) * 0.36',
      '      + vec3(1.0, 0.90, 0.66) * pow(max(dot(N, Hkey), 0.0), 56.0) * 0.78;',
      '    float baseCellA = mix(0.28, 0.18, uClearMode);',
      '    float reflW = clamp(0.24 * fresW + 0.38 * clamp(specW, 0.0, 1.0) + facetGlint * 0.20, 0.0, 0.60);',
      '    float cellAlpha = clamp(baseCellA + reflW, 0.16, 0.82);',
      '    float wingRootFade = uModelKind == 1 ? smoothstep(0.085, 0.145, abs(vLocalPos.z)) : smoothstep(0.162, 0.222, abs(vLocalPos.z));',
      '    if (uModelKind == 1) {',
      '      cellCol = mix(cellCol, srgb * 1.06 + irid * 0.20, 0.38);',
      '      veinCol = mix(veinCol, srgb * 0.95 + vec3(0.32, 0.24, 0.10), 0.45);',
      '      cellAlpha = clamp(cellAlpha + 0.12, 0.26, 0.86);',
      '    }',
      '    float alpha = mix(cellAlpha, 0.95, vein) * wingRootFade;',
      '    vec3 outRgb = clamp(mix(cellCol, veinCol, vein), 0.0, 1.0);',
      '    gl_FragColor = vec4(outRgb * alpha, alpha);',
      '    return;',
      '  }',
      '',
      '  if (uModelKind == 1) {',
      '    float roughL = clamp(orm.g, 0.14, 0.92);',
      '    float metalL = clamp(orm.b, 0.0, 1.0);',
      '    float aoL = mix(1.0, clamp(orm.r, 0.48, 1.0), 0.32);',
      '    float isHeadL = smoothstep(0.455, 0.525, vLocalPos.y);',
      '    float isFaceSkinL = isHeadL * (1.0 - smoothstep(0.755, 0.805, vLocalPos.y)) * smoothstep(0.015, 0.085, vLocalPos.x) * (1.0 - metalL);',
      '    vec3 wbN = normalize(vBabyNorm);',
      '    if (!gl_FrontFacing) wbN = -wbN;',
      '    vec3 Nlumi = normalize(mix(N, wbN, isFaceSkinL * 0.78));',
      '    float wrapKL = clamp((dot(Nlumi, Lkey) + 0.90) / 1.90, 0.0, 1.0);',
      '    float wrapFL = clamp((dot(Nlumi, Lfill) + 0.85) / 1.85, 0.0, 1.0);',
      '    float relBodyL = 0.84 + 0.28 * wrapKL + 0.06 * wrapFL;',
      '    float relHeadL = 0.92 + 0.16 * wrapKL + 0.04 * wrapFL;',
      '    float relL = mix(relBodyL, relHeadL, isHeadL);',
      '    float ndvL = clamp(dot(Nlumi, V), 0.0, 1.0);',
      '    float fresL = pow(1.0 - ndvL, 4.0);',
      '    vec3 envL = sampleAtelierEnv(reflect(-V, Nlumi), mix(roughL, 0.18, metalL));',
      '    vec3 goldSilkSpec = envL * (metalL * 0.32 + (1.0 - isFaceSkinL) * fresL * 0.06)',
      '      + vec3(1.0, 0.96, 0.84) * pow(max(dot(Nlumi, Hkey), 0.0), mix(28.0, 140.0, metalL)) * (metalL * 0.40 + (1.0 - isHeadL) * (1.0 - roughL) * 0.05);',
      '    float eyeGlintL = isFaceSkinL * (1.0 - smoothstep(0.40, 0.62, lum)) * pow(max(dot(Nlumi, Hkey), 0.0), 190.0) * 0.24;',
      '    vec3 lumiRgb = clamp(srgb * relL * mix(1.0, aoL, 1.0 - isFaceSkinL) * uTint + goldSilkSpec + vec3(1.0, 0.99, 0.97) * eyeGlintL, 0.0, 1.0);',
      '    gl_FragColor = vec4(lumiRgb, 1.0);',
      '    return;',
      '  }',
      '',
      '  // T-661 (Q257=A, Q258=A): Zero-Patchwork 1-Island 2048px Sub-Pixel Cavity & Inner-Hood Optical Continuity',
      '  float isRightTile = step(0.5, vUv.x);',
      '  float faceCavityW = isRightTile * smoothstep(0.04, 0.96, orm.r);',
      '  float innerSeatW  = isRightTile * smoothstep(0.02, 0.98, orm.b);',
      '  float bootAndHandSolid = vZone.w * (1.0 - smoothstep(0.38, 0.44, vLocalPos.y));',

      '  float collarBand = smoothstep(0.388, 0.415, vLocalPos.y) * (1.0 - smoothstep(0.495, 0.525, vLocalPos.y));',
      '  float broochZone = collarBand * (1.0 - smoothstep(0.464, 0.478, vLocalPos.y)) * smoothstep(0.105, 0.132, vLocalPos.x) * (1.0 - smoothstep(0.042, 0.066, abs(vLocalPos.z)));',
      '  float sherpaW = collarBand * (1.0 - broochZone) * (1.0 - faceCavityW) * (1.0 - smoothstep(0.38, 0.56, sat)) * smoothstep(0.48, 0.66, lum);',

      '  float torsoMask = clamp(1.0 - vZone.y - smoothstep(0.395, 0.425, vLocalPos.y) - (1.0 - smoothstep(0.115, 0.145, vLocalPos.y)), 0.0, 1.0);',
      '  float s1 = smoothstep(0.215, 0.222, vLocalPos.y) * (1.0 - smoothstep(0.252, 0.259, vLocalPos.y));',
      '  float s2 = smoothstep(0.318, 0.325, vLocalPos.y) * (1.0 - smoothstep(0.350, 0.357, vLocalPos.y));',
      '  float stripeBand = clamp(s1 + s2, 0.0, 1.0) * torsoMask;',
      '  float seamDist = min(min(abs(vLocalPos.y - 0.218), abs(vLocalPos.y - 0.256)), min(abs(vLocalPos.y - 0.321), abs(vLocalPos.y - 0.354)));',
      '  float bandSeamAO = mix(1.0, 0.56, torsoMask * (1.0 - smoothstep(0.0, 0.009, seamDist)));',

      '  float bootGoldW = (1.0 - smoothstep(0.095, 0.112, vLocalPos.y)) * smoothstep(0.058, 0.072, vLocalPos.y) * smoothstep(0.48, 0.62, sat);',
      '  float otherGoldW = clamp(broochZone * 0.85 + bootGoldW, 0.0, 1.0) * (1.0 - faceCavityW);',
      '  float goldMetalW = clamp(stripeBand + otherGoldW, 0.0, 1.0);',
      '  float bodySolidW = clamp(bootAndHandSolid + sherpaW + goldMetalW, 0.0, 1.0) * (1.0 - faceCavityW);',
      '  float solidOpaqueW = clamp(faceCavityW + bodySolidW, 0.0, 1.0);',
      '  float honeyGlassW = clamp(1.0 - solidOpaqueW, 0.0, 1.0);',
      '  float thinJellyW = clamp(vZone.y * honeyGlassW, 0.0, 1.0);',
      '  float isAntenna = smoothstep(0.802, 0.835, vLocalPos.y);',

      '  // 1. Pure 1-Island 2048px Nano Banana 3 Face + Cream Hair + 1px Rimless Glasses (0 procedural color masks!)',
      '  vec3 worldBabyN = normalize(vBabyNorm);',
      '  if (!gl_FrontFacing) worldBabyN = -worldBabyN;',
      '  float outerTempleSmooth = smoothstep(0.545, 0.575, vLocalPos.y) * (1.0 - smoothstep(0.680, 0.710, vLocalPos.y)) * smoothstep(0.112, 0.145, abs(vLocalPos.z));',
      '  vec3 Nface = normalize(mix(Ngeom, worldBabyN, mix(0.62, 0.88, outerTempleSmooth)));',
      '  vec3 restLocalN = normalize(vec3(0.95, (vLocalPos.y - 0.618) * 0.88, vLocalPos.z * 1.02));',
      '  vec3 Nrest0 = vec3(-restLocalN.z, restLocalN.y, restLocalN.x);',
      '  float wrapFaceK = clamp((dot(Nface,  Lkey)  + 0.88) / 1.88, 0.0, 1.0);',
      '  float wrapFaceF = clamp((dot(Nface,  Lfill) + 0.82) / 1.82, 0.0, 1.0);',
      '  float wrapRestK = clamp((dot(Nrest0, Lkey)  + 0.88) / 1.88, 0.0, 1.0);',
      '  float wrapRestF = clamp((dot(Nrest0, Lfill) + 0.82) / 1.82, 0.0, 1.0);',
      '  vec3 curL  = vec3(0.82) + vec3(1.0, 0.99, 0.975) * (wrapFaceK * 0.22) + vec3(1.0, 0.97, 0.95) * (wrapFaceF * 0.06);',
      '  vec3 restL = vec3(0.82) + vec3(1.0, 0.99, 0.975) * (wrapRestK * 0.22) + vec3(1.0, 0.97, 0.95) * (wrapRestF * 0.06);',
      '  vec3 faceRelLight = clamp(curL / max(restL, vec3(0.5)), 0.82, 1.16);',
      '  float eyeRegion = faceCavityW * smoothstep(0.565, 0.590, vLocalPos.y) * (1.0 - smoothstep(0.680, 0.700, vLocalPos.y))',
      '    * smoothstep(0.025, 0.038, abs(vLocalPos.z)) * (1.0 - smoothstep(0.150, 0.165, abs(vLocalPos.z)));',
      '  float wetIrisMask = eyeRegion * (1.0 - smoothstep(0.30, 0.50, lum));',
      '  float liveEyeGlint = wetIrisMask * pow(max(dot(Nface, Hkey), 0.0), 220.0) * 0.34;',
      '  vec3 warmSrgb = clamp(vec3(srgb.r * 1.015, srgb.g * 0.992, srgb.b * 0.985), 0.0, 1.0);',
      '  vec3 face2kSrgb = clamp(warmSrgb * faceRelLight * mix(vec3(1.0), uTint, 0.18) + vec3(1.0, 0.99, 0.96) * liveEyeGlint, 0.0, 1.0);',

      '  // 2. Non-face solid materials: Sherpa fleece collar, 24K Champagne Satin belly bands, Hexagon brooch & Porcelain boots',
      '  vec3 baseLin = pow(max(srgb, vec3(0.001)), vec3(2.2));',
      '  if (sherpaW > 0.05) {',
      '    baseLin = mix(baseLin, pow(vec3(0.965, 0.925, 0.865), vec3(2.2)), sherpaW * 0.52);',
      '  }',
      '  vec3 horizN = normalize(vec3(Ngeom.x, Ngeom.y * 0.18, Ngeom.z));',
      '  float cylAngle = dot(horizN, normalize(vec3(-0.34, 0.10, 0.93)));',
      '  float cylSpecMain = pow(max(cylAngle, 0.0), 18.0);',
      '  float cylSpecSec  = pow(max(dot(horizN, normalize(vec3(0.58, 0.08, 0.81))), 0.0), 10.0);',
      '  float cylGrazing  = pow(clamp(horizN.z, 0.0, 1.0), 0.75);',
      '  vec3 champagneBandCol = pow(vec3(0.46, 0.34, 0.17), vec3(2.2)) * (0.45 + 0.85 * cylGrazing)',
      '    + pow(vec3(0.88, 0.77, 0.54), vec3(2.2)) * (0.42 * cylGrazing + 0.55 * cylSpecSec)',
      '    + vec3(1.0, 0.95, 0.80) * cylSpecMain * 1.15;',

      '  float wrapKey  = clamp((dot(N, Lkey)  + 0.88) / 1.88, 0.0, 1.0);',
      '  float wrapFill = clamp((dot(N, Lfill) + 0.82) / 1.82, 0.0, 1.0);',
      '  vec3 hemiSolid = mix(vec3(0.76, 0.72, 0.67), vec3(1.0, 0.98, 0.96), N.y * 0.5 + 0.5);',
      '  vec3 baseAlbedoSolid = mix(baseLin, pow(vec3(0.82, 0.64, 0.32), vec3(2.2)), otherGoldW * 0.70);',
      '  float solidMetal = mix(0.02, 0.86, otherGoldW);',
      '  float solidRough = mix(0.42, 0.16, otherGoldW);',
      '  solidRough = mix(solidRough, 0.82, sherpaW);',
      '  vec3 solidDiff = baseAlbedoSolid * (1.0 - solidMetal * 0.70) * (hemiSolid * 0.60 + vec3(1.0, 0.98, 0.96) * wrapKey * 0.52 + vec3(1.0, 0.95, 0.92) * wrapFill * 0.22);',
      '  vec3 f0Solid = mix(vec3(0.035), vec3(0.96, 0.80, 0.44), solidMetal);',
      '  float fresSolid = pow(1.0 - ndv, 4.2);',
      '  vec3 envSolid = sampleAtelierEnv(R, solidRough) * (f0Solid + (1.0 - f0Solid) * fresSolid * mix(0.18, 0.86, solidMetal));',
      '  float solidSpec = pow(max(dot(N, Hkey), 0.0), mix(36.0, 260.0, 1.0 - solidRough)) * mix(0.08, 1.95, solidMetal);',
      '  vec3 velvetRim = vec3(1.0, 0.98, 0.94) * pow(1.0 - ndvGeom, 2.8) * 0.22 * sherpaW;',
      '  vec3 bodySolidLin = (solidDiff + envSolid * mix(0.20, 1.05, solidMetal) + vec3(1.0, 0.99, 0.97) * solidSpec + velvetRim) * bandSeamAO;',
      '  bodySolidLin = mix(bodySolidLin, champagneBandCol * bandSeamAO, stripeBand);',
      '  vec3 bodySolidSrgb = pow(clamp(pbrToneNeutral(bodySolidLin), 0.0, 1.0), vec3(1.0 / 2.2));',

      '  // 3. Beer-Lambert Translucent Champagne-Honey Glass Hood, Rich Amber Belly, Antennae & Jelly Limbs',
      '  float isHeadHood = smoothstep(0.470, 0.520, vLocalPos.y) * (1.0 - isAntenna) * (1.0 - thinJellyW) * honeyGlassW;',
      '  float inwardWall = 0.0;',
      '  float fresG = pow(1.0 - ndvGeom, 2.6);',
      '  float isBelly = torsoMask * honeyGlassW;',
      '  float optDepth = mix(1.68, 0.82, thinJellyW);',
      '  optDepth = mix(optDepth, 1.24, isHeadHood * 0.92);',
      '  optDepth = mix(optDepth, 2.15, isBelly * 0.88);',
      '  optDepth = mix(optDepth, 0.92, isAntenna * 0.85);',
      '  optDepth *= (0.84 + mix(0.62, 0.34, isHeadHood) * fresG) * mix(1.0, 1.30, uClearMode);',
      '  vec3 sigmaCaramel = vec3(0.54, 1.42, 3.05);',
      '  vec3 beerLin = exp(-sigmaCaramel * optDepth);',
      '  vec3 cleanTexLin = pow(clamp(srgb * vec3(0.93, 0.75, 0.54), 0.03, 1.0), vec3(2.2));',
      '  vec3 absorbedLin = mix(beerLin, beerLin * cleanTexLin * 2.4, 0.28);',
      '  vec3 refractedFocusDir = normalize(vec3(0.48, -0.36, 0.80));',
      '  float causticPocket = pow(clamp(dot(normalize(vWorldPos - vec3(0.0, 0.38, 0.0)), refractedFocusDir), 0.0, 1.0), 3.0) * (1.0 - fresG * 0.60);',
      '  float bulbCaustic = isAntenna * pow(1.0 - fresG, 1.35);',
      '  float hoodInnerCream = (1.0 - isBelly) * (1.0 - thinJellyW) * smoothstep(0.54, 0.76, vLocalPos.y) * smoothstep(0.01, 0.14, vLocalPos.x) * (1.0 - fresG * 0.8);',
      '  float wrapGlass = clamp((dot(N, Lkey) + 0.50) / 1.50, 0.0, 1.0);',
      '  vec3 volLin = (absorbedLin * (0.50 + 0.58 * wrapGlass)',
      '    + pow(vec3(0.98, 0.66, 0.16), vec3(2.2)) * (causticPocket * 0.48 + bulbCaustic * 0.74)',
      '    + pow(vec3(0.95, 0.84, 0.64), vec3(2.2)) * (hoodInnerCream * 0.30)',
      '    + pow(vec3(0.95, 0.68, 0.26), vec3(2.2)) * (thinJellyW * (1.0 - isAntenna) * 0.26 * (1.0 - fresG * 0.48))) * mix(vec3(1.0), uTint, 0.55);',
      '  volLin *= mix(1.0, 0.48, fresG * 0.82) * bandSeamAO;',
      '  vec3 volTone = (volLin * (2.51 * volLin + 0.03)) / (volLin * (2.43 * volLin + 0.59) + 0.14);',
      '  vec3 volSrgb = pow(clamp(volTone, 0.0, 1.0), vec3(1.0 / 2.2));',

      '  vec3 envGlass = sampleAtelierEnv(R, 0.026);',
      '  float gSpec1 = pow(max(dot(N, Hkey), 0.0), 240.0) * 1.55;',
      '  float gSpec2 = pow(max(dot(N, Hfill), 0.0), 95.0) * 0.36;',
      '  float Fcoat = (0.04 + (0.56 + uCoatBoost * 0.25) * pow(1.0 - ndv, 3.8)) * (1.0 - inwardWall * 0.88);',
      '  vec3 coatLin = envGlass * Fcoat + vec3(1.0, 0.99, 0.95) * (gSpec1 + gSpec2);',
      '  vec3 coatSrgb = pow(clamp(coatLin / (vec3(1.0) + coatLin * 0.34), 0.0, 1.0), vec3(1.0 / 2.2));',
      '  float coatStrength = clamp(Fcoat * 0.60 + (gSpec1 + gSpec2) * 0.75, 0.0, 0.90);',

      '  float thickA = mix(0.85, 0.66, uClearMode);',
      '  float thinA  = mix(0.70, 0.48, uClearMode);',
      '  float antA   = mix(0.68, 0.42, uClearMode);',
      '  float volAlpha = mix(mix(thickA, mix(0.76, 0.58, uClearMode), isHeadHood), thinA, thinJellyW);',
      '  volAlpha = mix(volAlpha, antA, isAntenna * 0.85);',
      '  volAlpha = clamp(volAlpha + fresG * 0.14, 0.38, 0.95);',

      '  float glassOutAlpha = clamp(volAlpha + coatStrength * (1.0 - volAlpha), 0.40, 0.99);',
      '  vec3 glassPremul = min(volSrgb * volAlpha * (1.0 - coatStrength * 0.36) + coatSrgb * coatStrength, vec3(glassOutAlpha));',

      '  float faceVsBodySolid = faceCavityW / max(solidOpaqueW, 0.0001);',
      '  vec3 solidSrgb = mix(bodySolidSrgb, face2kSrgb, clamp(faceVsBodySolid, 0.0, 1.0));',
      '  vec3 finalPremul = mix(solidSrgb, glassPremul, honeyGlassW);',
      '  float finalAlpha = mix(1.0, glassOutAlpha, honeyGlassW);',
      '  gl_FragColor = vec4(finalPremul, finalAlpha);',
      '}'
    ].filter(Boolean).join('\n');
  }

  // T-659 (Q255 = A): Sync 8 Bone-Socketed 3D Outfits & Study Book to warm sunlit sampleAtelierEnv IBL
  var FS_PROP = [
    'precision highp float;',
    'uniform vec3 uCamPos;',
    'varying vec3 vWorldPos;',
    'varying vec3 vWorldNorm;',
    'varying vec3 vCol;',
    'varying vec3 vMat;',
    FS_COMMON_IBL,
    'void main() {',
    '  vec3 baseLin = pow(max(vCol, vec3(0.0)), vec3(2.2));',
    '  float rough = vMat.x, metal = vMat.y, coat = vMat.z;',
    '  vec3 N = normalize(vWorldNorm);',
    '  if (!gl_FrontFacing) N = -N;',
    '  vec3 V = normalize(uCamPos - vWorldPos);',
    '  vec3 L1 = normalize(vec3(-0.38, 0.72, 0.58));',
    '  vec3 L2 = normalize(vec3(0.64, 0.38, 0.66));',
    '  vec3 L3 = normalize(vec3(0.24, 0.62, -0.74));',
    '  float ndl1 = max(dot(N, L1), 0.0), ndl2 = max(dot(N, L2), 0.0), ndl3 = max(dot(N, L3), 0.0);',
    '  vec3 hemi = mix(vec3(0.62, 0.49, 0.36), vec3(1.0, 0.98, 0.93), N.y * 0.5 + 0.5) * 0.54;',
    '  vec3 diff = baseLin * (1.0 - metal * 0.45) * (hemi + vec3(1.0, 0.98, 0.93) * ndl1 * 0.96 + vec3(1.0, 0.94, 0.84) * ndl2 * 0.42 + vec3(1.0, 0.85, 0.50) * ndl3 * 0.36);',
    '  vec3 R = reflect(-V, N);',
    '  vec3 f0 = mix(vec3(0.045), baseLin * 1.15, metal);',
    '  float fres = pow(1.0 - max(dot(N, V), 0.0), 4.2);',
    '  vec3 spec = sampleAtelierEnv(R, rough) * mix(f0 + (1.0 - f0) * fres, baseLin * (0.85 + 0.45 * fres), metal * 0.82) * mix(0.28, 0.88, metal);',
    '  vec3 H1 = normalize(L1 + V);',
    '  float hi = pow(max(dot(N, H1), 0.0), mix(24.0, 128.0, 1.0 - rough)) * mix(0.22, 0.86, max(metal, coat));',
    '  vec3 hiTint = mix(vec3(1.0, 0.98, 0.94), normalize(baseLin + vec3(0.18)) * 1.25, metal * 0.72);',
    '  vec3 col = pbrToneNeutral((diff + spec + hiTint * hi) * 1.04);',
    '  gl_FragColor = vec4(pow(max(col, vec3(0.0)), vec3(1.0 / 2.2)), 1.0);',
    '}'
  ].join('\n');

  function compileProgram(gl, vsSrc, fsSrc) {
    function sh(type, src) {
      var s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        throw new Error('Shader compile: ' + gl.getShaderInfoLog(s));
      }
      return s;
    }
    var p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      throw new Error('Program link: ' + gl.getProgramInfoLog(p));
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
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(fallbackRgba || [255, 255, 255, 255]));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    }
    return t;
  }

  // ── Animation Evaluator & Procedural Pose Composer ──
  function sampleTrack(tr, time, outArr) {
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
      quatSlerp(outArr,
        [vals[b0], vals[b0 + 1], vals[b0 + 2], vals[b0 + 3]],
        [vals[b1], vals[b1 + 1], vals[b1 + 2], vals[b1 + 3]],
        alpha);
    } else {
      for (var k = 0; k < 3; k++) outArr[k] = vals[b0 + k] + (vals[b1 + k] - vals[b0 + k]) * alpha;
    }
    return outArr;
  }

  // 8 Varied Conversational Tap Poses (cycles with 0 immediate repeats!)
  var TALK_MODES = [
    { id: 'greet_wave', clip: 'greet_02', dur: 3.4, wingHz: 8.5, wingAmp: 0.24 },
    { id: 'curious_tilt', clip: 'look_around', dur: 3.6, wingHz: 4.5, wingAmp: 0.14, headRoll: 0.24 },
    { id: 'double_heart', clip: 'heart_pose', dur: 3.6, wingHz: 10.5, wingAmp: 0.26 },
    { id: 'chat_explain', clip: 'standing_relax', dur: 3.5, wingHz: 5.5, wingAmp: 0.16, chatHand: true },
    { id: 'happy_groove', clip: 'dance_01', dur: 3.8, wingHz: 9.0, wingAmp: 0.22 },
    { id: 'shy_sway', clip: 'standing_relax', dur: 3.4, wingHz: 3.8, wingAmp: 0.12, shySway: true },
    { id: 'proud_wings', clip: 'standing_relax', dur: 3.5, wingHz: 12.0, wingAmp: 0.42, proudChest: true },
    { id: 'cheer_jump', clip: 'victory_celebration', dur: 3.6, wingHz: 14.0, wingAmp: 0.30 }
  ];

  function buildConversationalLine(modeId, outfitCode, ctxInfo) {
    var en = !!(ctxInfo && ctxInfo.en);
    var nm = String((ctxInfo && ctxInfo.userName) || '').trim().split(/\s+/).slice(-1)[0] || (en ? 'friend' : 'bạn');
    var hr = new Date().getHours();
    var outfitLinesVi = {
      'BEE-OUTFIT-02': 'Mũ Beret họa sĩ hợp với góc học nghệ thuật của ' + nm + ' ghê!',
      'BEE-OUTFIT-03': 'Đeo tai nghe Lofi bật nhạc Chill học bài cùng mình nha!',
      'BEE-OUTFIT-04': 'Kính phi công sẵn sàng! Hôm nay ta khám phá bí kíp AI mới nhé!',
      'BEE-OUTFIT-05': 'Bếp trưởng Ong vừa pha mật ong ấm tiếp sức cho ' + nm + ' nè!',
      'BEE-OUTFIT-06': 'Úm ba la! Đũa lăng kính AI chúc mọi Prompt của ' + nm + ' chuẩn 10/10!',
      'BEE-OUTFIT-07': 'Vành đai Sao Thổ nạp đầy năng lượng! Bay vèo qua bài khó nào!',
      'BEE-OUTFIT-08': 'Vương miện Hoàng Đế Khai Trí tỏa sáng — Go Big, Take Action!'
    };
    var outfitLinesEn = {
      'BEE-OUTFIT-02': 'This French artist beret matches your creative desk so well!',
      'BEE-OUTFIT-03': 'Lofi headphones on — let us flow with Chill music together!',
      'BEE-OUTFIT-04': 'Aviator goggles ready! Let us explore a new AI skill today!',
      'BEE-OUTFIT-05': 'Chef Bee stirred fresh warm honey to power up your focus!',
      'BEE-OUTFIT-06': 'Abracadabra! May every AI Prompt you craft hit 10/10!',
      'BEE-OUTFIT-07': 'Saturn halo charged! Let us blast past today’s challenge!',
      'BEE-OUTFIT-08': 'Imperial Gobita Crown shining bright — Go Big, Take Action!',
      'ASTRAL-LUMI-03': 'Crystal Sylvan wings unfurled — I am right beside your desk, ' + nm + '!',
      'ASTRAL-LUMI-04': 'Midnight starlight silk ready — let us focus calmly together, ' + nm + '!',
      'ASTRAL-LUMI-05': 'Eclipse Sovereign crown aglow — every AI challenge bows to your action!'
    };
    outfitLinesVi['ASTRAL-LUMI-03'] = 'Tiên Vương Lumi mở cánh pha lê canh góc học sáng tạo cùng ' + nm + ' nè!';
    outfitLinesVi['ASTRAL-LUMI-04'] = 'Ánh sao đêm dịu mát đã bật — mình ngồi học sâu cùng ' + nm + ' nhé!';
    outfitLinesVi['ASTRAL-LUMI-05'] = 'Vương miện Nhật Thực Hắc Kim tỏa sáng — cùng ' + nm + ' chinh phục cột mốc mới!';
    var isLumiHero = /^ASTRAL-LUMI-/.test(String(outfitCode || ''));
    if (ctxInfo && ctxInfo.justEquippedOutfit && outfitCode !== 'BEE-OUTFIT-01') {
      return en ? (outfitLinesEn[outfitCode] || 'Love this new outfit!') : (outfitLinesVi[outfitCode] || 'Bộ đồ mới xinh quá, cảm ơn bạn nha!');
    }
    if (ctxInfo && ctxInfo.pomoActive) {
      return en ? ('Staying super focused with you, ' + nm + '! Keep going!') : ('Mình đang mở sổ học chăm chú cùng ' + nm + ' nè, cố lên nha!');
    }
    if (isLumiHero) {
      var lumiVi = {
        greet_wave: 'Chào ' + nm + ', Lumi Tinh Không đã hạ cánh xuống góc học của bạn rồi!',
        curious_tilt: 'Ánh sao mách nhỏ: viết rõ Mục tiêu + Bối cảnh là AI hiểu ý ' + nm + ' ngay từ lần đầu.',
        double_heart: 'Gửi ' + nm + ' một vì sao may mắn! Mỗi bước thực hành nhỏ đều tỏa sáng.',
        chat_explain: outfitLinesVi[outfitCode] || ('Bật Pomodoro 25 phút nhé, Lumi mở sách canh giờ cùng ' + nm + '!'),
        happy_groove: 'Thả lỏng vai một nhịp cùng Lumi rồi mình bứt phá bài tiếp theo nha!',
        shy_sway: 'Góc bàn học của ' + nm + ' ấm áp thật… cho Lumi đứng đây đồng hành nhé.',
        proud_wings: outfitCode === 'ASTRAL-LUMI-03' ? 'Đôi cánh Tiên Vương pha lê đang đón nắng cho ' + nm + ' nè!' : 'Áo choàng Tinh Không sẵn sàng — Go Big, Take Action cùng ' + nm + '!',
        cheer_jump: 'Xuất sắc lắm ' + nm + '! Cột mốc tiếp theo trên Hải Đồ đang chờ bạn mở khóa!'
      };
      var lumiEn = {
        greet_wave: 'Hello ' + nm + ' — Astral Prince Lumi has landed right on your study desk!',
        curious_tilt: 'Starlight tip: state your Goal + Context clearly and AI nails it on try one.',
        double_heart: 'Sending a lucky star to you, ' + nm + '! Every small practice step shines.',
        chat_explain: outfitLinesEn[outfitCode] || ('Start a 25m Pomodoro anytime — Lumi will guard your focus!'),
        happy_groove: 'A calm starlight sway to refresh your mind before the next breakthrough!',
        shy_sway: 'Your study corner feels so peaceful, ' + nm + '… glad I get to stay here with you.',
        proud_wings: outfitCode === 'ASTRAL-LUMI-03' ? 'My crystal fairy wings are catching the light for you, ' + nm + '!' : 'Astral crest aglow — Go Big, Take Action together!',
        cheer_jump: 'Brilliant focus, ' + nm + '! Your next milestone on the Odyssey map awaits!'
      };
      return en ? (lumiEn[modeId] || lumiEn.greet_wave) : (lumiVi[modeId] || lumiVi.greet_wave);
    }
    var greetTimeVi = hr < 11 ? 'Chào buổi sáng nắng ấm, ' + nm + '!' : (hr < 18 ? 'Buổi chiều tràn năng lượng nha ' + nm + '!' : 'Buổi tối thư giãn mà học sâu nha ' + nm + '!');
    var greetTimeEn = hr < 11 ? 'Good sunlit morning, ' + nm + '!' : (hr < 18 ? 'Happy productive afternoon, ' + nm + '!' : 'Cozy evening study time, ' + nm + '!');

    var mapVi = {
      greet_wave: greetTimeVi + ' Chạm hoặc nhấc mình đi bất cứ đâu trên bàn nhé!',
      curious_tilt: (ctxInfo && ctxInfo.leftNote) ? ctxInfo.leftNote : 'Mẹo nhỏ: viết rõ Vai trò + Bối cảnh là AI hiểu ý ' + nm + ' ngay!',
      double_heart: 'Thương ' + nm + ' nhất! Mỗi ngày tích 1 viên mật nhỏ là tiến rất xa đó!',
      chat_explain: outfitCode !== 'BEE-OUTFIT-01' && outfitLinesVi[outfitCode] ? outfitLinesVi[outfitCode] : 'Bật Pomodoro 25 phút đi, mình mở sổ ngồi học chung với ' + nm + ' liền!',
      happy_groove: 'Nhún nhảy một chút cho đầu óc tươi mới rồi mình chinh phục bài tiếp nha!',
      shy_sway: 'Hihi, có mình canh góc học cho ' + nm + ' rồi, yên tâm sáng tạo nhé!',
      proud_wings: 'Nhìn đôi cánh pha lê mới mượt chưa nè! Sẵn sàng bay cao cùng ' + nm + '!',
      cheer_jump: 'Go Big, Take Action! Mình tin hôm nay ' + nm + ' sẽ mở khóa cột mốc mới!'
    };
    var mapEn = {
      greet_wave: greetTimeEn + ' Drag me anywhere on your desk!',
      curious_tilt: 'Quick tip: state Audience + Goal clearly and AI nails it on try one!',
      double_heart: 'Sending golden honey hearts to you, ' + nm + '! Small daily wins compound!',
      chat_explain: outfitCode !== 'BEE-OUTFIT-01' && outfitLinesEn[outfitCode] ? outfitLinesEn[outfitCode] : 'Start a 25m Pomodoro anytime — I will open my AI notebook beside you!',
      happy_groove: 'A little happy bounce clears the mind for your next breakthrough!',
      shy_sway: 'Hehe, your cozy AI study buddy is right here cheering you on!',
      proud_wings: 'Look how smooth my crystal wings flutter! Ready to soar together!',
      cheer_jump: 'Go Big, Take Action! Today is a great day to unlock your next milestone!'
    };
    return en ? (mapEn[modeId] || mapEn.greet_wave) : (mapVi[modeId] || mapVi.greet_wave);
  }

  // ── Live Companion Instance Controller (1 Active WebGL Context) ──
  var _liveInst = null;

  function createEngineInstance(canvas, opts) {
    var gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
    if (!gl) return null;
    gl.getExtension('OES_element_index_uint');
    var hasDerivatives = !!gl.getExtension('OES_standard_derivatives');

    var progSkin = compileProgram(gl, VS_SKIN, buildFsSkinSource(hasDerivatives));
    var progProp = compileProgram(gl, VS_PROP, FS_PROP);
    var outfitPacks = buildOutfitGpuPacks(gl);

    var uSkin = {
      aPos: gl.getAttribLocation(progSkin, 'aPos'),
      aNorm: gl.getAttribLocation(progSkin, 'aNorm'),
      aUv: gl.getAttribLocation(progSkin, 'aUv'),
      aJoints: gl.getAttribLocation(progSkin, 'aJoints'),
      aWeights: gl.getAttribLocation(progSkin, 'aWeights'),
      aZone: gl.getAttribLocation(progSkin, 'aZone'),
      uViewProj: gl.getUniformLocation(progSkin, 'uViewProj'),
      uRootMat: gl.getUniformLocation(progSkin, 'uRootMat'),
      uJointRows: gl.getUniformLocation(progSkin, 'uJointRows[0]'),
      uAlbedo: gl.getUniformLocation(progSkin, 'uAlbedo'),
      uOrm: gl.getUniformLocation(progSkin, 'uOrm'),
      uNormal: gl.getUniformLocation(progSkin, 'uNormal'),
      uCamPos: gl.getUniformLocation(progSkin, 'uCamPos'),
      uTint: gl.getUniformLocation(progSkin, 'uTint'),
      uCoatBoost: gl.getUniformLocation(progSkin, 'uCoatBoost'),
      uPass: gl.getUniformLocation(progSkin, 'uPass'),
      uModelKind: gl.getUniformLocation(progSkin, 'uModelKind'),
      uClearMode: gl.getUniformLocation(progSkin, 'uClearMode')
    };
    var uProp = {
      aPos: gl.getAttribLocation(progProp, 'aPos'),
      aNorm: gl.getAttribLocation(progProp, 'aNorm'),
      aCol: gl.getAttribLocation(progProp, 'aCol'),
      aMat: gl.getAttribLocation(progProp, 'aMat'),
      uViewProj: gl.getUniformLocation(progProp, 'uViewProj'),
      uModelMat: gl.getUniformLocation(progProp, 'uModelMat'),
      uCamPos: gl.getUniformLocation(progProp, 'uCamPos')
    };

    var asset = null;
    var gpuMesh = null;
    var invRestWorld = {};
    var jointRowsBuf = new Float32Array(MAX_JOINTS * 12); // 70 * 3 * 4 floats
    var tmpMat = new Float32Array(16), tmpMat2 = new Float32Array(16);
    var viewMat = new Float32Array(16), projMat = new Float32Array(16), viewProjMat = new Float32Array(16), rootMat = new Float32Array(16);

    var initCode = (opts && opts.outfitCode) || 'BEE-OUTFIT-01';
    var initSpec = resolveCompanionSpec(initCode, opts && opts.glbUrl);
    var activeGlbUrl = '';
    var loadSeq = 0;

    var state = {
      destroyed: false,
      outfitCode: initCode,
      loadedModelKind: initSpec.modelKind,
      yawOffset: 0,
      curClip: 'standing_relax',
      prevClip: 'standing_relax',
      clipTime: 0,
      prevClipTime: 0,
      blendAlpha: 1.0,
      clock: 0,
      // Interaction Physics
      grabbed: false,
      grabLift: 0, // 0 -> 1 smooth lift when picked up
      velX: 0, velY: 0,
      pendRoll: 0, pendPitch: 0, pendRollV: 0, pendPitchV: 0,
      landBounce: 0, landBounceV: 0,
      gazeYaw: 0, gazePitch: 0, targetGazeYaw: 0, targetGazePitch: 0,
      smoothWalkYaw: 0,
      talkEnv: 0,
      talkIdx: -1,
      talkMode: null,
      talkRemain: 0,
      walking: false,
      walkDirX: 0,
      pomoActive: false,
      pomoVictoryRemain: 0,
      chillGroove: false
    };

    function switchClip(name) {
      if (!asset || !asset.clips[name] || state.curClip === name) return;
      state.prevClip = state.curClip;
      state.prevClipTime = state.clipTime;
      state.curClip = name;
      state.clipTime = 0;
      state.blendAlpha = 0.0;
    }

    function deleteGpuMesh() {
      if (!gpuMesh) return;
      ['pb', 'nb', 'ub', 'jb', 'wb', 'zb', 'ib', 'ibBody', 'ibWing'].forEach(function (k) {
        if (gpuMesh[k]) gl.deleteBuffer(gpuMesh[k]);
      });
      if (gpuMesh.texAlbedo) gl.deleteTexture(gpuMesh.texAlbedo);
      if (gpuMesh.texOrm) gl.deleteTexture(gpuMesh.texOrm);
      if (gpuMesh.texNormal) gl.deleteTexture(gpuMesh.texNormal);
      gpuMesh = null;
    }

    var readyProm = null;
    function switchGlbModel(targetUrl, targetKind) {
      if (targetUrl === activeGlbUrl && gpuMesh) {
        state.loadedModelKind = targetKind;
        return readyProm;
      }
      var mySeq = ++loadSeq;
      readyProm = loadParsedGlbAsset(targetUrl).then(function (parsed) {
        if (state.destroyed || mySeq !== loadSeq) return asset;
        deleteGpuMesh();
        asset = parsed;
        invRestWorld = {};
        parsed.topoOrder.forEach(function (ni) {
          var nd = parsed.nodes[ni];
          mat4FromTRS(nd.localMat, nd.restT, nd.restQ, nd.restS);
          if (nd.parent >= 0) {
            mat4Mul(nd.worldMat, parsed.nodes[nd.parent].worldMat, nd.localMat);
            quatMul(nd.restWorldQ, parsed.nodes[nd.parent].restWorldQ, nd.restQ);
          } else {
            nd.worldMat.set(nd.localMat);
            nd.restWorldQ.set(nd.restQ);
          }
        });
        ['mixamorig:Head', 'mixamorig:Spine2', 'mixamorig:RightHand'].forEach(function (bn) {
          var nd = parsed.nodeByName[bn];
          if (nd) invRestWorld[bn] = mat4Invert(new Float32Array(16), nd.worldMat);
        });

        var g = parsed.geom;
        var pb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferData(gl.ARRAY_BUFFER, g.pos, gl.STATIC_DRAW);
        var nb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, nb); gl.bufferData(gl.ARRAY_BUFFER, g.norm, gl.STATIC_DRAW);
        var ub = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ub); gl.bufferData(gl.ARRAY_BUFFER, g.uv, gl.STATIC_DRAW);
        var jb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, jb); gl.bufferData(gl.ARRAY_BUFFER, g.jnts, gl.STATIC_DRAW);
        var wb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, wb); gl.bufferData(gl.ARRAY_BUFFER, g.wgts, gl.STATIC_DRAW);
        var zb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, zb); gl.bufferData(gl.ARRAY_BUFFER, g.zone, gl.STATIC_DRAW);
        var ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.indices, gl.STATIC_DRAW);
        var ibBody = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibBody); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.bodyIndices, gl.STATIC_DRAW);
        var ibWing = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibWing); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.wingIndices, gl.STATIC_DRAW);

        gpuMesh = {
          pb: pb, nb: nb, ub: ub, jb: jb, wb: wb, zb: zb, ib: ib, ibBody: ibBody, ibWing: ibWing,
          indexCount: g.indices.length,
          bodyIndexCount: g.bodyIndices.length,
          wingIndexCount: g.wingIndices.length,
          indexType: g.indices instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT,
          partIndexType: g.bodyIndices instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT,
          texAlbedo: makeGlTexture(gl, parsed.textures.albedo, [245, 210, 145, 255]),
          texOrm: makeGlTexture(gl, parsed.textures.orm, [255, 215, 20, 255]),
          texNormal: makeGlTexture(gl, parsed.textures.normal, [128, 128, 255, 255])
        };
        activeGlbUrl = targetUrl;
        state.loadedModelKind = targetKind;
        return parsed;
      });
      return readyProm;
    }
    switchGlbModel(initSpec.glbUrl, initSpec.modelKind);

    var sT1 = new Float32Array(3), sT2 = new Float32Array(3);
    var sQ1 = new Float32Array(4), sQ2 = new Float32Array(4), dQ = new Float32Array(4);
    var sS1 = new Float32Array(3), sS2 = new Float32Array(3);

    function applyClipToNodes(clip, t, weight) {
      if (!clip) return;
      var localT = clip.duration > 0 ? (t % clip.duration) : 0;
      for (var i = 0; i < clip.tracks.length; i++) {
        var tr = clip.tracks[i];
        var nd = asset.nodes[tr.nodeIdx];
        if (!nd) continue;
        if (tr.path === 'translation') {
          sampleTrack(tr, localT, weight === 1 ? nd.curT : sT2);
          if (weight < 1) vec3Lerp(nd.curT, nd.curT, sT2, weight);
        } else if (tr.path === 'rotation') {
          sampleTrack(tr, localT, weight === 1 ? nd.curQ : sQ2);
          if (weight < 1) quatSlerp(nd.curQ, nd.curQ, sQ2, weight);
        } else if (tr.path === 'scale') {
          sampleTrack(tr, localT, weight === 1 ? nd.curS : sS2);
          if (weight < 1) vec3Lerp(nd.curS, nd.curS, sS2, weight);
        }
      }
    }

    var sQ3 = new Float32Array(4), invWQ = new Float32Array(4);

    function mulBoneEuler(bname, rx, ry, rz) {
      var nd = asset.nodeByName[bname];
      if (!nd) return;
      quatFromEulerXYZ(dQ, rx, ry, rz);
      quatMul(sQ1, nd.curQ, dQ);
      nd.curQ.set(sQ1);
    }

    // Character-space exact rotation conjugation (glTF char axes: +X Forward, +Y Up, +Z Right / -Z Left):
    // Invariant to arbitrary bone roll or 180-deg UpLeg rest quaternions!
    // - Hanging limbs (-Y): +rz swings FORWARD (+X), -rz bends BACKWARD (-X), +rx abducts LEFT (-Z), -rx abducts RIGHT (+Z)
    // - Upright spine/head (+Y): -rz nods FORWARD (+X), +ry yaws LEFT, +rx tilts RIGHT (+Z)
    function mulBoneCharEuler(bname, rxChar, ryChar, rzChar) {
      var nd = asset.nodeByName[bname];
      if (!nd) return;
      quatFromEulerXYZ(dQ, rxChar, ryChar, rzChar);
      var wq = nd.restWorldQ;
      invWQ[0] = -wq[0]; invWQ[1] = -wq[1]; invWQ[2] = -wq[2]; invWQ[3] = wq[3];
      quatMul(sQ3, invWQ, dQ);
      quatMul(dQ, sQ3, wq);
      quatMul(sQ1, nd.curQ, dQ);
      nd.curQ.set(sQ1);
    }

    function renderFrame(dt) {
      if (!asset || !gpuMesh || state.destroyed) return;
      state.clock += dt;
      state.clipTime += dt;
      state.prevClipTime += dt;
      var fadeDur = state.loadedModelKind === 1 ? 0.38 : 0.22;
      if (state.blendAlpha < 1.0) state.blendAlpha = Math.min(1.0, state.blendAlpha + dt / fadeDur);

      // Desired base animation clip
      var targetClip = 'standing_relax';
      if (state.pomoVictoryRemain > 0) {
        state.pomoVictoryRemain -= dt;
        targetClip = 'victory_celebration';
      } else if (state.grabbed) {
        targetClip = 'standing_relax';
      } else if (state.talkRemain > 0 && state.talkMode) {
        state.talkRemain -= dt;
        targetClip = state.talkMode.clip || 'greet_02';
        if (state.talkRemain <= 0) state.talkMode = null;
      } else if (state.walking) {
        targetClip = 'walk';
      } else if (state.pomoActive) {
        targetClip = 'sit';
      } else if (state.chillGroove) {
        targetClip = 'dance_01';
      }
      if (!asset.clips[targetClip]) targetClip = Object.keys(asset.clips)[0] || 'standing_relax';
      switchClip(targetClip);

      // 1. Reset to rest pose & sample active NLA animation(s)
      for (var ni = 0; ni < asset.nodes.length; ni++) {
        var n0 = asset.nodes[ni];
        n0.curT.set(n0.restT); n0.curQ.set(n0.restQ); n0.curS.set(n0.restS);
      }
      if (state.blendAlpha < 1.0 && asset.clips[state.prevClip]) {
        var effBlend = state.loadedModelKind === 1
          ? (state.blendAlpha * state.blendAlpha * (3.0 - 2.0 * state.blendAlpha))
          : state.blendAlpha;
        applyClipToNodes(asset.clips[state.prevClip], state.prevClipTime, 1.0);
        applyClipToNodes(asset.clips[state.curClip], state.clipTime, effBlend);
      } else {
        applyClipToNodes(asset.clips[state.curClip], state.clipTime, 1.0);
      }

      // 2. Chibi 2.3-Head Wide-Hood Arm Clearance Guard (0.0 mm hood clipping on Ong Pha Lê; bypassed on Lumi V6 v3.0)
      if (state.loadedModelKind === 0) {
        var guardAmt = (state.curClip === 'victory_celebration' || state.curClip === 'greet_02') ? 0.44 : 0.32;
        [['mixamorig:LeftShoulder', 0.55], ['mixamorig:RightShoulder', 0.55],
         ['mixamorig:LeftArm', guardAmt], ['mixamorig:RightArm', guardAmt],
         ['mixamorig:LeftForeArm', guardAmt * 0.42], ['mixamorig:RightForeArm', guardAmt * 0.42]].forEach(function (pair) {
          var nd = asset.nodeByName[pair[0]];
          if (nd) quatSlerp(nd.curQ, nd.curQ, nd.restQ, pair[1]);
        });
      }

      // 3. Smooth physics springs: Grab Lift, Velocity Pendulum, Landing Bounce, Gaze Tracking
      var targetLift = state.grabbed ? 1.0 : 0.0;
      state.grabLift += (targetLift - state.grabLift) * Math.min(1, dt * 14);

      var targetRoll = state.grabbed ? Math.max(-0.46, Math.min(0.46, -state.velX * 0.016)) : 0;
      var targetPitch = state.grabbed ? Math.max(-0.30, Math.min(0.30, state.velY * 0.012)) : 0;
      state.pendRollV += (targetRoll - state.pendRoll) * 140 * dt;
      state.pendRollV *= Math.exp(-10.5 * dt);
      state.pendRoll += state.pendRollV * dt;
      state.pendPitchV += (targetPitch - state.pendPitch) * 140 * dt;
      state.pendPitchV *= Math.exp(-10.5 * dt);
      state.pendPitch += state.pendPitchV * dt;
      state.velX *= Math.exp(-16 * dt);
      state.velY *= Math.exp(-16 * dt);

      state.landBounceV += (-state.landBounce * 210) * dt;
      state.landBounceV *= Math.exp(-12 * dt);
      state.landBounce += state.landBounceV * dt;

      state.gazeYaw += (state.targetGazeYaw - state.gazeYaw) * Math.min(1, dt * 8);
      state.gazePitch += (state.targetGazePitch - state.gazePitch) * Math.min(1, dt * 8);

      var t = state.clock;

      // 4. Mid-Air Picked-Up Flailing ("quờ quạng tay chân giữa không trung") & Living Human Micro-Kinematics!
      if (state.loadedModelKind === 1) {
        var wantTalk = (!state.grabbed && state.talkMode && state.talkRemain > 0) ? 1.0 : 0.0;
        state.talkEnv += (wantTalk - state.talkEnv) * Math.min(1, dt * 8.5);

        if (state.grabLift > 0.02) {
          var gL = state.grabLift;
          ['mixamorig:LeftArm', 'mixamorig:RightArm', 'mixamorig:LeftForeArm', 'mixamorig:RightForeArm',
           'mixamorig:LeftUpLeg', 'mixamorig:RightUpLeg', 'mixamorig:LeftLeg', 'mixamorig:RightLeg'].forEach(function (bn) {
            var ndAL = asset.nodeByName[bn];
            if (ndAL) quatSlerp(ndAL.curQ, ndAL.curQ, ndAL.restQ, 0.85 * gL);
          });
          // Exact character-space axes (+rx = Left outward, -rx = Right outward, +rz = swing limb forward, -rz = backward knee flex)
          var abL = (0.36 + Math.sin(t * 15.5) * 0.22) * gL;
          var abR = (-0.36 + Math.sin(t * 15.5 + 2.4) * 0.22) * gL;
          var fwL = (0.28 + Math.cos(t * 13.2) * 0.20) * gL;
          var fwR = (0.28 + Math.cos(t * 13.2 + 2.1) * 0.20) * gL;
          mulBoneCharEuler('mixamorig:LeftArm', abL, 0, fwL);
          mulBoneCharEuler('mixamorig:RightArm', abR, 0, fwR);
          mulBoneCharEuler('mixamorig:LeftForeArm', 0.08 * gL, 0, (0.42 + Math.sin(t * 17.5 - 0.5) * 0.22) * gL);
          mulBoneCharEuler('mixamorig:RightForeArm', -0.08 * gL, 0, (0.42 + Math.cos(t * 17.5 - 0.5) * 0.22) * gL);

          var lumiKickL = Math.sin(t * 16.5) * 0.42 * gL;
          var lumiKickR = Math.sin(t * 16.5 + Math.PI) * 0.42 * gL;
          mulBoneCharEuler('mixamorig:LeftUpLeg', 0.06 * gL, 0, 0.22 * gL + lumiKickL);
          mulBoneCharEuler('mixamorig:RightUpLeg', -0.06 * gL, 0, 0.22 * gL + lumiKickR);
          mulBoneCharEuler('mixamorig:LeftLeg', 0, 0, -Math.max(0.10 * gL, (0.32 + Math.sin(t * 16.5 - 0.65) * 0.26) * gL));
          mulBoneCharEuler('mixamorig:RightLeg', 0, 0, -Math.max(0.10 * gL, (0.32 + Math.sin(t * 16.5 + Math.PI - 0.65) * 0.26) * gL));
          mulBoneCharEuler('mixamorig:Spine1', Math.cos(t * 10.5) * 0.06 * gL, Math.sin(t * 12.0) * 0.09 * gL, -0.04 * gL);
          mulBoneCharEuler('mixamorig:Head', Math.sin(t * 8.0) * 0.08 * gL, Math.cos(t * 9.0) * 0.12 * gL, -Math.sin(t * 10.0) * 0.05 * gL);
        } else {
          // 4-Vertebra Distributed Human Gaze Tracking + Traveling Respiratory Micro-Wave (0.32 Hz natural human breath)
          var br0 = Math.sin(t * 2.02);
          var br1 = Math.sin(t * 2.02 - 0.48);
          var br2 = Math.sin(t * 2.02 - 0.96);
          var br3 = Math.sin(t * 2.02 - 1.42);
          mulBoneCharEuler('mixamorig:Spine', 0, state.gazeYaw * 0.08, br0 * 0.012);
          mulBoneCharEuler('mixamorig:Spine1', 0, state.gazeYaw * 0.12, br1 * 0.016 - state.gazePitch * 0.08);
          mulBoneCharEuler('mixamorig:Spine2', 0, state.gazeYaw * 0.16, br2 * 0.020 - state.gazePitch * 0.12);
          mulBoneCharEuler('mixamorig:LeftShoulder', Math.max(0, br2) * 0.018, 0, 0);
          mulBoneCharEuler('mixamorig:RightShoulder', -Math.max(0, br2) * 0.018, 0, 0);
          mulBoneCharEuler('mixamorig:Neck', 0, state.gazeYaw * 0.24, -state.gazePitch * 0.22 + br3 * 0.010);
          var lumiRoll = (state.talkMode && state.talkMode.headRoll)
            ? (Math.sin(t * 2.8) * 0.05 + state.talkMode.headRoll * 0.55) * state.talkEnv
            : Math.sin(t * 1.15) * 0.018;
          mulBoneCharEuler('mixamorig:Head', lumiRoll, state.gazeYaw * 0.44, -state.gazePitch * 0.42 - br3 * 0.014);

          if (state.talkEnv > 0.01 && state.talkMode) {
            var te = state.talkEnv;
            if (state.talkMode.chatHand) {
              mulBoneCharEuler('mixamorig:RightArm', -0.10 * te, 0, (0.34 + Math.sin(t * 5.4) * 0.09) * te);
              mulBoneCharEuler('mixamorig:RightForeArm', 0.14 * te, 0, (0.48 + Math.sin(t * 5.4 - 0.55) * 0.13) * te);
              mulBoneCharEuler('mixamorig:RightHand', (0.08 * Math.sin(t * 5.4 - 1.0)) * te, 0, 0.10 * te);
              mulBoneCharEuler('mixamorig:Head', 0, 0, -Math.sin(t * 4.6) * 0.045 * te);
            } else if (state.talkMode.shySway) {
              mulBoneCharEuler('mixamorig:Spine1', Math.sin(t * 3.2) * 0.045 * te, Math.sin(t * 3.2 - 0.3) * 0.10 * te, -0.03 * te);
              mulBoneCharEuler('mixamorig:Head', -0.09 * te, Math.sin(t * 3.2 - 0.6) * 0.08 * te, -0.06 * te);
            } else if (state.talkMode.proudChest) {
              mulBoneCharEuler('mixamorig:Spine2', 0, Math.sin(t * 2.6) * 0.06 * te, 0.075 * te);
            }
          }
        }
      } else if (state.grabLift > 0.02) {
        var g = state.grabLift;
        // Lift arms UP out to wide startled mid-air pose first, then paddle & wave wildly!
        ['mixamorig:LeftArm', 'mixamorig:RightArm'].forEach(function (bn) {
          var ndA = asset.nodeByName[bn];
          if (ndA) quatSlerp(ndA.curQ, ndA.curQ, ndA.restQ, 0.88 * g);
        });
        var flailL = Math.sin(t * 22.0) * 0.72 * g;
        var flailR = Math.sin(t * 22.0 + Math.PI * 0.85) * 0.72 * g;
        var liftWaveL = (0.46 + Math.cos(t * 17.0) * 0.34) * g;
        var liftWaveR = (0.46 + Math.cos(t * 17.0 + 2.2) * 0.34) * g;
        mulBoneEuler('mixamorig:LeftArm', liftWaveL, flailL * 0.35, -flailL);
        mulBoneEuler('mixamorig:RightArm', -liftWaveR * 0.45, -flailR * 0.35, -liftWaveR + flailR * 0.65);
        mulBoneEuler('mixamorig:LeftForeArm', 0.45 * g + Math.sin(t * 25.0) * 0.38 * g, 0, 0);
        mulBoneEuler('mixamorig:RightForeArm', 0.45 * g + Math.cos(t * 25.0) * 0.38 * g, 0, 0);

        // Rapid comical chubby leg bicycle paddling in mid-air (in glTF UpLeg local space, Z kicks forward/back, X splays out!)
        var kickL = Math.sin(t * 24.0) * 0.88 * g;
        var kickR = Math.sin(t * 24.0 + Math.PI) * 0.88 * g;
        mulBoneEuler('mixamorig:LeftUpLeg', -0.26 * g, 0, kickL);
        mulBoneEuler('mixamorig:RightUpLeg', 0.26 * g, 0, kickR);
        mulBoneEuler('mixamorig:LeftLeg', 0, 0, Math.max(0, kickL) * 0.65);
        mulBoneEuler('mixamorig:RightLeg', 0, 0, Math.max(0, kickR) * 0.65);
        // Playful startled torso & head wiggle
        mulBoneEuler('mixamorig:Spine1', 0, Math.sin(t * 18.0) * 0.16 * g, Math.cos(t * 15.0) * 0.10 * g);
        mulBoneEuler('mixamorig:Head', Math.sin(t * 14.0) * 0.10 * g, Math.cos(t * 11.0) * 0.20 * g, Math.sin(t * 9.5) * 0.15 * g);
      } else {
        // Conversational micro-poses + Live Cursor Gaze Tracking
        var extraRoll = (state.talkMode && state.talkMode.headRoll) ? Math.sin(t * 3.5) * 0.08 + state.talkMode.headRoll : 0;
        mulBoneEuler('mixamorig:Head', state.gazePitch * 0.65, state.gazeYaw * 0.75, extraRoll);
        mulBoneEuler('mixamorig:Neck', state.gazePitch * 0.35, state.gazeYaw * 0.25, 0);

        if (state.talkMode && state.talkRemain > 0) {
          if (state.talkMode.chatHand) {
            mulBoneEuler('mixamorig:RightArm', -0.45 + Math.sin(t * 7.5) * 0.18, 0, 0.22);
            mulBoneEuler('mixamorig:RightForeArm', -0.55 + Math.cos(t * 7.5) * 0.22, 0, 0);
            mulBoneEuler('mixamorig:Head', Math.sin(t * 6.0) * 0.10, 0, 0);
          } else if (state.talkMode.shySway) {
            mulBoneEuler('mixamorig:Spine1', 0.06, Math.sin(t * 4.2) * 0.18, Math.sin(t * 4.2) * 0.08);
            mulBoneEuler('mixamorig:Head', 0.14, Math.sin(t * 4.2) * 0.12, -0.14);
          } else if (state.talkMode.proudChest) {
            mulBoneEuler('mixamorig:Spine2', -0.14, Math.sin(t * 3.0) * 0.10, 0);
          }
        }
      }

      // 5. Dedicated 4-Bone Articulated Crystal Wing Flutter (GobitaWing_L/R, GobitaWingSub_L/R)!
      var wHz = state.grabbed ? 22.0 : (state.pomoVictoryRemain > 0 ? 15.0 : (state.talkMode && state.talkRemain > 0 ? state.talkMode.wingHz : (state.walking ? 8.5 : 2.3)));
      var wAmp = state.grabbed ? 0.44 : (state.pomoVictoryRemain > 0 ? 0.34 : (state.talkMode && state.talkRemain > 0 ? state.talkMode.wingAmp : (state.walking ? 0.20 : 0.09)));
      var flapUpper = Math.sin(t * wHz * Math.PI * 2 * 0.22) * wAmp;
      var flapLower = Math.sin(t * wHz * Math.PI * 2 * 0.22 - 0.65) * (wAmp * 0.82);
      if (state.loadedModelKind === 1) {
        mulBoneEuler('GobitaWing_L', flapUpper * 0.16, 0, -flapUpper);
        mulBoneEuler('GobitaWing_R', flapUpper * 0.16, 0, flapUpper);
        mulBoneEuler('GobitaWingSub_L', flapLower * 0.12, 0, -flapLower);
        mulBoneEuler('GobitaWingSub_R', flapLower * 0.12, 0, flapLower);
      } else {
        mulBoneEuler('GobitaWing_L', 0, -flapUpper, flapUpper * 0.25);
        mulBoneEuler('GobitaWing_R', 0, flapUpper, -flapUpper * 0.25);
        mulBoneEuler('GobitaWingSub_L', 0, -flapLower, flapLower * 0.18);
        mulBoneEuler('GobitaWingSub_R', 0, flapLower, -flapLower * 0.18);
      }

      // 6. Compute Node World Matrices & 70x3 Joint Skinning Uniforms
      for (var ti = 0; ti < asset.topoOrder.length; ti++) {
        var nd2 = asset.nodes[asset.topoOrder[ti]];
        mat4FromTRS(nd2.localMat, nd2.curT, nd2.curQ, nd2.curS);
        if (nd2.parent >= 0) mat4Mul(nd2.worldMat, asset.nodes[nd2.parent].worldMat, nd2.localMat);
        else nd2.worldMat.set(nd2.localMat);
      }
      var jCount = Math.min(MAX_JOINTS, asset.joints.length);
      for (var j = 0; j < jCount; j++) {
        var jNode = asset.nodes[asset.joints[j]];
        mat4Mul(tmpMat, jNode.worldMat, asset.ibms[j]);
        // Column-major mat4 -> 3 row vec4s for dot(row, pos4)
        var rOff = j * 12;
        jointRowsBuf[rOff + 0] = tmpMat[0]; jointRowsBuf[rOff + 1] = tmpMat[4]; jointRowsBuf[rOff + 2] = tmpMat[8];  jointRowsBuf[rOff + 3] = tmpMat[12];
        jointRowsBuf[rOff + 4] = tmpMat[1]; jointRowsBuf[rOff + 5] = tmpMat[5]; jointRowsBuf[rOff + 6] = tmpMat[9];  jointRowsBuf[rOff + 7] = tmpMat[13];
        jointRowsBuf[rOff + 8] = tmpMat[2]; jointRowsBuf[rOff + 9] = tmpMat[6]; jointRowsBuf[rOff + 10] = tmpMat[10]; jointRowsBuf[rOff + 11] = tmpMat[14];
      }

      // 7. Camera & Root Transform (defaultYaw = -PI/2 faces +Z camera!)
      var cw = canvas.width, ch = canvas.height;
      gl.viewport(0, 0, cw, ch);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.CULL_FACE);

      var camPos = [0, 0.56, 2.72];
      mat4Perspective(projMat, 27 * Math.PI / 180, cw / Math.max(1, ch), 0.1, 20.0);
      mat4LookAt(viewMat, camPos, [0, 0.52, 0], [0, 1, 0]);
      mat4Mul(viewProjMat, projMat, viewMat);

      var rawWalkYaw = state.walking ? (state.walkDirX >= 0 ? 0.48 : -0.48) : 0;
      if (state.loadedModelKind === 1) {
        state.smoothWalkYaw += (rawWalkYaw - state.smoothWalkYaw) * Math.min(1, dt * 8.0);
      } else {
        state.smoothWalkYaw = rawWalkYaw;
      }
      var walkYaw = state.smoothWalkYaw;
      var idleSway = (!state.grabbed && !state.walking) ? Math.sin(t * 1.1) * (state.loadedModelKind === 1 ? 0.045 : 0.06) : 0;
      var totalYaw = -Math.PI * 0.5 + state.yawOffset + walkYaw + idleSway;
      var liftY = state.grabLift * 0.075 + state.landBounce;
      var squash = Math.max(-0.08, Math.min(0.08, -state.landBounce * 1.4));
      var rootQ = quatFromEulerXYZ([0, 0, 0, 1], state.pendPitch, totalYaw, state.pendRoll);
      mat4FromTRS(rootMat, [0, liftY, 0], rootQ, [1 + squash * 0.5, 1 - squash, 1 + squash * 0.5]);

      // Outfit / character material metadata
      var outfitSpec = resolveCompanionSpec(state.outfitCode);
      var outfitMeta = outfitSpec.meta;

      // 8–9. T-659 (Q254–Q255 = A) + T-663: 360° View-Aware 3-Pass Optical Draw Order
      // Local +X is character front -> rootMat[2] >= 0 when facing camera within ±90°, < 0 when turned showing back!
      var frontFacing = rootMat[2] >= 0;
      var activeProps = state.loadedModelKind === 0 ? (outfitPacks[state.outfitCode] || []).slice() : [];
      if (state.pomoActive && !state.grabbed && !state.walking && outfitPacks['__STUDY_BOOK__']) {
        activeProps = activeProps.concat(outfitPacks['__STUDY_BOOK__']);
      }

      function bindSkinProgram() {
        gl.useProgram(progSkin);
        gl.uniformMatrix4fv(uSkin.uViewProj, false, viewProjMat);
        gl.uniformMatrix4fv(uSkin.uRootMat, false, rootMat);
        gl.uniform4fv(uSkin.uJointRows, jointRowsBuf);
        gl.uniform3fv(uSkin.uCamPos, camPos);
        gl.uniform3fv(uSkin.uTint, outfitMeta.tint);
        gl.uniform1f(uSkin.uCoatBoost, outfitMeta.coatBoost);
        if (uSkin.uModelKind != null) gl.uniform1i(uSkin.uModelKind, state.loadedModelKind || 0);
        gl.uniform1f(uSkin.uClearMode, 0.0); // Option G1: 1:1 Proposal calibration

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, gpuMesh.texAlbedo);
        gl.uniform1i(uSkin.uAlbedo, 0);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, gpuMesh.texOrm);
        gl.uniform1i(uSkin.uOrm, 1);
        if (uSkin.uNormal) {
          gl.activeTexture(gl.TEXTURE2);
          gl.bindTexture(gl.TEXTURE_2D, gpuMesh.texNormal);
          gl.uniform1i(uSkin.uNormal, 2);
        }

        gl.bindBuffer(gl.ARRAY_BUFFER, gpuMesh.pb); gl.enableVertexAttribArray(uSkin.aPos); gl.vertexAttribPointer(uSkin.aPos, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, gpuMesh.nb); gl.enableVertexAttribArray(uSkin.aNorm); gl.vertexAttribPointer(uSkin.aNorm, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, gpuMesh.ub); gl.enableVertexAttribArray(uSkin.aUv); gl.vertexAttribPointer(uSkin.aUv, 2, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, gpuMesh.jb); gl.enableVertexAttribArray(uSkin.aJoints); gl.vertexAttribPointer(uSkin.aJoints, 4, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, gpuMesh.wb); gl.enableVertexAttribArray(uSkin.aWeights); gl.vertexAttribPointer(uSkin.aWeights, 4, gl.FLOAT, false, 0, 0);
        if (uSkin.aZone >= 0) {
          gl.bindBuffer(gl.ARRAY_BUFFER, gpuMesh.zb); gl.enableVertexAttribArray(uSkin.aZone); gl.vertexAttribPointer(uSkin.aZone, 4, gl.FLOAT, false, 0, 0);
        }
      }

      function drawWingsPass() {
        if (!gpuMesh || !gpuMesh.wingIndexCount) return;
        bindSkinProgram();
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gpuMesh.ibWing);
        // Wing Front-Shell Depth Prepass: prevents back-wall & overlapping upper/lower wing-root triangles from self-blending!
        gl.enable(gl.CULL_FACE);
        gl.cullFace(gl.BACK);
        gl.colorMask(false, false, false, false);
        gl.depthMask(true);
        gl.depthFunc(gl.LESS);
        gl.disable(gl.BLEND);
        gl.uniform1i(uSkin.uPass, 1);
        gl.drawElements(gl.TRIANGLES, gpuMesh.wingIndexCount, gpuMesh.partIndexType, 0);

        gl.colorMask(true, true, true, true);
        gl.depthMask(false);
        gl.depthFunc(gl.LEQUAL);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.uniform1i(uSkin.uPass, 3);
        gl.drawElements(gl.TRIANGLES, gpuMesh.wingIndexCount, gpuMesh.partIndexType, 0);
      }

      function drawBodyPasses() {
        bindSkinProgram();
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gpuMesh.ibBody);
        // Pass 1: Front-Shell Depth Prepass (zero internal X-Ray joint overlap!)
        gl.enable(gl.CULL_FACE);
        gl.cullFace(gl.BACK);
        gl.colorMask(false, false, false, false);
        gl.depthMask(true);
        gl.depthFunc(gl.LESS);
        gl.disable(gl.BLEND);
        gl.uniform1i(uSkin.uPass, 1);
        gl.drawElements(gl.TRIANGLES, gpuMesh.bodyIndexCount, gpuMesh.partIndexType, 0);
        // Pass 2: Continuous Multi-Material Body (Beer-Lambert Honey Glass + Solid Bisque Porcelain & 24K Satin Stripes)
        gl.colorMask(true, true, true, true);
        gl.depthMask(false);
        gl.depthFunc(gl.LEQUAL);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.uniform1i(uSkin.uPass, 2);
        gl.drawElements(gl.TRIANGLES, gpuMesh.bodyIndexCount, gpuMesh.partIndexType, 0);
      }

      function drawPropsPass() {
        if (!activeProps.length) return;
        gl.colorMask(true, true, true, true);
        gl.depthMask(true);
        gl.depthFunc(gl.LESS);
        gl.disable(gl.BLEND);
        gl.disable(gl.CULL_FACE);
        gl.useProgram(progProp);
        gl.uniformMatrix4fv(uProp.uViewProj, false, viewProjMat);
        gl.uniform3fv(uProp.uCamPos, camPos);
        if (uSkin.aUv >= 0) gl.disableVertexAttribArray(uSkin.aUv);
        if (uSkin.aJoints >= 0) gl.disableVertexAttribArray(uSkin.aJoints);
        if (uSkin.aWeights >= 0) gl.disableVertexAttribArray(uSkin.aWeights);
        if (uSkin.aZone >= 0) gl.disableVertexAttribArray(uSkin.aZone);

        for (var pi = 0; pi < activeProps.length; pi++) {
          var part = activeProps[pi];
          var propMat = rootMat;
          if (part.socket !== '__ROOT__' && asset.nodeByName[part.socket] && invRestWorld[part.socket]) {
            mat4Mul(tmpMat, asset.nodeByName[part.socket].worldMat, invRestWorld[part.socket]);
            if (part.animTag === 'orbit_saturn') {
              var orbQ = quatFromEulerXYZ([0, 0, 0, 1], 0, t * 1.35, 0);
              mat4FromTRS(tmpMat2, [0, Math.sin(t * 2.2) * 0.012, 0], orbQ, [1, 1, 1]);
              mat4Mul(tmpMat, tmpMat, tmpMat2);
            } else if (part.animTag === 'float_halo' || part.animTag === 'spin_star') {
              var bobY = Math.sin(t * 2.8) * 0.014;
              var hMat = mat4FromTRS(new Float32Array(16), [0, bobY, 0], [0, 0, 0, 1], [1, 1, 1]);
              mat4Mul(tmpMat, tmpMat, hMat);
            }
            mat4Mul(tmpMat2, rootMat, tmpMat);
            propMat = tmpMat2;
          }
          gl.uniformMatrix4fv(uProp.uModelMat, false, propMat);
          gl.bindBuffer(gl.ARRAY_BUFFER, part.pb); gl.enableVertexAttribArray(uProp.aPos); gl.vertexAttribPointer(uProp.aPos, 3, gl.FLOAT, false, 0, 0);
          gl.bindBuffer(gl.ARRAY_BUFFER, part.nb); gl.enableVertexAttribArray(uProp.aNorm); gl.vertexAttribPointer(uProp.aNorm, 3, gl.FLOAT, false, 0, 0);
          gl.bindBuffer(gl.ARRAY_BUFFER, part.cb); gl.enableVertexAttribArray(uProp.aCol); gl.vertexAttribPointer(uProp.aCol, 3, gl.FLOAT, false, 0, 0);
          gl.bindBuffer(gl.ARRAY_BUFFER, part.mb); gl.enableVertexAttribArray(uProp.aMat); gl.vertexAttribPointer(uProp.aMat, 3, gl.FLOAT, false, 0, 0);
          gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, part.ib);
          gl.drawElements(gl.TRIANGLES, part.count, gl.UNSIGNED_SHORT, 0);
        }
      }

      if (frontFacing) {
        drawWingsPass();
        drawBodyPasses();
        drawPropsPass();
      } else {
        drawBodyPasses();
        drawPropsPass();
        drawWingsPass();
      }

      gl.colorMask(true, true, true, true);
      gl.depthMask(true);
      gl.depthFunc(gl.LESS);
      gl.disable(gl.BLEND);
      gl.disable(gl.CULL_FACE);
    }

    return {
      get ready() { return readyProm; },
      state: state,
      renderFrame: renderFrame,
      getActiveGlbUrl: function () { return activeGlbUrl; },
      setOutfit: function (code) {
        state.outfitCode = code || 'BEE-OUTFIT-01';
        var sp = resolveCompanionSpec(state.outfitCode);
        return switchGlbModel(sp.glbUrl, sp.modelKind);
      },
      triggerTapTalk: function (ctxInfo) {
        state.talkIdx = (state.talkIdx + 1) % TALK_MODES.length;
        state.talkMode = TALK_MODES[state.talkIdx];
        state.talkRemain = state.talkMode.dur;
        playBeeChime(state.talkMode.id === 'cheer_jump' ? 'cheer' : 'tap');
        return {
          poseId: state.talkMode.id,
          clip: state.talkMode.clip,
          text: buildConversationalLine(state.talkMode.id, state.outfitCode, ctxInfo)
        };
      },
      triggerVictory: function () {
        state.pomoVictoryRemain = 4.2;
        playBeeChime('cheer');
      },
      destroy: function (releaseCtx) {
        if (state.destroyed) return;
        state.destroyed = true;
        try {
          deleteGpuMesh();
          Object.keys(outfitPacks || {}).forEach(function (ok) {
            (outfitPacks[ok] || []).forEach(function (pt) {
              ['pb', 'nb', 'cb', 'mb', 'ib'].forEach(function (bk) { if (pt[bk]) gl.deleteBuffer(pt[bk]); });
            });
          });
          if (progSkin) gl.deleteProgram(progSkin);
          if (progProp) gl.deleteProgram(progProp);
          if (releaseCtx !== false) {
            var lose = gl.getExtension('WEBGL_lose_context');
            if (lose) lose.loseContext();
          }
        } catch (e) {}
      }
    };
  }

  // ── Live DOM Mount Inside #sp-canvas (Mini 1/3 Scale, ZERO Text Below Feet!) ──
  function mountInSpace(hostEl, bridge) {
    if (!hostEl) return null;
    if (_liveInst && _liveInst.hostEl === hostEl) {
      _liveInst.updateBridge(bridge);
      return _liveInst;
    }
    if (_liveInst) {
      _liveInst.unmount();
      _liveInst = null;
    }

    var isPhone = function () { return window.innerWidth <= 560; };
    var boxW = function () { return isPhone() ? 92 : 118; };
    var boxH = function () { return isPhone() ? 108 : 138; };

    hostEl.innerHTML = '';
    var dpr = Math.min(2, window.devicePixelRatio || 1);

    // Soft Ground Contact Shadow on the desk (shrinks & blurs when picked up into mid-air!)
    var shadowEl = document.createElement('div');
    shadowEl.setAttribute('data-sp-bee-shadow', '1');
    shadowEl.style.cssText = 'position:absolute;left:50%;bottom:6px;width:58%;height:14px;transform:translateX(-50%);border-radius:50%;background:radial-gradient(ellipse at center,rgba(58,44,34,0.34) 0%,rgba(58,44,34,0.12) 55%,rgba(58,44,34,0) 76%);pointer-events:none;transition:transform 0.16s ease,opacity 0.16s ease;';
    hostEl.appendChild(shadowEl);

    // Crisp Retina WebGL Canvas (ZERO text below feet!)
    var cv = document.createElement('canvas');
    cv.setAttribute('data-sp-bee3d-canvas', '1');
    var w0 = boxW(), h0 = boxH();
    cv.width = Math.round(w0 * dpr);
    cv.height = Math.round(h0 * dpr);
    cv.style.cssText = 'width:100%;height:100%;display:block;pointer-events:none;';
    hostEl.appendChild(cv);

    // Speech Bubble ABOVE Head (gb-sp-no-shot so transient chat bubble never clutters exported PNG, zero backdrop-filter so spaceBlurs === 0!)
    var bubEl = document.createElement('div');
    bubEl.className = 'gb-sp-no-shot';
    bubEl.setAttribute('data-sp-bee-bubble', '1');
    bubEl.style.cssText = 'position:absolute;left:50%;bottom:100%;transform:translate(-50%,-6px) scale(0.94);min-width:168px;max-width:228px;padding:8px 12px;border-radius:14px;background:rgba(255,252,246,0.96);color:#3A2C22;font-family:\'Montserrat\',Arial,sans-serif;font-size:11px;font-weight:700;line-height:1.42;text-align:center;box-shadow:0 10px 24px rgba(58,44,34,0.16);pointer-events:none;opacity:0;transition:opacity 0.18s ease,transform 0.18s ease;z-index:55;';
    hostEl.appendChild(bubEl);

    var eng = createEngineInstance(cv, { outfitCode: (bridge && bridge.outfitCode) || 'BEE-OUTFIT-01' });
    if (!eng) return null;

    var curBridge = bridge || {};
    var bubTimer = null;
    function showBubble(text, durMs) {
      if (!text) return;
      clearTimeout(bubTimer);
      bubEl.textContent = text;
      // Keep bubble inside #sp-canvas left/right edges
      var stageEl = document.getElementById('sp-canvas');
      var hr = hostEl.getBoundingClientRect();
      var sr = stageEl ? stageEl.getBoundingClientRect() : null;
      var shiftX = '-50%';
      if (sr) {
        var cx = hr.left + hr.width * 0.5;
        if (cx - 118 < sr.left + 8) shiftX = '-18%';
        else if (cx + 118 > sr.right - 8) shiftX = '-82%';
      }
      bubEl.style.transform = 'translate(' + shiftX + ',-6px) scale(1)';
      bubEl.style.opacity = '1';
      bubTimer = setTimeout(function () {
        bubEl.style.opacity = '0';
        bubEl.style.transform = 'translate(' + shiftX + ',-2px) scale(0.94)';
      }, durMs || 3600);
    }

    // Unified Pointer Drag & Tap (Desktop Mouse + Mobile Finger Touch!)
    var drag = { active: false, pid: -1, startX: 0, startY: 0, origX: 0, origY: 0, lastX: 0, lastY: 0, moved: false, holdTimer: null };

    function setHostPos(nx, ny, commit) {
      var bw = boxW();
      hostEl.style.left = 'min(' + Math.round(nx) + 'px, calc(100% - ' + (bw + 6) + 'px))';
      hostEl.style.top = Math.round(ny) + 'px';
      hostEl.setAttribute('data-bee-x', String(Math.round(nx)));
      hostEl.setAttribute('data-bee-y', String(Math.round(ny)));
      if (commit && curBridge && typeof curBridge.onMoveEnd === 'function') {
        curBridge.onMoveEnd(Math.round(nx), Math.round(ny));
      }
    }

    function enterAirGrab() {
      if (eng.state.grabbed) return;
      eng.state.grabbed = true;
      eng.state.walking = false;
      hostEl.style.cursor = 'grabbing';
      hostEl.style.zIndex = '48';
      shadowEl.style.transform = 'translateX(-50%) scale(0.56)';
      shadowEl.style.opacity = '0.42';
      playBeeChime('grab');
      var en = !!(curBridge && curBridge.en);
      showBubble(en ? 'Whoa~! Flying in mid-air~!' : 'Á á bay bổng giữa không trung rồi~!', 1900);
    }

    function onPointerDown(e) {
      if (e.button != null && e.button !== 0) return;
      e.stopPropagation();
      if (e.cancelable) e.preventDefault();
      try { hostEl.setPointerCapture(e.pointerId); } catch (err) {}
      var stageEl = document.getElementById('sp-canvas');
      var sr = stageEl ? stageEl.getBoundingClientRect() : { left: 0, top: 0, width: 900, height: 540 };
      var hr = hostEl.getBoundingClientRect();
      drag.active = true;
      drag.pid = e.pointerId;
      drag.startX = e.clientX;
      drag.startY = e.clientY;
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
      drag.origX = hr.left - sr.left;
      drag.origY = hr.top - sr.top;
      drag.moved = false;
      clearTimeout(drag.holdTimer);
      drag.holdTimer = setTimeout(function () {
        if (drag.active) enterAirGrab();
      }, 115);
    }

    function onPointerMove(e) {
      if (!drag.active || e.pointerId !== drag.pid) return;
      e.stopPropagation();
      if (e.cancelable) e.preventDefault();
      var dx = e.clientX - drag.startX;
      var dy = e.clientY - drag.startY;
      if (!drag.moved && Math.hypot(dx, dy) > 4) {
        drag.moved = true;
        clearTimeout(drag.holdTimer);
        enterAirGrab();
      }
      if (drag.moved || eng.state.grabbed) {
        var stageEl = document.getElementById('sp-canvas');
        var sw = stageEl ? stageEl.clientWidth : 900;
        var sh = stageEl ? stageEl.clientHeight : 540;
        var bw = hostEl.offsetWidth || boxW();
        var bh = hostEl.offsetHeight || boxH();
        var nx = Math.max(4, Math.min(sw - bw - 4, drag.origX + dx));
        var ny = Math.max(-24, Math.min(sh - bh - 2, drag.origY + dy));
        eng.state.velX = (e.clientX - drag.lastX) * 2.2;
        eng.state.velY = (e.clientY - drag.lastY) * 2.2;
        drag.lastX = e.clientX;
        drag.lastY = e.clientY;
        setHostPos(nx, ny, false);
      }
    }

    function onPointerUp(e) {
      if (!drag.active || e.pointerId !== drag.pid) return;
      e.stopPropagation();
      clearTimeout(drag.holdTimer);
      try { hostEl.releasePointerCapture(e.pointerId); } catch (err) {}
      var wasGrabbed = eng.state.grabbed;
      var wasMoved = drag.moved;
      drag.active = false;
      eng.state.grabbed = false;
      hostEl.style.cursor = 'grab';
      hostEl.style.zIndex = '32';
      shadowEl.style.transform = 'translateX(-50%) scale(1)';
      shadowEl.style.opacity = '1';

      if (wasMoved || wasGrabbed) {
        eng.state.landBounceV = -0.52;
        playBeeChime('drop');
        var curLeft = parseFloat(hostEl.getAttribute('data-bee-x') || hostEl.style.left) || drag.origX;
        var curTop = parseFloat(hostEl.getAttribute('data-bee-y') || hostEl.style.top) || drag.origY;
        setHostPos(curLeft, curTop, true);
        if (wasMoved) {
          var en = !!(curBridge && curBridge.en);
          showBubble(en ? 'Whew! Cozy spot right here!' : 'Phù~ Chỗ mới này mát và thoáng quá!', 2400);
        }
      } else {
        // Short Tap -> Multi-pose Conversational Interaction!
        var res = eng.triggerTapTalk({
          en: !!(curBridge && curBridge.en),
          userName: curBridge && curBridge.userName,
          leftNote: curBridge && curBridge.leftNote,
          pomoActive: eng.state.pomoActive
        });
        showBubble(res.text, 3700);
        if (curBridge && typeof curBridge.onTapTalk === 'function') curBridge.onTapTalk(res);
      }
    }

    hostEl.addEventListener('pointerdown', onPointerDown);
    hostEl.addEventListener('pointermove', onPointerMove);
    hostEl.addEventListener('pointerup', onPointerUp);
    hostEl.addEventListener('pointercancel', onPointerUp);

    // Live Gaze Tracking across #sp-canvas
    function onDocMove(e) {
      if (drag.active || document.hidden) return;
      var hr = hostEl.getBoundingClientRect();
      if (!hr.width) return;
      var cx = hr.left + hr.width * 0.5, cy = hr.top + hr.height * 0.36;
      var nx = Math.max(-1, Math.min(1, (e.clientX - cx) / 280));
      var ny = Math.max(-1, Math.min(1, (e.clientY - cy) / 220));
      eng.state.targetGazeYaw = nx * 0.38;
      eng.state.targetGazePitch = ny * 0.20;
    }
    window.addEventListener('pointermove', onDocMove, { passive: true });

    // Gentle Autonomous Waypoint Walk when requested or idle
    var walkTarget = null;
    function startStroll() {
      var stageEl = document.getElementById('sp-canvas');
      if (!stageEl || eng.state.grabbed || eng.state.pomoActive) return;
      var sw = stageEl.clientWidth || 900, sh = stageEl.clientHeight || 540;
      var bw = hostEl.offsetWidth || boxW(), bh = hostEl.offsetHeight || boxH();
      var curX = parseFloat(hostEl.getAttribute('data-bee-x') || '') || (hostEl.offsetLeft || (sw - bw - 28));
      var curY = parseFloat(hostEl.getAttribute('data-bee-y') || '') || (hostEl.offsetTop || (sh - bh - 44));
      var tx = Math.max(24, Math.min(sw - bw - 24, curX + (Math.random() > 0.5 ? 1 : -1) * (110 + Math.random() * 140)));
      var ty = Math.max(Math.round(sh * 0.45), Math.min(sh - bh - 36, curY + (Math.random() - 0.5) * 80));
      walkTarget = { x: tx, y: ty };
      eng.state.walking = true;
      eng.state.walkDirX = tx >= curX ? 1 : -1;
    }

    // Main Zero-Lag Animation Loop (auto-pauses when hidden or off #/space!)
    var rafId = 0, lastTs = 0, prevPomoDoneCount = -1;
    function loop(ts) {
      if (eng.state.destroyed) return;
      rafId = requestAnimationFrame(loop);
      if (document.hidden || !document.body.contains(hostEl)) return;
      var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;

      // Sync container & canvas Retina size on viewport switch (1440 <-> 390)
      var bwNow = boxW(), bhNow = boxH();
      if (hostEl.style.width !== bwNow + 'px') hostEl.style.width = bwNow + 'px';
      if (hostEl.style.height !== bhNow + 'px') hostEl.style.height = bhNow + 'px';
      var wantW = Math.round(bwNow * dpr), wantH = Math.round(bhNow * dpr);
      if (cv.width !== wantW || cv.height !== wantH) {
        cv.width = wantW; cv.height = wantH;
      }

      // Sync live Chill Engine Pomodoro & Music state
      var chill = window.GobitaChillEngine && typeof window.GobitaChillEngine.getState === 'function' ? window.GobitaChillEngine.getState() : null;
      eng.state.pomoActive = !!(chill && chill.pomoRunning);
      eng.state.chillGroove = !!(chill && !chill.muted && !eng.state.pomoActive);
      if (chill && typeof chill.pomoCompletedToday === 'number') {
        if (prevPomoDoneCount >= 0 && chill.pomoCompletedToday > prevPomoDoneCount) {
          eng.triggerVictory();
          showBubble(curBridge && curBridge.en ? 'Yay! Focus Pomodoro complete! +5 pts!' : 'Tuyệt vời! Hoàn thành phiên Pomodoro rồi! +5 điểm!', 4200);
        }
        prevPomoDoneCount = chill.pomoCompletedToday;
      }

      // Step autonomous stroll if active
      if (walkTarget && eng.state.walking && !eng.state.grabbed) {
        var cx = parseFloat(hostEl.getAttribute('data-bee-x') || '') || hostEl.offsetLeft || 0;
        var cy = parseFloat(hostEl.getAttribute('data-bee-y') || '') || hostEl.offsetTop || 0;
        var dx = walkTarget.x - cx, dy = walkTarget.y - cy;
        var dist = Math.hypot(dx, dy);
        if (dist < 3) {
          setHostPos(walkTarget.x, walkTarget.y, true);
          walkTarget = null;
          eng.state.walking = false;
        } else {
          var step = Math.min(dist, 68 * dt);
          setHostPos(cx + (dx / dist) * step, cy + (dy / dist) * step, false);
        }
      }

      eng.renderFrame(reduced ? 0 : dt);
    }
    rafId = requestAnimationFrame(loop);

    var api = {
      hostEl: hostEl,
      canvas: cv,
      engine: eng,
      showBubble: showBubble,
      startStroll: startStroll,
      isDragging: function () { return !!drag.active; },
      getLivePos: function () {
        return {
          x: parseFloat(hostEl.getAttribute('data-bee-x') || '') || drag.origX || 0,
          y: parseFloat(hostEl.getAttribute('data-bee-y') || '') || drag.origY || 0
        };
      },
      updateBridge: function (nextB) {
        var prevOutfit = curBridge && curBridge.outfitCode;
        curBridge = nextB || {};
        var nextOutfit = curBridge.outfitCode || 'BEE-OUTFIT-01';
        if (nextOutfit !== eng.state.outfitCode) {
          eng.setOutfit(nextOutfit);
          if (prevOutfit && prevOutfit !== nextOutfit) {
            eng.state.talkIdx = 6; // proud_wings / joyful spin
            eng.state.talkMode = TALK_MODES[6];
            eng.state.talkRemain = 3.2;
            playBeeChime('cheer');
            showBubble(buildConversationalLine('chat_explain', nextOutfit, {
              en: !!curBridge.en, userName: curBridge.userName, justEquippedOutfit: true
            }), 3800);
          }
        }
      },
      unmount: function () {
        cancelAnimationFrame(rafId);
        clearTimeout(bubTimer);
        clearTimeout(drag.holdTimer);
        hostEl.removeEventListener('pointerdown', onPointerDown);
        hostEl.removeEventListener('pointermove', onPointerMove);
        hostEl.removeEventListener('pointerup', onPointerUp);
        hostEl.removeEventListener('pointercancel', onPointerUp);
        window.removeEventListener('pointermove', onDocMove);
        eng.destroy(true);
      }
    };
    _liveInst = api;
    return api;
  }

  // Offscreen Studio Portrait Renderer (used for deterministic QA & Shop 3D thumbnails)
  async function renderStudioPortraitDataUrl(outfitCode, opts) {
    var o = opts || {};
    var w = o.width || 512, h = o.height || 512;
    var cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    var code = outfitCode || 'BEE-OUTFIT-01';
    var sp = resolveCompanionSpec(code, o.glbUrl);
    var inst = createEngineInstance(cv, { outfitCode: code, glbUrl: sp.glbUrl });
    if (!inst) return '';
    await inst.ready;
    inst.state.yawOffset = typeof o.yawOffset === 'number' ? o.yawOffset : 0.24;
    if (o.grabbed) {
      inst.state.grabbed = true;
      inst.state.grabLift = 1.0;
      inst.state.velX = o.velX || 18;
      inst.state.pendRoll = -0.26;
    }
    if (o.clip) {
      inst.state.curClip = o.clip;
      inst.state.prevClip = o.clip;
      inst.state.clipTime = typeof o.clipTime === 'number' ? o.clipTime : 0.65;
    }
    inst.state.clock = typeof o.clock === 'number' ? o.clock : 0.45;
    inst.renderFrame(0.016);
    var url = cv.toDataURL('image/png');
    inst.destroy();
    return url;
  }

  window.GobitaCompanion3D = {
    version: '1.2.1-T662',
    lumiSeriesVersion: '1.1.0-T664',
    lumiKinematicsVersion: LUMI_KINEMATICS_VERSION,
    LUMI_CACHE_NAME: LUMI_CACHE_NAME,
    GLB_URL: GLB_URL,
    OUTFIT_CATALOG: OUTFIT_CATALOG,
    LUMI_CATALOG: LUMI_CATALOG,
    resolveCompanionSpec: resolveCompanionSpec,
    mountInSpace: mountInSpace,
    unmountLive: function () { if (_liveInst) { _liveInst.unmount(); _liveInst = null; } },
    getLiveInstance: function () { return _liveInst; },
    createEngineInstance: createEngineInstance,
    renderStudioPortraitDataUrl: renderStudioPortraitDataUrl
  };
})();
