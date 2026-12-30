/** 24 matte chalk-ivory dominoes stand in a gentle S-curve across pale honed stone, topple into a glossy jewel-toned ribbon, then rise smoothly back upright. */
(function () {
  'use strict';
  var DUR = 9.6, N = 24, FIRST = 0.20, STEP_F = 0.165, STEP_U = 0.165, LIFT_FIRST = 5.15, PI = Math.PI;
  var H = 1.22, W = 0.98, TH = 0.125, TH_SAFE = 0.136, S = 0.40, L = (N - 1) * S;
  var K = LoopKit({ duration: DUR, sub: 12, fov: 26, glowFrom: 0.98, glow: 0.28, vignette: 0.34, exposure: 0.88 });

  // Cool Nordic daylight studio environment
  K.room(0xD2DDE5, [
    [-7, 9, 6, 7, 7, 5.2, 5.0, 4.7],
    [8, 5, 5, 5, 8, 2.5, 2.8, 3.2],
    [0, -8, 4, 9, 4, 1.0, 1.1, 1.2],
    [1, 10, -4, 9, 4, 2.2, 2.4, 2.7]
  ]);

  function makeStoneTex(baseHex, grainHex, repeatX, repeatY) {
    var cv = document.createElement('canvas');
    cv.width = 512; cv.height = 512;
    var cx = cv.getContext('2d');
    cx.fillStyle = baseHex;
    cx.fillRect(0, 0, 512, 512);
    for (var i = 0; i < 4800; i++) {
      var u = Math.sin(i * 127.1 + 31.7) * 43758.5453; u -= Math.floor(u);
      var v = Math.sin(i * 269.5 + 17.3) * 43758.5453; v -= Math.floor(v);
      var r = Math.sin(i * 419.2 + 7.1) * 43758.5453; r -= Math.floor(r);
      cx.fillStyle = grainHex;
      cx.globalAlpha = 0.02 + 0.035 * r;
      cx.fillRect(u * 512, v * 512, 2 + r * 5, 1 + r * 2);
    }
    cx.globalAlpha = 0.025;
    for (var j = 0; j < 24; j++) {
      var y = (j + 0.5) * (512 / 24);
      cx.strokeStyle = grainHex;
      cx.lineWidth = 1 + (j % 3);
      cx.beginPath();
      cx.moveTo(0, y);
      cx.bezierCurveTo(170, y + Math.sin(j) * 14, 340, y - Math.cos(j) * 14, 512, y);
      cx.stroke();
    }
    var tex = new THREE.CanvasTexture(cv);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  var floorTex = makeStoneTex('#C7D4DE', '#9FB0BE', 6, 6);
  var plinthTex = makeStoneTex('#BAC8D3', '#8FA2B2', 2, 4);

  K.scene.background = K.lin(0xC5D2DC);
  var floor = K.mesh(
    new THREE.PlaneGeometry(70, 70),
    new THREE.MeshStandardMaterial({ map: floorTex, color: 0xFFFFFF, roughness: 0.92, envMapIntensity: 0.22 }),
    0, -0.505, 0
  );
  floor.rotation.x = -PI / 2;
  floor.castShadow = false;

  // Materials: matte chalk-ivory ceramic, satin pewter, pale honed stone, slate track groove
  var ivoryMat = new THREE.MeshPhysicalMaterial({
    color: K.lin(0xECE8DE), roughness: 0.54, clearcoat: 0.16, clearcoatRoughness: 0.42, envMapIntensity: 0.38
  });
  var pewterMat = new THREE.MeshStandardMaterial({
    color: K.lin(0x909CA7), metalness: 0.88, roughness: 0.26, envMapIntensity: 1.15
  });
  var plinthMat = new THREE.MeshStandardMaterial({
    map: plinthTex, color: 0xFFFFFF, roughness: 0.78, envMapIntensity: 0.30
  });
  var grooveMat = new THREE.MeshStandardMaterial({
    color: K.lin(0x6D7C89), roughness: 0.70, envMapIntensity: 0.28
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

  // Resting angle backward from the stop wedge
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

  // Beveled architectural plinth: top at y = -0.005, bottom resting flush on floor y = -0.505
  var plinthGeo = new THREE.ExtrudeGeometry(roundedRect(3.32, 11.12, 0.38), {
    depth: 0.40, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 3
  });
  plinthGeo.rotateX(PI / 2);
  plinthGeo.translate(0, -0.055, 0);
  var plinth = K.mesh(plinthGeo, plinthMat, 0, 0, 0);
  plinth.castShadow = true; plinth.receiveShadow = true;

  // Satin-pewter perimeter trim belt around the plinth side
  var rimGeo = new THREE.ExtrudeGeometry(roundedRect(3.46, 11.26, 0.44), {
    depth: 0.075, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.014, bevelSegments: 2
  });
  rimGeo.rotateX(PI / 2);
  rimGeo.translate(0, -0.275, 0);
  K.mesh(rimGeo, pewterMat, 0, 0, 0);

  // Curved slate S-groove ribbon seated flush with top surface at exactly y = 0.000
  function buildRibbonShape(halfW, extStart, extEnd) {
    var steps = 90, left = [], right = [], k;
    for (k = 0; k <= steps; k++) {
      var d = -extStart + (L + extStart + extEnd) * k / steps;
      var c = sampleCurve(d), c0 = sampleCurve(d - 0.02), c1 = sampleCurve(d + 0.02);
      var dx = c1[0] - c0[0], dz = c1[1] - c0[1], l = Math.hypot(dx, dz);
      var nx = -dz / l, nz = dx / l;
      left.push([c[0] - nx * halfW, c[1] - nz * halfW]);
      right.push([c[0] + nx * halfW, c[1] + nz * halfW]);
    }
    var sh = new THREE.Shape();
    sh.moveTo(left[0][0], -left[0][1]);
    for (k = 1; k <= steps; k++) sh.lineTo(left[k][0], -left[k][1]);
    for (k = steps; k >= 0; k--) sh.lineTo(right[k][0], -right[k][1]);
    sh.closePath();
    return sh;
  }
  var grooveGeo = new THREE.ExtrudeGeometry(buildRibbonShape(W / 2 + 0.24, 0.48, 0.96), {
    depth: 0.016, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.014, bevelSegments: 2
  });
  grooveGeo.rotateX(-PI / 2);
  grooveGeo.translate(0, -0.024, 0);
  var groove = K.mesh(grooveGeo, grooveMat, 0, 0, 0);
  groove.castShadow = false; groove.receiveShadow = true;

  // Satin-pewter start heel bumper seated flush behind domino 0
  var n0 = nodes[0];
  var heelGeo = new THREE.ExtrudeGeometry(roundedRect(W + 0.14, 0.18, 0.05), {
    depth: 0.12, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2
  });
  heelGeo.translate(0, 0.11, -0.06);
  var heel = K.mesh(heelGeo, pewterMat, n0.x - n0.tx * 0.28, 0, n0.z - n0.tz * 0.28);
  heel.rotation.y = n0.yaw;

  // Satin-pewter stop wedge seated flush at y=0, sloped inner face kissing domino N-1 at restL
  var nL = nodes[N - 1], restL = restAngles[N - 1];
  var wPivotX = nL.x + nL.tx * (TH / 2), wPivotZ = nL.z + nL.tz * (TH / 2);
  var wedgeShape = new THREE.Shape();
  var faceLen = 0.72, wx = faceLen * Math.sin(restL), wy = faceLen * Math.cos(restL);
  wedgeShape.moveTo(0, 0.014);
  wedgeShape.lineTo(wx + 0.24, 0.014);
  wedgeShape.lineTo(wx + 0.18, wy + 0.014);
  wedgeShape.lineTo(wx, wy + 0.014);
  wedgeShape.closePath();
  var wedgeGeo = new THREE.ExtrudeGeometry(wedgeShape, {
    depth: W - 0.12, bevelEnabled: true, bevelThickness: 0.016, bevelSize: 0.014, bevelSegments: 2
  });
  wedgeGeo.translate(0, 0, -(W - 0.12) / 2);
  wedgeGeo.rotateY(-PI / 2); // maps shape +X to local +Z tangent
  var wedge = K.mesh(wedgeGeo, pewterMat, wPivotX + nL.tx * 0.018, 0, wPivotZ + nL.tz * 0.018);
  wedge.rotation.y = nL.yaw;

  // Domino geometries: pivot at bottom-front edge (0, 0, 0); body spans y in [0, H], z in [-TH, 0]
  // ExtrudeGeometry with depth=0.077, bevelThickness=0.024 spans z in [-0.024, 0.101]; shift by -0.101 -> [-0.125, 0]
  var bodyGeo = new THREE.ExtrudeGeometry(roundedRect(W - 0.048, H - 0.048, 0.09), {
    depth: 0.077, bevelEnabled: true, bevelThickness: 0.024, bevelSize: 0.024, bevelSegments: 3
  });
  bodyGeo.translate(0, H / 2, -0.101);

  // Slim satin-pewter front accent bar (slightly proud of front face z=0)
  var barGeo = new THREE.ExtrudeGeometry(roundedRect(W - 0.28, 0.036, 0.016), {
    depth: 0.008, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2
  });
  barGeo.translate(0, H * 0.50, -0.003);

  // Thin pewter frame trim around the back glossy panel
  var backTrimGeo = new THREE.ExtrudeGeometry(roundedRect(W - 0.072, H - 0.072, 0.085), {
    depth: 0.010, bevelEnabled: false
  });
  backTrimGeo.translate(0, H / 2, -TH - 0.001);

  // Glossy jewel-ceramic back panel (concealed at t=0, faces sky/camera once fallen)
  var backGeo = new THREE.ExtrudeGeometry(roundedRect(W - 0.106, H - 0.106, 0.075), {
    depth: 0.010, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2
  });
  backGeo.translate(0, H / 2, -TH - 0.004);

  // Soft floor halo ring under each domino
  var haloGeo = new THREE.RingGeometry(0.32, 0.44, 40);
  haloGeo.rotateX(-PI / 2);

  // Instanced meshes keep total draw objects low (< 60 meshes)
  var bodyInst = new THREE.InstancedMesh(bodyGeo, ivoryMat, N);
  var barInst = new THREE.InstancedMesh(barGeo, pewterMat, N);
  var trimInst = new THREE.InstancedMesh(backTrimGeo, pewterMat, N);
  bodyInst.castShadow = bodyInst.receiveShadow = true;
  barInst.castShadow = barInst.receiveShadow = true;
  trimInst.castShadow = trimInst.receiveShadow = false;
  K.scene.add(bodyInst, barInst, trimInst);

  // Rich jewel-to-warm ceramic spectrum: indigo -> cobalt -> cerulean -> teal -> sage -> ochre -> apricot -> coral -> plum
  var stops = [0x1C3478, 0x1F56B8, 0x157FA8, 0x0C9385, 0x2F9666, 0x7A9C48, 0xCE931E, 0xD66A24, 0xBA3F2E, 0x862952].map(K.lin);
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
      color: colLin, roughness: 0.14, clearcoat: 1.0, clearcoatRoughness: 0.04,
      envMapIntensity: 0.90, emissive: colLin, emissiveIntensity: 0.02
    });

    var halo = new THREE.Mesh(haloGeo, new THREE.MeshBasicMaterial({
      color: colLin, transparent: true, opacity: 0, depthWrite: false
    }));
    halo.position.set(nd.x, 0.005, nd.z);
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

  // Lighting: soft crisp upper-left daylight casting rhythmic shadows across the pale studio
  var key = new THREE.DirectionalLight(0xFFF6EB, 2.05);
  var hemi = new THREE.HemisphereLight(0xF5FAFF, 0xC6D1DA, 0.64);
  var rim = new THREE.DirectionalLight(0xD8EAFC, 0.48);
  rim.position.set(6, 6, -8);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.012;
  var sc = key.shadow.camera;
  sc.left = -6.5; sc.right = 6.5; sc.top = 7.5; sc.bottom = -7.5; sc.near = 2; sc.far = 32;
  K.scene.add(key, hemi, rim);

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
    key.position.set(-5.8 + a * 1.3, 8.8 + b * 1.2, 6.4);
    var w = 2 * PI * tt / DUR;
    // Elevated front-right view: hides colored backs at t=0, reveals full glossy color ribbon when fallen
    K.camera.position.set(2.1 + 0.45 * Math.sin(w), 25.5 + 0.35 * Math.cos(w), 16.8 + 0.30 * Math.sin(w));
    K.camera.lookAt(0.28, 0.0, 0.80);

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
      tile.backMat.emissiveIntensity = 0.03 + 0.28 * hitF + 0.14 * hitU;

      var ha = ageF < 0.95 ? ageF : (ageU < 0.75 ? ageU : 99);
      if (ha < 0.95) {
        var g = ha / (ageF < 0.95 ? 0.95 : 0.75);
        var scR = 0.95 + 0.95 * easeOutCubic(g);
        tile.halo.scale.set(scR, 1, scR * 0.72);
        tile.halo.material.opacity = (ageF < 0.95 ? 0.48 : 0.28) * Math.pow(1 - g, 1.6);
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
