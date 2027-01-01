/** Thirty-seven beveled hexagonal lacquer pins with ceramic caps and champagne-brass collars rise in a golden spiral wave from a sunlit porcelain honeycomb plinth into a tall sculpted tower, then glide softly back flush. Voice: kalimba. */
(function () {
  'use strict';
  var DUR = 9.6, PI = Math.PI;
  var K = LoopKit({ duration: DUR, sub: 12, fov: 26, glowFrom: 0.94, glow: 0.28, vignette: 0.28, exposure: 0.78 });

  // Warm sunlit gallery softboxes: bright morning window left, cool sky bounce right, gentle warm floor
  K.room(0xBCA894, [
    [-7, 8, 7, 6.5, 6.5, 3.8, 3.45, 3.0],
    [8, 4, 5, 3.8, 8, 2.0, 2.2, 2.55],
    [0, -9, 3, 10, 4, 1.05, 0.88, 0.74],
    [1, 9, -4, 8, 4.5, 1.55, 1.48, 1.42],
    [-1, 2, 10, 5, 5, 1.25, 1.18, 1.10]
  ]);

  // Warm sunlit gallery cyclorama: muted clay-apricot ceiling sweeping down to warm sunlit cream-parchment behind the sculpture, with gentle diagonal window-light shafts
  var bgMat = new THREE.ShaderMaterial({
    depthWrite: false,
    uniforms: {
      topCol: { value: K.lin(0xAE9280) },
      midCol: { value: K.lin(0xCFAF96) },
      botCol: { value: K.lin(0xDFC7AF) }
    },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: [
      'varying vec3 vW;',
      'uniform vec3 topCol, midCol, botCol;',
      'void main(){',
      '  float h = clamp((vW.y + 8.0) / 26.0, 0.0, 1.0);',
      '  vec3 c = h < 0.42 ? mix(botCol, midCol, smoothstep(0.0, 0.42, h)) : mix(midCol, topCol, smoothstep(0.42, 1.0, h));',
      '  // Subtle diagonal sunlit window rays across the warm plaster back wall',
      '  float diag = vW.x * 0.55 + vW.y * 0.42;',
      '  float beam = 0.045 * smoothstep(-0.2, 0.6, sin(diag * 0.42 + 0.9)) * smoothstep(-4.0, 12.0, vW.y);',
      '  float sun = length((vW.xy - vec2(-8.0, 7.5)) * vec2(0.065, 0.075));',
      '  c += vec3(0.24, 0.17, 0.10) * exp(-sun * sun * 1.45) + vec3(0.14, 0.10, 0.06) * beam;',
      '  float halo = length((vW.xy - vec2(-2.2, 1.8)) * vec2(0.095, 0.11));',
      '  c += vec3(0.06, 0.045, 0.03) * exp(-halo * halo * 1.9);',
      '  gl_FragColor = vec4(c, 1.0);',
      '}'
    ].join('\n')
  });
  var backdrop = new THREE.Mesh(new THREE.PlaneGeometry(100, 82), bgMat);
  backdrop.position.set(-12, 2.5, -24);
  backdrop.rotation.y = 0.44;
  K.scene.add(backdrop);
  K.scene.background = K.lin(0xB89882);
  K.scene.fog = new THREE.Fog(K.lin(0xB89882), 32, 66);

  function hash(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  function makeStoneTex(baseHex, veinDark, veinLight, roughBase) {
    var sz = 512, cCol = document.createElement('canvas'), cRgh = document.createElement('canvas');
    cCol.width = cCol.height = cRgh.width = cRgh.height = sz;
    var g = cCol.getContext('2d'), r = cRgh.getContext('2d');
    g.fillStyle = baseHex; g.fillRect(0, 0, sz, sz);
    r.fillStyle = roughBase; r.fillRect(0, 0, sz, sz);
    for (var i = 0; i < 42; i++) {
      var y = hash(i * 4.3) * sz, h = 4 + hash(i * 7.1) * 20;
      g.fillStyle = hash(i * 11.9) > 0.45 ? veinDark : veinLight;
      g.fillRect(0, y, sz, h);
    }
    for (var j = 0; j < 2600; j++) {
      var px = hash(j * 1.9 + 5) * sz, py = hash(j * 2.7 + 19) * sz, s = 0.7 + hash(j * 5.3) * 1.8;
      g.fillStyle = hash(j * 8.1) > 0.5 ? 'rgba(130,108,88,0.06)' : 'rgba(252,246,238,0.06)';
      g.fillRect(px, py, s, s);
      r.fillStyle = hash(j * 6.7) > 0.5 ? 'rgba(225,225,225,0.12)' : 'rgba(165,165,165,0.12)';
      r.fillRect(px, py, s, s);
    }
    var col = new THREE.CanvasTexture(cCol); col.wrapS = col.wrapT = THREE.RepeatWrapping; col.encoding = THREE.sRGBEncoding; col.repeat.set(0.18, 0.18);
    var rgh = new THREE.CanvasTexture(cRgh); rgh.wrapS = rgh.wrapT = THREE.RepeatWrapping; rgh.repeat.set(0.18, 0.18);
    return { col: col, rgh: rgh };
  }

  function makeWoodTex() {
    var sz = 512, c = document.createElement('canvas'); c.width = c.height = sz;
    var g = c.getContext('2d');
    g.fillStyle = '#9E7852'; g.fillRect(0, 0, sz, sz);
    for (var i = 0; i < 110; i++) {
      var y = i * sz / 110, w = 1.8 + hash(i * 3.7) * 4.5;
      g.fillStyle = hash(i * 9.1) > 0.45 ? 'rgba(98,66,38,0.18)' : 'rgba(188,150,112,0.13)';
      g.fillRect(0, y, sz, w);
    }
    var tex = new THREE.CanvasTexture(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.encoding = THREE.sRGBEncoding; tex.repeat.set(0.28, 0.28);
    return tex;
  }

  function hexPath(radius, rot) {
    var s = new THREE.Shape(), a0 = rot || 0;
    for (var k = 0; k < 6; k++) {
      var a = a0 + k * PI / 3;
      if (k === 0) s.moveTo(Math.cos(a) * radius, Math.sin(a) * radius);
      else s.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
    }
    s.closePath();
    return s;
  }

  function hexHolePath(radius, rot) {
    var p = new THREE.Path(), a0 = rot || 0;
    for (var k = 0; k < 6; k++) {
      var a = a0 - k * PI / 3;
      if (k === 0) p.moveTo(Math.cos(a) * radius, Math.sin(a) * radius);
      else p.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
    }
    p.closePath();
    return p;
  }

  function roundedHexShape(radius, bevelR, rot) {
    var s = new THREE.Shape(), pts = [], a0 = rot || 0, k;
    for (k = 0; k < 6; k++) {
      var a = a0 + k * PI / 3;
      pts.push([Math.cos(a) * radius, Math.sin(a) * radius]);
    }
    for (k = 0; k < 6; k++) {
      var prev = pts[(k + 5) % 6], cur = pts[k], next = pts[(k + 1) % 6];
      var v1x = prev[0] - cur[0], v1y = prev[1] - cur[1], l1 = Math.hypot(v1x, v1y);
      var v2x = next[0] - cur[0], v2y = next[1] - cur[1], l2 = Math.hypot(v2x, v2y);
      var p1x = cur[0] + v1x / l1 * bevelR, p1y = cur[1] + v1y / l1 * bevelR;
      var p2x = cur[0] + v2x / l2 * bevelR, p2y = cur[1] + v2y / l2 * bevelR;
      if (k === 0) s.moveTo(p1x, p1y); else s.lineTo(p1x, p1y);
      s.quadraticCurveTo(cur[0], cur[1], p2x, p2y);
    }
    s.closePath();
    return s;
  }

  var stone = makeStoneTex('#DED3C4', 'rgba(156,138,118,0.07)', 'rgba(246,238,226,0.07)', '#BCBCBC');
  var floorTex = makeStoneTex('#CEB29B', 'rgba(144,116,94,0.06)', 'rgba(235,214,194,0.05)', '#D6D6D6');
  floorTex.col.repeat.set(0.08, 0.08); floorTex.rgh.repeat.set(0.08, 0.08);

  var porcelainMat = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, map: stone.col, roughnessMap: stone.rgh, roughness: 0.74, metalness: 0.0, envMapIntensity: 0.36 });
  var woodMat = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, map: makeWoodTex(), roughness: 0.58, metalness: 0.0, envMapIntensity: 0.35 });
  var brassMat = new THREE.MeshStandardMaterial({ color: K.lin(0xE0B363), metalness: 0.96, roughness: 0.22, envMapIntensity: 1.32 });
  var darkBrassMat = new THREE.MeshStandardMaterial({ color: K.lin(0x96703B), metalness: 0.92, roughness: 0.30, envMapIntensity: 1.0 });

  // Ground studio plane catching long golden shadows from the rising tower
  var floorMat = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, map: floorTex.col, roughnessMap: floorTex.rgh, roughness: 0.90, metalness: 0.0, envMapIntensity: 0.18 });
  var floor = K.mesh(new THREE.PlaneGeometry(90, 90), floorMat, 0, -0.78, 0);
  floor.rotation.x = -PI / 2;
  floor.castShadow = false;
  floor.receiveShadow = true;

  // Stepped hexagonal porcelain honeycomb plinth seated cleanly on the floor at y = -0.78
  var PITCH = 0.66;
  var deckGeo = new THREE.ExtrudeGeometry(roundedHexShape(2.96, 0.28, 0), { depth: 0.28, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.06, bevelSegments: 4 });
  deckGeo.rotateX(PI / 2);
  var deck = K.mesh(deckGeo, porcelainMat, 0, -0.05, 0);
  deck.castShadow = true; deck.receiveShadow = true;

  var trimGeo = new THREE.ExtrudeGeometry(roundedHexShape(3.04, 0.30, 0), { depth: 0.08, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.02, bevelSegments: 3 });
  trimGeo.rotateX(PI / 2);
  var trim = K.mesh(trimGeo, brassMat, 0, -0.36, 0);
  trim.castShadow = true; trim.receiveShadow = true;

  var baseGeo = new THREE.ExtrudeGeometry(roundedHexShape(3.16, 0.32, 0), { depth: 0.32, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.04, bevelSegments: 3 });
  baseGeo.rotateX(PI / 2);
  var base = K.mesh(baseGeo, woodMat, 0, -0.44, 0);
  base.castShadow = true; base.receiveShadow = true;

  // Deeper rich kiln-glazed ceramic palette so colors stay jewel-saturated under morning daylight
  var PALETTE = [0xA8231D, 0xC64E14, 0xCC7B0E, 0x267542, 0x0C665E, 0x0A4F70, 0x123980, 0x422670].map(K.lin);
  function sampleColor(u) {
    var x = Math.max(0, Math.min(1, u)) * (PALETTE.length - 1);
    var i = Math.min(PALETTE.length - 2, Math.floor(x));
    return PALETTE[i].clone().lerp(PALETTE[i + 1], x - i);
  }

  // Generate 37 hexagonal cells in axial coords (q, r) with radius 3, sorted in an outward spiral
  var cells = [];
  for (var q = -3; q <= 3; q++) {
    for (var r = -3; r <= 3; r++) {
      if (Math.abs(q + r) <= 3) {
        var ring = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));
        var cx = PITCH * (q + r * 0.5);
        var cz = PITCH * (r * Math.sqrt(3) / 2);
        var ang = Math.atan2(cz, cx);
        var normAng = (ang + PI * 1.5) % (2 * PI);
        cells.push({ q: q, r: r, ring: ring, x: cx, z: cz, ang: ang, normAng: normAng });
      }
    }
  }
  cells.sort(function (a, b) {
    if (a.ring !== b.ring) return a.ring - b.ring;
    return a.normAng - b.normAng;
  });

  // Shared geometries for the 37 pins (pointy-top hex aligned with deck spacing)
  var HEX_ROT = PI / 6;
  var collarShape = hexPath(0.328, HEX_ROT);
  collarShape.holes.push(hexHolePath(0.268, HEX_ROT));
  var collarGeo = new THREE.ExtrudeGeometry(collarShape, { depth: 0.055, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2 });
  collarGeo.rotateX(-PI / 2);

  var shaftShape = roundedHexShape(0.256, 0.042, HEX_ROT);
  var shaftGeo = new THREE.ExtrudeGeometry(shaftShape, { depth: 1.0, bevelEnabled: false, curveSegments: 4 });
  shaftGeo.rotateX(-PI / 2);

  // Crisp glistening brass waist band slightly wider than cap bevel so it reads cleanly under every crown
  var bandShape = roundedHexShape(0.268, 0.044, HEX_ROT);
  var bandGeo = new THREE.ExtrudeGeometry(bandShape, { depth: 0.042, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.010, bevelSegments: 2, curveSegments: 4 });
  bandGeo.rotateX(-PI / 2);

  // Sculpted beveled glazed ceramic crown cap (tighter bevel so brass waist ring stays visible underneath)
  var capShape = roundedHexShape(0.254, 0.044, HEX_ROT);
  var capGeo = new THREE.ExtrudeGeometry(capShape, { depth: 0.068, bevelEnabled: true, bevelThickness: 0.028, bevelSize: 0.014, bevelSegments: 3, curveSegments: 4 });
  capGeo.rotateX(-PI / 2);

  // Smooth domed brass rivet Pearl atop every cap (no clipping/acne!)
  var studGeo = new THREE.SphereGeometry(0.062, 20, 12);

  // Contact ring expanding around each brass socket collar on launch & landing
  var haloShape = hexPath(0.388, HEX_ROT);
  haloShape.holes.push(hexHolePath(0.326, HEX_ROT));
  var haloGeo = new THREE.ShapeGeometry(haloShape);
  haloGeo.rotateX(-PI / 2);

  // F major pentatonic (no semitones anywhere -> zero clashes guaranteed)
  var SCALE = [53, 55, 57, 60, 62, 65, 67, 69, 72, 74, 77, 79, 81];
  var NOTE_ORDER = [
    0,
    2, 3, 4, 5, 4, 6,
    3, 4, 5, 6, 7, 6, 8, 7, 6, 5, 7, 8,
    5, 6, 7, 8, 9, 10, 9, 8, 10, 11, 12, 11, 10, 9, 8, 7, 8, 10
  ];

  var N = cells.length; // 37
  var REST_H = 0.08;
  var STEP = 0.098;
  var FIRST_UP = 0.16;
  var FIRST_DOWN = 5.45;
  var RISE_DUR = 0.56;
  var FALL_DUR = 0.54;

  var collarInst = new THREE.InstancedMesh(collarGeo, darkBrassMat, N);
  var bandInst = new THREE.InstancedMesh(bandGeo, brassMat, N);
  var studInst = new THREE.InstancedMesh(studGeo, brassMat, N);
  collarInst.castShadow = collarInst.receiveShadow = true;
  bandInst.castShadow = bandInst.receiveShadow = true;
  studInst.castShadow = studInst.receiveShadow = true;
  K.scene.add(collarInst, bandInst, studInst);

  var dummy = new THREE.Object3D();
  var pins = [], events = [];
  for (var i = 0; i < N; i++) {
    var cell = cells[i];
    var baseCol = sampleColor(0.02 + 0.94 * (cell.ring / 3) * 0.78 + 0.22 * (cell.normAng / (2 * PI)) * 0.42);
    // Rich glazed crown slightly deeper/warmer with zero chalky whitening
    var capCol = baseCol.clone().multiplyScalar(1.06);

    var radial = cell.ring / 3;
    var peakH = 3.45 - 2.02 * Math.pow(radial, 1.08) + 0.36 * Math.cos(3 * cell.ang) * (radial > 0 ? 0.85 : 0);
    if (cell.ring === 0) peakH = 3.85;

    var tUp = FIRST_UP + i * STEP;
    var tDown = FIRST_DOWN + (N - 1 - i) * STEP;
    var noteUp = SCALE[NOTE_ORDER[i]];
    var noteDown = SCALE[Math.max(0, NOTE_ORDER[i] - (i % 5 === 0 ? 1 : 0))];
    var pan = Math.max(-0.55, Math.min(0.55, +(cell.x / 3.8).toFixed(2)));
    var pwrUp = +(0.72 + 0.36 * (1 - radial * 0.5)).toFixed(2);
    var pwrDown = +(0.66 + 0.28 * (1 - radial * 0.5)).toFixed(2);

    events.push([+tUp.toFixed(4), noteUp, pwrUp, pan]);
    events.push([+tDown.toFixed(4), noteDown, pwrDown, pan]);

    dummy.position.set(cell.x, 0.002, cell.z);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    collarInst.setMatrixAt(i, dummy.matrix);

    // Normal-blended saturated contact ring clearly visible over sunlit porcelain
    var haloCol = baseCol.clone().lerp(K.lin(0xE8A838), 0.38);
    var haloMat = new THREE.MeshBasicMaterial({ color: haloCol, transparent: true, opacity: 0, depthWrite: false });
    var halo = new THREE.Mesh(haloGeo, haloMat);
    halo.position.set(cell.x, 0.073, cell.z);
    K.scene.add(halo);

    var shaftMat = new THREE.MeshPhysicalMaterial({ color: baseCol, roughness: 0.22, metalness: 0.04, clearcoat: 0.90, clearcoatRoughness: 0.07, envMapIntensity: 0.48, emissive: baseCol, emissiveIntensity: 0.01 });
    var shaft = K.mesh(shaftGeo, shaftMat, cell.x, 0, cell.z);
    shaft.castShadow = true; shaft.receiveShadow = true;

    var capMat = new THREE.MeshPhysicalMaterial({ color: capCol, roughness: 0.18, metalness: 0.02, clearcoat: 1.0, clearcoatRoughness: 0.05, envMapIntensity: 0.52, emissive: baseCol, emissiveIntensity: 0.02 });
    var cap = K.mesh(capGeo, capMat, cell.x, 0, cell.z);
    cap.castShadow = true; cap.receiveShadow = true;

    pins.push({
      x: cell.x, z: cell.z, ring: cell.ring, i: i,
      peakH: peakH, tUp: tUp, tDown: tDown,
      shaft: shaft, shaftMat: shaftMat, cap: cap, capMat: capMat,
      halo: halo, haloMat: haloMat
    });
  }
  collarInst.instanceMatrix.needsUpdate = true;

  var key = new THREE.DirectionalLight(0xFFF0DA, 2.25);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.018;
  var sc = key.shadow.camera;
  sc.left = -5.6; sc.right = 5.6; sc.top = 6.2; sc.bottom = -5.0; sc.near = 2; sc.far = 36;
  var hemi = new THREE.HemisphereLight(0xFFF6EA, 0xA88065, 0.42);
  var rim = new THREE.DirectionalLight(0xD8E4F5, 0.56);
  rim.position.set(6.5, 5.2, -7.5);
  K.scene.add(key, hemi, rim);

  // Smooth spring-lift launch curve (immediate visible pop at u = 0 so note & motion match exactly, gentle settle bounce at u = 1)
  function easeLaunch(u) {
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    var p = 1 - Math.pow(1 - u, 3.0);
    var bounce = Math.sin(u * PI * 2.0) * Math.exp(-u * 4.5) * 0.055;
    return Math.max(0, p + bounce);
  }

  // Calm ease-in-out descent landing cleanly at u = 1 with tiny cushion micro-bounce
  function easeLand(u) {
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2.4) / 2;
  }

  K.pose = function (t, a, b) {
    key.position.set(-7.5 + a * 1.9, 13.0 + b * 1.9, 9.2);

    // Slow gentle breathing orbit keeping the entire sculpture nicely framed away from the right-edge Shorts icons
    var w = 2 * PI * t / DUR;
    var az = 0.44 + 0.14 * Math.sin(w);
    var horizDist = 25.0;
    var camY = 12.6 + 0.42 * Math.cos(w);
    K.camera.position.set(Math.sin(az) * horizDist, camY, Math.cos(az) * horizDist);
    K.camera.lookAt(0.20, 0.90, -0.05);

    for (var k = 0; k < N; k++) {
      var p = pins[k];
      var uUp = K.mod(t - p.tUp, DUR);
      var uDown = K.mod(t - (p.tDown - FALL_DUR), DUR);
      var uLand = K.mod(t - p.tDown, DUR);

      var cycleDownStart = p.tDown - FALL_DUR;
      var f = 0;

      if (uUp < (cycleDownStart - p.tUp)) {
        f = uUp < RISE_DUR ? easeLaunch(uUp / RISE_DUR) : 1.0;
        if (uUp >= RISE_DUR) {
          var breath = Math.sin((t / DUR) * 2 * PI * 2 - p.ring * 0.65 - p.i * 0.14) * 0.018;
          f += breath * Math.min(1, (uUp - RISE_DUR) / 0.25);
        }
      } else if (uDown < FALL_DUR) {
        f = 1.0 - easeLand(uDown / FALL_DUR);
      } else {
        f = 0;
      }

      var bounceDown = (uLand < 0.26) ? Math.sin(uLand / 0.26 * PI) * Math.exp(-uLand * 9.0) * 0.045 : 0;
      var h = Math.max(REST_H, REST_H + f * (p.peakH - REST_H) + bounceDown);

      p.shaft.scale.set(1, h, 1);
      // bandGeo spans [-0.008, 0.050] -> seated right under cap bevel so gleaming brass waist shows cleanly
      dummy.position.set(p.x, h - 0.006, p.z);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      bandInst.setMatrixAt(k, dummy.matrix);

      // capGeo spans [-0.028, 0.096]; placed at h + 0.068 puts cap bottom at h + 0.040 (kissing band top) and top at h + 0.164
      p.cap.position.set(p.x, h + 0.068, p.z);

      // Domed brass pearl stud flattened slightly in Y and seated cleanly onto cap top
      dummy.position.set(p.x, h + 0.160, p.z);
      dummy.scale.set(1, 0.44, 1);
      dummy.updateMatrix();
      studInst.setMatrixAt(k, dummy.matrix);

      var pUp = Math.exp(-uUp * 3.8);
      var pDown = Math.exp(-uLand * 4.5);
      var hit = Math.max(pUp, pDown);
      var risenGlow = Math.max(0, Math.min(1, f));

      p.shaftMat.emissiveIntensity = 0.01 + 0.04 * risenGlow + 0.20 * hit;
      p.capMat.emissiveIntensity = 0.02 + 0.06 * risenGlow + 0.26 * hit;

      var haloAge = uUp < uLand ? uUp : uLand;
      var g = Math.min(1, haloAge / 0.65);
      var scHalo = 1.0 + 0.28 * (1 - (1 - g) * (1 - g));
      p.halo.scale.set(scHalo, 1, scHalo);
      p.haloMat.opacity = Math.max(0.76 * Math.pow(1 - g, 1.7), 0.18 * risenGlow);
    }
    bandInst.instanceMatrix.needsUpdate = true;
    studInst.instanceMatrix.needsUpdate = true;
  };

  K.start({ events: events });
})();
