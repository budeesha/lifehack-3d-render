/** A sacred-geometry spiral sanctuary of 16 fluted beeswax pillar candles on stepped midnight-obsidian slate terraces inlaid with brass. A silky golden ember ribbon arcs from wick to wick igniting all 16 candles outward into a rich honey-amber sanctuary glow, cools to moonlit silver-blue, and returns outside-in dimming every flame into soft curling wisps of moonlight vapor. */
(function () {
  'use strict';
  var DUR = 10.5, N = 16, FIRST = 0.18, STEP = 0.24, OFF_START = 5.40, PI = Math.PI, W = 2 * PI / DUR;
  var K = LoopKit({ duration: DUR, sub: 12, fov: 28, glowFrom: 0.52, glow: 0.72, vignette: 0.60, exposure: 0.96 });

  // True LINEAR deep midnight-navy background matching the floor shader horizon (zero banding seam!)
  var BG_LIN = new THREE.Color(0.0022, 0.0038, 0.0115);
  K.scene.background = BG_LIN;
  K.room(0x0B0E18, [
    [-7, 8, 6, 7, 6, 0.70, 0.88, 1.35],
    [7, 6, 4, 5, 6, 1.85, 1.15, 0.58],
    [0, 10, -5, 9, 4, 0.45, 0.55, 0.95]
  ]);

  // --- Stepped Sanctuary Layout (1 center + 5 inner + 10 outer — zero saucer overlap!) ---
  var candles = [];
  var NOTES = [50, 52, 54, 57, 59, 62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86]; // D major pentatonic
  for (var i = 0; i < N; i++) {
    var x, z, baseY, h, r, sR;
    if (i === 0) {
      x = 0; z = 0; baseY = 0.44; h = 1.98; r = 0.26; sR = 0.37;
    } else if (i <= 5) {
      var a1 = ((i - 1) / 5) * PI * 2 - PI / 2;
      x = 0.98 * Math.cos(a1); z = 0.98 * Math.sin(a1);
      baseY = 0.24; h = 1.34 + 0.14 * Math.sin((i - 1) * 1.4); r = 0.21; sR = 0.30;
    } else {
      var k = i - 6, a2 = (k / 10) * PI * 2 - PI / 2 + PI / 10;
      x = 1.94 * Math.cos(a2); z = 1.94 * Math.sin(a2);
      baseY = 0.06; h = 0.80 + 0.18 * (0.5 + 0.5 * Math.cos(k * 1.26)); r = 0.185; sR = 0.27;
    }
    var tOn = +(FIRST + i * STEP).toFixed(4);
    var tOff = +(OFF_START + (N - 1 - i) * STEP).toFixed(4);
    candles.push({
      i: i, x: x, z: z, baseY: baseY, h: h, r: r, sR: sR,
      topY: baseY + 0.06 + h, wickY: baseY + 0.06 + h + 0.09,
      tOn: tOn, tOff: tOff, note: NOTES[i],
      phase: i * 1.37
    });
  }

  var events = [];
  candles.forEach(function (c) {
    var pan = +Math.max(-0.58, Math.min(0.58, c.x * 0.28)).toFixed(2);
    events.push([c.tOn, c.note, c.i === 0 ? 1.12 : 0.92, pan]);
    events.push([c.tOff, c.note, c.i === 0 ? 0.78 : 0.64, pan]);
  });
  events.sort(function (a, b) { return a[0] - b[0]; });

  var U_FLOOR = {
    uC: { value: [] },
    uCam: { value: new THREE.Vector3() },
    uOrb: { value: new THREE.Vector4(0, 2.5, 0, 0) },
    uOrbPow: { value: 0.0 }
  };
  for (i = 0; i < N; i++) U_FLOOR.uC.value.push(new THREE.Vector4(candles[i].x, candles[i].z, candles[i].wickY, 0));

  var STONE_VS =
    'varying vec3 vW; varying vec3 vN;' +
    'void main(){ vec4 p = modelMatrix * vec4(position, 1.0); vW = p.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * p; }';

  var STONE_FS =
    'varying vec3 vW; varying vec3 vN;' +
    'uniform vec4 uC[16]; uniform vec3 uCam; uniform vec4 uOrb; uniform float uOrbPow;' +
    'float hash(vec2 p){ p = fract(p * vec2(127.1, 311.7)); p += dot(p, p + 34.5); return fract(p.x * p.y); }' +
    'void main(){' +
    '  float r = length(vW.xz);' +
    '  float g1 = hash(floor(vW.xz * 56.0)); float g2 = hash(floor(vW.xz * 140.0) + 11.7);' +
    '  vec3 N = normalize(vN + vec3((g1 - 0.5) * 0.032, 0.0, (g2 - 0.5) * 0.032));' +
    '  vec3 V = normalize(uCam - vW);' +
    // Deep velvety obsidian-indigo basalt slate (richly readable in moonlight, truly dark!)
    '  vec3 albedo = mix(vec3(0.013, 0.017, 0.030), vec3(0.025, 0.029, 0.048), smoothstep(4.6, 0.3, r));' +
    '  albedo *= (0.86 + 0.28 * g1);' +
    '  float ring = smoothstep(0.032, 0.0, abs(r - 2.66)) + smoothstep(0.032, 0.0, abs(r - 3.05));' +
    '  albedo = mix(albedo, vec3(0.008, 0.010, 0.020), clamp(ring, 0.0, 1.0) * 0.8);' +
    // Moody cool twilight moonlight
    '  vec3 Lmoon = normalize(vec3(-0.55, 0.72, 0.42));' +
    '  float dMoon = max(dot(N, Lmoon), 0.0);' +
    '  float sMoon = pow(max(dot(N, normalize(Lmoon + V)), 0.0), 34.0) * (0.4 + 0.6 * g2);' +
    '  vec3 col = albedo * (vec3(0.42, 0.54, 0.88) * (0.44 + 0.92 * dMoon)) + vec3(0.18, 0.28, 0.55) * sMoon * 0.14;' +
    // Analytical liquid honey-amber pools from all 16 lit candles!
    '  vec3 warm = vec3(0.0);' +
    '  for(int i=0;i<16;i++){' +
    '    float lit = uC[i].w; if(lit < 0.004) continue;' +
    '    vec3 lp = vec3(uC[i].x, uC[i].z, uC[i].y);' +
    '    vec3 toL = lp - vW; float d = length(toL); vec3 L = toL / max(d, 0.001);' +
    '    float att = 1.0 / (0.42 + d * d * 1.12);' +
    '    float diff = max(dot(N, L), 0.0);' +
    '    float spec = pow(max(dot(N, normalize(L + V)), 0.0), 28.0);' +
    '    warm += vec3(1.25, 0.54, 0.13) * lit * att * (diff * 0.48 + spec * 0.22);' +
    '  }' +
    '  vec3 toO = uOrb.xyz - vW; float dO = length(toO); float attO = 1.0 / (0.38 + dO * dO * 1.25);' +
    '  vec3 orbTint = mix(vec3(1.38, 0.78, 0.22), vec3(0.48, 0.78, 1.42), uOrb.w);' +
    '  warm += orbTint * attO * max(dot(N, toO / max(dO, 0.001)), 0.0) * 0.58 * uOrbPow;' +
    '  col += albedo * warm * 2.8 + warm * 0.105;' +
    // Fade seamlessly into EXACT linear BG_LIN (0.0022, 0.0038, 0.0115)!
    '  float far = smoothstep(4.8, 17.5, r);' +
    '  col = mix(col, vec3(0.0022, 0.0038, 0.0115), far);' +
    '  gl_FragColor = vec4(col, 1.0);' +
    '}';

  var stoneMat = new THREE.ShaderMaterial({ uniforms: U_FLOOR, vertexShader: STONE_VS, fragmentShader: STONE_FS });
  var brass = new THREE.MeshStandardMaterial({ color: K.lin(0xCA8E38), metalness: 0.96, roughness: 0.24, envMapIntensity: 1.25 });
  var brassDark = new THREE.MeshStandardMaterial({ color: K.lin(0x885A22), metalness: 0.92, roughness: 0.34, envMapIntensity: 1.0 });
  var wickMat = new THREE.MeshStandardMaterial({ color: K.lin(0x161210), roughness: 0.95 });

  var floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), stoneMat);
  floor.rotation.x = -PI / 2; K.scene.add(floor);

  function addTier(rad, hTop, brassR) {
    var pts = [[0.01, 0.0], [rad + 0.05, 0.0], [rad + 0.08, hTop * 0.35], [rad + 0.04, hTop - 0.02], [rad - 0.03, hTop], [0.01, hTop]].map(function (p) { return new THREE.Vector2(p[0], p[1]); });
    var m = new THREE.Mesh(new THREE.LatheGeometry(pts, 72), stoneMat);
    K.scene.add(m);
    var band = new THREE.Mesh(new THREE.TorusGeometry(brassR, 0.016, 12, 96), brass);
    band.rotation.x = PI / 2; band.position.y = hTop - 0.004;
    K.scene.add(band);
  }
  addTier(2.42, 0.06, 2.38);
  addTier(1.42, 0.24, 1.38);
  addTier(0.49, 0.44, 0.46);

  var outerInlay = new THREE.Mesh(new THREE.TorusGeometry(2.66, 0.014, 10, 96), brassDark);
  outerInlay.rotation.x = PI / 2; outerInlay.position.y = 0.008; K.scene.add(outerInlay);

  // --- Rich Beeswax Subsurface Shader (dusky moonlit slate-ivory -> luminous amber honey wax!) ---
  var WAX_VS =
    'varying vec3 vW; varying vec3 vN; varying float vH; varying float vAng;' +
    'void main(){ vH = uv.y; vAng = atan(position.z, position.x); vec4 p = modelMatrix * vec4(position, 1.0); vW = p.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * p; }';

  var WAX_FS =
    'varying vec3 vW; varying vec3 vN; varying float vH; varying float vAng;' +
    'uniform float uLit; uniform float uNeigh; uniform float uPhase; uniform vec3 uCam;' +
    'void main(){' +
    '  float flute = sin(vAng * 12.0 + uPhase) * smoothstep(0.06, 0.14, vH) * smoothstep(0.96, 0.86, vH);' +
    '  vec3 tang = normalize(cross(vec3(0.0, 1.0, 0.0), vN + vec3(0.0001)));' +
    '  vec3 N = normalize(vN + tang * flute * 0.26);' +
    '  vec3 V = normalize(uCam - vW);' +
    '  vec3 Lmoon = normalize(vec3(-0.55, 0.72, 0.42));' +
    '  float dM = max(dot(N, Lmoon), 0.0);' +
    '  float rim = pow(1.0 - max(dot(N, V), 0.0), 2.5);' +
    // Moody cool twilight smoked-ivory wax when unlit (rich depth, never white chalk!)
    '  vec3 waxCool = vec3(0.055, 0.060, 0.088) + vec3(0.14, 0.15, 0.22) * dM * 0.72 + vec3(0.10, 0.14, 0.24) * rim * 0.65;' +
    '  waxCool *= (0.88 + 0.12 * (0.5 + 0.5 * flute));' +
    // Deep glowing golden-honey beeswax subsurface scattering when lit!
    '  float sss = exp(-(1.0 - vH) * 2.25);' +
    '  vec3 waxWarm = mix(vec3(0.16, 0.055, 0.014), vec3(0.98, 0.44, 0.10), sss);' +
    '  waxWarm = mix(waxWarm, vec3(1.28, 0.78, 0.28), smoothstep(0.82, 0.99, vH));' +
    '  waxWarm *= (0.80 + 0.20 * (0.5 + 0.5 * flute));' +
    // Soft warm amber reflection from neighboring flames onto unlit candles
    '  vec3 bounce = vec3(0.38, 0.16, 0.04) * uNeigh * (0.35 + 0.65 * (1.0 - vH * 0.4));' +
    '  vec3 col = mix(waxCool + bounce, waxWarm * (0.90 + 0.18 * dM) + vec3(0.28, 0.13, 0.04) * rim, uLit);' +
    '  gl_FragColor = vec4(col, 1.0);' +
    '}';

  var FLAME_VS =
    'varying vec2 vUv; varying float vH; varying float vEdge; uniform vec3 uCam;' +
    'void main(){ vUv = uv; vH = clamp(position.y / 0.38, 0.0, 1.0); vec4 p = modelMatrix * vec4(position, 1.0); vec3 N = normalize(mat3(modelMatrix) * normal); vEdge = abs(dot(N, normalize(uCam - p.xyz))); gl_Position = projectionMatrix * viewMatrix * p; }';

  var FLAME_FS =
    'varying float vH; varying float vEdge; uniform float uLit;' +
    'void main(){' +
    '  vec3 blueBase = vec3(0.20, 0.44, 1.18);' +
    '  vec3 core = vec3(1.42, 1.16, 0.62);' +
    '  vec3 mid = vec3(1.36, 0.64, 0.14);' +
    '  vec3 tip = vec3(0.92, 0.24, 0.04);' +
    '  vec3 col = mix(blueBase, core, smoothstep(0.0, 0.24, vH));' +
    '  col = mix(col, mid, smoothstep(0.38, 0.74, vH));' +
    '  col = mix(col, tip, smoothstep(0.74, 1.0, vH));' +
    '  float alpha = smoothstep(0.0, 0.12, vH) * (0.35 + 0.65 * pow(vEdge, 0.65)) * uLit;' +
    '  gl_FragColor = vec4(col * (0.85 + 0.35 * vEdge) * uLit, alpha);' +
    '}';

  // Soft Fresnel-faded moonlight vapor shader (zero hard circular bubble edges!)
  var VAPOR_VS =
    'varying vec3 vN; varying vec3 vW;' +
    'void main(){ vec4 p = modelMatrix * instanceMatrix * vec4(position, 1.0); vW = p.xyz; vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * p; }';
  var VAPOR_FS =
    'varying vec3 vN; varying vec3 vW; uniform vec3 uCam;' +
    'void main(){ float e = pow(abs(dot(normalize(vN), normalize(uCam - vW))), 2.6); gl_FragColor = vec4(vec3(0.38, 0.50, 0.78), e * 0.26); }';

  var flameGeo = new THREE.LatheGeometry([
    [0.001, 0.0], [0.048, 0.045], [0.066, 0.11], [0.056, 0.19], [0.032, 0.28], [0.011, 0.34], [0.001, 0.38]
  ].map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 24);

  var haloGeo = new THREE.PlaneGeometry(0.95, 0.95);
  function makeHaloTex(r, g, b) {
    var c = document.createElement('canvas'); c.width = 128; c.height = 128;
    var ctx = c.getContext('2d'), grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
    grad.addColorStop(0, 'rgba(' + r + ',' + g + ',' + b + ',0.88)');
    grad.addColorStop(0.28, 'rgba(' + r + ',' + Math.round(g * 0.68) + ',' + Math.round(b * 0.42) + ',0.32)');
    grad.addColorStop(0.65, 'rgba(' + Math.round(r * 0.7) + ',' + Math.round(g * 0.38) + ',' + Math.round(b * 0.18) + ',0.07)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }
  var haloTex = makeHaloTex(255, 196, 108);
  var whiteHaloTex = makeHaloTex(255, 255, 255);

  function makeCandleGeo(rad, h) {
    var pts = [
      [0.01, 0.0], [rad * 1.02, 0.0], [rad * 1.01, h * 0.12], [rad, h * 0.88],
      [rad * 0.97, h * 0.97], [rad * 0.86, h], [rad * 0.65, h - 0.045], [0.01, h - 0.052]
    ].map(function (p) { return new THREE.Vector2(p[0], p[1]); });
    var g = new THREE.LatheGeometry(pts, 40);
    var pos = g.attributes.position, uv = g.attributes.uv;
    for (var j = 0; j < pos.count; j++) uv.setY(j, Math.max(0, Math.min(1, pos.getY(j) / h)));
    uv.needsUpdate = true;
    return g;
  }

  function makeSaucerGeo(sR) {
    return new THREE.LatheGeometry([
      [0.01, 0.0], [sR * 0.72, 0.0], [sR * 0.90, 0.03], [sR, 0.075], [sR * 0.96, 0.088],
      [sR * 0.84, 0.06], [0.01, 0.06]
    ].map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 32);
  }

  var puffsPerCandle = 6, candleObjs = [], dummy = new THREE.Object3D();
  var puffMat = new THREE.ShaderMaterial({
    vertexShader: VAPOR_VS, fragmentShader: VAPOR_FS, transparent: true, depthWrite: false,
    uniforms: { uCam: { value: new THREE.Vector3() } }
  });
  var puffMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), puffMat, N * puffsPerCandle);
  K.scene.add(puffMesh);

  candles.forEach(function (c) {
    var saucer = new THREE.Mesh(makeSaucerGeo(c.sR), brass);
    saucer.position.set(c.x, c.baseY, c.z);
    K.scene.add(saucer);

    var wMat = new THREE.ShaderMaterial({
      vertexShader: WAX_VS, fragmentShader: WAX_FS,
      uniforms: { uLit: { value: 0 }, uNeigh: { value: 0 }, uPhase: { value: c.phase }, uCam: { value: new THREE.Vector3() } }
    });
    var wax = new THREE.Mesh(makeCandleGeo(c.r, c.h), wMat);
    wax.position.set(c.x, c.baseY + 0.055, c.z);
    K.scene.add(wax);

    var wick = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, 0.10, 8), wickMat);
    wick.position.set(c.x, c.baseY + 0.055 + c.h - 0.01, c.z);
    K.scene.add(wick);

    var emberMat = new THREE.MeshBasicMaterial({ color: 0xff6a1a, transparent: true, opacity: 0 });
    var ember = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), emberMat);
    ember.position.set(c.x, c.wickY, c.z);
    K.scene.add(ember);

    var fMat = new THREE.ShaderMaterial({
      vertexShader: FLAME_VS, fragmentShader: FLAME_FS, transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { uLit: { value: 0 }, uCam: { value: new THREE.Vector3() } }
    });
    var flame = new THREE.Mesh(flameGeo, fMat);
    flame.position.set(c.x, c.wickY - 0.015, c.z);
    K.scene.add(flame);

    var hMat = new THREE.MeshBasicMaterial({ map: haloTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    var halo = new THREE.Mesh(haloGeo, hMat);
    halo.position.set(c.x, c.wickY + 0.16, c.z);
    K.scene.add(halo);

    candleObjs.push({ c: c, wMat: wMat, fMat: fMat, flame: flame, halo: halo, hMat: hMat, ember: ember, emberMat: emberMat });
  });

  // --- Silky Traveling Spirit Orb + Smooth Overlapping Soft Halo Ribbon (zero beaded dots!) ---
  var orbCore = new THREE.Mesh(new THREE.SphereGeometry(0.068, 18, 14), new THREE.MeshBasicMaterial({ color: 0xffe49e }));
  var orbHalo = new THREE.Mesh(haloGeo, new THREE.MeshBasicMaterial({ map: whiteHaloTex, transparent: true, opacity: 0.78, depthWrite: false, blending: THREE.AdditiveBlending }));
  orbHalo.scale.setScalar(0.84);
  K.scene.add(orbCore, orbHalo);

  var TRAIL = 24, trailMeshes = [];
  for (var ti = 0; ti < TRAIL; ti++) {
    var uT = ti / TRAIL;
    var tMat = new THREE.MeshBasicMaterial({ map: whiteHaloTex, transparent: true, opacity: 0.24 * Math.pow(1 - uT, 1.6), depthWrite: false, blending: THREE.AdditiveBlending });
    var tm = new THREE.Mesh(haloGeo, tMat);
    tm.scale.setScalar(0.32 * (1 - uT * 0.65));
    K.scene.add(tm); trailMeshes.push(tm);
  }

  var moonKey = new THREE.DirectionalLight(0x6E90D2, 0.56);
  moonKey.position.set(-6, 9, 5);
  var warmFill = new THREE.PointLight(0xFF9028, 0.55, 18, 1.6);
  warmFill.position.set(0, 3.6, 0.4);
  var hemi = new THREE.HemisphereLight(0x30406C, 0x0C0F1C, 0.42);
  K.scene.add(moonKey, warmFill, hemi);

  function smooth01(x) { var c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); }
  var goldCol = new THREE.Color(1.42, 0.88, 0.28), silverCol = new THREE.Color(0.58, 0.90, 1.48);
  var tmpOrbCol = new THREE.Color();

  function orbState(tRaw) {
    var t = K.mod(tRaw, DUR);
    var p = new THREE.Vector3(), cool = 0;
    function hop(cA, cB, u, arcH) {
      var s = smooth01(u);
      p.set(cA.x + (cB.x - cA.x) * s, cA.wickY + (cB.wickY - cA.wickY) * s + Math.sin(u * PI) * arcH, cA.z + (cB.z - cA.z) * s);
    }
    if (t >= FIRST && t < candles[N - 1].tOn) {
      var fi = (t - FIRST) / STEP, idx = Math.min(N - 2, Math.floor(fi));
      hop(candles[idx], candles[idx + 1], fi - idx, 0.55);
      cool = 0;
    } else if (t >= candles[N - 1].tOn && t < OFF_START) {
      var u = (t - candles[N - 1].tOn) / (OFF_START - candles[N - 1].tOn);
      var midA = Math.atan2(candles[N - 1].z, candles[N - 1].x);
      p.set(
        candles[N - 1].x + Math.sin(u * PI) * 0.45 * Math.cos(midA + PI / 2),
        candles[N - 1].wickY + Math.sin(u * PI) * 1.72,
        candles[N - 1].z + Math.sin(u * PI) * 0.45 * Math.sin(midA + PI / 2)
      );
      cool = smooth01((u - 0.15) / 0.72);
    } else if (t >= OFF_START && t < candles[0].tOff) {
      var fo = (t - OFF_START) / STEP, j = Math.min(N - 2, Math.floor(fo));
      hop(candles[N - 1 - j], candles[N - 2 - j], fo - j, 0.55);
      cool = 1;
    } else {
      var u2 = K.mod(t - candles[0].tOff, DUR) / (DUR - candles[0].tOff + FIRST);
      p.set(candles[0].x, candles[0].wickY + Math.sin(u2 * PI) * 0.96, candles[0].z);
      cool = 1 - smooth01((u2 - 0.15) / 0.72);
    }
    return { p: p, cool: cool };
  }

  K.pose = function (t) {
    var w = W * t;
    K.camera.position.set(0.18 + 0.62 * Math.sin(w), 9.4 + 0.28 * Math.cos(w), 19.8);
    K.camera.lookAt(0.10, 1.05, 0.05);
    U_FLOOR.uCam.value.copy(K.camera.position);
    puffMat.uniforms.uCam.value.copy(K.camera.position);

    var totalLit = 0, lits = [];
    for (var i = 0; i < N; i++) {
      var c = candles[i], uOn = K.mod(t - c.tOn, DUR), spanOn = c.tOff - c.tOn;
      var lit = uOn < spanOn ? smooth01(uOn / 0.28) : 1 - smooth01((uOn - spanOn) / 0.34);
      lits.push(lit);
      totalLit += lit;
      U_FLOOR.uC.value[i].w = lit;
    }
    warmFill.intensity = 0.04 + 0.56 * (totalLit / N);

    var os = orbState(t);
    tmpOrbCol.copy(goldCol).lerp(silverCol, os.cool);
    orbCore.position.copy(os.p); orbCore.material.color.copy(tmpOrbCol);
    orbHalo.position.copy(os.p); orbHalo.material.color.copy(tmpOrbCol);
    orbHalo.quaternion.copy(K.camera.quaternion);
    U_FLOOR.uOrb.value.set(os.p.x, os.p.y, os.p.z, os.cool);
    U_FLOOR.uOrbPow.value = 1.0;

    for (var ti = 0; ti < TRAIL; ti++) {
      var tr = orbState(t - (ti + 1) * 0.017);
      trailMeshes[ti].position.copy(tr.p);
      trailMeshes[ti].quaternion.copy(K.camera.quaternion);
      trailMeshes[ti].material.color.copy(goldCol).lerp(silverCol, tr.cool);
    }

    var pIdx = 0;
    for (i = 0; i < N; i++) {
      var obj = candleObjs[i], cc = obj.c, litVal = lits[i];
      var neigh = Math.max(0, (totalLit - litVal) / (N - 1));
      obj.wMat.uniforms.uLit.value = litVal;
      obj.wMat.uniforms.uNeigh.value = neigh * 0.65;
      obj.wMat.uniforms.uCam.value.copy(K.camera.position);

      var swayX = Math.sin(w * 2 + cc.phase) * 0.09 + Math.sin(w * 5 + cc.phase * 1.7) * 0.03;
      var swayZ = Math.cos(w * 2 + cc.phase * 0.9) * 0.06;
      var fScale = (0.3 + 0.7 * litVal) * (0.94 + 0.07 * Math.sin(w * 6 + cc.phase * 2.1));
      obj.flame.visible = litVal > 0.005;
      obj.flame.scale.set(fScale * (cc.i === 0 ? 1.24 : 1.06), fScale * (cc.i === 0 ? 1.32 : 1.12), fScale * (cc.i === 0 ? 1.24 : 1.06));
      obj.flame.rotation.set(swayZ, 0, swayX);
      obj.fMat.uniforms.uLit.value = litVal;
      obj.fMat.uniforms.uCam.value.copy(K.camera.position);

      obj.halo.visible = litVal > 0.005;
      obj.halo.quaternion.copy(K.camera.quaternion);
      obj.halo.scale.setScalar((cc.i === 0 ? 1.54 : 1.22) * (0.85 + 0.25 * litVal));
      obj.hMat.opacity = 0.62 * litVal;

      var uOff = K.mod(t - cc.tOff, DUR);
      var emberGlow = uOff < 1.1 ? Math.exp(-uOff * 2.8) * (1 - litVal) : 0;
      obj.emberMat.opacity = Math.min(1, litVal * 0.9 + emberGlow);
      obj.ember.visible = obj.emberMat.opacity > 0.02;

      for (var p = 0; p < puffsPerCandle; p++) {
        var age = uOff - p * 0.085;
        if (age > 0 && age < 1.05 && litVal < 0.85) {
          var g = age / 1.05;
          dummy.position.set(
            cc.x + Math.sin(age * 4.0 + cc.phase + p * 0.6) * 0.14 * g,
            cc.wickY + 0.06 + age * 0.96,
            cc.z + Math.cos(age * 3.0 + cc.phase) * 0.09 * g
          );
          var sc = (0.048 + 0.14 * g) * Math.sin(g * PI);
          dummy.scale.setScalar(Math.max(0.001, sc));
          dummy.rotation.set(0, 0, 0);
        } else {
          dummy.position.set(0, -20, 0); dummy.scale.setScalar(0.001);
        }
        dummy.updateMatrix();
        puffMesh.setMatrixAt(pIdx++, dummy.matrix);
      }
    }
    puffMesh.instanceMatrix.needsUpdate = true;
  };

  K.start({ events: events });
})();
