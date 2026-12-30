/** 24 matte linen-ivory dominoes stand in a gentle S-curve inside a slate-and-gunmetal track on honed stone, topple into a deep glossy jewel-toned ribbon, and rise smoothly back upright. */
(function () {
  'use strict';
  var DUR = 9.6, N = 24, FIRST = 0.20, STEP_F = 0.165, STEP_U = 0.165, LIFT_FIRST = 5.15, PI = Math.PI;
  var H = 1.22, W = 0.98, TH = 0.125, TH_SAFE = 0.146, S = 0.40, L = (N - 1) * S;
  var K = LoopKit({ duration: DUR, sub: 12, fov: 25, glowFrom: 0.96, glow: 0.22, vignette: 0.44, exposure: 0.72 });

  // Soft overcast Nordic studio reflections (rich mid-tones so light surfaces stay sculpted, not bleached)
  K.room(0x6E8090, [
    [-7, 9, 6, 7, 7, 3.1, 2.95, 2.75],
    [8, 5, 5, 5, 8, 1.5, 1.75, 2.05],
    [0, -8, 4, 9, 4, 0.7, 0.8, 0.9],
    [1, 10, -4, 9, 4, 1.4, 1.6, 1.85]
  ]);

  function makeStoneTex(baseHex, grainHex, repeatX, repeatY, veinAlpha) {
    var cv = document.createElement('canvas');
    cv.width = 512; cv.height = 512;
    var cx = cv.getContext('2d');
    cx.fillStyle = baseHex;
    cx.fillRect(0, 0, 512, 512);
    for (var i = 0; i < 5200; i++) {
      var u = Math.sin(i * 127.1 + 31.7) * 43758.5453; u -= Math.floor(u);
      var v = Math.sin(i * 269.5 + 17.3) * 43758.5453; v -= Math.floor(v);
      var r = Math.sin(i * 419.2 + 7.1) * 43758.5453; r -= Math.floor(r);
      cx.fillStyle = grainHex;
      cx.globalAlpha = 0.03 + 0.05 * r;
      cx.fillRect(u * 512, v * 512, 2 + r * 6, 1 + r * 2);
    }
    cx.globalAlpha = veinAlpha;
    for (var j = 0; j < 20; j++) {
      var y = (j + 0.5) * (512 / 20);
      cx.strokeStyle = grainHex;
      cx.lineWidth = 1 + (j % 3);
      cx.beginPath();
      cx.moveTo(0, y);
      cx.bezierCurveTo(170, y + Math.sin(j * 1.3) * 18, 340, y - Math.cos(j * 1.1) * 18, 512, y);
      cx.stroke();
    }
    var tex = new THREE.CanvasTexture(cv);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  var floorTex = makeStoneTex('#90A3B2', '#6C8090', 6, 6, 0.035);
  var plinthTex = makeStoneTex('#BEC3C7', '#949CA3', 2, 4, 0.04);

  K.scene.background = K.lin(0x8B9FAD);
  var floor = K.mesh(
    new THREE.PlaneGeometry(80, 80),
    new THREE.MeshStandardMaterial({ map: floorTex, color: 0xFFFFFF, roughness: 0.94, envMapIntensity: 0.18 }),
    0, -0.52, 0
  );
  floor.rotation.x = -PI / 2;
  floor.castShadow = false;

  // Materials: warm linen-ivory ceramic, dark brushed gunmetal-pewter, honed stone plinth, deep slate groove
  var ivoryMat = new THREE.MeshPhysicalMaterial({
    color: K.lin(0xDFD9CE), roughness: 0.56, clearcoat: 0.12, clearcoatRoughness: 0.44, envMapIntensity: 0.30
  });
  var pewterMat = new THREE.MeshStandardMaterial({
    color: K.lin(0x4F5C67), metalness: 0.88, roughness: 0.24, envMapIntensity: 1.05
  });
  var plinthMat = new THREE.MeshStandardMaterial({
    map: plinthTex, color: 0xFFFFFF, roughness: 0.78, envMapIntensity: 0.26
  });
  var grooveMat = new THREE.MeshStandardMaterial({
    color: K.lin(0x42505C), roughness: 0.68, envMapIntensity: 0.24
  });

  // Exact arc-length parameterized S-curve
  function rawPt(u) {
    var t = (u - 0.5) * 2;
    return [0.70 * Math.sin(PI * t), t * 4.45];
  }
  var SAMPLES = 2000, rawPts = [], arcLen = [0], si;
  for (si = 0; si <= SAMPLES; si++) {
    var rp = rawPt(si / SAMPLES);
    rawPts.push(rp);
    if (si > 0) arcLen.push(arcLen[si - 1] + Math.hypot(rp[0] - rawPts[si - 1][0], rp[1] - rawPts[si - 1][1]));
  }
  var curveScale = L / arcLen[SAMPLES];
  function sampleCurve(d) {
    var cd = Math.max(0, Math.min(L, d)) / curveScale;
    var lo = 0, hi = SAMPLES;
    while (lo < hi) {
      var mid = (lo + hi) >> 1;
      if (arcLen[mid] < cd) lo = mid + 1; else hi = mid;
    }
    var a = Math.max(0, lo - 1);
    var denom = arcLen[a + 1] - arcLen[a] || 1;
    var f = (cd - arcLen[a]) / denom;
    return [
      (rawPts[a][0] + (rawPts[a + 1][0] - rawPts[a][0]) * f) * curveScale,
      (rawPts[a][1] + (rawPts[a + 1][1] - rawPts[a][1]) * f) * curveScale
    ];
  }

  var nodes = [], i;
  for (i = 0; i < N; i++) {
    var d = i * S, p = sampleCurve(d);
    var p0 = sampleCurve(d - 0.015), p1 = sampleCurve(d + 0.015);
    var dx = p1[0] - p0[0], dz = p1[1] - p0[1], len = Math.hypot(dx, dz);
    nodes.push({ x: p[0], z: p[1], tx: dx / len, tz: dz / len, yaw: Math.atan2(dx, dz) });
  }

  // Tightest inner gap between adjacent curved dominoes
  var gaps = [];
  for (i = 0; i < N - 1; i++) {
    var a0 = nodes[i], b0 = nodes[i + 1];
    var na = [-a0.tz, a0.tx], nb = [-b0.tz, b0.tx];
    var gL = Math.hypot((b0.x - nb[0] * W / 2) - (a0.x - na[0] * W / 2), (b0.z - nb[1] * W / 2) - (a0.z - na[1] * W / 2));
    var gR = Math.hypot((b0.x + nb[0] * W / 2) - (a0.x + na[0] * W / 2), (b0.z + nb[1] * W / 2) - (a0.z + na[1] * W / 2));
    gaps.push(Math.min(gL, gR));
  }

  // Resting angle solved backward from the stop wedge
  var THETA_STOP = 65.5 * PI / 180;
  var restAngles = new Array(N);
  restAngles[N - 1] = THETA_STOP;
  function contactAngle(thetaNext, gap) {
    var cx = gap + H * Math.sin(thetaNext) - TH_SAFE * Math.cos(thetaNext);
    var cy = H * Math.cos(thetaNext) + TH_SAFE * Math.sin(thetaNext);
    return Math.atan2(cx, cy);
  }
  for (i = N - 2; i >= 0; i--) {
    restAngles[i] = Math.min(restAngles[i + 1], contactAngle(restAngles[i + 1], gaps[i]) - 0.004);
  }
  var restMin = restAngles[0];
  for (i = 0; i < N; i++) restAngles[i] = Math.min(restAngles[i], restMin + 0.015);

  function roundedRect(w, h, r) {
    var s = new THREE.Shape(), hw = w / 2, hh = h / 2;
    s.moveTo(-hw + r, -hh); s.lineTo(hw - r, -hh); s.quadraticCurveTo(hw, -hh, hw, -hh + r);
    s.lineTo(hw, hh - r); s.quadraticCurveTo(hw, hh, hw - r, hh);
    s.lineTo(-hw + r, hh); s.quadraticCurveTo(-hw, hh, -hw, hh - r);
    s.lineTo(-hw, -hh + r); s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
    return s;
  }

  // Beveled architectural plinth: top at y = -0.020, bottom resting flush on floor y = -0.520
  var plinthGeo = new THREE.ExtrudeGeometry(roundedRect(3.40, 11.24, 0.40), {
    depth: 0.40, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 3
  });
  plinthGeo.rotateX(PI / 2);
  plinthGeo.translate(0, -0.070, 0);
  var plinth = K.mesh(plinthGeo, plinthMat, 0, 0, 0);
  plinth.castShadow = true; plinth.receiveShadow = true;

  // Dark gunmetal-pewter perimeter trim belt around the plinth side
  var rimGeo = new THREE.ExtrudeGeometry(roundedRect(3.52, 11.36, 0.45), {
    depth: 0.075, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.014, bevelSegments: 2
  });
  rimGeo.rotateX(PI / 2);
  rimGeo.translate(0, -0.295, 0);
  K.mesh(rimGeo, pewterMat, 0, 0, 0);

  // Linearly extrapolated curve beyond [0, L] so guide rails and track extensions stay smooth without duplicate points
  function sampleCurveExt(d) {
    if (d < 0) {
      var pA = sampleCurve(0), pB = sampleCurve(0.05);
      var dxA = (pB[0] - pA[0]) / 0.05, dzA = (pB[1] - pA[1]) / 0.05;
      return [pA[0] + dxA * d, pA[1] + dzA * d];
    }
    if (d > L) {
      var pC = sampleCurve(L - 0.05), pD = sampleCurve(L);
      var dxC = (pD[0] - pC[0]) / 0.05, dzC = (pD[1] - pC[1]) / 0.05;
      return [pD[0] + dxC * (d - L), pD[1] + dzC * (d - L)];
    }
    return sampleCurve(d);
  }

  // Clean hand-indexed S-curve slate track ribbon (zero earcut triangulation artifacts)
  var halfTrack = W / 2 + 0.19, extStart = 0.48, extEnd = 0.92, STEPS = 96;
  var rPos = [], rNorm = [], rIdx = [], railL = [], railR = [], k;
  for (k = 0; k <= STEPS; k++) {
    var dd = -extStart + (L + extStart + extEnd) * k / STEPS;
    var cc = sampleCurveExt(dd), c0 = sampleCurveExt(dd - 0.02), c1 = sampleCurveExt(dd + 0.02);
    var cdx = c1[0] - c0[0], cdz = c1[1] - c0[1], cl = Math.hypot(cdx, cdz);
    var cnx = -cdz / cl, cnz = cdx / cl;
    var lx = cc[0] - cnx * halfTrack, lz = cc[1] - cnz * halfTrack;
    var rx = cc[0] + cnx * halfTrack, rz = cc[1] + cnz * halfTrack;
    rPos.push(lx, -0.002, lz, rx, -0.002, rz);
    rNorm.push(0, 1, 0, 0, 1, 0);
    if (k < STEPS) {
      var v0 = k * 2;
      rIdx.push(v0, v0 + 2, v0 + 1, v0 + 1, v0 + 2, v0 + 3);
    }
    railL.push(new THREE.Vector3(lx, 0.010, lz));
    railR.push(new THREE.Vector3(rx, 0.010, rz));
  }
  var trackGeo = new THREE.BufferGeometry();
  trackGeo.setAttribute('position', new THREE.Float32BufferAttribute(rPos, 3));
  trackGeo.setAttribute('normal', new THREE.Float32BufferAttribute(rNorm, 3));
  trackGeo.setIndex(rIdx);
  grooveMat.side = THREE.DoubleSide;
  var track = K.mesh(trackGeo, grooveMat, 0, 0, 0);
  track.castShadow = false; track.receiveShadow = true;

  // Slim raised gunmetal guide rails hugging both edges of the curved slate track
  var railLGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railL), 96, 0.028, 12, false);
  var railRGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railR), 96, 0.028, 12, false);
  K.mesh(railLGeo, pewterMat, 0, 0, 0);
  K.mesh(railRGeo, pewterMat, 0, 0, 0);

  // Rounded gunmetal end caps connecting the rails behind domino 0 and past domino N-1
  var capGeo = new THREE.CylinderGeometry(0.028, 0.028, halfTrack * 2, 12);
  capGeo.rotateZ(PI / 2);
  var dCap0 = sampleCurveExt(-extStart), dCap0a = sampleCurveExt(-extStart + 0.04);
  var capStart = K.mesh(capGeo, pewterMat, dCap0[0], 0.010, dCap0[1]);
  capStart.rotation.y = Math.atan2(dCap0a[0] - dCap0[0], dCap0a[1] - dCap0[1]);
  var dCap1 = sampleCurveExt(L + extEnd), dCap1a = sampleCurveExt(L + extEnd - 0.04);
  var capEnd = K.mesh(capGeo, pewterMat, dCap1[0], 0.010, dCap1[1]);
  capEnd.rotation.y = Math.atan2(dCap1[0] - dCap1a[0], dCap1[1] - dCap1a[1]);

  // Sculpted gunmetal start bumper behind domino 0
  var n0 = nodes[0];
  var heelGeo = new THREE.ExtrudeGeometry(roundedRect(W + 0.14, 0.28, 0.07), {
    depth: 0.14, bevelEnabled: true, bevelThickness: 0.022, bevelSize: 0.022, bevelSegments: 3
  });
  heelGeo.translate(0, 0.16, -0.07);
  var heel = K.mesh(heelGeo, pewterMat, n0.x - n0.tx * 0.28, 0, n0.z - n0.tz * 0.28);
  heel.rotation.y = n0.yaw;

  // Sleek gunmetal stop wedge seated cleanly on the slate track, kissing domino N-1 at restL
  var nL = nodes[N - 1], restL = restAngles[N - 1];
  var wPivotX = nL.x + nL.tx * (TH / 2), wPivotZ = nL.z + nL.tz * (TH / 2);
  var wedgeShape = new THREE.Shape();
  var faceLen = 0.68, wx = faceLen * Math.sin(restL), wy = faceLen * Math.cos(restL);
  wedgeShape.moveTo(0, 0);
  wedgeShape.lineTo(wx + 0.24, 0);
  wedgeShape.lineTo(wx + 0.20, wy);
  wedgeShape.lineTo(wx, wy);
  wedgeShape.closePath();
  var wedgeGeo = new THREE.ExtrudeGeometry(wedgeShape, {
    depth: W - 0.10, bevelEnabled: false
  });
  wedgeGeo.translate(0, 0, -(W - 0.10) / 2);
  wedgeGeo.rotateY(-PI / 2);
  var wedge = K.mesh(wedgeGeo, pewterMat, wPivotX + nL.tx * 0.014, 0.0, wPivotZ + nL.tz * 0.014);
  wedge.rotation.y = nL.yaw;

  // Domino geometries: pivot at bottom-front edge (0, 0, 0); body spans y in [0, H], z in [-TH, 0]
  var bodyGeo = new THREE.ExtrudeGeometry(roundedRect(W - 0.048, H - 0.048, 0.09), {
    depth: 0.077, bevelEnabled: true, bevelThickness: 0.024, bevelSize: 0.024, bevelSegments: 3
  });
  bodyGeo.translate(0, H / 2, -0.101);

  // Slim gunmetal front accent bar on the linen-ivory face
  var barGeo = new THREE.ExtrudeGeometry(roundedRect(W - 0.34, 0.042, 0.016), {
    depth: 0.006, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2
  });
  barGeo.translate(0, H * 0.50, -0.002);

  // Thin gunmetal frame trim around the back glossy panel (clean z-separation from body at -0.125)
  var backTrimGeo = new THREE.ExtrudeGeometry(roundedRect(W - 0.072, H - 0.072, 0.085), {
    depth: 0.008, bevelEnabled: false
  });
  backTrimGeo.translate(0, H / 2, -TH - 0.005);

  // Deep glossy jewel-ceramic back panel (back face at -0.142, cleanly proud of trim at -0.130)
  var backGeo = new THREE.ExtrudeGeometry(roundedRect(W - 0.112, H - 0.112, 0.072), {
    depth: 0.010, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2
  });
  backGeo.translate(0, H / 2, -TH - 0.011);

  // Soft track halo ring under each tile
  var haloGeo = new THREE.RingGeometry(0.32, 0.44, 40);
  haloGeo.rotateX(-PI / 2);

  var bodyInst = new THREE.InstancedMesh(bodyGeo, ivoryMat, N);
  var barInst = new THREE.InstancedMesh(barGeo, pewterMat, N);
  var trimInst = new THREE.InstancedMesh(backTrimGeo, pewterMat, N);
  bodyInst.castShadow = bodyInst.receiveShadow = true;
  barInst.castShadow = barInst.receiveShadow = true;
  trimInst.castShadow = trimInst.receiveShadow = false;
  K.scene.add(bodyInst, barInst, trimInst);

  // Deep lacquered museum-enamel spectrum (richly saturated so ACES + clearcoat keep lush tones)
  var stops = [0x10246A, 0x1342A8, 0x086896, 0x06786D, 0x1D7C4F, 0x5E852B, 0xB8740D, 0xC24816, 0xA2241F, 0x6A1840].map(K.lin);
  function tone(u) {
    var x = u * (stops.length - 1), n = Math.min(stops.length - 2, Math.floor(x));
    return stops[n].clone().lerp(stops[n + 1], x - n);
  }

  // D major pentatonic scale (zero half-tone clashes)
  var FALL_NOTES = [50, 52, 54, 57, 59, 62, 64, 66, 69, 71, 74, 76, 62, 64, 66, 69, 71, 74, 76, 78, 81, 78, 76, 74];
  var LIFT_NOTES = [74, 71, 69, 66, 64, 62, 76, 74, 71, 69, 66, 64, 62, 59, 57, 54, 52, 50, 54, 57, 59, 62, 64, 62];

  var events = [], tiles = [];
  for (i = 0; i < N; i++) {
    var nd = nodes[i], u = i / (N - 1), colLin = tone(u);
    var tHit = FIRST + i * STEP_F;
    var tUp = LIFT_FIRST + i * STEP_U;
    var pan = Math.max(-0.5, Math.min(0.5, nd.x / 1.8));

    events.push([+tHit.toFixed(4), FALL_NOTES[i], +(0.78 + 0.22 * Math.sin(u * PI)).toFixed(2), +pan.toFixed(2)]);
    events.push([+tUp.toFixed(4), LIFT_NOTES[i], +(0.54 + 0.12 * Math.sin(u * PI)).toFixed(2), +pan.toFixed(2)]);

    var backMat = new THREE.MeshPhysicalMaterial({
      color: colLin, roughness: 0.15, clearcoat: 1.0, clearcoatRoughness: 0.05,
      envMapIntensity: 0.72, emissive: colLin, emissiveIntensity: 0.04
    });

    var halo = new THREE.Mesh(haloGeo, new THREE.MeshBasicMaterial({
      color: colLin, transparent: true, opacity: 0, depthWrite: false
    }));
    halo.position.set(nd.x, 0.004, nd.z);
    K.scene.add(halo);

    var back = new THREE.Mesh(backGeo, backMat);
    back.position.set(nd.x + nd.tx * (TH / 2), 0, nd.z + nd.tz * (TH / 2));
    back.rotation.order = 'YXZ';
    back.rotation.y = nd.yaw;
    back.castShadow = back.receiveShadow = true;
    K.scene.add(back);

    tiles.push({
      px: nd.x + nd.tx * (TH / 2), pz: nd.z + nd.tz * (TH / 2), yaw: nd.yaw,
      back: back, backMat: backMat, halo: halo, rest: restAngles[i],
      tStartFall: i === 0 ? 0.02 : FIRST + (i - 1) * STEP_F,
      tHit: tHit, tUp: tUp, tStartLift: tUp - 0.56
    });
  }

  // Sculpted upper-left key light casting crisp rhythmic shadows across the cool mist studio
  var key = new THREE.DirectionalLight(0xFFF3E2, 1.85);
  var hemi = new THREE.HemisphereLight(0xE8F2FC, 0x7A8B9A, 0.44);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.00025;
  key.shadow.normalBias = 0.014;
  var sc = key.shadow.camera;
  sc.left = -6.5; sc.right = 6.5; sc.top = 7.5; sc.bottom = -7.5; sc.near = 2; sc.far = 32;
  K.scene.add(key, hemi);

  function easeInOut(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function easeOutCubic(x) { return 1 - Math.pow(1 - x, 3); }

  var FALL_SPAN = 0.52;
  function rawTheta(tile, t) {
    var r = tile.rest;
    if (t <= tile.tStartFall) return 0;
    if (t < tile.tStartFall + FALL_SPAN) {
      var u = (t - tile.tStartFall) / FALL_SPAN;
      return r * (0.28 * u + 0.72 * easeInOut(u));
    }
    if (t <= tile.tStartLift) {
      var dt = t - (tile.tStartFall + FALL_SPAN);
      var settle = 0.016 * Math.exp(-dt * 12) * Math.sin(dt * 28);
      return Math.max(0, r - settle);
    }
    if (t < tile.tUp) {
      var v = (t - tile.tStartLift) / (tile.tUp - tile.tStartLift);
      return r * (1 - easeInOut(v));
    }
    return 0;
  }

  var angles = new Array(N), dummy = new THREE.Object3D();
  dummy.rotation.order = 'YXZ';

  K.pose = function (t, a, b) {
    var tt = K.mod(t, DUR);
    key.position.set(-6.0 + a * 1.2, 8.6 + b * 1.1, 6.2);
    var w = 2 * PI * tt / DUR;
    K.camera.position.set(2.35 + 0.45 * Math.sin(w), 25.0 + 0.30 * Math.cos(w), 16.4 + 0.28 * Math.sin(w));
    K.camera.lookAt(0.32, 0.0, 0.45);

    for (i = 0; i < N; i++) angles[i] = rawTheta(tiles[i], tt);
    for (i = N - 2; i >= 0; i--) {
      var limit = contactAngle(angles[i + 1], gaps[i]) - 0.002;
      if (angles[i] > limit) angles[i] = Math.max(0, limit);
    }

    for (i = 0; i < N; i++) {
      var tile = tiles[i], ang = angles[i];
      dummy.position.set(tile.px, 0, tile.pz);
      dummy.rotation.set(ang, tile.yaw, 0);
      dummy.updateMatrix();
      bodyInst.setMatrixAt(i, dummy.matrix);
      barInst.setMatrixAt(i, dummy.matrix);
      trimInst.setMatrixAt(i, dummy.matrix);
      tile.back.rotation.x = ang;

      var ageF = K.mod(tt - tile.tHit, DUR);
      var ageU = K.mod(tt - tile.tUp, DUR);
      var hitF = ageF < 1.2 ? Math.exp(-ageF * 3.8) : 0;
      var hitU = ageU < 0.9 ? Math.exp(-ageU * 5.2) * 0.55 : 0;
      tile.backMat.emissiveIntensity = 0.04 + 0.24 * hitF + 0.12 * hitU;

      var ha = ageF < 0.95 ? ageF : (ageU < 0.75 ? ageU : 99);
      if (ha < 0.95) {
        var g = ha / (ageF < 0.95 ? 0.95 : 0.75);
        var scR = 0.95 + 0.95 * easeOutCubic(g);
        tile.halo.scale.set(scR, 1, scR * 0.72);
        tile.halo.material.opacity = (ageF < 0.95 ? 0.52 : 0.30) * Math.pow(1 - g, 1.6);
      } else {
        tile.halo.material.opacity = 0;
      }
    }
    bodyInst.instanceMatrix.needsUpdate = true;
    barInst.instanceMatrix.needsUpdate = true;
    trimInst.instanceMatrix.needsUpdate = true;
  };

  K.start({ events: events });
})();
