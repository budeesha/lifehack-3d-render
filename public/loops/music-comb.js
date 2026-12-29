/** An heirloom open walnut-and-brass music box on sunlit pale sage limestone. A steadily turning rose-gold pin cylinder plucks 18 blued-steel comb tines; each pluck deflects its tine and raises its linked Venetian-enamel chime bar out of an alabaster sleeve into a tall cathedral arch, then the second half-turn plucks them down in reverse wave. */
(function () {
  'use strict';
  var DUR = 10.2, N = 18, FIRST = 0.18, STEP = 0.22, HOLD_START = 5.20;
  var RISE = 0.56, FALL = 0.62, CATCH = 0.14, PI = Math.PI, W = 2 * PI / DUR;
  var K = LoopKit({ duration: DUR, sub: 12, fov: 27, glowFrom: 0.92, glow: 0.38, vignette: 0.40, exposure: 0.84 });

  // Soft cool sunlit gallery room for crisp metallic reflections without harsh white spots
  K.room(0xB8C6BC, [
    [-7, 7, 6, 7, 6, 3.8, 3.55, 3.2],
    [8, 3, 5, 3.5, 8, 1.9, 2.2, 2.4],
    [0, -8, 4, 9, 3, 0.75, 0.8, 0.78],
    [2, 10, -4, 9, 4, 1.6, 1.65, 1.65]
  ]);

  K.scene.background = new THREE.Color(0xBCC9C0);

  // Subtle brushed rose-gold texture so the turning drum reads clearly on every single frame
  function makeDrumTexture() {
    var c = document.createElement('canvas'); c.width = 512; c.height = 512;
    var g = c.getContext('2d');
    g.fillStyle = '#D9A56F'; g.fillRect(0, 0, 512, 512);
    for (var y = 0; y < 512; y++) {
      var v = Math.sin(y * 0.73) * 0.5 + Math.sin(y * 2.13) * 0.3 + Math.sin(y * 5.7) * 0.2;
      g.fillStyle = v > 0 ? 'rgba(255,235,205,' + (0.06 * v).toFixed(3) + ')' : 'rgba(90,52,22,' + (-0.08 * v).toFixed(3) + ')';
      g.fillRect(0, y, 512, 1);
    }
    // Delicate longitudinal stave & index grooves running along cylinder circumference (visible rotation!)
    for (var k = 0; k < 24; k++) {
      var yy = (k / 24) * 512;
      g.fillStyle = k % 6 === 0 ? 'rgba(84,48,20,0.42)' : 'rgba(110,68,30,0.18)';
      g.fillRect(0, yy, 512, k % 6 === 0 ? 4 : 2);
      g.fillStyle = 'rgba(255,240,210,0.22)';
      g.fillRect(0, yy + 3, 512, 1);
    }
    // Column track bands matching the 18 comb tines
    for (var i = 0; i < N; i++) {
      var xx = ((i + 0.5) / N) * 512;
      g.fillStyle = 'rgba(120,76,34,0.10)';
      g.fillRect(xx - 4, 0, 8, 512);
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 4;
    return tex;
  }

  // Soft pale sage-limestone surface texture to avoid flat plastic look
  function makeStoneTexture() {
    var c = document.createElement('canvas'); c.width = 512; c.height = 512;
    var g = c.getContext('2d');
    g.fillStyle = '#B8C5BC'; g.fillRect(0, 0, 512, 512);
    for (var i = 0; i < 650; i++) {
      var a = Math.sin(i * 12.9898) * 43758.5; a -= Math.floor(a);
      var b = Math.sin(i * 78.233) * 43758.5; b -= Math.floor(b);
      var r = 10 + (i % 45);
      g.fillStyle = i % 2 ? 'rgba(235,242,235,0.035)' : 'rgba(92,108,98,0.035)';
      g.beginPath(); g.arc(a * 512, b * 512, r, 0, PI * 2); g.fill();
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 6);
    return tex;
  }

  function roundedRectShape(w, h, r) {
    var s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }

  function archProfile(i) {
    var u = (i - (N - 1) / 2) / ((N - 1) / 2); // -1..1
    return 0.5 + 0.5 * Math.cos(u * PI * 0.92); // smooth cathedral curve peaking in center
  }

  // Materials — deep rich hues calibrated for ACES exposure 0.84
  var stoneTex = makeStoneTexture();
  var stoneMat = new THREE.MeshStandardMaterial({ color: K.lin(0xC2CEC6), map: stoneTex, roughness: 0.92, envMapIntensity: 0.22 });
  var wallMat = new THREE.MeshStandardMaterial({ color: K.lin(0xCBD7CF), roughness: 0.94, envMapIntensity: 0.16 });
  var walnut = new THREE.MeshPhysicalMaterial({ color: K.lin(0x3D2518), roughness: 0.40, clearcoat: 0.42, clearcoatRoughness: 0.22, envMapIntensity: 0.48 });
  var walnutDark = new THREE.MeshPhysicalMaterial({ color: K.lin(0x28170E), roughness: 0.50, clearcoat: 0.28, clearcoatRoughness: 0.30, envMapIntensity: 0.38 });
  var traySlate = new THREE.MeshStandardMaterial({ color: K.lin(0x21292C), roughness: 0.64, metalness: 0.28, envMapIntensity: 0.5 });
  var brass = new THREE.MeshStandardMaterial({ color: K.lin(0xD89E4A), metalness: 0.96, roughness: 0.22, envMapIntensity: 1.25 });
  var brassSoft = new THREE.MeshStandardMaterial({ color: K.lin(0xB87E36), metalness: 0.92, roughness: 0.32, envMapIntensity: 1.05 });
  var roseGoldDrum = new THREE.MeshStandardMaterial({ color: K.lin(0xE8B982), map: makeDrumTexture(), metalness: 0.94, roughness: 0.24, envMapIntensity: 1.3 });
  var steelBlue = new THREE.MeshStandardMaterial({ color: K.lin(0x4B5A6B), metalness: 0.94, roughness: 0.26, envMapIntensity: 1.25 });
  var porcelain = new THREE.MeshPhysicalMaterial({ color: K.lin(0xDED8CC), roughness: 0.40, clearcoat: 0.48, clearcoatRoughness: 0.18, envMapIntensity: 0.48 });

  // Matte sage tabletop & soft vertical curved wall behind
  var table = K.mesh(new THREE.PlaneGeometry(50, 50), stoneMat, 0, 0, 0);
  table.rotation.x = -PI / 2; table.castShadow = false;
  var backWall = K.mesh(new THREE.PlaneGeometry(46, 32), wallMat, 0, 12, -9.5);
  backWall.castShadow = false;

  // Subtle decorative inset stone ring on tabletop anchoring the music box
  var matRing = new THREE.Mesh(new THREE.RingGeometry(3.55, 3.63, 96), new THREE.MeshStandardMaterial({ color: K.lin(0x9EAE9F), roughness: 0.92, envMapIntensity: 0.12 }));
  matRing.rotation.x = -PI / 2; matRing.position.y = 0.004; K.scene.add(matRing);

  // --- Walnut Music Box Cabinet (feet: 0..0.16, body: 0.16..0.88) ---
  var footGeo = new THREE.LatheGeometry([
    [0.01, 0.0], [0.22, 0.0], [0.24, 0.03], [0.19, 0.11], [0.16, 0.17], [0.01, 0.17]
  ].map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 28);
  [[-2.42, -1.42], [2.42, -1.42], [-2.42, 1.42], [2.42, 1.42]].forEach(function (p) {
    K.mesh(footGeo, brassSoft, p[0], 0, p[1]);
  });

  var plinthGeo = new THREE.ExtrudeGeometry(roundedRectShape(5.32, 3.36, 0.24), {
    depth: 0.58, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.07, bevelSegments: 3
  });
  plinthGeo.rotateX(-PI / 2);
  K.mesh(plinthGeo, walnut, 0, 0.23, 0); // bottom 0.16, top 0.88

  // Waist brass inlay molding around cabinet
  var waistGeo = new THREE.ExtrudeGeometry(roundedRectShape(5.48, 3.52, 0.28), {
    depth: 0.038, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2
  });
  waistGeo.rotateX(-PI / 2);
  K.mesh(waistGeo, brassSoft, 0, 0.50, 0);

  // Top dark recessed tray bezel & bed plate (y = 0.88..0.90)
  var rimGeo = new THREE.ExtrudeGeometry(roundedRectShape(4.98, 3.04, 0.16), {
    depth: 0.04, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2
  });
  rimGeo.rotateX(-PI / 2);
  K.mesh(rimGeo, brass, 0, 0.875, 0);

  var trayGeo = new THREE.ExtrudeGeometry(roundedRectShape(4.84, 2.90, 0.12), {
    depth: 0.05, bevelEnabled: false
  });
  trayGeo.rotateX(-PI / 2);
  K.mesh(trayGeo, traySlate, 0, 0.88, 0); // top surface of tray = 0.93

  // --- Shared coordinate layout for Comb, Cylinder & Chime Bars ---
  var SPAN = 3.57, PITCH = SPAN / (N - 1);
  function barX(i) { return (i - (N - 1) / 2) * PITCH; } // -1.785 .. +1.785

  var Y_C = 1.46, Z_C = -0.06, R_C = 0.53, ALPHA = 0.14; // pin contact line on front-upper face
  var PIN_LEN = 0.095, TINE_R = R_C + 0.042;
  var Z_TIP = Z_C + TINE_R * Math.cos(ALPHA);
  var Y_TIP = Y_C + TINE_R * Math.sin(ALPHA);

  // Pure C major pentatonic across 48..88 (zero neighboring half tones ever!)
  var NOTES = [48, 50, 52, 55, 57, 60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86, 88];
  var tUp = [], tDn = [], events = [];
  for (var i = 0; i < N; i++) {
    var arch = archProfile(i);
    tUp[i] = +(FIRST + i * STEP).toFixed(4);
    tDn[i] = +(HOLD_START + (N - 1 - i) * STEP).toFixed(4);
    var pan = +(((i - (N - 1) / 2) / ((N - 1) / 2)) * 0.52).toFixed(2);
    events.push([tUp[i], NOTES[i], +(0.78 + 0.28 * arch).toFixed(2), pan]);
    events.push([tDn[i], NOTES[i], +(0.72 + 0.22 * arch).toFixed(2), pan]);
  }
  events.sort(function (a, b) { return a[0] - b[0]; });

  // --- Bearing Pillars holding the Cylinder ---
  var pillarPts = [
    [0.01, 0.93], [0.24, 0.93], [0.22, 1.00], [0.15, 1.12],
    [0.14, 1.46], [0.17, 1.54], [0.12, 1.62], [0.01, 1.64]
  ];
  var pillarShape = new THREE.Shape();
  pillarShape.moveTo(-0.28, 0); pillarShape.lineTo(0.28, 0);
  pillarShape.lineTo(0.18, 0.55); pillarShape.absarc(0, 0.55, 0.18, 0, PI, false);
  pillarShape.lineTo(-0.28, 0);
  var pillarGeo = new THREE.ExtrudeGeometry(pillarShape, { depth: 0.13, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.018, bevelSegments: 2 });
  pillarGeo.rotateY(PI / 2);
  K.mesh(pillarGeo, brassSoft, -2.18, 0.91, Z_C);
  K.mesh(pillarGeo, brassSoft, 2.05, 0.91, Z_C);

  // --- Rotating Rose-Gold Pin Cylinder + Gears + 36 Machined Pins ---
  var drumGroup = new THREE.Group();
  drumGroup.position.set(0, Y_C, Z_C);
  K.scene.add(drumGroup);

  var cylGeo = new THREE.CylinderGeometry(R_C, R_C, 3.92, 64, 1);
  cylGeo.rotateZ(PI / 2);
  var cylMesh = new THREE.Mesh(cylGeo, roseGoldDrum);
  cylMesh.castShadow = cylMesh.receiveShadow = true;
  drumGroup.add(cylMesh);

  // Raised machined brass end flanges
  var flangeGeo = new THREE.CylinderGeometry(R_C + 0.045, R_C + 0.045, 0.09, 56);
  flangeGeo.rotateZ(PI / 2);
  [-1.99, 1.99].forEach(function (fx) {
    var fl = new THREE.Mesh(flangeGeo, brass);
    fl.position.x = fx; fl.castShadow = fl.receiveShadow = true;
    drumGroup.add(fl);
  });

  // Axle shaft connecting cylinder through bearing pillars
  var axleGeo = new THREE.CylinderGeometry(0.085, 0.085, 4.72, 24);
  axleGeo.rotateZ(PI / 2);
  drumGroup.add(new THREE.Mesh(axleGeo, steelBlue));

  // Decorative spoked gear wheel mounted on left end of drum (clearly turns!)
  function makeGearGeo(outerR, innerR, teeth, thick) {
    var s = new THREE.Shape(), total = teeth * 2;
    for (var k = 0; k < total; k++) {
      var a0 = (k / total) * PI * 2, a1 = ((k + 0.55) / total) * PI * 2;
      var rr = k % 2 === 0 ? outerR : innerR;
      if (k === 0) s.moveTo(rr * Math.cos(a0), rr * Math.sin(a0));
      else s.lineTo(rr * Math.cos(a0), rr * Math.sin(a0));
      s.lineTo(rr * Math.cos(a1), rr * Math.sin(a1));
    }
    s.closePath();
    var g = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 1 });
    g.center();
    g.rotateY(PI / 2);
    return g;
  }
  var mainGear = new THREE.Mesh(makeGearGeo(0.50, 0.43, 24, 0.075), brass);
  mainGear.position.x = -2.28; mainGear.castShadow = mainGear.receiveShadow = true;
  drumGroup.add(mainGear);
  var gearHub = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.13, 28), brassSoft);
  gearHub.rotation.z = PI / 2; gearHub.position.x = -2.28; drumGroup.add(gearHub);

  // Small right-side brass ratchet star cap & decorative wing finial
  var rightStar = new THREE.Mesh(makeGearGeo(0.32, 0.25, 12, 0.06), brass);
  rightStar.position.x = 2.28; rightStar.castShadow = rightStar.receiveShadow = true;
  drumGroup.add(rightStar);
  var pinKnob = new THREE.Mesh(new THREE.SphereGeometry(0.10, 20, 14), brass);
  pinKnob.position.set(2.38, 0, 0); drumGroup.add(pinKnob);

  // 36 Exact-synced Drum Pins (2 per column: rising pluck + descending pluck)
  var pinGeo = new THREE.CylinderGeometry(0.017, 0.029, PIN_LEN, 10);
  pinGeo.translate(0, PIN_LEN / 2 - 0.008, 0);
  var pinMesh = new THREE.InstancedMesh(pinGeo, brass, N * 2);
  pinMesh.castShadow = true;
  var dummy = new THREE.Object3D(), upVec = new THREE.Vector3(0, 1, 0), normVec = new THREE.Vector3();
  var pinIdx = 0;
  for (i = 0; i < N; i++) {
    [tUp[i], tDn[i]].forEach(function (tHit) {
      var phi = ALPHA + W * tHit; // exact world angle == ALPHA when drum rotates by +W * tHit
      normVec.set(0, Math.sin(phi), Math.cos(phi));
      dummy.position.set(barX(i), R_C * normVec.y, R_C * normVec.z);
      dummy.quaternion.setFromUnitVectors(upVec, normVec);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      pinMesh.setMatrixAt(pinIdx++, dummy.matrix);
    });
  }
  pinMesh.instanceMatrix.needsUpdate = true;
  drumGroup.add(pinMesh);

  // --- Diagonal Comb Anchor Block & 18 Blued-Steel Tines ---
  // Longer bass tines on left (-X), shorter treble tines on right (+X)
  function tineLen(i) { return 0.68 - 0.24 * (i / (N - 1)); }
  var zAncL = Z_TIP + tineLen(0), zAncR = Z_TIP + tineLen(N - 1);
  var combShape = new THREE.Shape();
  combShape.moveTo(-2.00, zAncL - 0.05);
  combShape.lineTo(2.00, zAncR - 0.05);
  combShape.lineTo(2.00, zAncR + 0.28);
  combShape.lineTo(-2.00, zAncL + 0.28);
  combShape.closePath();
  var combBaseGeo = new THREE.ExtrudeGeometry(combShape, { depth: 0.64, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 });
  combBaseGeo.rotateX(PI / 2); // local y shape -> +Z, extrude +z -> -Y, reaches solidly to tray at 0.915!
  var combBase = K.mesh(combBaseGeo, walnutDark, 0, Y_TIP + 0.015, 0);

  // Slanted brass top clamp strap sitting solidly on the diagonal comb block
  var strapGeo = new THREE.ExtrudeGeometry(combShape, { depth: 0.045, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 1 });
  strapGeo.rotateX(PI / 2);
  K.mesh(strapGeo, brass, 0, Y_TIP + 0.068, 0);

  // 4 slotted domed brass screws across the comb strap (InstancedMesh)
  var screwGeo = new THREE.CylinderGeometry(0.052, 0.052, 0.036, 18);
  var screws = new THREE.InstancedMesh(screwGeo, brassSoft, 4);
  for (var sIdx = 0; sIdx < 4; sIdx++) {
    var su = sIdx / 3, sx = -1.68 + su * 3.36;
    var sz = (zAncL * (1 - su) + zAncR * su) + 0.12;
    dummy.position.set(sx, Y_TIP + 0.085, sz); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
    screws.setMatrixAt(sIdx, dummy.matrix);
  }
  screws.instanceMatrix.needsUpdate = true; K.scene.add(screws);

  // 18 individually pivoting blued-steel tines reaching right to Z_TIP
  var tines = [];
  for (i = 0; i < N; i++) {
    var L = tineLen(i);
    var tShape = roundedRectShape(0.132, 0.034, 0.012);
    var tGeo = new THREE.ExtrudeGeometry(tShape, { depth: L + 0.05, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.005, bevelSegments: 1 });
    tGeo.translate(0, 0, -L - 0.01); // extends along -Z from pivot 0 to tip -L
    var piv = new THREE.Group();
    piv.position.set(barX(i), Y_TIP, Z_TIP + L);
    var tm = new THREE.Mesh(tGeo, steelBlue);
    tm.castShadow = tm.receiveShadow = true;
    piv.add(tm);
    K.scene.add(piv);
    tines.push(piv);
  }

  // --- Back Resonator Rail & 18 Alabaster Sleeves + Rising Venetian-Enamel Chime Bars ---
  var Z_BAR = -1.04, Y_RAIL = 1.08, H_SLEEVE = 1.00;
  var railGeo = new THREE.ExtrudeGeometry(roundedRectShape(4.24, 0.56, 0.10), {
    depth: 0.16, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2
  });
  railGeo.rotateX(-PI / 2);
  K.mesh(railGeo, walnutDark, 0, 0.94, Z_BAR); // top surface ~ 1.12

  // Instanced alabaster sleeves + base/top brass collars (only 3 draw calls!)
  var sleeveShape = roundedRectShape(0.172, 0.255, 0.042);
  var sleeveGeo = new THREE.ExtrudeGeometry(sleeveShape, { depth: H_SLEEVE, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.010, bevelSegments: 2 });
  sleeveGeo.rotateX(-PI / 2);
  var sleeves = new THREE.InstancedMesh(sleeveGeo, porcelain, N);
  sleeves.castShadow = sleeves.receiveShadow = true;

  var collarGeo = new THREE.ExtrudeGeometry(roundedRectShape(0.194, 0.278, 0.046), { depth: 0.036, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 1 });
  collarGeo.rotateX(-PI / 2);
  var baseCollars = new THREE.InstancedMesh(collarGeo, brassSoft, N);
  var topCollars = new THREE.InstancedMesh(collarGeo, brass, N);
  baseCollars.castShadow = topCollars.castShadow = true;

  for (i = 0; i < N; i++) {
    dummy.position.set(barX(i), Y_RAIL + 0.04, Z_BAR); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
    sleeves.setMatrixAt(i, dummy.matrix);
    dummy.position.set(barX(i), Y_RAIL + 0.02, Z_BAR); dummy.updateMatrix();
    baseCollars.setMatrixAt(i, dummy.matrix);
    dummy.position.set(barX(i), Y_RAIL + 0.04 + H_SLEEVE, Z_BAR); dummy.updateMatrix();
    topCollars.setMatrixAt(i, dummy.matrix);
  }
  sleeves.instanceMatrix.needsUpdate = topCollars.instanceMatrix.needsUpdate = baseCollars.instanceMatrix.needsUpdate = true;
  K.scene.add(sleeves, baseCollars, topCollars);

  // Rich mineral Venetian-enamel palette across 18 bars (deep saturated tones for ACES!)
  var stops = [0x1C3A92, 0x1660A8, 0x0F829E, 0x108C74, 0x2F9456, 0xC49A1A, 0xD66E1B, 0xC83E2B, 0x9C2852].map(K.lin);
  function tone(u) {
    var x = u * (stops.length - 1), j = Math.min(stops.length - 2, Math.floor(x));
    return stops[j].clone().lerp(stops[j + 1], x - j);
  }

  // Rising inner jewel-enamel bars (18 individual materials for individual pluck glow!)
  var BAR_LEN = 3.90, barShape = roundedRectShape(0.144, 0.214, 0.036);
  var barGeo = new THREE.ExtrudeGeometry(barShape, { depth: BAR_LEN, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.012, bevelSegments: 2 });
  barGeo.rotateX(-PI / 2); // extends +Y from 0..BAR_LEN

  // Instanced domed brass caps sitting atop each rising bar + front sleeve indicator slits
  var capGeo = new THREE.ExtrudeGeometry(roundedRectShape(0.156, 0.228, 0.038), { depth: 0.055, bevelEnabled: true, bevelThickness: 0.016, bevelSize: 0.012, bevelSegments: 2 });
  capGeo.rotateX(-PI / 2);
  var caps = new THREE.InstancedMesh(capGeo, brass, N);
  caps.castShadow = caps.receiveShadow = true;
  K.scene.add(caps);

  var slitGeo = new THREE.BoxGeometry(0.062, 0.76, 0.024);
  var slitMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, metalness: 0.1, emissive: 0x000000, envMapIntensity: 0.4 });
  var slits = new THREE.InstancedMesh(slitGeo, slitMat, N);
  K.scene.add(slits);

  // Soft additive halo rings rising gently around collars on pluck
  var ringGeo = new THREE.RingGeometry(0.14, 0.24, 32);
  ringGeo.rotateX(-PI / 2);

  var bars = [], ivoryTint = K.lin(0xCBC4B8), tmpCol = new THREE.Color();
  for (i = 0; i < N; i++) {
    var col = tone(i / (N - 1));
    var mat = new THREE.MeshPhysicalMaterial({
      color: col, roughness: 0.16, metalness: 0.06,
      clearcoat: 1.0, clearcoatRoughness: 0.06, envMapIntensity: 0.65,
      emissive: col, emissiveIntensity: 0.0
    });
    var mesh = K.mesh(barGeo, mat, barX(i), Y_RAIL - 1.5, Z_BAR);
    var rMat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    var rMesh = new THREE.Mesh(ringGeo, rMat);
    rMesh.position.set(barX(i), Y_RAIL + 0.08 + H_SLEEVE, Z_BAR);
    K.scene.add(rMesh);
    bars.push({
      mesh: mesh, mat: mat, col: col, ring: rMesh,
      maxRise: 1.05 + 2.75 * archProfile(i) // 1.05 at ends .. 3.80 at center cathedral peak!
    });
  }

  // --- Soft Architectural Lighting with Jittered Shadows ---
  var key = new THREE.DirectionalLight(0xFFF3DE, 2.25);
  var rim = new THREE.DirectionalLight(0xBFE0EE, 0.65);
  var hemi = new THREE.HemisphereLight(0xE8F0EA, 0x9C8D7E, 0.56);
  rim.position.set(6, 5, -6);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0005; key.shadow.normalBias = 0.015;
  var sc = key.shadow.camera; sc.left = -6.0; sc.right = 6.0; sc.top = 8.5; sc.bottom = -3; sc.near = 1; sc.far = 30;
  K.scene.add(key, rim, hemi);

  function smooth01(x) { var c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); }
  function easeOutCubic(x) { var c = 1 - Math.max(0, Math.min(1, x)); return 1 - c * c * c; }

  K.pose = function (t, a, b) {
    // Subtle soft shadow penumbra via Halton jitter
    key.position.set(-5.4 + a * 1.4, 8.2 + b * 1.4, 7.2);

    // Gentle living camera sway; frames folded box and towering cathedral arch cleanly inside 9:16 margins
    var w = W * t;
    K.camera.position.set(-0.2 + 0.55 * Math.sin(w), 7.6 + 0.22 * Math.cos(w), 23.6);
    K.camera.lookAt(0.24, 2.28, -0.30);

    // Exact constant rotation of the rose-gold drum
    drumGroup.rotation.x = w;

    var sleeveTopY = Y_RAIL + 0.04 + H_SLEEVE; // 2.12

    for (var i = 0; i < N; i++) {
      var bar = bars[i], uUp = K.mod(t - tUp[i], DUR), uDn = K.mod(t - tDn[i], DUR);
      var spanUp = tDn[i] - tUp[i];

      // Continuous rising/holding/falling state s in [0..1]
      var s;
      if (uUp < spanUp) {
        s = easeOutCubic(uUp / RISE);
      } else {
        s = 1 - smooth01((uUp - spanUp) / FALL);
      }

      // Tiny serene breathing wave while extended so the held peak shimmers organically
      var breath = s * 0.055 * Math.sin(w * 2 + i * 0.42);
      var ext = 0.10 + (bar.maxRise - 0.10) * s + breath; // peeking cleanly 0.10 at rest!
      var topY = sleeveTopY + ext;
      var visibleLen = Math.max(0.14, ext + 0.12);
      bar.mesh.scale.set(1, visibleLen / BAR_LEN, 1);
      bar.mesh.position.y = sleeveTopY - 0.10;

      // Update domed brass finial cap seated flush on top of each rising enamel bar
      dummy.position.set(barX(i), topY + 0.012, Z_BAR);
      dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
      caps.setMatrixAt(i, dummy.matrix);

      // Update glowing jewel slit inlaid proud on the front face of each stationary porcelain sleeve
      dummy.position.set(barX(i), Y_RAIL + 0.54, Z_BAR + 0.144);
      dummy.scale.set(1, 0.18 + 0.82 * s, 1); dummy.updateMatrix();
      slits.setMatrixAt(i, dummy.matrix);
      tmpCol.copy(ivoryTint).lerp(bar.col, 0.15 + 0.85 * s).multiplyScalar(0.85 + 0.55 * s);
      slits.setColorAt(i, tmpCol);

      // Exact pin-to-tine deflection & damped release ring for BOTH plucks (up & down)
      var rx = 0, pulse = 0;
      [uUp, uDn].forEach(function (u) {
        var until = DUR - u;
        if (until <= CATCH) {
          // Approaching pin presses tine smoothly downward toward contact tip
          rx -= 0.088 * smooth01((CATCH - until) / CATCH);
        } else if (u < 0.72) {
          // Release snap & damped steel vibration right at t_hit
          var snap = smooth01(u / 0.018);
          rx += (1 - snap) * -0.088 + snap * 0.072 * Math.exp(-u * 9.5) * Math.cos(u * 44);
          pulse = Math.max(pulse, Math.exp(-u * 2.5));
        }
      });
      tines[i].rotation.x = rx;

      // Enamel material shifts from muted porcelain tint when tucked low to rich luminous jewel when tall
      tmpCol.copy(ivoryTint).lerp(bar.col, 0.25 + 0.75 * s);
      bar.mat.color.copy(tmpCol);
      bar.mat.emissiveIntensity = 0.06 * s + 0.58 * pulse;

      // Soft expanding halo ring around brass collar on pluck
      var ringU = Math.min(uUp, uDn);
      if (ringU < 0.85) {
        var g = ringU / 0.85, rScale = 1.0 + 1.15 * (1 - (1 - g) * (1 - g));
        bar.ring.visible = true;
        bar.ring.position.y = sleeveTopY + 0.03 + ext * 0.35;
        bar.ring.scale.set(rScale, 1, rScale);
        bar.ring.material.opacity = 0.58 * Math.pow(1 - g, 1.8);
      } else {
        bar.ring.visible = false;
      }
    }
    caps.instanceMatrix.needsUpdate = true;
    slits.instanceMatrix.needsUpdate = true;
    if (slits.instanceColor) slits.instanceColor.needsUpdate = true;
  };

  K.start({ events: events });
})();
