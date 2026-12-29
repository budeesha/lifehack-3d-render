/** An heirloom open walnut-and-brass music box on muted eucalyptus-sage limestone before a carved stone arch niche. A steadily turning rose-gold pin cylinder plucks 18 blued-steel comb tines; each pluck deflects its tine and raises its linked Venetian-enamel chime bar out of an alabaster sleeve into a jewel-toned cathedral arch, then the second half-turn plucks them down in reverse wave. */
(function () {
  'use strict';
  var DUR = 10.2, N = 18, FIRST = 0.18, STEP = 0.22, HOLD_START = 5.20;
  var RISE = 0.56, FALL = 0.62, CATCH = 0.14, PI = Math.PI, W = 2 * PI / DUR;
  var K = LoopKit({ duration: DUR, sub: 12, fov: 26, glowFrom: 1.08, glow: 0.24, vignette: 0.44, exposure: 0.78 });

  // Calm studio gallery room for crisp metallic reflections without blowing out light surfaces
  K.room(0x6E8075, [
    [-7, 8, 6, 7, 6, 3.3, 3.05, 2.75],
    [8, 4, 5, 3.5, 8, 1.5, 1.75, 1.9],
    [0, -8, 4, 9, 3, 0.55, 0.60, 0.58],
    [2, 10, -4, 9, 4, 1.3, 1.35, 1.35]
  ]);

  K.scene.background = new THREE.Color(0x76897D);

  // Subtle brushed rose-gold texture with crisp stave ticks so cylinder rotation reads clearly every frame
  function makeDrumTexture() {
    var c = document.createElement('canvas'); c.width = 512; c.height = 512;
    var g = c.getContext('2d');
    g.fillStyle = '#CE9258'; g.fillRect(0, 0, 512, 512);
    for (var y = 0; y < 512; y++) {
      var v = Math.sin(y * 0.73) * 0.5 + Math.sin(y * 2.13) * 0.3 + Math.sin(y * 5.7) * 0.2;
      g.fillStyle = v > 0 ? 'rgba(255,228,190,' + (0.06 * v).toFixed(3) + ')' : 'rgba(72,38,14,' + (-0.09 * v).toFixed(3) + ')';
      g.fillRect(0, y, 512, 1);
    }
    for (var k = 0; k < 24; k++) {
      var yy = (k / 24) * 512;
      g.fillStyle = k % 6 === 0 ? 'rgba(66,34,12,0.50)' : 'rgba(88,48,18,0.22)';
      g.fillRect(0, yy, 512, k % 6 === 0 ? 5 : 2);
      g.fillStyle = 'rgba(255,232,196,0.22)';
      g.fillRect(0, yy + 4, 512, 1);
    }
    for (var i = 0; i < N; i++) {
      var xx = ((i + 0.5) / N) * 512;
      g.fillStyle = 'rgba(92,52,22,0.14)';
      g.fillRect(xx - 4, 0, 8, 512);
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 4;
    return tex;
  }

  // Subtle dappled sage-limestone surface texture
  function makeStoneTexture(baseHex) {
    var c = document.createElement('canvas'); c.width = 512; c.height = 512;
    var g = c.getContext('2d');
    g.fillStyle = baseHex; g.fillRect(0, 0, 512, 512);
    for (var i = 0; i < 700; i++) {
      var a = Math.sin(i * 12.9898) * 43758.5; a -= Math.floor(a);
      var b = Math.sin(i * 78.233) * 43758.5; b -= Math.floor(b);
      var r = 8 + (i % 44);
      g.fillStyle = i % 2 ? 'rgba(218,230,220,0.032)' : 'rgba(42,56,48,0.038)';
      g.beginPath(); g.arc(a * 512, b * 512, r, 0, PI * 2); g.fill();
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(5, 5);
    return tex;
  }

  // Soft sunlit gradient backdrop texture giving warm architectural depth behind the cathedral arch
  function makeWallTexture() {
    var c = document.createElement('canvas'); c.width = 512; c.height = 512;
    var g = c.getContext('2d');
    var grad = g.createRadialGradient(210, 210, 20, 256, 260, 380);
    grad.addColorStop(0, '#9EB0A3');
    grad.addColorStop(0.55, '#7F9386');
    grad.addColorStop(1, '#5D7065');
    g.fillStyle = grad; g.fillRect(0, 0, 512, 512);
    for (var i = 0; i < 550; i++) {
      var a = Math.sin(i * 19.31) * 43758.5; a -= Math.floor(a);
      var b = Math.sin(i * 61.17) * 43758.5; b -= Math.floor(b);
      g.fillStyle = i % 2 ? 'rgba(225,235,222,0.025)' : 'rgba(35,48,40,0.028)';
      g.beginPath(); g.arc(a * 512, b * 512, 10 + (i % 38), 0, PI * 2); g.fill();
    }
    return new THREE.CanvasTexture(c);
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
    var u = (i - (N - 1) / 2) / ((N - 1) / 2);
    return 0.5 + 0.5 * Math.cos(u * PI * 0.92);
  }

  // Materials — deep rich heirloom tones calibrated for ACES exposure 0.78
  var stoneMat = new THREE.MeshStandardMaterial({ color: K.lin(0x889B8E), map: makeStoneTexture('#8C9F92'), roughness: 0.92, envMapIntensity: 0.22 });
  var wallMat = new THREE.MeshStandardMaterial({ color: K.lin(0x95A89B), map: makeWallTexture(), roughness: 0.96, envMapIntensity: 0.14 });
  var nicheMat = new THREE.MeshStandardMaterial({ color: K.lin(0x708377), roughness: 0.95, envMapIntensity: 0.14 });
  var coasterMat = new THREE.MeshStandardMaterial({ color: K.lin(0x5E7065), roughness: 0.88, envMapIntensity: 0.18 });
  var walnut = new THREE.MeshPhysicalMaterial({ color: K.lin(0x362014), roughness: 0.36, clearcoat: 0.48, clearcoatRoughness: 0.20, envMapIntensity: 0.52 });
  var walnutDark = new THREE.MeshPhysicalMaterial({ color: K.lin(0x23140B), roughness: 0.46, clearcoat: 0.32, clearcoatRoughness: 0.26, envMapIntensity: 0.40 });
  var traySlate = new THREE.MeshStandardMaterial({ color: K.lin(0x1E2628), roughness: 0.62, metalness: 0.30, envMapIntensity: 0.52 });
  var brass = new THREE.MeshStandardMaterial({ color: K.lin(0xD49844), metalness: 0.96, roughness: 0.22, envMapIntensity: 1.25 });
  var brassSoft = new THREE.MeshStandardMaterial({ color: K.lin(0xAE7430), metalness: 0.92, roughness: 0.32, envMapIntensity: 1.05 });
  var roseGoldDrum = new THREE.MeshStandardMaterial({ color: K.lin(0xE0AE76), map: makeDrumTexture(), metalness: 0.94, roughness: 0.24, envMapIntensity: 1.32 });
  var steelBlue = new THREE.MeshStandardMaterial({ color: K.lin(0x5E7287), metalness: 0.94, roughness: 0.24, envMapIntensity: 1.32 });
  var porcelain = new THREE.MeshPhysicalMaterial({ color: K.lin(0xDBD2C4), roughness: 0.36, clearcoat: 0.52, clearcoatRoughness: 0.16, envMapIntensity: 0.50 });

  // Muted sage-limestone tabletop & architectural sunlit back wall
  var table = K.mesh(new THREE.PlaneGeometry(60, 60), stoneMat, 0, 0, 0);
  table.rotation.x = -PI / 2; table.castShadow = false;
  var backWall = K.mesh(new THREE.PlaneGeometry(46, 36), wallMat, 0, 12, -6.4);
  backWall.castShadow = false;

  // Carved subtle recessed arch molding behind the music box so Frame 0 feels museum-composed
  var archOuter = new THREE.Shape();
  archOuter.moveTo(-2.72, 0.0); archOuter.lineTo(2.72, 0.0); archOuter.lineTo(2.72, 4.15);
  archOuter.absarc(0, 4.15, 2.72, 0, PI, false); archOuter.closePath();
  var archHole = new THREE.Path();
  archHole.moveTo(-2.46, 0.0); archHole.lineTo(2.46, 0.0); archHole.lineTo(2.46, 4.15);
  archHole.absarc(0, 4.15, 2.46, 0, PI, false); archHole.closePath();
  archOuter.holes.push(archHole);
  var archFrameGeo = new THREE.ExtrudeGeometry(archOuter, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 });
  var archFrame = K.mesh(archFrameGeo, nicheMat, 0, 0.0, -6.38);
  archFrame.castShadow = false; archFrame.receiveShadow = true;

  // Delicate continuous brass hairline arch inlay tracing both legs and crown inside the stone niche
  var brassArchPts = [
    new THREE.Vector3(-2.46, 0.0, -6.12),
    new THREE.Vector3(-2.46, 2.0, -6.12),
    new THREE.Vector3(-2.46, 4.15, -6.12)
  ];
  for (var ai = 1; ai < 48; ai++) {
    var ang = PI - (ai / 48) * PI;
    brassArchPts.push(new THREE.Vector3(2.46 * Math.cos(ang), 4.15 + 2.46 * Math.sin(ang), -6.12));
  }
  brassArchPts.push(new THREE.Vector3(2.46, 4.15, -6.12));
  brassArchPts.push(new THREE.Vector3(2.46, 2.0, -6.12));
  brassArchPts.push(new THREE.Vector3(2.46, 0.0, -6.12));
  var archLineGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(brassArchPts, false, 'catmullrom', 0.08), 80, 0.020, 8, false);
  var archLine = K.mesh(archLineGeo, brassSoft, 0, 0, 0, true);

  // Subtle stepped stone coaster pad grounding the cabinet with crisp margins
  var coasterGeo = new THREE.ExtrudeGeometry(roundedRectShape(5.84, 3.88, 0.40), {
    depth: 0.06, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2
  });
  coasterGeo.rotateX(-PI / 2);
  var coaster = K.mesh(coasterGeo, coasterMat, 0, -0.02, 0);
  coaster.castShadow = false;

  // Thin brass inlay edge framing the stone coaster pad
  var coasterRimGeo = new THREE.ExtrudeGeometry(roundedRectShape(5.92, 3.96, 0.42), { depth: 0.015, bevelEnabled: false });
  coasterRimGeo.rotateX(-PI / 2);
  K.mesh(coasterRimGeo, brassSoft, 0, 0.002, 0, true);

  // --- Walnut Music Box Cabinet (feet: 0.06..0.22, body: 0.22..0.90) ---
  var footGeo = new THREE.LatheGeometry([
    [0.01, 0.06], [0.22, 0.06], [0.24, 0.09], [0.19, 0.16], [0.16, 0.23], [0.01, 0.23]
  ].map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 28);
  [[-2.42, -1.42], [2.42, -1.42], [-2.42, 1.42], [2.42, 1.42]].forEach(function (p) {
    K.mesh(footGeo, brassSoft, p[0], 0, p[1]);
  });

  var plinthGeo = new THREE.ExtrudeGeometry(roundedRectShape(5.32, 3.36, 0.24), {
    depth: 0.56, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.07, bevelSegments: 3
  });
  plinthGeo.rotateX(-PI / 2);
  K.mesh(plinthGeo, walnut, 0, 0.29, 0); // bottom 0.22, top 0.92

  // Waist brass inlay molding + minimal geometric diamond brass escutcheon on front face (no text!)
  var waistGeo = new THREE.ExtrudeGeometry(roundedRectShape(5.48, 3.52, 0.28), {
    depth: 0.036, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2
  });
  waistGeo.rotateX(-PI / 2);
  K.mesh(waistGeo, brassSoft, 0, 0.56, 0);

  var plateGeo = new THREE.ExtrudeGeometry(roundedRectShape(0.84, 0.24, 0.05), { depth: 0.02, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 1 });
  K.mesh(plateGeo, brassSoft, 0, 0.58, 1.74);
  var diamondShape = new THREE.Shape();
  diamondShape.moveTo(0, 0.065); diamondShape.lineTo(0.065, 0); diamondShape.lineTo(0, -0.065); diamondShape.lineTo(-0.065, 0); diamondShape.closePath();
  K.mesh(new THREE.ExtrudeGeometry(diamondShape, { depth: 0.015, bevelEnabled: false }), walnutDark, 0, 0.58, 1.762, true);

  // Top dark recessed tray bezel & bed plate (top surface = 0.97)
  var rimGeo = new THREE.ExtrudeGeometry(roundedRectShape(4.98, 3.04, 0.16), {
    depth: 0.04, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2
  });
  rimGeo.rotateX(-PI / 2);
  K.mesh(rimGeo, brass, 0, 0.915, 0);

  var trayGeo = new THREE.ExtrudeGeometry(roundedRectShape(4.84, 2.90, 0.12), { depth: 0.05, bevelEnabled: false });
  trayGeo.rotateX(-PI / 2);
  var trayMesh = K.mesh(trayGeo, traySlate, 0, 0.92, 0);
  trayMesh.castShadow = false; trayMesh.receiveShadow = true;

  // --- Shared coordinate layout for Comb, Cylinder & Chime Bars ---
  var SPAN = 3.57, PITCH = SPAN / (N - 1);
  function barX(i) { return (i - (N - 1) / 2) * PITCH; }

  var Y_C = 1.50, Z_C = -0.08, R_C = 0.53, ALPHA = 0.24; // raised contact angle so pins & tines clearly show!
  var PIN_LEN = 0.098, TINE_R = R_C + 0.040;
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
  var pillarShape = new THREE.Shape();
  pillarShape.moveTo(-0.28, 0); pillarShape.lineTo(0.28, 0);
  pillarShape.lineTo(0.18, 0.55); pillarShape.absarc(0, 0.55, 0.18, 0, PI, false);
  pillarShape.lineTo(-0.28, 0);
  var pillarGeo = new THREE.ExtrudeGeometry(pillarShape, { depth: 0.13, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.018, bevelSegments: 2 });
  pillarGeo.rotateY(PI / 2);
  K.mesh(pillarGeo, brassSoft, -2.18, 0.95, Z_C);
  K.mesh(pillarGeo, brassSoft, 2.05, 0.95, Z_C);

  // --- Rotating Rose-Gold Pin Cylinder + Spoked Clockwork Gear + 36 Exact Pins ---
  var drumGroup = new THREE.Group();
  drumGroup.position.set(0, Y_C, Z_C);
  K.scene.add(drumGroup);

  var cylGeo = new THREE.CylinderGeometry(R_C, R_C, 3.92, 64, 1);
  cylGeo.rotateZ(PI / 2);
  var cylMesh = new THREE.Mesh(cylGeo, roseGoldDrum);
  cylMesh.castShadow = cylMesh.receiveShadow = true;
  drumGroup.add(cylMesh);

  var flangeGeo = new THREE.CylinderGeometry(R_C + 0.045, R_C + 0.045, 0.09, 56);
  flangeGeo.rotateZ(PI / 2);
  [-1.99, 1.99].forEach(function (fx) {
    var fl = new THREE.Mesh(flangeGeo, brass);
    fl.position.x = fx; fl.castShadow = fl.receiveShadow = true;
    drumGroup.add(fl);
  });

  var axleGeo = new THREE.CylinderGeometry(0.085, 0.085, 4.72, 24);
  axleGeo.rotateZ(PI / 2);
  drumGroup.add(new THREE.Mesh(axleGeo, steelBlue));

  function makeGearGeo(outerR, innerR, teeth, thick, spokes) {
    var s = new THREE.Shape(), total = teeth * 2;
    for (var k = 0; k < total; k++) {
      var a0 = (k / total) * PI * 2, a1 = ((k + 0.55) / total) * PI * 2;
      var rr = k % 2 === 0 ? outerR : innerR;
      if (k === 0) s.moveTo(rr * Math.cos(a0), rr * Math.sin(a0));
      else s.lineTo(rr * Math.cos(a0), rr * Math.sin(a0));
      s.lineTo(rr * Math.cos(a1), rr * Math.sin(a1));
    }
    s.closePath();
    if (spokes) {
      for (var h = 0; h < spokes; h++) {
        var ah0 = (h / spokes) * PI * 2 + 0.18, ah1 = ((h + 1) / spokes) * PI * 2 - 0.18;
        var hole = new THREE.Path();
        hole.moveTo(0.19 * Math.cos(ah0), 0.19 * Math.sin(ah0));
        hole.lineTo(0.36 * Math.cos(ah0), 0.36 * Math.sin(ah0));
        hole.absarc(0, 0, 0.36, ah0, ah1, false);
        hole.lineTo(0.19 * Math.cos(ah1), 0.19 * Math.sin(ah1));
        hole.absarc(0, 0, 0.19, ah1, ah0, true);
        s.holes.push(hole);
      }
    }
    var g = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 1 });
    g.center();
    g.rotateY(PI / 2);
    return g;
  }
  var mainGear = new THREE.Mesh(makeGearGeo(0.50, 0.43, 24, 0.075, 5), brass);
  mainGear.position.x = -2.28; mainGear.castShadow = mainGear.receiveShadow = true;
  drumGroup.add(mainGear);
  var gearHub = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.13, 24), brassSoft);
  gearHub.rotation.z = PI / 2; gearHub.position.x = -2.28; drumGroup.add(gearHub);

  var rightStar = new THREE.Mesh(makeGearGeo(0.32, 0.25, 12, 0.06, 0), brass);
  rightStar.position.x = 2.28; rightStar.castShadow = rightStar.receiveShadow = true;
  drumGroup.add(rightStar);
  var pinKnob = new THREE.Mesh(new THREE.SphereGeometry(0.10, 20, 14), brass);
  pinKnob.position.set(2.38, 0, 0); drumGroup.add(pinKnob);

  // 36 Exact-synced Drum Pins (2 per column)
  var pinGeo = new THREE.CylinderGeometry(0.018, 0.030, PIN_LEN, 10);
  pinGeo.translate(0, PIN_LEN / 2 - 0.008, 0);
  var pinMesh = new THREE.InstancedMesh(pinGeo, brass, N * 2);
  pinMesh.castShadow = true;
  var dummy = new THREE.Object3D(), upVec = new THREE.Vector3(0, 1, 0), normVec = new THREE.Vector3();
  var pinIdx = 0;
  for (i = 0; i < N; i++) {
    [tUp[i], tDn[i]].forEach(function (tHit) {
      var phi = ALPHA + W * tHit;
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

  // --- Sculpted Stepped Diagonal Comb Bridge (refined low profile so steel tines gleam!) ---
  function tineLen(i) { return 0.72 - 0.26 * (i / (N - 1)); }
  var zAncL = Z_TIP + tineLen(0), zAncR = Z_TIP + tineLen(N - 1);

  // Sleek tapered brass-and-walnut comb bridge beam with thin horizontal trim
  var bridgeShape = new THREE.Shape();
  bridgeShape.moveTo(-1.98, zAncL - 0.04);
  bridgeShape.lineTo(1.98, zAncR - 0.04);
  bridgeShape.lineTo(1.98, zAncR + 0.20);
  bridgeShape.lineTo(-1.98, zAncL + 0.20);
  bridgeShape.closePath();

  var combPedGeo = new THREE.ExtrudeGeometry(bridgeShape, { depth: 0.44, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2 });
  combPedGeo.rotateX(PI / 2);
  K.mesh(combPedGeo, walnutDark, 0, Y_TIP - 0.19, 0); // lower foot seated inside tray at ~0.98

  // Sculpted brass spacer bar right under the tines (adds warm metallic contrast instead of plain brown wall!)
  var combBrassBody = new THREE.ExtrudeGeometry(bridgeShape, { depth: 0.18, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2 });
  combBrassBody.rotateX(PI / 2);
  K.mesh(combBrassBody, brassSoft, 0, Y_TIP - 0.015, 0);

  // Slanted bright brass top clamp strap sitting solidly on the diagonal comb block
  var strapGeo = new THREE.ExtrudeGeometry(bridgeShape, { depth: 0.042, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 1 });
  strapGeo.rotateX(PI / 2);
  K.mesh(strapGeo, brass, 0, Y_TIP + 0.068, 0);

  var screwGeo = new THREE.CylinderGeometry(0.052, 0.052, 0.036, 18);
  var screws = new THREE.InstancedMesh(screwGeo, brassSoft, 4);
  for (var sIdx = 0; sIdx < 4; sIdx++) {
    var su = sIdx / 3, sx = -1.66 + su * 3.32;
    var sz = (zAncL * (1 - su) + zAncR * su) + 0.08;
    dummy.position.set(sx, Y_TIP + 0.086, sz); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
    screws.setMatrixAt(sIdx, dummy.matrix);
  }
  screws.instanceMatrix.needsUpdate = true; K.scene.add(screws);

  // 18 individually pivoting blued-steel tines reaching right to Z_TIP
  var tines = [];
  for (i = 0; i < N; i++) {
    var L = tineLen(i);
    var tShape = roundedRectShape(0.142, 0.038, 0.012);
    var tGeo = new THREE.ExtrudeGeometry(tShape, { depth: L + 0.06, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.005, bevelSegments: 1 });
    tGeo.translate(0, 0, -L - 0.012);
    var piv = new THREE.Group();
    piv.position.set(barX(i), Y_TIP, Z_TIP + L);
    var tm = new THREE.Mesh(tGeo, steelBlue);
    tm.castShadow = tm.receiveShadow = true;
    piv.add(tm);
    K.scene.add(piv);
    tines.push(piv);
  }

  // --- Back Resonator Rail & 18 Alabaster Sleeves + Rising Cloisonne-Enamel Chime Bars ---
  var Z_BAR = -1.04, Y_RAIL = 1.12, H_SLEEVE = 1.00;
  var railGeo = new THREE.ExtrudeGeometry(roundedRectShape(4.24, 0.56, 0.10), {
    depth: 0.16, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2
  });
  railGeo.rotateX(-PI / 2);
  K.mesh(railGeo, walnutDark, 0, 0.98, Z_BAR);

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

  // Rich museum cloisonne-enamel palette (deep, luminous, zero toy-pastel washout!)
  var stops = [0x152B6E, 0x104B85, 0x0B6C7D, 0x166F52, 0x5C7824, 0xA87C14, 0xB85118, 0xA02D22, 0x761A40].map(K.lin);
  function tone(u) {
    var x = u * (stops.length - 1), j = Math.min(stops.length - 2, Math.floor(x));
    return stops[j].clone().lerp(stops[j + 1], x - j);
  }

  var BAR_LEN = 3.90, barShape = roundedRectShape(0.144, 0.214, 0.036);
  var barGeo = new THREE.ExtrudeGeometry(barShape, { depth: BAR_LEN, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.012, bevelSegments: 2 });
  barGeo.rotateX(-PI / 2);

  var capGeo = new THREE.ExtrudeGeometry(roundedRectShape(0.156, 0.228, 0.038), { depth: 0.055, bevelEnabled: true, bevelThickness: 0.016, bevelSize: 0.012, bevelSegments: 2 });
  capGeo.rotateX(-PI / 2);
  var caps = new THREE.InstancedMesh(capGeo, brass, N);
  caps.castShadow = caps.receiveShadow = true;
  K.scene.add(caps);

  var slitGeo = new THREE.BoxGeometry(0.064, 0.76, 0.024);
  var slitMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.28, metalness: 0.08, envMapIntensity: 0.35 });
  var slits = new THREE.InstancedMesh(slitGeo, slitMat, N);
  K.scene.add(slits);

  // Soft warm-tinted pearl ripple ring right at the brass collar on pluck (no muddy dark ovals)
  var ringGeo = new THREE.RingGeometry(0.13, 0.195, 32);
  ringGeo.rotateX(-PI / 2);
  var pearlColor = K.lin(0xFFF3D4);

  var bars = [], ivoryTint = K.lin(0xC2B8AA), tmpCol = new THREE.Color();
  for (i = 0; i < N; i++) {
    var col = tone(i / (N - 1));
    var mat = new THREE.MeshPhysicalMaterial({
      color: col, roughness: 0.20, metalness: 0.08,
      clearcoat: 1.0, clearcoatRoughness: 0.08, envMapIntensity: 0.62,
      emissive: col, emissiveIntensity: 0.0
    });
    var mesh = K.mesh(barGeo, mat, barX(i), Y_RAIL - 1.5, Z_BAR);
    var ringCol = col.clone().lerp(pearlColor, 0.58);
    var rMat = new THREE.MeshBasicMaterial({ color: ringCol, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
    var rMesh = new THREE.Mesh(ringGeo, rMat);
    rMesh.position.set(barX(i), Y_RAIL + 0.08 + H_SLEEVE, Z_BAR);
    K.scene.add(rMesh);
    bars.push({
      mesh: mesh, mat: mat, col: col, ring: rMesh,
      maxRise: 1.05 + 2.65 * archProfile(i)
    });
  }

  // --- Soft Architectural Lighting with Clean Penumbra Jitter ---
  var key = new THREE.DirectionalLight(0xFFF0D4, 2.35);
  var rim = new THREE.DirectionalLight(0xB8D8E4, 0.68);
  var hemi = new THREE.HemisphereLight(0xDCE8E0, 0x7A6D5E, 0.54);
  rim.position.set(6, 6, -5);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0012; key.shadow.normalBias = 0.025;
  var sc = key.shadow.camera; sc.left = -5.2; sc.right = 5.2; sc.top = 7.2; sc.bottom = -2.4; sc.near = 2; sc.far = 28;
  K.scene.add(key, rim, hemi);

  function smooth01(x) { var c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); }
  function easeOutCubic(x) { var c = 1 - Math.max(0, Math.min(1, x)); return 1 - c * c * c; }

  K.pose = function (t, a, b) {
    // Gentle Halton shadow softness without separating shadows into stepped copies
    key.position.set(-5.6 + a * 0.85, 8.6 + b * 0.85, 7.6);

    // Balanced 3/4 view showing steel comb teeth + pins + full coaster margins on both sides
    var w = W * t;
    K.camera.position.set(-0.1 + 0.50 * Math.sin(w), 11.2 + 0.24 * Math.cos(w), 25.0);
    K.camera.lookAt(0.06, 2.25, -0.35);

    drumGroup.rotation.x = w;

    var sleeveTopY = Y_RAIL + 0.04 + H_SLEEVE; // 2.16

    for (var i = 0; i < N; i++) {
      var bar = bars[i], uUp = K.mod(t - tUp[i], DUR), uDn = K.mod(t - tDn[i], DUR);
      var spanUp = tDn[i] - tUp[i];

      var s = uUp < spanUp ? easeOutCubic(uUp / RISE) : 1 - smooth01((uUp - spanUp) / FALL);
      var breath = s * 0.055 * Math.sin(w * 2 + i * 0.42);
      var ext = 0.10 + (bar.maxRise - 0.10) * s + breath;
      var topY = sleeveTopY + ext;
      var visibleLen = Math.max(0.14, ext + 0.12);
      bar.mesh.scale.set(1, visibleLen / BAR_LEN, 1);
      bar.mesh.position.y = sleeveTopY - 0.10;

      dummy.position.set(barX(i), topY + 0.012, Z_BAR);
      dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
      caps.setMatrixAt(i, dummy.matrix);

      dummy.position.set(barX(i), Y_RAIL + 0.54, Z_BAR + 0.144);
      dummy.scale.set(1, 0.20 + 0.80 * s, 1); dummy.updateMatrix();
      slits.setMatrixAt(i, dummy.matrix);
      tmpCol.copy(ivoryTint).lerp(bar.col, 0.18 + 0.82 * s);
      slits.setColorAt(i, tmpCol);

      var rx = 0, pulse = 0;
      [uUp, uDn].forEach(function (u) {
        var until = DUR - u;
        if (until <= CATCH) {
          rx -= 0.095 * smooth01((CATCH - until) / CATCH);
        } else if (u < 0.72) {
          var snap = smooth01(u / 0.018);
          rx += (1 - snap) * -0.095 + snap * 0.075 * Math.exp(-u * 9.5) * Math.cos(u * 44);
          pulse = Math.max(pulse, Math.exp(-u * 2.5));
        }
      });
      tines[i].rotation.x = rx;

      tmpCol.copy(ivoryTint).lerp(bar.col, 0.20 + 0.80 * s);
      bar.mat.color.copy(tmpCol);
      bar.mat.emissiveIntensity = 0.03 * s + 0.36 * pulse;

      var ringU = Math.min(uUp, uDn);
      if (ringU < 0.78) {
        var g = ringU / 0.78, rScale = 1.0 + 1.05 * (1 - (1 - g) * (1 - g));
        bar.ring.visible = true;
        bar.ring.position.y = sleeveTopY + 0.055;
        bar.ring.scale.set(rScale, 1, rScale);
        bar.ring.material.opacity = 0.42 * Math.pow(1 - g, 1.9);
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
