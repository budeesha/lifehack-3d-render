/** Eight sculpted bioluminescent glass jellyfish pulse and rise in a deep pelagic ocean, blooming from quiet slate-teal to radiant aqua, orchid, and coral before drifting gently back to rest. */
(function () {
  'use strict';
  var DUR = 10.2, N = 8, PI = Math.PI, TAU = PI * 2;
  var K = LoopKit({ duration: DUR, sub: 12, fov: 33, glowFrom: 0.36, glow: 0.68, vignette: 0.58, exposure: 1.02 });

  function rnd(n) { var x = Math.sin(n * 91.7 + 13.3) * 43758.5453; return x - Math.floor(x); }
  function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function easeInOut(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function smoothstep(a, b, x) { var t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }

  K.scene.background = new THREE.Color(0.0018, 0.0052, 0.014);

  // Deep midnight-ocean pelagic backdrop with soft drifting moonlit god-rays
  var bgUni = { uW: { value: 0 } };
  var bgMat = new THREE.ShaderMaterial({
    uniforms: bgUni,
    depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader:
      'varying vec2 vUv; uniform float uW;' +
      'void main(){' +
      '  float y = vUv.y;' +
      '  vec3 deep = vec3(0.0014, 0.0038, 0.0110);' +
      '  vec3 mid  = vec3(0.0032, 0.0120, 0.0260);' +
      '  vec3 top  = vec3(0.0110, 0.0440, 0.0720);' +
      '  vec3 col = mix(deep, mid, smoothstep(0.0, 0.56, y));' +
      '  col = mix(col, top, pow(smoothstep(0.40, 1.0, y), 1.5));' +
      '  float rays = 0.0;' +
      '  for(int i=0;i<5;i++){' +
      '    float fi = float(i);' +
      '    float cx = 0.14 + fi * 0.18 + 0.028 * sin(uW + fi * 1.7);' +
      '    float sx = vUv.x + (1.0 - y) * 0.28 - cx;' +
      '    float w  = 0.050 + 0.022 * sin(fi * 2.3 + 0.7);' +
      '    float sh = exp(-sx * sx / (w * w)) * smoothstep(0.14, 0.98, y);' +
      '    rays += sh * (0.62 + 0.38 * sin(uW * (mod(fi, 2.0) < 0.5 ? 1.0 : 2.0) + fi * 2.1));' +
      '  }' +
      '  col += vec3(0.016, 0.055, 0.088) * rays * 0.78;' +
      '  float glowBand = exp(-pow((vUv.x - 0.45) * 2.1, 2.0) - pow((y - 0.65) * 1.7, 2.0));' +
      '  col += vec3(0.006, 0.022, 0.040) * glowBand;' +
      '  gl_FragColor = vec4(col, 1.0);' +
      '}'
  });
  var bgMesh = new THREE.Mesh(new THREE.PlaneGeometry(38, 56), bgMat);
  bgMesh.position.set(0.2, 0.2, -16);
  K.scene.add(bgMesh);

  // Subtle distant caustic shimmer below for grounded abyssal depth
  var floorUni = { uW: { value: 0 } };
  var floorMat = new THREE.ShaderMaterial({
    uniforms: floorUni,
    transparent: true,
    depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader:
      'varying vec2 vUv; uniform float uW;' +
      'void main(){' +
      '  vec2 p = vUv - 0.5; float r = length(p);' +
      '  float c = 0.5 + 0.5 * sin(p.x * 16.0 + uW) * sin(p.y * 16.0 - uW);' +
      '  vec3 col = vec3(0.010, 0.046, 0.072) * (0.4 + 0.6 * c);' +
      '  float a = smoothstep(0.5, 0.12, r) * 0.34;' +
      '  gl_FragColor = vec4(col, a);' +
      '}'
  });
  var floorGlow = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), floorMat);
  floorGlow.rotation.x = -PI / 2;
  floorGlow.position.set(0.0, -6.2, -2.5);
  K.scene.add(floorGlow);

  // Sculpted jellyfish dome profile (LatheGeometry)
  function makeBellGeo(scaleR, scaleY) {
    var pts = [];
    var segs = 18, i;
    for (i = 0; i <= segs; i++) {
      var u = i / segs;
      var ang = u * PI * 0.58;
      var r = Math.max(0.002, Math.sin(ang) * 0.58);
      if (u > 0.78) {
        var t = (u - 0.78) / 0.22;
        r -= t * t * 0.055;
      }
      var y = Math.cos(ang) * 0.56 - (u > 0.85 ? (u - 0.85) * 0.12 : 0);
      pts.push(new THREE.Vector2(r * scaleR, (y + 0.10) * scaleY));
    }
    return new THREE.LatheGeometry(pts, 36);
  }
  var outerBellGeo = makeBellGeo(1.0, 1.0);
  var innerBellGeo = makeBellGeo(0.90, 0.88);

  // Inner 4-petal moon-jelly clover ring (visible nicely through the 20 deg tilted translucent dome)
  function makeCloverGeo() {
    var pos = [], norm = [], idx = [], vOff = 0;
    var arcGeo = new THREE.TorusGeometry(0.11, 0.022, 8, 18, PI * 1.4);
    for (var k = 0; k < 4; k++) {
      var g = arcGeo.clone();
      g.rotateX(PI / 2);
      g.rotateY(k * PI / 2 + PI / 4);
      g.translate(Math.cos(k * PI / 2) * 0.15, 0.31, Math.sin(k * PI / 2) * 0.15);
      var pa = g.attributes.position.array, na = g.attributes.normal.array, ix = g.index.array;
      for (var j = 0; j < pa.length; j++) { pos.push(pa[j]); norm.push(na[j]); }
      for (var j2 = 0; j2 < ix.length; j2++) idx.push(ix[j2] + vOff);
      vOff += pa.length / 3;
    }
    var out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    out.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
    out.setIndex(idx);
    return out;
  }
  var cloverGeo = makeCloverGeo();

  // Merged undulating oral ribbons (4 ruffled inner arms + 8 fine trailing filaments)
  function makeTentaclesGeo() {
    var pos = [], uvs = [], phase = [], kind = [], idx = [], vOff = 0;
    var SEG = 22;
    function addRibbon(angle, rad, len, widthBase, isArm, sd) {
      for (var s = 0; s <= SEG; s++) {
        var v = s / SEG;
        var y = 0.14 - v * len;
        var taper = isArm ? Math.sin(PI * (0.10 + 0.90 * (1 - v))) * widthBase : widthBase * (1 - 0.65 * v);
        var ruffle = isArm ? Math.sin(v * 20.0 + sd) * 0.024 : 0;
        var rr = rad * (1 - 0.18 * v) + ruffle;
        var cx = Math.cos(angle) * rr, cz = Math.sin(angle) * rr;
        var tx = -Math.sin(angle), tz = Math.cos(angle);
        pos.push(cx - tx * taper, y, cz - tz * taper, cx + tx * taper, y, cz + tz * taper);
        uvs.push(0, v, 1, v);
        phase.push(sd, sd);
        kind.push(isArm ? 1 : 0, isArm ? 1 : 0);
        if (s < SEG) {
          var a = vOff + s * 2;
          idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
        }
      }
      vOff += (SEG + 1) * 2;
    }
    for (var i = 0; i < 4; i++) addRibbon(i * PI / 2 + 0.35, 0.14, 1.55 + 0.25 * (i % 2), 0.070, true, i * 1.57);
    for (var j = 0; j < 8; j++) addRibbon(j * TAU / 8, 0.44, 1.90 + 0.30 * rnd(j + 30), 0.015, false, j * 0.92 + 0.4);
    var out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    out.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    out.setAttribute('aPhase', new THREE.Float32BufferAttribute(phase, 1));
    out.setAttribute('aKind', new THREE.Float32BufferAttribute(kind, 1));
    out.setIndex(idx);
    return out;
  }
  var tentGeo = makeTentaclesGeo();

  // Soft radial vortex halo ring launched beneath each bell on pulse
  var haloGeo = new THREE.RingGeometry(0.32, 0.62, 48);
  haloGeo.rotateX(-PI / 2);

  function createHaloMat(glowHex) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uCol: { value: K.lin(glowHex) },
        uOp: { value: 0.0 }
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader:
        'uniform vec3 uCol; uniform float uOp; varying vec2 vUv;' +
        'void main(){' +
        '  vec2 p = (vUv - 0.5) * 2.0; float r = length(p);' +
        '  float band = exp(-pow((r - 0.78) / 0.14, 2.0));' +
        '  gl_FragColor = vec4(uCol * band * uOp, 1.0);' +
        '}'
    });
  }

  // Outer bell shader (saturated rich glass Fresnel + delicate radial canals + breathing margin)
  function createBellMat(restHex, glowHex) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uRest: { value: K.lin(restHex) },
        uGlowCol: { value: K.lin(glowHex) },
        uEnergy: { value: 0.0 },
        uFlare: { value: 0.0 },
        uW: { value: 0.0 },
        uSeed: { value: 0.0 }
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      vertexShader:
        'uniform float uFlare, uW, uSeed;' +
        'varying vec3 vN, vPos, vView;' +
        'void main(){' +
        '  vec3 p = position;' +
        '  float h = clamp((0.66 - p.y) / 0.66, 0.0, 1.0);' +
        '  float ang = atan(p.z, p.x);' +
        '  float ripple = 0.024 * pow(h, 2.0) * sin(ang * 12.0 + uW + uSeed);' +
        '  float radScale = 1.0 + uFlare * pow(h, 1.35) + ripple;' +
        '  p.xz *= radScale;' +
        '  p.y *= 1.0 - uFlare * 0.42 * (1.0 - h);' +
        '  vec4 wp = modelMatrix * vec4(p, 1.0);' +
        '  vPos = p;' +
        '  vN = normalize(normalMatrix * normal);' +
        '  vec4 mv = viewMatrix * wp;' +
        '  vView = normalize(-mv.xyz);' +
        '  gl_Position = projectionMatrix * mv;' +
        '}',
      fragmentShader:
        'uniform vec3 uRest, uGlowCol; uniform float uEnergy, uW, uSeed;' +
        'varying vec3 vN, vPos, vView;' +
        'void main(){' +
        '  vec3 N = normalize(vN); vec3 V = normalize(vView);' +
        '  float fres = pow(1.0 - abs(dot(N, V)), 2.1);' +
        '  float ang = atan(vPos.z, vPos.x);' +
        '  float ribs = pow(0.5 + 0.5 * cos(ang * 12.0), 4.0);' +
        '  float lip = smoothstep(0.26, 0.01, vPos.y) * smoothstep(-0.04, 0.03, vPos.y);' +
        '  float apex = smoothstep(0.30, 0.62, vPos.y);' +
        '  vec3 col = mix(uRest, uGlowCol, clamp(uEnergy * 1.12, 0.0, 1.0));' +
        '  float inten = 0.09 + 0.68 * fres + 0.28 * ribs * (1.0 - apex * 0.45) + 0.48 * lip + 0.16 * apex;' +
        '  float mult = mix(0.28, 1.18, clamp(uEnergy, 0.0, 1.0));' +
        '  vec3 finalCol = col * inten * mult;' +
        '  finalCol = min(finalCol, vec3(1.45));' +
        '  gl_FragColor = vec4(finalCol, 1.0);' +
        '}'
    });
  }

  // Dark inner translucent shell preserves silhouette richness against overlapping glows
  function createInnerMat() {
    return new THREE.ShaderMaterial({
      uniforms: {
        uFlare: { value: 0.0 },
        uTint: { value: K.lin(0x051828) },
        uW: { value: 0.0 },
        uSeed: { value: 0.0 }
      },
      transparent: true,
      depthWrite: true,
      side: THREE.FrontSide,
      vertexShader:
        'uniform float uFlare, uW, uSeed;' +
        'varying float vF;' +
        'void main(){' +
        '  vec3 p = position;' +
        '  float h = clamp((0.66 - p.y) / 0.66, 0.0, 1.0);' +
        '  p.xz *= 1.0 + uFlare * pow(h, 1.35);' +
        '  p.y *= 1.0 - uFlare * 0.42 * (1.0 - h);' +
        '  vec3 n = normalize(normalMatrix * normal);' +
        '  vec4 mv = modelViewMatrix * vec4(p, 1.0);' +
        '  vF = 1.0 - abs(dot(n, normalize(-mv.xyz)));' +
        '  gl_Position = projectionMatrix * mv;' +
        '}',
      fragmentShader:
        'uniform vec3 uTint; varying float vF;' +
        'void main(){ gl_FragColor = vec4(uTint * (0.55 + 0.45 * vF), 0.42 + 0.28 * vF); }'
    });
  }

  function createTentMat(restHex, glowHex) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uRest: { value: K.lin(restHex) },
        uGlowCol: { value: K.lin(glowHex) },
        uEnergy: { value: 0.0 },
        uFlare: { value: 0.0 },
        uW: { value: 0.0 },
        uSeed: { value: 0.0 }
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      vertexShader:
        'attribute float aPhase, aKind;' +
        'uniform float uW, uSeed, uFlare;' +
        'varying float vV, vK;' +
        'void main(){' +
        '  vV = uv.y; vK = aKind;' +
        '  vec3 p = position;' +
        '  float sway = pow(vV, 1.35);' +
        '  p.x += sin(uW * 2.0 - vV * 4.4 + aPhase + uSeed) * (0.14 + 0.08 * aKind) * sway;' +
        '  p.z += cos(uW * 2.0 - vV * 3.7 + aPhase * 1.3 + uSeed) * (0.10 + 0.06 * aKind) * sway;' +
        '  p.xz *= 1.0 + uFlare * 0.52 * (1.0 - vV * 0.7);' +
        '  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);' +
        '}',
      fragmentShader:
        'uniform vec3 uRest, uGlowCol; uniform float uEnergy;' +
        'varying float vV, vK;' +
        'void main(){' +
        '  vec3 col = mix(uRest, uGlowCol, clamp(uEnergy * 1.1, 0.0, 1.0));' +
        '  float fade = pow(1.0 - vV, 1.48);' +
        '  float inten = (0.26 + 0.58 * vK) * fade * mix(0.22, 0.96, clamp(uEnergy, 0.0, 1.0));' +
        '  gl_FragColor = vec4(col * inten, 1.0);' +
        '}'
    });
  }

  // Non-overlapping airy vertical bouquet inside 12%..76% height and away from right/left edges
  var SPECS = [
    { x: -0.20, y0: -0.85, z:  1.10, rise: 2.05, s: 1.00, rest: 0x1E4B66, glow: 0xF038A8 }, // Hero magenta-orchid
    { x: -1.62, y0: -0.05, z: -0.30, rise: 1.95, s: 0.78, rest: 0x1C4A66, glow: 0x0AE0FF }, // Electric cyan
    { x:  1.15, y0:  0.20, z: -0.85, rise: 1.90, s: 0.76, rest: 0x1C4E60, glow: 0x14E8A6 }, // Seafoam aqua
    { x: -1.48, y0: -2.05, z:  0.90, rise: 2.00, s: 0.72, rest: 0x1E4668, glow: 0x24A8FF }, // Luminous sky blue
    { x:  1.28, y0: -1.55, z:  0.40, rise: 2.00, s: 0.84, rest: 0x24426C, glow: 0x7A5CFF }, // Periwinkle violet
    { x: -0.28, y0:  1.48, z: -2.00, rise: 1.65, s: 0.68, rest: 0x264068, glow: 0xC44DFF }, // Soft amethyst
    { x: -0.45, y0: -2.85, z:  0.20, rise: 2.05, s: 0.74, rest: 0x1C4D64, glow: 0x0CF0C8 }, // Turquoise glow
    { x:  0.92, y0: -2.75, z: -1.40, rise: 2.00, s: 0.68, rest: 0x2B4464, glow: 0xFF7058 }  // Warm coral
  ];

  // F major pentatonic (F G A C D) synced with 4 gentle underwater pad chords
  var WAVES = [
    { base: 0.20, step: 0.28, notes: [53, 60, 65, 69, 72, 77, 65, 69], power: 0.90 },
    { base: 2.68, step: 0.27, notes: [62, 65, 69, 72, 74, 77, 81, 74], power: 1.05 },
    { base: 5.25, step: 0.26, notes: [67, 72, 74, 77, 72, 69, 65, 62], power: 0.76 },
    { base: 7.40, step: 0.22, notes: [69, 65, 62, 60, 57, 60, 53, 57], power: 0.62 }
  ];

  var jellies = [], events = [], i, wIdx;
  for (i = 0; i < N; i++) {
    var sp = SPECS[i];
    var pulseTimes = [];
    for (wIdx = 0; wIdx < WAVES.length; wIdx++) {
      var wv = WAVES[wIdx];
      var tP = +(wv.base + i * wv.step).toFixed(4);
      pulseTimes.push(tP);
      events.push([tP, wv.notes[i], +(wv.power * (0.88 + 0.16 * sp.s)).toFixed(2), +Math.max(-0.55, Math.min(0.55, sp.x / 2.6)).toFixed(2)]);
    }

    var grp = new THREE.Group();
    grp.scale.setScalar(sp.s);

    var innerMat = createInnerMat();
    var bellMat = createBellMat(sp.rest, sp.glow);
    var tentMat = createTentMat(sp.rest, sp.glow);
    var cloverMat = new THREE.MeshBasicMaterial({
      color: K.lin(sp.rest), transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false
    });
    bellMat.uniforms.uSeed.value = innerMat.uniforms.uSeed.value = tentMat.uniforms.uSeed.value = i * 1.13;

    var inner = new THREE.Mesh(innerBellGeo, innerMat);
    var outer = new THREE.Mesh(outerBellGeo, bellMat);
    var clover = new THREE.Mesh(cloverGeo, cloverMat);
    var tent = new THREE.Mesh(tentGeo, tentMat);
    grp.add(inner, clover, tent, outer);
    K.scene.add(grp);

    var halos = [];
    for (var hIdx = 0; hIdx < 2; hIdx++) {
      var hMat = createHaloMat(sp.glow);
      var hMesh = new THREE.Mesh(haloGeo, hMat);
      K.scene.add(hMesh);
      halos.push({ mesh: hMesh, mat: hMat });
    }

    jellies.push({
      sp: sp, grp: grp, bellMat: bellMat, innerMat: innerMat, tentMat: tentMat,
      cloverMat: cloverMat, clover: clover, halos: halos, pulseTimes: pulseTimes, seed: i * 1.13,
      restCol: K.lin(sp.rest), glowCol: K.lin(sp.glow)
    });
  }

  // Soft glowing bokeh plankton motes via radial gradient canvas texture (zero hard aliased specks)
  function makeBokehTex() {
    var cv = document.createElement('canvas'); cv.width = 64; cv.height = 64;
    var cx = cv.getContext('2d');
    var gr = cx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0.0, 'rgba(200,248,255,1.0)');
    gr.addColorStop(0.35, 'rgba(120,225,245,0.55)');
    gr.addColorStop(1.0, 'rgba(60,180,220,0.0)');
    cx.fillStyle = gr; cx.fillRect(0, 0, 64, 64);
    var t = new THREE.CanvasTexture(cv);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }
  var BUB = 78;
  var bubGeo = new THREE.PlaneGeometry(0.18, 0.18);
  var bubMat = new THREE.MeshBasicMaterial({
    map: makeBokehTex(), transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false
  });
  var bubInst = new THREE.InstancedMesh(bubGeo, bubMat, BUB);
  var bubData = [];
  for (i = 0; i < BUB; i++) {
    bubData.push({
      x: (rnd(i + 1) - 0.5) * 9.0,
      y0: (rnd(i + 101) - 0.5) * 14.0,
      z: -6.0 + rnd(i + 201) * 9.0,
      s: 0.40 + 1.10 * rnd(i + 301),
      turns: 1 + (i % 2),
      ph: rnd(i + 401) * TAU
    });
  }
  K.scene.add(bubInst);

  var dummy = new THREE.Object3D();

  function bellState(pt, t) {
    var h = 0.0, e = 0.0, flare = -0.10, pulseKick = 0.0;
    h += 0.46 * smoothstep(pt[0] - 0.08, pt[0] + 0.72, t);
    h += 0.54 * smoothstep(pt[1] - 0.08, pt[1] + 0.72, t);
    h -= 0.44 * smoothstep(pt[2] - 0.08, pt[2] + 0.72, t);
    h -= 0.56 * smoothstep(pt[3] - 0.08, pt[3] + 0.65, t);
    h *= smoothstep(0.0, 0.14, t) * (1 - smoothstep(DUR - 0.14, DUR, t));

    e += 0.48 * smoothstep(pt[0] - 0.04, pt[0] + 0.30, t);
    e += 0.52 * smoothstep(pt[1] - 0.04, pt[1] + 0.30, t);
    e -= 0.36 * smoothstep(pt[2] - 0.04, pt[2] + 0.58, t);
    e -= 0.64 * smoothstep(pt[3] - 0.04, pt[3] + 0.58, t);
    e *= smoothstep(0.0, 0.12, t) * (1 - smoothstep(DUR - 0.12, DUR, t));

    for (var k = 0; k < 4; k++) {
      var age = K.mod(t - pt[k], DUR);
      if (age < 1.25) {
        var sq = Math.exp(-age * 6.5) * Math.sin(age * 11.0);
        flare += 0.34 * Math.exp(-age * 2.2) * Math.sin(Math.min(1, age / 0.55) * PI) - 0.12 * sq;
        pulseKick += Math.exp(-age * 3.1) * (k < 2 ? 0.55 : 0.34);
      }
    }
    return { h: clamp01(h), e: clamp01(e + pulseKick * 0.55), flare: flare };
  }

  K.pose = function (t) {
    var tt = K.mod(t, DUR);
    var w = TAU * tt / DUR;
    bgUni.uW.value = w;
    floorUni.uW.value = w;

    // Gentle floating underwater camera framing all 8 jellyfish without clipping edges
    K.camera.position.set(0.28 * Math.sin(w), 0.25 + 0.18 * Math.cos(w), 16.8 + 0.26 * Math.sin(w));
    K.camera.lookAt(0.05, 0.15, -0.35);

    for (i = 0; i < N; i++) {
      var jf = jellies[i], sp = jf.sp;
      var st = bellState(jf.pulseTimes, tt);

      var bobY = 0.10 * Math.sin(w * 2 + jf.seed);
      var driftX = 0.12 * Math.sin(w + jf.seed * 0.8);
      var jy = sp.y0 + st.h * sp.rise + bobY;
      var jx = sp.x + driftX;

      jf.grp.position.set(jx, jy, sp.z);
      jf.grp.rotation.z = -0.10 * Math.cos(w + jf.seed * 0.8) + 0.04 * Math.sin(w * 2 + jf.seed);
      // Slight forward tilt (0.28 rad) reveals the graceful scalloped bell rim & 4-petal moon clover
      jf.grp.rotation.x = 0.28 + 0.06 * Math.sin(w + jf.seed);

      jf.bellMat.uniforms.uEnergy.value = st.e;
      jf.bellMat.uniforms.uFlare.value = st.flare;
      jf.bellMat.uniforms.uW.value = w;
      jf.innerMat.uniforms.uFlare.value = st.flare;
      jf.innerMat.uniforms.uW.value = w;
      jf.tentMat.uniforms.uEnergy.value = st.e;
      jf.tentMat.uniforms.uFlare.value = st.flare;
      jf.tentMat.uniforms.uW.value = w;

      jf.cloverMat.color.copy(jf.restCol).lerp(jf.glowCol, Math.min(1, st.e * 1.15));
      jf.cloverMat.opacity = 0.08 + 0.62 * st.e;
      jf.clover.scale.setScalar(1.0 + st.flare * 0.22);

      var activeRings = [];
      for (var k = 0; k < 4; k++) {
        var age = K.mod(tt - jf.pulseTimes[k], DUR);
        if (age >= 0 && age < 1.35) activeRings.push({ age: age, k: k });
      }
      activeRings.sort(function (a, b) { return a.age - b.age; });
      for (var rIdx = 0; rIdx < 2; rIdx++) {
        var hr = jf.halos[rIdx], ar = activeRings[rIdx];
        if (!ar) { hr.mat.uniforms.uOp.value = 0; continue; }
        var g = ar.age / 1.35;
        hr.mesh.position.set(jx, jy - 0.10 - g * 0.92, sp.z);
        hr.mesh.scale.setScalar(sp.s * (0.85 + 1.35 * easeInOut(g)));
        hr.mesh.rotation.x = jf.grp.rotation.x * 0.7;
        hr.mesh.rotation.z = jf.grp.rotation.z * 0.6;
        hr.mat.uniforms.uOp.value = (ar.k < 2 ? 0.68 : 0.42) * Math.sin(PI * Math.min(1, g * 4.5)) * Math.pow(1 - g, 1.45);
      }
    }

    for (i = 0; i < BUB; i++) {
      var b = bubData[i];
      var by = ((b.y0 + 7.0 + 14.0 * b.turns * tt / DUR) % 14.0) - 7.0;
      var bx = b.x + 0.22 * Math.sin(w + b.ph);
      dummy.position.set(bx, by, b.z);
      dummy.scale.setScalar(b.s * (0.75 + 0.25 * Math.sin(w * 2 + b.ph)));
      dummy.updateMatrix();
      bubInst.setMatrixAt(i, dummy.matrix);
    }
    bubInst.instanceMatrix.needsUpdate = true;
  };

  K.start({ events: events });
})();
