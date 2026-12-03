/* gobita-world-3d.js (T-620 -> T-621 -> T-622 -> T-623 · Q179–Q182 = A):
   Featherweight zero-CDN Pure WebGL 1.0 glTF 2.0 Binary (.glb) "Studio IBL v3" Turntable Engine.
   - Lazy-loaded ONLY when the user opens a 3D Relic or Seasonal Gift (0 B added to initial #/home load).
   - Supports full Tripo3D Studio H3.1 Detailed 4K->2K PBR .glb exports (2048x2048 baseColorTexture sRGB->Linear,
     1024x1024 lossless normalTexture via OES_standard_derivatives, 1024x1024 metallicRoughnessTexture,
     OES_element_index_uint Uint32 + KHR_mesh_quantization Int8/Int16/Uint16 accessors, EXT_texture_filter_anisotropic 16x).
   - Khronos PBR Neutral Tone-Mapping (calibrated 1.0x studio exposure, zero 1.82x chalk washout)
     + Procedural Studio Softbox IBL Environment Reflections (sampleStudioEnv) + Soft Ground Contact Shadow
     + Native Tripo Studio Dark Radial Vignette mode ('studio') alongside 'sunlit' & 'night'.
   - Per-model calibrated hero front orientation (defaultYaw / defaultPitch) with gentle showcase sway + full 360° drag orbit.
   - Strictly caps at 1 active WebGL context, auto-pauses when offscreen / hidden / prefers-reduced-motion. */
(function () {
  if (window.GobitaWorld3D) return;

  var glbCache = {};
  var activeViewer = null;

  var MODEL_DEFAULTS = {
    'relic-1-compass-tea.glb': { yaw: -1.57, pitch: 0.15 },
    'relic-2-crystal-prism.glb': { yaw: -1.57, pitch: 0.15 },
    'relic-3-maker-box.glb': { yaw: -1.57, pitch: 0.14 },
    'relic-4-honey-hourglass.glb': { yaw: -1.57, pitch: 0.15 },
    'relic-5-roi-astrolabe.glb': { yaw: -1.57, pitch: 0.15 },
    'relic-6-golden-lighthouse.glb': { yaw: -1.57, pitch: 0.15 },
    'christmas-gift-chest.glb': { yaw: -1.57, pitch: 0.14 },
    'tet-lixi-drum.glb': { yaw: -1.57, pitch: 0.14 }
  };

  // T-624 (Q185 = A): Spatial rear-hinge vertex articulation zones for single-mesh Tripo H3.1 sculpted chests
  // Local coords (with defaultYaw = -1.57): +X = front lock, -X = rear brass hinges, +Y = up, +Z = screen-left (pine tree), -Z = screen-right (Scholar Bee)
  function lookupLidZone(url) {
    var u = String(url || '');
    if (u.indexOf('christmas-gift-chest.glb') >= 0) {
      return { active: true, zMin: -0.25, zMax: 0.165, hx: -0.17, hy: 0.095 };
    }
    if (u.indexOf('relic-3-maker-box.glb') >= 0) {
      return { active: true, zMin: -0.21, zMax: 0.28, hx: -0.17, hy: 0.105 };
    }
    return { active: false, zMin: 0, zMax: 0, hx: 0, hy: 0 };
  }

  var _chestAudioCtx = null;
  function playChestLatchSound(opening, url) {
    try {
      if (localStorage.getItem('gobita_festive_muted') === '1') return;
      if (window.GobitaFestiveEngine && typeof window.GobitaFestiveEngine.playSfx === 'function') {
        window.GobitaFestiveEngine.playSfx(opening ? (String(url || '').indexOf('christmas') >= 0 ? 'chest_open_xmas' : 'chest_open') : 'chest_close');
        return;
      }
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!_chestAudioCtx) _chestAudioCtx = new AC();
      if (_chestAudioCtx.state === 'suspended') _chestAudioCtx.resume().catch(function () {});
      var t0 = _chestAudioCtx.currentTime;
      // Brass lock click transient
      var clickOsc = _chestAudioCtx.createOscillator();
      var clickGain = _chestAudioCtx.createGain();
      clickOsc.type = 'triangle';
      clickOsc.frequency.setValueAtTime(opening ? 920 : 640, t0);
      clickOsc.frequency.exponentialRampToValueAtTime(opening ? 1480 : 320, t0 + 0.045);
      clickGain.gain.setValueAtTime(0.09, t0);
      clickGain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.055);
      clickOsc.connect(clickGain);
      clickGain.connect(_chestAudioCtx.destination);
      clickOsc.start(t0);
      clickOsc.stop(t0 + 0.06);
      // Warm celesta chime notes
      var notes = opening ? [523.25, 659.25, 783.99, 987.77, 1174.66] : [659.25, 523.25];
      notes.forEach(function (freq, idx) {
        var st = t0 + 0.04 + idx * 0.065;
        var o = _chestAudioCtx.createOscillator();
        var g = _chestAudioCtx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(freq, st);
        g.gain.setValueAtTime(0.0001, st);
        g.gain.linearRampToValueAtTime(opening ? 0.065 : 0.04, st + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0008, st + (opening ? 0.48 : 0.22));
        o.connect(g);
        g.connect(_chestAudioCtx.destination);
        o.start(st);
        o.stop(st + (opening ? 0.50 : 0.24));
      });
    } catch (e) {}
  }

  function lookupDefaults(url, gltf) {
    var ex = ((gltf && gltf.asset && gltf.asset.extras) || {});
    if (typeof ex.defaultYaw === 'number') {
      return {
        yaw: ex.defaultYaw,
        pitch: typeof ex.defaultPitch === 'number' ? ex.defaultPitch : 0.15
      };
    }
    var u = String(url || '');
    for (var k in MODEL_DEFAULTS) {
      if (u.indexOf(k) >= 0) return MODEL_DEFAULTS[k];
    }
    return { yaw: -0.26, pitch: 0.15 };
  }

  function isPow2(v) { return (v & (v - 1)) === 0 && v > 0; }

  function mat4Identity() {
    return new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);
  }
  function mat4Mul(a, b) {
    var o = new Float32Array(16);
    for (var c = 0; c < 4; c++) {
      for (var r = 0; r < 4; r++) {
        o[c * 4 + r] =
          a[0 * 4 + r] * b[c * 4 + 0] +
          a[1 * 4 + r] * b[c * 4 + 1] +
          a[2 * 4 + r] * b[c * 4 + 2] +
          a[3 * 4 + r] * b[c * 4 + 3];
      }
    }
    return o;
  }
  function mat4Perspective(fovRad, aspect, near, far) {
    var f = 1.0 / Math.tan(fovRad * 0.5), nf = 1 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, (2 * far * near) * nf, 0
    ]);
  }
  function mat4TRS(t, q, s) {
    var x = q[0], y = q[1], z = q[2], w = q[3];
    var x2 = x + x, y2 = y + y, z2 = z + z;
    var xx = x * x2, xy = x * y2, xz = x * z2;
    var yy = y * y2, yz = y * z2, zz = z * z2;
    var wx = w * x2, wy = w * y2, wz = w * z2;
    var sx = s[0], sy = s[1], sz = s[2];
    return new Float32Array([
      (1 - (yy + zz)) * sx, (xy + wz) * sx, (xz - wy) * sx, 0,
      (xy - wz) * sy, (1 - (xx + zz)) * sy, (yz + wx) * sy, 0,
      (xz + wy) * sz, (yz - wx) * sz, (1 - (xx + yy)) * sz, 0,
      t[0], t[1], t[2], 1
    ]);
  }
  function quatFromAxisAngle(ax, ay, az, rad) {
    var half = rad * 0.5, sh = Math.sin(half);
    return [ax * sh, ay * sh, az * sh, Math.cos(half)];
  }
  function quatMul(a, b) {
    return [
      a[3]*b[0] + a[0]*b[3] + a[1]*b[2] - a[2]*b[1],
      a[3]*b[1] - a[0]*b[2] + a[1]*b[3] + a[2]*b[0],
      a[3]*b[2] + a[0]*b[1] - a[1]*b[0] + a[2]*b[3],
      a[3]*b[3] - a[0]*b[0] - a[1]*b[1] - a[2]*b[2]
    ];
  }

  function parseGlb(arrayBuffer) {
    var dv = new DataView(arrayBuffer);
    if (dv.byteLength < 20) throw new Error('Invalid GLB size');
    var magic = dv.getUint32(0, true);
    var version = dv.getUint32(4, true);
    if (magic !== 0x46546C67 || version !== 2) throw new Error('Unsupported GLB header');
    var jLen = dv.getUint32(12, true);
    var jType = dv.getUint32(16, true);
    if (jType !== 0x4E4F534A) throw new Error('Missing JSON chunk');
    var jsonStr = new TextDecoder('utf-8').decode(new Uint8Array(arrayBuffer, 20, jLen));
    var gltf = JSON.parse(jsonStr);
    var binOffset = 20 + jLen;
    var binChunk = null;
    if (binOffset + 8 <= dv.byteLength) {
      var bLen = dv.getUint32(binOffset, true);
      binChunk = arrayBuffer.slice(binOffset + 8, binOffset + 8 + bLen);
    }
    return { gltf: gltf, bin: binChunk };
  }

  function loadGlb(url) {
    if (glbCache[url]) return glbCache[url];
    glbCache[url] = fetch(url).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.arrayBuffer();
    }).then(parseGlb);
    return glbCache[url];
  }

  // uDrawMode: 0.0 = PBR 3D mesh, 1.0 = soft ground shadow, 2.0 = full-screen Studio Dark radial backdrop, 3.0 = 3D golden star gems
  var VS = [
    'attribute vec3 aPos;',
    'attribute vec3 aNrm;',
    'attribute vec4 aCol;',
    'attribute vec2 aUv;',
    'uniform mat4 uProj;',
    'uniform mat4 uModel;',
    'uniform float uDrawMode;',
    'uniform float uLidMode;',
    'uniform float uLidAngle;',
    'uniform vec4 uLidZone;', // [zMin, zMax, hingeX, hingeY]
    'varying vec3 vNrm;',
    'varying vec3 vPos;',
    'varying vec4 vCol;',
    'varying vec2 vUv;',
    'void main() {',
    '  if (uDrawMode > 1.5 && uDrawMode < 2.5) {',
    '    vUv = aUv;',
    '    vPos = aPos;',
    '    vNrm = vec3(0.0, 0.0, 1.0);',
    '    vCol = vec4(1.0);',
    '    gl_Position = vec4(aPos.x, aPos.y, 0.999, 1.0);',
    '    return;',
    '  }',
    '  vec3 lPos = aPos;',
    '  vec3 lNrm = aNrm;',
    '  if (uDrawMode < 0.5 && uLidMode > 0.5) {',
    '    float wy = smoothstep(uLidZone.w - 0.016, uLidZone.w + 0.048, lPos.y);',
    '    float wz = smoothstep(uLidZone.x - 0.022, uLidZone.x + 0.022, lPos.z) * (1.0 - smoothstep(uLidZone.y - 0.022, uLidZone.y + 0.022, lPos.z));',
    '    float wLid = wy * wz;',
    '    if (wLid > 0.001) {',
    '      float ang = uLidAngle * wLid;',
    '      float ca = cos(ang);',
    '      float sa = sin(ang);',
    '      vec2 d = lPos.xy - vec2(uLidZone.z, uLidZone.w);',
    '      lPos.xy = vec2(uLidZone.z + d.x * ca - d.y * sa, uLidZone.w + d.x * sa + d.y * ca);',
    '      lNrm.xy = vec2(lNrm.x * ca - lNrm.y * sa, lNrm.x * sa + lNrm.y * ca);',
    '    }',
    '  }',
    '  vec4 wp = uModel * vec4(lPos, 1.0);',
    '  vPos = wp.xyz;',
    '  vNrm = normalize(mat3(uModel[0].xyz, uModel[1].xyz, uModel[2].xyz) * lNrm);',
    '  vCol = aCol;',
    '  vUv = aUv;',
    '  gl_Position = uProj * wp;',
    '}'
  ].join('\n');

  function buildFS(hasDeriv) {
    return [
      hasDeriv ? '#extension GL_OES_standard_derivatives : enable' : '',
      'precision highp float;',
      'varying vec3 vNrm;',
      'varying vec3 vPos;',
      'varying vec4 vCol;',
      'varying vec2 vUv;',
      'uniform vec4 uBaseFactor;',
      'uniform vec3 uEmissive;',
      'uniform float uMetallic;',
      'uniform float uRoughness;',
      'uniform float uHasTex;',
      'uniform float uHasNormTex;',
      'uniform float uHasMrTex;',
      'uniform float uStageMode;', // 0.0 = sunlit, 1.0 = night, 2.0 = studio dark
      'uniform float uDrawMode;',  // 0.0 = mesh, 1.0 = shadow, 2.0 = studio backdrop
      'uniform float uOpenBoost;', // 0.0 .. 1.0 treasure/gear close-up warm shimmer
      'uniform sampler2D uTex;',
      'uniform sampler2D uNormTex;',
      'uniform sampler2D uMrTex;',
      'vec3 srgbToLinear(vec3 c) { return pow(max(c, vec3(0.0)), vec3(2.2)); }',
      'vec3 linearToSrgb(vec3 c) { return pow(max(c, vec3(0.0)), vec3(1.0 / 2.2)); }',
      // Khronos PBR Neutral Commerce Tone-Mapper (preserves true saturation without ACES pale washout)
      'vec3 pbrNeutralToneMapping(vec3 color) {',
      '  const float startCompression = 0.76;',
      '  const float desaturation = 0.15;',
      '  float x = min(color.r, min(color.g, color.b));',
      '  float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;',
      '  color -= offset;',
      '  float peak = max(color.r, max(color.g, color.b));',
      '  if (peak < startCompression) return max(color, vec3(0.0));',
      '  const float d = 1.0 - startCompression;',
      '  float newPeak = 1.0 - d * d / (peak + d - startCompression);',
      '  color *= newPeak / peak;',
      '  float g = 1.0 - 1.0 / (desaturation * (peak - newPeak) + 1.0);',
      '  return max(mix(color, newPeak * vec3(1.0), g), vec3(0.0));',
      '}',
      // Procedural Studio Softbox IBL Environment Reflection (gleaming antique brass, gold heart lock & porcelain glaze)
      'vec3 sampleStudioEnv(vec3 R, float rough, float stageMode) {',
      '  float y = clamp(R.y * 0.5 + 0.5, 0.0, 1.0);',
      '  bool isNight = (stageMode > 0.5 && stageMode < 1.5);',
      '  vec3 sky = isNight ? vec3(0.46, 0.52, 0.76) : vec3(1.18, 1.12, 1.02);',
      '  vec3 horizon = isNight ? vec3(0.32, 0.30, 0.38) : vec3(0.90, 0.83, 0.72);',
      '  vec3 ground = isNight ? vec3(0.10, 0.08, 0.07) : vec3(0.28, 0.22, 0.17);',
      '  vec3 baseEnv = y > 0.5 ? mix(horizon, sky, (y - 0.5) * 2.0) : mix(ground, horizon, y * 2.0);',
      '  float sb1 = pow(max(dot(R, normalize(vec3(0.52, 0.76, 0.42))), 0.0), mix(44.0, 3.0, rough));',
      '  float sb2 = pow(max(dot(R, normalize(vec3(-0.68, 0.45, 0.56))), 0.0), mix(28.0, 2.5, rough));',
      '  float sbRim = pow(max(dot(R, normalize(vec3(0.0, 0.55, -0.83))), 0.0), mix(24.0, 2.5, rough));',
      '  return baseEnv + vec3(2.25, 2.08, 1.82) * sb1 * (1.0 - rough * 0.65)',
      '                 + vec3(1.10, 1.18, 1.32) * sb2 * (1.0 - rough * 0.70)',
      '                 + vec3(1.32, 1.16, 0.90) * sbRim * 0.45;',
      '}',
      hasDeriv ? [
        'vec3 perturbNormal(vec3 N, vec2 uv, vec3 mapN) {',
        '  vec3 dp1 = dFdx(vPos);',
        '  vec3 dp2 = dFdy(vPos);',
        '  vec2 duv1 = dFdx(uv);',
        '  vec2 duv2 = dFdy(uv);',
        '  vec3 dp2perp = cross(dp2, N);',
        '  vec3 dp1perp = cross(N, dp1);',
        '  vec3 T = dp2perp * duv1.x + dp1perp * duv2.x;',
        '  vec3 B = dp2perp * duv1.y + dp1perp * duv2.y;',
        '  float invmax = inversesqrt(max(dot(T, T), dot(B, B)) + 1e-6);',
        '  mat3 TBN = mat3(T * invmax, B * invmax, N);',
        '  return normalize(TBN * mapN);',
        '}'
      ].join('\n') : '',
      'void main() {',
      '  if (uDrawMode > 2.5) {',
      '    vec3 N3 = normalize(vNrm);',
      '    vec3 L3 = normalize(vec3(0.45, 0.82, 0.58));',
      '    vec3 V3 = normalize(vec3(0.0, 0.24, 2.45) - vPos);',
      '    vec3 H3 = normalize(L3 + V3);',
      '    float diff3 = clamp(dot(N3, L3) * 0.5 + 0.5, 0.0, 1.0);',
      '    float spec3 = pow(max(dot(N3, H3), 0.0), 22.0);',
      '    vec3 goldDark = vec3(0.62, 0.33, 0.06);',
      '    vec3 goldMid = vec3(0.99, 0.78, 0.22);',
      '    vec3 goldCol = mix(goldDark, goldMid, diff3) + vec3(1.0, 0.98, 0.88) * spec3 * 0.85;',
      '    gl_FragColor = vec4(clamp(goldCol, 0.0, 1.0), uBaseFactor.a);',
      '    return;',
      '  }',
      '  if (uDrawMode > 1.5) {',
      '    vec2 dc = (vUv - vec2(0.5, 0.56)) * vec2(1.15, 1.05);',
      '    float r = clamp(length(dc) * 1.32, 0.0, 1.0);',
      '    vec3 cCenter = vec3(0.235, 0.243, 0.271);',
      '    vec3 cMid = vec3(0.153, 0.161, 0.180);',
      '    vec3 cEdge = vec3(0.098, 0.102, 0.118);',
      '    vec3 bg = r < 0.58 ? mix(cCenter, cMid, r / 0.58) : mix(cMid, cEdge, (r - 0.58) / 0.42);',
      '    gl_FragColor = vec4(bg, 1.0);',
      '    return;',
      '  }',
      '  bool isDark = (uStageMode > 0.5);',
      '  bool isNight = (uStageMode > 0.5 && uStageMode < 1.5);',
      '  if (uDrawMode > 0.5) {',
      '    vec2 d = vUv * 2.0 - 1.0;',
      '    float r2 = dot(d, d);',
      '    if (r2 > 1.0) discard;',
      '    float falloff = pow(max(0.0, 1.0 - r2), 2.25);',
      '    vec3 shCol = isDark ? vec3(0.02, 0.02, 0.03) : vec3(0.34, 0.24, 0.14);',
      '    float shAlpha = (isDark ? 0.52 : 0.26) * falloff;',
      '    gl_FragColor = vec4(shCol, shAlpha);',
      '    return;',
      '  }',
      '  vec3 N = normalize(vNrm);',
      '  vec3 V = normalize(vec3(0.0, 0.24, 2.45) - vPos);',
      hasDeriv ? [
        '  if (uHasNormTex > 0.5) {',
        '    vec3 mapN = texture2D(uNormTex, vUv).xyz * 2.0 - 1.0;',
        '    mapN.xy *= 1.18;',
        '    N = perturbNormal(N, vUv, mapN);',
        '  }'
      ].join('\n') : '',
      '  vec4 texC = uHasTex > 0.5 ? texture2D(uTex, vUv) : vec4(1.0);',
      '  vec3 baseLin = srgbToLinear(vCol.rgb * uBaseFactor.rgb) * (uHasTex > 0.5 ? srgbToLinear(texC.rgb) : vec3(1.0));',
      '  float rough = uRoughness;',
      '  float metal = uMetallic;',
      '  if (uHasMrTex > 0.5) {',
      '    vec4 mr = texture2D(uMrTex, vUv);',
      '    rough = clamp(rough * mr.g, 0.08, 0.96);',
      '    metal = clamp(metal * mr.b, 0.0, 1.0);',
      '  } else {',
      '    rough = clamp(rough, 0.08, 0.96);',
      '    metal = clamp(metal, 0.0, 1.0);',
      '  }',
      '  vec3 L1 = normalize(vec3(0.52, 0.78, 0.52));',
      '  vec3 L2 = normalize(vec3(-0.72, 0.38, 0.50));',
      '  float ndl1 = max((dot(N, L1) + 0.18) / 1.18, 0.0);',
      '  float ndl2 = max(dot(N, L2), 0.0);',
      '  float hemiY = N.y * 0.5 + 0.5;',
      '  vec3 hemi = isNight ? mix(vec3(0.11, 0.09, 0.08), vec3(0.30, 0.34, 0.48), hemiY) : mix(vec3(0.24, 0.19, 0.16), vec3(0.50, 0.48, 0.45), hemiY);',
      '  float ao = clamp(0.76 + 0.24 * hemiY, 0.72, 1.0);',
      '  vec3 keyIrr = isNight ? vec3(0.66, 0.54, 0.38) : vec3(0.68, 0.65, 0.60);',
      '  vec3 fillIrr = isNight ? vec3(0.20, 0.26, 0.38) : vec3(0.22, 0.24, 0.28);',
      '  vec3 diffAlbedo = baseLin * (1.0 - metal);',
      '  vec3 diff = diffAlbedo * (hemi * ao + keyIrr * ndl1 + fillIrr * ndl2);',
      '  vec3 F0 = mix(vec3(0.04), baseLin, metal);',
      '  float NoV = max(dot(N, V), 0.0);',
      '  vec3 F = F0 + (max(vec3(1.0 - rough), F0) - F0) * pow(1.0 - NoV, 5.0);',
      '  vec3 R = reflect(-V, N);',
      '  vec3 envRefl = sampleStudioEnv(R, rough, uStageMode) * F * mix(1.0, 1.25 + 0.28 * uOpenBoost, metal);',
      '  vec3 emis = srgbToLinear(uEmissive) * (isNight ? 1.35 : 0.85);',
      '  vec3 linOut = (diff + envRefl + emis) * (1.0 + 0.06 * uOpenBoost);',
      '  vec3 mapped = linearToSrgb(pbrNeutralToneMapping(linOut));',
      '  gl_FragColor = vec4(mapped, vCol.a * uBaseFactor.a * texC.a);',
      '}'
    ].join('\n');
  }

  function compileProgram(gl, hasDeriv) {
    function sh(type, src) {
      var s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    }
    var p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, buildFS(hasDeriv)));
    gl.linkProgram(p);
    return p;
  }

  function accessorFloatOrIndexArray(gltf, bin, accIdx, isIndex) {
    if (accIdx == null) return null;
    var acc = gltf.accessors[accIdx];
    var bv = gltf.bufferViews[acc.bufferView];
    var baseOff = (bv.byteOffset || 0) + (acc.byteOffset || 0);
    var comps = acc.type === 'SCALAR' ? 1 : acc.type === 'VEC2' ? 2 : acc.type === 'VEC3' ? 3 : 4;
    var ct = acc.componentType;
    var elemSize = (ct === 5126 || ct === 5125) ? 4 : (ct === 5123 || ct === 5122) ? 2 : 1;
    var stride = bv.byteStride || (comps * elemSize);

    if (isIndex) {
      var len = acc.count * comps;
      if (ct === 5123) return new Uint16Array(bin, baseOff, len);
      if (ct === 5125) return new Uint32Array(bin, baseOff, len);
      if (ct === 5121) {
        var u8 = new Uint8Array(bin, baseOff, len);
        var u16 = new Uint16Array(len);
        for (var q = 0; q < len; q++) u16[q] = u8[q];
        return u16;
      }
      return null;
    }

    if (ct === 5126 && stride === comps * 4) {
      return new Float32Array(bin, baseOff, acc.count * comps);
    }

    var out = new Float32Array(acc.count * comps);
    var dv = new DataView(bin);
    var norm = !!acc.normalized;
    for (var i = 0; i < acc.count; i++) {
      var rowOff = baseOff + i * stride;
      for (var c = 0; c < comps; c++) {
        var off = rowOff + c * elemSize;
        var val = 0;
        if (ct === 5126) val = dv.getFloat32(off, true);
        else if (ct === 5120) { val = dv.getInt8(off); if (norm) val = Math.max(val / 127.0, -1.0); }
        else if (ct === 5121) { val = dv.getUint8(off); if (norm) val = val / 255.0; }
        else if (ct === 5122) { val = dv.getInt16(off, true); if (norm) val = Math.max(val / 32767.0, -1.0); }
        else if (ct === 5123) { val = dv.getUint16(off, true); if (norm) val = val / 65535.0; }
        out[i * comps + c] = val;
      }
    }
    return out;
  }

  function createQuad(gl, isClipBackdrop) {
    var pos = isClipBackdrop ? new Float32Array([
      -1, -1, 0,   1, -1, 0,   1,  1, 0,
      -1, -1, 0,   1,  1, 0,  -1,  1, 0
    ]) : new Float32Array([
      -1, 0, -1,   1, 0, -1,   1, 0,  1,
      -1, 0, -1,   1, 0,  1,  -1, 0,  1
    ]);
    var nrm = new Float32Array([
       0, 1, 0,    0, 1, 0,    0, 1, 0,
       0, 1, 0,    0, 1, 0,    0, 1, 0
    ]);
    var col = new Float32Array(24);
    for (var i = 0; i < 24; i++) col[i] = 1.0;
    var uv = new Float32Array([
       0, 0,   1, 0,   1, 1,
       0, 0,   1, 1,   0, 1
    ]);
    function buf(a) {
      var b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW);
      return b;
    }
    return { bPos: buf(pos), bNrm: buf(nrm), bCol: buf(col), bUv: buf(uv), count: 6 };
  }

  function createStarGem(gl) {
    // 8-face 3D elongated golden diamond-star octahedron (24 vertices = 8 triangles)
    var V = [
      [0,  1.25, 0], [0, -1.25, 0],
      [0.72, 0,  0], [-0.72, 0, 0],
      [0, 0,  0.72], [0, 0, -0.72]
    ];
    var faces = [
      [0, 2, 4], [0, 4, 3], [0, 3, 5], [0, 5, 2],
      [1, 4, 2], [1, 3, 4], [1, 5, 3], [1, 2, 5]
    ];
    var pos = new Float32Array(72), nrm = new Float32Array(72), col = new Float32Array(96), uv = new Float32Array(48);
    for (var fi = 0; fi < 8; fi++) {
      var a = V[faces[fi][0]], b = V[faces[fi][1]], c = V[faces[fi][2]];
      var ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      var vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      var ln = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      nx /= ln; ny /= ln; nz /= ln;
      var tri = [a, b, c];
      for (var k = 0; k < 3; k++) {
        var vi = fi * 3 + k;
        pos[vi * 3] = tri[k][0]; pos[vi * 3 + 1] = tri[k][1]; pos[vi * 3 + 2] = tri[k][2];
        nrm[vi * 3] = nx; nrm[vi * 3 + 1] = ny; nrm[vi * 3 + 2] = nz;
        col[vi * 4] = 1; col[vi * 4 + 1] = 1; col[vi * 4 + 2] = 1; col[vi * 4 + 3] = 1;
      }
    }
    function buf(arr) {
      var bb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, bb);
      gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW);
      return bb;
    }
    return { bPos: buf(pos), bNrm: buf(nrm), bCol: buf(col), bUv: buf(uv), count: 24 };
  }

  function stageModeValue(bg) {
    if (bg === 'studio') return 2.0;
    if (bg === 'night') return 1.0;
    return 0.0;
  }

  function mount(canvas, opts) {
    opts = opts || {};
    if (!canvas) return null;
    if (canvas.__gobitaGlbViewer && !canvas.__gobitaGlbViewer._isDisposed()) {
      if (opts.stageBg) canvas.__gobitaGlbViewer.setStageBg(opts.stageBg);
      if (opts.url && canvas.__gobitaGlbViewer._currentUrl !== opts.url) {
        canvas.__gobitaGlbViewer.setModel(opts.url, opts.open);
      } else if (opts.open != null) {
        canvas.__gobitaGlbViewer.setOpen(opts.open);
      }
      return canvas.__gobitaGlbViewer;
    }
    if (activeViewer && activeViewer.canvas !== canvas) {
      activeViewer.dispose();
    }
    var gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false });
    canvas.setAttribute('data-glb-pbr', 'studio-ibl-v3');
    if (!gl) {
      canvas.setAttribute('data-glb-status', 'webgl-unavailable');
      return null;
    }
    var uintExt = gl.getExtension('OES_element_index_uint');
    var derivExt = gl.getExtension('OES_standard_derivatives');
    var anisoExt = gl.getExtension('EXT_texture_filter_anisotropic') ||
                   gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic') ||
                   gl.getExtension('MOZ_EXT_texture_filter_anisotropic');
    var maxAniso = anisoExt ? Math.min(16, gl.getParameter(anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 1) : 1;
    canvas.setAttribute('data-glb-aniso', String(maxAniso));

    var prog = compileProgram(gl, !!derivExt);
    var shadowQuad = createQuad(gl, false);
    var bgQuad = createQuad(gl, true);
    var starGem = createStarGem(gl);
    var locs = {
      aPos: gl.getAttribLocation(prog, 'aPos'),
      aNrm: gl.getAttribLocation(prog, 'aNrm'),
      aCol: gl.getAttribLocation(prog, 'aCol'),
      aUv: gl.getAttribLocation(prog, 'aUv'),
      uProj: gl.getUniformLocation(prog, 'uProj'),
      uModel: gl.getUniformLocation(prog, 'uModel'),
      uBaseFactor: gl.getUniformLocation(prog, 'uBaseFactor'),
      uEmissive: gl.getUniformLocation(prog, 'uEmissive'),
      uMetallic: gl.getUniformLocation(prog, 'uMetallic'),
      uRoughness: gl.getUniformLocation(prog, 'uRoughness'),
      uHasTex: gl.getUniformLocation(prog, 'uHasTex'),
      uHasNormTex: gl.getUniformLocation(prog, 'uHasNormTex'),
      uHasMrTex: gl.getUniformLocation(prog, 'uHasMrTex'),
      uStageMode: gl.getUniformLocation(prog, 'uStageMode'),
      uDrawMode: gl.getUniformLocation(prog, 'uDrawMode'),
      uOpenBoost: gl.getUniformLocation(prog, 'uOpenBoost'),
      uLidMode: gl.getUniformLocation(prog, 'uLidMode'),
      uLidAngle: gl.getUniformLocation(prog, 'uLidAngle'),
      uLidZone: gl.getUniformLocation(prog, 'uLidZone'),
      uTex: gl.getUniformLocation(prog, 'uTex'),
      uNormTex: gl.getUniformLocation(prog, 'uNormTex'),
      uMrTex: gl.getUniformLocation(prog, 'uMrTex')
    };

    var initDef = lookupDefaults(opts.url, null);
    var initLid = lookupLidZone(opts.url);
    var state = {
      canvas: canvas,
      disposed: false,
      visible: true,
      baseYaw: initDef.yaw,
      yaw: initDef.yaw,
      pitch: initDef.pitch,
      userDragged: false,
      velYaw: 0,
      dragging: false,
      lastX: 0,
      lastY: 0,
      openProgress: opts.open ? 1 : 0,
      targetOpen: opts.open ? 1 : 0,
      lidVel: 0,
      lidZone: initLid,
      stageMode: stageModeValue(opts.stageBg),
      gpuMeshes: [],
      gltf: null,
      maxTexPx: 0,
      autoScale: 1.0,
      centerOffset: [0, 0, 0],
      minY: -0.5,
      footRadius: 0.65,
      raf: 0,
      t0: performance.now()
    };

    var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    function onDown(e) {
      var pt = e.touches ? e.touches[0] : e;
      state.dragging = true;
      state.userDragged = true;
      state.lastX = pt.clientX;
      state.lastY = pt.clientY;
    }
    function onMove(e) {
      if (!state.dragging) return;
      var pt = e.touches ? e.touches[0] : e;
      var dx = pt.clientX - state.lastX;
      var dy = pt.clientY - state.lastY;
      state.lastX = pt.clientX;
      state.lastY = pt.clientY;
      state.yaw += dx * 0.012;
      state.velYaw = dx * 0.004;
      state.pitch = Math.max(-0.50, Math.min(0.72, state.pitch + dy * 0.009));
      if (reduced) drawFrame(performance.now());
    }
    function onUp() { state.dragging = false; }

    canvas.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    canvas.addEventListener('touchstart', onDown, { passive: true });
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('touchend', onUp);

    var io = null;
    if (window.IntersectionObserver) {
      io = new IntersectionObserver(function (entries) {
        if (entries && entries[0]) state.visible = entries[0].isIntersecting;
      }, { threshold: 0.05 });
      io.observe(canvas);
    }

    function applyTexSource(glTex, srcImg, w, h) {
      if (state.disposed) return;
      gl.bindTexture(gl.TEXTURE_2D, glTex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, srcImg);
      if (isPow2(w) && isPow2(h)) {
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        if (anisoExt && maxAniso > 1) {
          gl.texParameterf(gl.TEXTURE_2D, anisoExt.TEXTURE_MAX_ANISOTROPY_EXT, maxAniso);
        }
      } else {
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      }
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      if (Math.max(w, h) > state.maxTexPx) {
        state.maxTexPx = Math.max(w, h);
        canvas.setAttribute('data-glb-texpx', String(state.maxTexPx));
      }
      if (reduced) drawFrame(performance.now());
    }

    function uploadScene(parsed, modelUrl) {
      if (state.disposed) return;
      var gltf = parsed.gltf, bin = parsed.bin;
      state.gltf = gltf;
      state.maxTexPx = 0;
      var defAngles = lookupDefaults(modelUrl, gltf);
      state.lidZone = lookupLidZone(modelUrl);
      state.baseYaw = defAngles.yaw;
      state.yaw = defAngles.yaw;
      state.pitch = defAngles.pitch;
      state.userDragged = false;
      state.velYaw = 0;
      state.t0 = performance.now();
      canvas.setAttribute('data-glb-yaw', state.baseYaw.toFixed(2));
      canvas.setAttribute('data-glb-lid-capable', state.lidZone.active ? '1' : '0');

      var minB = [Infinity, Infinity, Infinity], maxB = [-Infinity, -Infinity, -Infinity];
      var gpuTextures = [];
      (gltf.textures || []).forEach(function (tx, ti) {
        var imgDef = (gltf.images || [])[tx.source];
        if (!imgDef || imgDef.bufferView == null) return;
        var bv = gltf.bufferViews[imgDef.bufferView];
        var bytes = new Uint8Array(bin, bv.byteOffset || 0, bv.byteLength);
        var blob = new Blob([bytes], { type: imgDef.mimeType || 'image/webp' });
        var glTex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, glTex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255,255,255,255]));
        if (imgDef.extras && imgDef.extras.width > state.maxTexPx) {
          state.maxTexPx = imgDef.extras.width;
          canvas.setAttribute('data-glb-texpx', String(state.maxTexPx));
        }
        if (window.createImageBitmap) {
          window.createImageBitmap(blob, { imageOrientation: 'none' }).then(function (bmp) {
            applyTexSource(glTex, bmp, bmp.width, bmp.height);
          }).catch(function () {
            var url = URL.createObjectURL(blob);
            var im = new Image();
            im.onload = function () {
              URL.revokeObjectURL(url);
              applyTexSource(glTex, im, im.width, im.height);
            };
            im.src = url;
          });
        } else {
          var url2 = URL.createObjectURL(blob);
          var im2 = new Image();
          im2.onload = function () {
            URL.revokeObjectURL(url2);
            applyTexSource(glTex, im2, im2.width, im2.height);
          };
          im2.src = url2;
        }
        gpuTextures[ti] = glTex;
      });

      var totalTris = 0;
      var meshLocalBounds = [];
      state.gpuMeshes = (gltf.meshes || []).map(function (mesh, mi) {
        var lMin = [Infinity, Infinity, Infinity], lMax = [-Infinity, -Infinity, -Infinity];
        var outPrims = (mesh.primitives || []).map(function (pr) {
          var pos = accessorFloatOrIndexArray(gltf, bin, pr.attributes.POSITION, false);
          var nrm = accessorFloatOrIndexArray(gltf, bin, pr.attributes.NORMAL, false);
          var col = accessorFloatOrIndexArray(gltf, bin, pr.attributes.COLOR_0, false);
          var uv = accessorFloatOrIndexArray(gltf, bin, pr.attributes.TEXCOORD_0, false);
          var idx = accessorFloatOrIndexArray(gltf, bin, pr.indices, true);
          var vCount = pos ? pos.length / 3 : 0;
          totalTris += idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
          for (var k = 0; k < pos.length; k += 3) {
            if (pos[k] < lMin[0]) lMin[0] = pos[k];
            if (pos[k+1] < lMin[1]) lMin[1] = pos[k+1];
            if (pos[k+2] < lMin[2]) lMin[2] = pos[k+2];
            if (pos[k] > lMax[0]) lMax[0] = pos[k];
            if (pos[k+1] > lMax[1]) lMax[1] = pos[k+1];
            if (pos[k+2] > lMax[2]) lMax[2] = pos[k+2];
          }
          if (!nrm) {
            nrm = new Float32Array(vCount * 3);
            for (var ni = 1; ni < nrm.length; ni += 3) nrm[ni] = 1;
          }
          if (!col) {
            col = new Float32Array(vCount * 4);
            for (var ci = 0; ci < col.length; ci++) col[ci] = 1.0;
          } else if ((gltf.accessors[pr.attributes.COLOR_0] || {}).type === 'VEC3') {
            var c4 = new Float32Array(vCount * 4);
            for (var v = 0; v < vCount; v++) {
              c4[v*4] = col[v*3]; c4[v*4+1] = col[v*3+1]; c4[v*4+2] = col[v*3+2]; c4[v*4+3] = 1.0;
            }
            col = c4;
          }
          if (!uv) uv = new Float32Array(vCount * 2);

          function mkBuf(arr, target) {
            var b = gl.createBuffer();
            gl.bindBuffer(target, b);
            gl.bufferData(target, arr, gl.STATIC_DRAW);
            return b;
          }
          var mat = (gltf.materials || [])[pr.material] || {};
          var pbr = mat.pbrMetallicRoughness || {};
          var texIdx = pbr.baseColorTexture ? pbr.baseColorTexture.index : -1;
          var normIdx = mat.normalTexture ? mat.normalTexture.index : -1;
          var mrIdx = pbr.metallicRoughnessTexture ? pbr.metallicRoughnessTexture.index : -1;
          var hasAnyTex = texIdx >= 0 || mrIdx >= 0;
          var isU32 = idx instanceof Uint32Array;
          if (isU32 && !uintExt) {
            var u16 = new Uint16Array(idx.length);
            for (var ui = 0; ui < idx.length; ui++) u16[ui] = idx[ui] & 0xFFFF;
            idx = u16;
            isU32 = false;
          }
          return {
            bPos: mkBuf(pos, gl.ARRAY_BUFFER),
            bNrm: mkBuf(nrm, gl.ARRAY_BUFFER),
            bCol: mkBuf(col, gl.ARRAY_BUFFER),
            bUv: mkBuf(uv, gl.ARRAY_BUFFER),
            bIdx: idx ? mkBuf(idx, gl.ELEMENT_ARRAY_BUFFER) : null,
            count: idx ? idx.length : vCount,
            idxType: isU32 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT,
            baseFactor: pbr.baseColorFactor || [1, 1, 1, 1],
            metallic: pbr.metallicFactor != null ? pbr.metallicFactor : (mrIdx >= 0 ? 1.0 : (hasAnyTex ? 0.08 : 0.22)),
            roughness: pbr.roughnessFactor != null ? pbr.roughnessFactor : (mrIdx >= 0 ? 1.0 : (hasAnyTex ? 0.58 : 0.42)),
            emissive: mat.emissiveFactor || [0, 0, 0],
            tex: texIdx >= 0 ? gpuTextures[texIdx] : null,
            normTex: normIdx >= 0 ? gpuTextures[normIdx] : null,
            mrTex: mrIdx >= 0 ? gpuTextures[mrIdx] : null
          };
        });
        meshLocalBounds[mi] = { min: lMin, max: lMax };
        return outPrims;
      });

      function walkBounds(nIdx, pMat) {
        var nd = (gltf.nodes || [])[nIdx];
        if (!nd) return;
        var tr = nd.translation || [0, 0, 0];
        var rot = nd.rotation || [0, 0, 0, 1];
        var sc = nd.scale || [1, 1, 1];
        var lMat = nd.matrix ? new Float32Array(nd.matrix) : mat4TRS(tr, rot, sc);
        var wMat = mat4Mul(pMat, lMat);
        if (nd.mesh != null && meshLocalBounds[nd.mesh]) {
          var lb = meshLocalBounds[nd.mesh];
          if (lb.min[0] < Infinity) {
            for (var cx = 0; cx < 2; cx++) {
              for (var cy = 0; cy < 2; cy++) {
                for (var cz = 0; cz < 2; cz++) {
                  var px = cx ? lb.max[0] : lb.min[0];
                  var py = cy ? lb.max[1] : lb.min[1];
                  var pz = cz ? lb.max[2] : lb.min[2];
                  var wx = wMat[0]*px + wMat[4]*py + wMat[8]*pz + wMat[12];
                  var wy = wMat[1]*px + wMat[5]*py + wMat[9]*pz + wMat[13];
                  var wz = wMat[2]*px + wMat[6]*py + wMat[10]*pz + wMat[14];
                  if (wx < minB[0]) minB[0] = wx;
                  if (wy < minB[1]) minB[1] = wy;
                  if (wz < minB[2]) minB[2] = wz;
                  if (wx > maxB[0]) maxB[0] = wx;
                  if (wy > maxB[1]) maxB[1] = wy;
                  if (wz > maxB[2]) maxB[2] = wz;
                }
              }
            }
          }
        }
        (nd.children || []).forEach(function (ch) { walkBounds(ch, wMat); });
      }
      var sc0 = (gltf.scenes || [])[gltf.scene || 0] || (gltf.scenes || [])[0];
      if (sc0 && sc0.nodes) {
        sc0.nodes.forEach(function (ni) { walkBounds(ni, mat4Identity()); });
      }
      if (minB[0] === Infinity) { minB = [-0.5, -0.5, -0.5]; maxB = [0.5, 0.5, 0.5]; }

      var span = Math.max(maxB[0] - minB[0], maxB[1] - minB[1], maxB[2] - minB[2], 0.001);
      state.autoScale = 1.31 / span;
      state.centerOffset = [
        -(minB[0] + maxB[0]) * 0.5,
        -(minB[1] + maxB[1]) * 0.5,
        -(minB[2] + maxB[2]) * 0.5
      ];
      state.minY = minB[1] + state.centerOffset[1];
      state.footRadius = Math.max(maxB[0] - minB[0], maxB[2] - minB[2]) * 0.62;
      canvas.setAttribute('data-glb-meshes', String(state.gpuMeshes.length));
      canvas.setAttribute('data-glb-tris', String(totalTris));
      canvas.setAttribute('data-glb-status', 'ready');
      drawFrame(performance.now());
    }

    function bindQuadAttribs(q) {
      gl.bindBuffer(gl.ARRAY_BUFFER, q.bPos);
      gl.enableVertexAttribArray(locs.aPos);
      gl.vertexAttribPointer(locs.aPos, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, q.bNrm);
      gl.enableVertexAttribArray(locs.aNrm);
      gl.vertexAttribPointer(locs.aNrm, 3, gl.FLOAT, false, 0, 0);

      if (locs.aCol >= 0) {
        gl.bindBuffer(gl.ARRAY_BUFFER, q.bCol);
        gl.enableVertexAttribArray(locs.aCol);
        gl.vertexAttribPointer(locs.aCol, 4, gl.FLOAT, false, 0, 0);
      }
      if (locs.aUv >= 0) {
        gl.bindBuffer(gl.ARRAY_BUFFER, q.bUv);
        gl.enableVertexAttribArray(locs.aUv);
        gl.vertexAttribPointer(locs.aUv, 2, gl.FLOAT, false, 0, 0);
      }
    }

    function drawStudioBackdrop() {
      gl.disable(gl.DEPTH_TEST);
      gl.depthMask(false);
      gl.uniform1f(locs.uDrawMode, 2.0);
      bindQuadAttribs(bgQuad);
      gl.drawArrays(gl.TRIANGLES, 0, bgQuad.count);
      gl.depthMask(true);
      gl.enable(gl.DEPTH_TEST);
      gl.uniform1f(locs.uDrawMode, 0.0);
    }

    function drawShadowDisc(viewRoot) {
      var r = state.footRadius;
      var shLocal = mat4TRS([0, state.minY - 0.012, 0], [0, 0, 0, 1], [r, 1, r]);
      var shMat = mat4Mul(viewRoot, shLocal);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.uniform1f(locs.uDrawMode, 1.0);
      gl.uniformMatrix4fv(locs.uModel, false, shMat);
      bindQuadAttribs(shadowQuad);
      gl.drawArrays(gl.TRIANGLES, 0, shadowQuad.count);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      gl.uniform1f(locs.uDrawMode, 0.0);
    }

    function drawNode(nodeIdx, parentMat, tSec) {
      var nd = state.gltf.nodes[nodeIdx];
      if (!nd) return;
      var tr = nd.translation ? nd.translation.slice() : [0, 0, 0];
      var rot = nd.rotation ? nd.rotation.slice() : [0, 0, 0, 1];
      var sc = nd.scale ? nd.scale.slice() : [1, 1, 1];
      var nm = (nd.name || '').toLowerCase();

      if (!reduced) {
        if (nm === 'rotor') {
          rot = quatMul(rot, quatFromAxisAngle(0, 1, 0, tSec * 0.95));
        } else if (nm === 'needle') {
          rot = quatMul(rot, quatFromAxisAngle(0, 0, 1, Math.sin(tSec * 2.1) * 0.35));
        } else if (nm === 'bell') {
          rot = quatMul(rot, quatFromAxisAngle(0, 1, 0, tSec * 0.55));
        } else if (nm === 'star') {
          rot = quatMul(rot, quatFromAxisAngle(0, 1, 0, tSec * 0.85));
        }
      }
      if (nm === 'lid') {
        var extraOpen = state.openProgress * -0.58;
        rot = quatMul(rot, quatFromAxisAngle(1, 0, 0, extraOpen));
      }

      var localMat = nd.matrix ? new Float32Array(nd.matrix) : mat4TRS(tr, rot, sc);
      var worldMat = mat4Mul(parentMat, localMat);

      if (nd.mesh != null && state.gpuMeshes[nd.mesh]) {
        gl.uniformMatrix4fv(locs.uModel, false, worldMat);
        if (locs.uLidMode) {
          gl.uniform1f(locs.uLidMode, (state.lidZone.active && nd.mesh === 0) ? 1.0 : 0.0);
        }
        state.gpuMeshes[nd.mesh].forEach(function (pr) {
          gl.bindBuffer(gl.ARRAY_BUFFER, pr.bPos);
          gl.enableVertexAttribArray(locs.aPos);
          gl.vertexAttribPointer(locs.aPos, 3, gl.FLOAT, false, 0, 0);

          gl.bindBuffer(gl.ARRAY_BUFFER, pr.bNrm);
          gl.enableVertexAttribArray(locs.aNrm);
          gl.vertexAttribPointer(locs.aNrm, 3, gl.FLOAT, false, 0, 0);

          if (locs.aCol >= 0) {
            gl.bindBuffer(gl.ARRAY_BUFFER, pr.bCol);
            gl.enableVertexAttribArray(locs.aCol);
            gl.vertexAttribPointer(locs.aCol, 4, gl.FLOAT, false, 0, 0);
          }
          if (locs.aUv >= 0) {
            gl.bindBuffer(gl.ARRAY_BUFFER, pr.bUv);
            gl.enableVertexAttribArray(locs.aUv);
            gl.vertexAttribPointer(locs.aUv, 2, gl.FLOAT, false, 0, 0);
          }

          gl.uniform4fv(locs.uBaseFactor, pr.baseFactor);
          gl.uniform3fv(locs.uEmissive, pr.emissive);
          gl.uniform1f(locs.uMetallic, pr.metallic);
          gl.uniform1f(locs.uRoughness, pr.roughness);
          if (pr.tex) {
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, pr.tex);
            gl.uniform1i(locs.uTex, 0);
            gl.uniform1f(locs.uHasTex, 1.0);
          } else {
            gl.uniform1f(locs.uHasTex, 0.0);
          }
          if (pr.normTex && locs.uHasNormTex) {
            gl.activeTexture(gl.TEXTURE1);
            gl.bindTexture(gl.TEXTURE_2D, pr.normTex);
            gl.uniform1i(locs.uNormTex, 1);
            gl.uniform1f(locs.uHasNormTex, 1.0);
          } else if (locs.uHasNormTex) {
            gl.uniform1f(locs.uHasNormTex, 0.0);
          }
          if (pr.mrTex && locs.uHasMrTex) {
            gl.activeTexture(gl.TEXTURE2);
            gl.bindTexture(gl.TEXTURE_2D, pr.mrTex);
            gl.uniform1i(locs.uMrTex, 2);
            gl.uniform1f(locs.uHasMrTex, 1.0);
          } else if (locs.uHasMrTex) {
            gl.uniform1f(locs.uHasMrTex, 0.0);
          }

          if (pr.bIdx) {
            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, pr.bIdx);
            gl.drawElements(gl.TRIANGLES, pr.count, pr.idxType, 0);
          } else {
            gl.drawArrays(gl.TRIANGLES, 0, pr.count);
          }
        });
      }

      (nd.children || []).forEach(function (ch) { drawNode(ch, worldMat, tSec); });
    }

    function drawFrame(now) {
      if (state.disposed || !state.gltf) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2.25);
      var w = Math.max(1, Math.round((canvas.clientWidth || 320) * dpr));
      var h = Math.max(1, Math.round((canvas.clientHeight || 280) * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.enable(gl.DEPTH_TEST);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(prog);

      var tSec = (now - state.t0) * 0.001;
      if (!state.dragging && !reduced) {
        if (state.userDragged) {
          state.yaw += state.velYaw;
          state.velYaw *= 0.92;
        } else {
          state.yaw = state.baseYaw + Math.sin(tSec * 0.65) * 0.24;
        }
      }
      if (reduced) {
        state.openProgress = state.targetOpen;
        state.lidVel = 0;
      } else {
        // Spring-damped lid articulation for tactile snap-open / soft-close feel
        var force = (state.targetOpen - state.openProgress) * 0.14;
        state.lidVel = (state.lidVel + force) * 0.76;
        state.openProgress += state.lidVel;
        if (Math.abs(state.targetOpen - state.openProgress) < 0.0015 && Math.abs(state.lidVel) < 0.0015) {
          state.openProgress = state.targetOpen;
          state.lidVel = 0;
        }
      }
      var clampedOpen = Math.max(-0.08, Math.min(1.18, state.openProgress));
      // Closed = -0.18 rad (snug down), Open = +0.52 rad (+30 deg wide open backwards, 40 deg total arc!)
      var curLidAngle = state.lidZone.active ? (-0.18 + clampedOpen * 0.70) : 0.0;
      canvas.setAttribute('data-glb-lid-open', state.targetOpen > 0.5 ? '1' : '0');
      canvas.setAttribute('data-glb-lid-angle', curLidAngle.toFixed(3));
      canvas.setAttribute('data-glb-stars', (state.lidZone.active && clampedOpen > 0.15) ? '24' : '0');

      var proj = mat4Perspective(0.58, w / h, 0.1, 20.0);
      gl.uniformMatrix4fv(locs.uProj, false, proj);
      gl.uniform1f(locs.uStageMode, state.stageMode);
      gl.uniform1f(locs.uDrawMode, 0.0);
      if (locs.uOpenBoost) gl.uniform1f(locs.uOpenBoost, Math.max(0.0, clampedOpen));
      if (locs.uLidAngle) gl.uniform1f(locs.uLidAngle, curLidAngle);
      if (locs.uLidZone) gl.uniform4f(locs.uLidZone, state.lidZone.zMin, state.lidZone.zMax, state.lidZone.hx, state.lidZone.hy);
      if (locs.uLidMode) gl.uniform1f(locs.uLidMode, 0.0);

      if (state.stageMode > 1.5) {
        drawStudioBackdrop();
      }

      var qYaw = quatFromAxisAngle(0, 1, 0, state.yaw);
      var qPitch = quatFromAxisAngle(1, 0, 0, state.pitch + Math.max(0.0, clampedOpen) * 0.06);
      var rotQ = quatMul(qPitch, qYaw);
      var s = state.autoScale;
      var viewRoot = mat4TRS([0, 0.045 - Math.max(0.0, clampedOpen) * 0.025, -2.44 + Math.max(0.0, clampedOpen) * 0.22], rotQ, [s, s, s]);
      var centerM = mat4TRS(state.centerOffset, [0, 0, 0, 1], [1, 1, 1]);
      var rootMat = mat4Mul(viewRoot, centerM);

      drawShadowDisc(viewRoot);

      var sc = state.gltf.scenes[state.gltf.scene || 0] || state.gltf.scenes[0];
      if (sc && sc.nodes) {
        sc.nodes.forEach(function (ni) { drawNode(ni, rootMat, tSec); });
      }
      if (locs.uLidMode) gl.uniform1f(locs.uLidMode, 0.0);

      // T-624 (Q185 = A): 24 Erupting 3D Golden Star Gems rising & spiralling from the open chest cavity!
      if (state.lidZone.active && clampedOpen > 0.06) {
        var openAmt = Math.min(1.0, Math.max(0.0, clampedOpen));
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        gl.uniform1f(locs.uDrawMode, 3.0);
        bindQuadAttribs(starGem);
        var czMid = (state.lidZone.zMin + state.lidZone.zMax) * 0.5;
        for (var si = 0; si < 24; si++) {
          var cyc = reduced ? ((si + 0.5) / 24.0) : (((tSec * (0.34 + (si % 5) * 0.055)) + si * 0.173) % 1.0);
          var rise = cyc * openAmt;
          var swirl = (reduced ? 0.5 : tSec * 1.5) + si * 1.31;
          var rad = (0.032 + 0.145 * rise) * (0.55 + 0.45 * ((si % 3) / 2.0));
          var lx = 0.015 + Math.cos(swirl) * rad;
          var lz = czMid + Math.sin(swirl) * rad;
          var ly = state.lidZone.hy + 0.02 + rise * 0.36;
          var fade = Math.sin(Math.min(1.0, cyc) * Math.PI) * openAmt;
          var gemScale = (0.0085 + (si % 4) * 0.0032) * (0.45 + 0.55 * openAmt);
          var gemRot = quatMul(
            quatFromAxisAngle(0, 1, 0, swirl * 1.4),
            quatFromAxisAngle(1, 0, 1, (reduced ? 0.3 : tSec * 2.2) + si)
          );
          var gemLocal = mat4TRS([lx, ly, lz], gemRot, [gemScale, gemScale * 1.32, gemScale]);
          gl.uniformMatrix4fv(locs.uModel, false, mat4Mul(rootMat, gemLocal));
          gl.uniform4f(locs.uBaseFactor, 1.0, 0.92, 0.55, Math.min(0.96, 0.25 + 0.85 * fade));
          gl.drawArrays(gl.TRIANGLES, 0, starGem.count);
        }
        gl.depthMask(true);
        gl.disable(gl.BLEND);
        gl.uniform1f(locs.uDrawMode, 0.0);
      }
    }

    function tick(now) {
      if (state.disposed) return;
      if (!document.hidden && state.visible) {
        drawFrame(now);
      }
      if (!reduced) {
        state.raf = requestAnimationFrame(tick);
      }
    }

    canvas.setAttribute('data-glb-status', 'loading');
    loadGlb(opts.url).then(function (parsed) {
      uploadScene(parsed, opts.url);
      if (!reduced && !state.disposed) {
        state.raf = requestAnimationFrame(tick);
      }
    }).catch(function (err) {
      canvas.setAttribute('data-glb-status', 'error');
      console.warn('GobitaWorld3D load failed:', err);
    });

    var api = {
      canvas: canvas,
      _currentUrl: opts.url || '',
      _isDisposed: function () { return state.disposed; },
      setOpen: function (openBool) {
        var nextTarget = openBool ? 1 : 0;
        if (nextTarget !== state.targetOpen) {
          state.targetOpen = nextTarget;
          playChestLatchSound(!!openBool, api._currentUrl);
          if (!reduced && state.disposed === false) drawFrame(performance.now());
        }
        if (reduced) { state.openProgress = state.targetOpen; drawFrame(performance.now()); }
      },
      setStageBg: function (mode) {
        state.stageMode = stageModeValue(mode);
        if (reduced) drawFrame(performance.now());
      },
      setYaw: function (yawRad, pitchRad) {
        state.userDragged = true;
        state.velYaw = 0;
        state.yaw = yawRad;
        if (typeof pitchRad === 'number') state.pitch = pitchRad;
        drawFrame(performance.now());
      },
      setModel: function (url, openBool) {
        api._currentUrl = url || '';
        state.targetOpen = openBool ? 1 : 0;
        canvas.setAttribute('data-glb-status', 'loading');
        loadGlb(url).then(function (parsed) { uploadScene(parsed, url); });
      },
      dispose: function () {
        if (state.disposed) return;
        state.disposed = true;
        cancelAnimationFrame(state.raf);
        if (io) io.disconnect();
        canvas.removeEventListener('mousedown', onDown);
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        canvas.removeEventListener('touchstart', onDown);
        window.removeEventListener('touchmove', onMove);
        window.removeEventListener('touchend', onUp);
        if (canvas.__gobitaGlbViewer === api) canvas.__gobitaGlbViewer = null;
        if (activeViewer === api) activeViewer = null;
      }
    };
    canvas.__gobitaGlbViewer = api;
    activeViewer = api;
    return api;
  }

  window.GobitaWorld3D = { mount: mount, loadGlb: loadGlb };
})();
