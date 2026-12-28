/** A balanced brass sand rake sweeps across a circular dark basalt zen dish on midnight slate. On the forward turn its 7 teeth carve deep golden-lit concentric grooves and light 16 bronze-amber chime pearls around the rim; it gently rocks to its flat smoothing blade and glides back, erasing every groove and dimming each pearl in turn. */
(function () {
  'use strict';
  var DUR = 10.5, HALF = 4.80, PAUSE = 0.45, N = 16, STEP = HALF / N, PI = Math.PI;
  var R_HUB = 0.36, R_SAND = 2.66, R_RIM = 2.82, R_OUT = 3.04, Y_SAND = 0.14;
  var K = LoopKit({ duration: DUR, sub: 12, fov: 28, glowFrom: 0.62, glow: 0.62, vignette: 0.52, exposure: 0.98 });

  K.scene.background = new THREE.Color(0x0D1018);
  K.room(0x181C26, [
    [-6, 7, 5, 6, 5, 2.2, 1.85, 1.45],
    [7, 5, 4, 5, 6, 0.75, 0.95, 1.35],
    [0, 9, -5, 8, 4, 0.6, 0.7, 0.95]
  ]);

  var brass = new THREE.MeshStandardMaterial({ color: K.lin(0xD89B42), metalness: 1, roughness: 0.24, envMapIntensity: 1.25 });
  var bronze = new THREE.MeshStandardMaterial({ color: K.lin(0x8C5E28), metalness: 0.9, roughness: 0.36, envMapIntensity: 1.0 });
  var walnut = new THREE.MeshPhysicalMaterial({ color: K.lin(0x36261E), roughness: 0.42, clearcoat: 0.34, clearcoatRoughness: 0.26, envMapIntensity: 0.55 });
  var basaltMat = new THREE.MeshStandardMaterial({ color: K.lin(0x1C2029), roughness: 0.78, envMapIntensity: 0.35 });

  // Matte midnight slate table surface with crisp raised bronze inlay rings
  var table = K.mesh(new THREE.PlaneGeometry(50, 50), new THREE.MeshStandardMaterial({ color: K.lin(0x151924), roughness: 0.92, envMapIntensity: 0.2 }), 0, -0.18, 0);
  table.rotation.x = -PI / 2;
  table.castShadow = false;

  var tableInlay = new THREE.Mesh(new THREE.TorusGeometry(3.32, 0.015, 10, 112), bronze);
  tableInlay.rotation.x = PI / 2;
  tableInlay.position.y = -0.172;
  K.scene.add(tableInlay);

  var tableInlay2 = new THREE.Mesh(new THREE.TorusGeometry(3.52, 0.010, 8, 112), new THREE.MeshStandardMaterial({ color: K.lin(0x2F3647), roughness: 0.80 }));
  tableInlay2.rotation.x = PI / 2;
  tableInlay2.position.y = -0.174;
  K.scene.add(tableInlay2);

  // Sculpted oiled-walnut outer sand dish resting firmly on the table at y = -0.18
  var dishPts = [
    [0.01, -0.18], [2.42, -0.18], [2.76, -0.10], [3.00, 0.08],
    [3.04, 0.24], [2.98, 0.31], [2.72, 0.31], [2.66, 0.26],
    [2.65, 0.08], [0.01, 0.08]
  ].map(function (p) { return new THREE.Vector2(p[0], p[1]); });
  K.mesh(new THREE.LatheGeometry(dishPts, 96), walnut, 0, 0, 0);

  // Crisp brushed-brass rim band & inner sand bezel
  var outerRimBand = new THREE.Mesh(new THREE.TorusGeometry(3.045, 0.022, 14, 96), bronze);
  outerRimBand.rotation.x = PI / 2;
  outerRimBand.position.y = 0.245;
  K.scene.add(outerRimBand);

  var innerBezel = new THREE.Mesh(new THREE.TorusGeometry(2.67, 0.024, 14, 96), brass);
  innerBezel.rotation.x = PI / 2;
  innerBezel.position.y = 0.292;
  K.scene.add(innerBezel);

  // Custom GLSL procedural dark basalt sand heightfield + normal + dual lighting shader
  // Carves 7 deep concentric ridges strictly behind the arm angle without any seam
  var U = {
    uSweep: { value: -0.12 },
    uArm: { value: 0.0 },
    uCam: { value: new THREE.Vector3() },
    uLanternPos: { value: new THREE.Vector3(1.5, 0.55, 0.0) },
    uGlow: { value: 0.5 }
  };

  var sandGeo = new THREE.CircleGeometry(R_SAND + 0.01, 112);
  var sandMat = new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader:
      'varying vec3 vW;' +
      'void main(){ vec4 p = modelMatrix * vec4(position, 1.0); vW = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader:
      'varying vec3 vW;' +
      'uniform float uSweep, uArm, uGlow;' +
      'uniform vec3 uCam, uLanternPos;' +
      'float hash21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }' +
      'void main(){' +
      '  float r = length(vW.xz);' +
      '  float phi = atan(vW.z, vW.x);' +
      '  if (phi < 0.0) phi += 6.2831853;' +
      '  float rMin = 0.52, rMax = 2.50, pitch = 0.30;' +
      '  float edgeFade = smoothstep(rMin - 0.10, rMin + 0.06, r) * smoothstep(rMax + 0.11, rMax - 0.06, r);' +
      '  float startCap = mix(smoothstep(0.0, 0.055, phi), 1.0, smoothstep(6.05, 6.26, uSweep));' +
      '  float mask = smoothstep(uSweep + 0.035, uSweep - 0.085, phi) * startCap * edgeFade;' +
      // 7 concentric rounded U-grooves with crisp raised sand crests matching brass teeth centers at 0.62 + 0.30*k
      '  float ph = (r - 0.62) * 6.2831853 / pitch;' +
      '  float wave = -cos(ph);' +
      '  float hDeriv = (6.2831853 / pitch) * sin(ph) * 0.054 * mask;' +
      '  float toothFade = smoothstep(0.0, 0.25, abs(sin(ph * 0.5)));' +
      '  float crest = clamp(wave * 0.5 + 0.5, 0.0, 1.0) * mask;' +
      '  float valley = clamp(-wave * 0.5 + 0.5, 0.0, 1.0) * mask;' +
      // Fine deterministic basalt mineral sand grain sparkle
      '  float g1 = hash21(floor(vW.xz * 82.0));' +
      '  float g2 = hash21(floor(vW.xz * 195.0) + 17.3);' +
      '  vec2 gGrad = (vec2(g1, g2) - 0.5) * 0.10;' +
      '  vec2 rad = vW.xz / max(r, 1e-4);' +
      '  vec3 N = normalize(vec3(-rad.x * hDeriv + gGrad.x, 1.0, -rad.y * hDeriv + gGrad.y));' +
      '  vec3 V = normalize(uCam - vW);' +
      // Cool midnight-slate base vs rich warm bronze-amber carved mineral sand
      '  vec3 flatCol = vec3(0.068, 0.080, 0.108) * (0.86 + 0.24 * g1);' +
      '  vec3 crestCol = vec3(0.24, 0.155, 0.082) * (0.86 + 0.26 * g2);' +
      '  vec3 troughCol = vec3(0.020, 0.022, 0.032);' +
      '  vec3 albedo = mix(flatCol, mix(troughCol, crestCol, smoothstep(0.16, 0.90, crest)), mask);' +
      // Soft cool directional moonlight from top-left
      '  vec3 Lmoon = normalize(vec3(-0.62, 0.68, 0.38));' +
      '  float diffMoon = max(dot(N, Lmoon), 0.0);' +
      '  vec3 Hmoon = normalize(Lmoon + V);' +
      '  float specMoon = pow(max(dot(N, Hmoon), 0.0), 36.0) * (0.35 + 0.65 * g2);' +
      // Warm amber traveling lantern light attached to the sweeping brass rake arm (no white blowout!)
      '  vec3 toL = uLanternPos - vW;' +
      '  float dL = length(toL);' +
      '  vec3 Llam = toL / max(dL, 1e-4);' +
      '  float atten = 1.0 / (0.48 + dL * dL * 0.52);' +
      '  float diffLam = max(dot(N, Llam), 0.0);' +
      '  vec3 Hlam = normalize(Llam + V);' +
      '  float specLam = pow(max(dot(N, Hlam), 0.0), 30.0) * (0.4 + 0.6 * g1);' +
      // Subtle ambient groove self-occlusion + warm amber dust glow along carved crests
      '  float ao = 1.0 - 0.62 * valley;' +
      '  vec3 col = albedo * (vec3(0.32, 0.36, 0.46) * ao + vec3(0.66, 0.76, 1.00) * diffMoon * 0.82 * ao);' +
      '  col += vec3(0.55, 0.66, 0.90) * specMoon * 0.13;' +
      '  col += albedo * vec3(1.32, 0.82, 0.36) * diffLam * atten * (0.85 + 0.32 * uGlow);' +
      '  col += vec3(1.18, 0.72, 0.30) * specLam * atten * 0.22;' +
      '  col += vec3(0.46, 0.24, 0.065) * pow(crest, 2.0) * 0.52;' +
      // Soft faint trace highlight right along the moving rake teeth
      '  float armGlow = exp(-pow(sin((phi - uArm) * 0.5), 2.0) * 90.0) * smoothstep(0.35, 0.55, r) * smoothstep(2.65, 2.45, r);' +
      '  col += vec3(0.30, 0.17, 0.05) * armGlow * (0.45 + 0.3 * toothFade);' +
      // Soft basin rim contact shadow
      '  float rimAO = smoothstep(2.66, 2.30, r);' +
      '  col *= mix(0.52, 1.0, rimAO);' +
      '  col *= mix(0.68, 1.0, smoothstep(0.34, 0.50, r));' +
      '  gl_FragColor = vec4(col, 1.0);' +
      '}'
  });
  var sand = K.mesh(sandGeo, sandMat, 0, Y_SAND, 0, true);
  sand.rotation.x = -PI / 2;

  // 16 Recessed bronze chime sockets & amber-glass chime pearls around the dish collar
  // Positioned at (k + 0.5) * 2PI / 16 so the arm sweeps straight over each note at 0.15 + k*0.30 and 5.40 + k*0.30
  var socketGeo = new THREE.CylinderGeometry(0.115, 0.13, 0.05, 24);
  var pearlGeo = new THREE.SphereGeometry(0.072, 24, 16);

  // D major pentatonic across octaves (zero half-tones possible!)
  var CARVE_NOTES = [50, 52, 54, 57, 59, 62, 64, 66, 69, 66, 69, 71, 74, 71, 74, 78];
  var SMOOTH_NOTES = [76, 74, 71, 69, 66, 69, 64, 62, 64, 59, 62, 57, 59, 54, 57, 50];

  var nodes = [], events = [];
  for (var i = 0; i < N; i++) {
    var th = (i + 0.5) * 2 * PI / N;
    var nx = R_RIM * Math.cos(th), nz = R_RIM * Math.sin(th);
    var tCarve = +(STEP * (i + 0.5)).toFixed(4);             // 0.15 .. 4.65
    var tSmooth = +(HALF + PAUSE + STEP * (N - 1 - i + 0.5)).toFixed(4); // 5.40 .. 9.90 (reverse order!)
    var pan = +(0.52 * Math.cos(th)).toFixed(2);

    events.push([tCarve, CARVE_NOTES[i], +(0.78 + 0.14 * (i / N)).toFixed(2), pan]);
    events.push([tSmooth, SMOOTH_NOTES[N - 1 - i], +(0.68 + 0.10 * ((N - 1 - i) / N)).toFixed(2), pan]);

    K.mesh(socketGeo, bronze, nx, 0.315, nz);
    var pMat = new THREE.MeshPhysicalMaterial({
      color: K.lin(0x4A3A28), roughness: 0.18, clearcoat: 1.0, clearcoatRoughness: 0.08,
      emissive: K.lin(0xFFB144), emissiveIntensity: 0.04, envMapIntensity: 0.9
    });
    var pearl = K.mesh(pearlGeo, pMat, nx, 0.365, nz);

    var hMat = new THREE.MeshBasicMaterial({
      color: K.lin(0xFFBE58), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false
    });
    var halo = new THREE.Mesh(new THREE.RingGeometry(0.11, 0.14, 32), hMat);
    halo.rotation.x = -PI / 2;
    halo.position.set(nx, 0.345, nz);
    K.scene.add(halo);

    nodes.push({ pearl: pearl, mat: pMat, halo: halo, haloMat: hMat, th: th, tCarve: tCarve, tSmooth: tSmooth });
  }
  events.sort(function (a, b) { return a[0] - b[0]; });

  // Central basalt-and-brass gimbal hub anchoring the rake arm
  var hubGeo = new THREE.LatheGeometry([
    [0.01, 0.10], [0.40, 0.10], [0.42, 0.18], [0.34, 0.30], [0.28, 0.48], [0.20, 0.56], [0.01, 0.58]
  ].map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 48);
  K.mesh(hubGeo, basaltMat, 0, 0, 0);

  var hubCollar = new THREE.Mesh(new THREE.TorusGeometry(0.415, 0.028, 14, 48), brass);
  hubCollar.rotation.x = PI / 2;
  hubCollar.position.y = 0.19;
  K.scene.add(hubCollar);

  var hubCap = K.mesh(new THREE.SphereGeometry(0.16, 28, 18), brass, 0, 0.55, 0);
  hubCap.scale.y = 0.65;

  // Rotating brass rake arm (+X axis aligns with angle phi!)
  var armPivot = new THREE.Group();
  K.scene.add(armPivot);

  var mainAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 2.74, 20), brass);
  mainAxle.rotation.z = PI / 2;
  mainAxle.position.set(1.52, 0.44, 0);
  mainAxle.castShadow = mainAxle.receiveShadow = true;
  armPivot.add(mainAxle);

  // Outer brass chime needle & lantern cap over the rim pearls
  var tipFinial = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.025, 0.11, 20), brass);
  tipFinial.position.set(R_RIM, 0.46, 0);
  tipFinial.castShadow = true;
  armPivot.add(tipFinial);

  var tipGlow = new THREE.Mesh(new THREE.SphereGeometry(0.042, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.45, 0.98, 0.42) }));
  tipGlow.position.set(R_RIM, 0.53, 0);
  armPivot.add(tipGlow);

  // Rocking carriage mounted at axle (y=0.44) holding 7 rounded brass teeth (-Z) and flat smoothing blade (+Z)
  var carriage = new THREE.Group();
  carriage.position.set(0, 0.44, 0);
  armPivot.add(carriage);

  // Two side end-plates holding comb bar and blade bar
  var plateGeo = new THREE.BoxGeometry(0.05, 0.06, 0.44);
  [0.54, 2.52].forEach(function (rx) {
    var pl = new THREE.Mesh(plateGeo, bronze);
    pl.position.set(rx, -0.02, 0);
    carriage.add(pl);
  });

  // Glowing frosted amber lantern strip nestled cleanly along the top of the arm
  var lanternMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.32, 0.86, 0.36) });
  var lanternBar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 2.02, 16), lanternMat);
  lanternBar.rotation.z = PI / 2;
  lanternBar.position.set(1.52, 0.058, 0);
  carriage.add(lanternBar);

  // Real warm amber point light riding along the rake arm
  var armLight = new THREE.PointLight(0xFFA848, 1.55, 5.8, 1.7);
  armLight.position.set(1.52, 0.24, 0);
  armPivot.add(armLight);

  // -Z side: Brass comb bar with 7 rounded teeth matching shader groove centers 0.62 + 0.30*k
  var combBar = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.048, 0.052), brass);
  combBar.position.set(1.52, -0.06, -0.19);
  combBar.castShadow = true;
  carriage.add(combBar);

  var toothGeo = new THREE.CylinderGeometry(0.028, 0.016, 0.19, 14);
  var toothTipGeo = new THREE.SphereGeometry(0.018, 12, 10);
  for (var k = 0; k < 7; k++) {
    var tr = 0.62 + 0.30 * k;
    var tooth = new THREE.Mesh(toothGeo, brass);
    tooth.position.set(tr, -0.16, -0.19);
    tooth.castShadow = true;
    var ttip = new THREE.Mesh(toothTipGeo, brass);
    ttip.position.set(tr, -0.255, -0.19);
    carriage.add(tooth, ttip);
  }

  // +Z side: Flat beveled velvet-bronze smoothing blade bar
  var bladeBar = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.048, 0.048), bronze);
  bladeBar.position.set(1.52, -0.06, 0.19);
  carriage.add(bladeBar);

  var blade = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.21, 0.026), brass);
  blade.position.set(1.52, -0.17, 0.19);
  blade.castShadow = true;
  carriage.add(blade);

  // Cool moonlight key light & subtle ambient fill for rich dark-slate contrast
  var key = new THREE.DirectionalLight(0xB8C9F2, 1.35);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0005;
  var sc = key.shadow.camera;
  sc.left = -4.2; sc.right = 4.2; sc.top = 4.2; sc.bottom = -4.2; sc.near = 1; sc.far = 26;
  var hemi = new THREE.HemisphereLight(0x485A84, 0x1A1512, 0.55);
  K.scene.add(key, hemi);

  function easeInOut(x) {
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  K.pose = function (t, a, b) {
    key.position.set(-5.8 + a * 1.2, 8.2 + b * 1.2, 4.6);
    var w = 2 * PI * t / DUR;
    // Slightly elevated calm overhead view keeping full dish and bronze ring inside 9:16 margins
    K.camera.position.set(0.45 * Math.sin(w), 20.8 + 0.35 * Math.cos(w), 17.2 + 0.25 * Math.sin(w));
    K.camera.lookAt(0.18, 0.02, 0.0);
    U.uCam.value.copy(K.camera.position);

    var tt = K.mod(t, DUR);
    var ang, sweep, tilt;
    var TILT_MAX = 0.44;

    if (tt < HALF) {
      // Phase 1: Carve clockwise (0 -> 2PI), comb teeth down (-TILT_MAX)
      var s = tt / HALF;
      ang = 2 * PI * s;
      sweep = -0.12 + (2 * PI + 0.24) * s;
      tilt = -TILT_MAX;
    } else if (tt < HALF + PAUSE) {
      // Phase 2: Full carved dish pause, carriage rocks from teeth (-TILT_MAX) to blade (+TILT_MAX)
      var p1 = (tt - HALF) / PAUSE;
      ang = 2 * PI;
      sweep = 2 * PI + 0.12;
      tilt = -TILT_MAX + 2 * TILT_MAX * easeInOut(p1);
    } else if (tt < 2 * HALF + PAUSE) {
      // Phase 3: Smooth counterclockwise (2PI -> 0), flat blade down (+TILT_MAX)
      var s2 = (tt - HALF - PAUSE) / HALF;
      ang = 2 * PI * (1 - s2);
      sweep = -0.12 + (2 * PI + 0.24) * (1 - s2);
      tilt = TILT_MAX;
    } else {
      // Phase 4: Calm flat reset pause, carriage rocks from blade (+TILT_MAX) back to teeth (-TILT_MAX)
      var p2 = (tt - (2 * HALF + PAUSE)) / PAUSE;
      ang = 0;
      sweep = -0.12;
      tilt = TILT_MAX - 2 * TILT_MAX * easeInOut(p2);
    }

    armPivot.rotation.y = -ang;
    carriage.rotation.x = tilt;

    U.uArm.value = K.mod(ang, 2 * PI);
    U.uSweep.value = sweep;
    U.uLanternPos.value.set(1.52 * Math.cos(ang), 0.62, 1.52 * Math.sin(ang));

    // Rim chime pearls illuminate progressively as carved and cool back down as smoothed
    var litCount = 0;
    nodes.forEach(function (n) {
      var lit = (tt >= n.tCarve && tt < n.tSmooth) ? 1.0 : 0.0;
      // Smooth soft fade-in/out right as the arm passes the pearl
      var on = Math.max(0, Math.min(1, (tt - (n.tCarve - 0.06)) / 0.18));
      var off = Math.max(0, Math.min(1, (n.tSmooth + 0.12 - tt) / 0.22));
      var state = on * off;
      litCount += state;

      var ageC = K.mod(t - n.tCarve, DUR);
      var ageS = K.mod(t - n.tSmooth, DUR);
      var pulseC = ageC < 1.1 ? Math.exp(-ageC * 3.0) : 0;
      var pulseS = ageS < 0.9 ? Math.exp(-ageS * 3.6) : 0;
      var pulse = Math.max(pulseC, pulseS * 0.65);

      n.mat.color.copy(K.lin(0x4A3A28)).lerp(K.lin(0xFFBE58), state * 0.85 + lit * 0.05);
      n.mat.emissiveIntensity = 0.04 + 0.78 * state + 0.58 * pulse;
      n.pearl.scale.setScalar(1.0 + 0.18 * pulse);

      var hAge = ageC < ageS ? ageC : ageS;
      if (hAge < 1.0) {
        var g = hAge / 1.0;
        n.halo.scale.setScalar(0.95 + 1.1 * (1 - (1 - g) * (1 - g)));
        n.haloMat.opacity = (ageC < ageS ? 0.68 : 0.42) * Math.pow(1 - g, 1.5);
      } else {
        n.haloMat.opacity = 0;
      }
    });
    U.uGlow.value = litCount / N;
  };

  K.start({ events: events });
})();
