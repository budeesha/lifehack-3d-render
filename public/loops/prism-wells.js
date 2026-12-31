/** Twenty beveled jewel-glass cubes glide down into an open alabaster-and-brass matrix slab, gleam together as a full mosaic, then release smoothly out the bottom and return. Voice: glass. */
(function () {
  'use strict';
  var DUR = 10.0, PI = Math.PI;
  var K = LoopKit({ duration: DUR, sub: 12, fov: 35, glowFrom: 0.9, glow: 0.42, vignette: 0.36, exposure: 0.88 });

  // Soft pearl-sky gallery room reflections (bright warm window left, cool skylight right, subtle warm floor bounce)
  K.room(0xB8C2D2, [
    [-7, 8, 7, 7, 7, 4.8, 4.6, 4.3],
    [8, 5, 6, 4.5, 9, 2.7, 3.0, 3.6],
    [0, -9, 2, 10, 4, 1.35, 1.25, 1.15],
    [0, 10, -4, 9, 5, 2.6, 2.7, 3.0],
    [-2, 1, 9, 5, 5, 1.9, 1.85, 1.8]
  ]);

  // Curved gallery cyclorama backdrop: crisp sunlit pearl-alabaster top fading softly to cool slate-blue bottom
  var bgMat = new THREE.ShaderMaterial({
    depthWrite: false,
    uniforms: {
      topCol: { value: new THREE.Color(0.76, 0.81, 0.88) },
      midCol: { value: new THREE.Color(0.64, 0.69, 0.78) },
      botCol: { value: new THREE.Color(0.45, 0.51, 0.62) },
      sunDir: { value: new THREE.Vector3(-0.38, 0.58, 0.72).normalize() }
    },
    vertexShader: 'varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: [
      'varying vec2 vUv; varying vec3 vW;',
      'uniform vec3 topCol, midCol, botCol;',
      'void main(){',
      '  float h = clamp((vW.y + 8.0) / 18.0, 0.0, 1.0);',
      '  vec3 c = h < 0.48 ? mix(botCol, midCol, smoothstep(0.0, 0.48, h)) : mix(midCol, topCol, smoothstep(0.48, 1.0, h));',
      '  float d = length((vW.xy - vec2(-2.2, 4.4)) * vec2(0.085, 0.11));',
      '  c += vec3(0.24, 0.21, 0.17) * exp(-d * d * 1.9);',
      '  float hGlow = length((vW.xy - vec2(0.2, 0.3)) * vec2(0.16, 0.18));',
      '  c += vec3(0.05, 0.06, 0.08) * exp(-hGlow * hGlow * 2.5);',
      '  gl_FragColor = vec4(c, 1.0);',
      '}'
    ].join('\n')
  });
  var backdrop = new THREE.Mesh(new THREE.PlaneGeometry(42, 46), bgMat);
  backdrop.position.set(0, 0.5, -7.2);
  backdrop.receiveShadow = false;
  backdrop.castShadow = false;
  K.scene.add(backdrop);

  // Subtle floor plane only used to tint the environment softly; placed behind bottom exit out of view
  K.scene.background = new THREE.Color(0.56, 0.61, 0.70);

  // Helper: rounded rectangle path (centered at cx, cy)
  function roundedRectPath(w, h, r, ccw) {
    var hw = w / 2, hh = h / 2, p = new THREE.Path();
    if (ccw) {
      p.moveTo(-hw + r, -hh);
      p.lineTo(hw - r, -hh);
      p.quadraticCurveTo(hw, -hh, hw, -hh + r);
      p.lineTo(hw, hh - r);
      p.quadraticCurveTo(hw, hh, hw - r, hh);
      p.lineTo(-hw + r, hh);
      p.quadraticCurveTo(-hw, hh, -hw, hh - r);
      p.lineTo(-hw, -hh + r);
      p.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
    } else {
      p.moveTo(-hw + r, -hh);
      p.quadraticCurveTo(-hw, -hh, -hw, -hh + r);
      p.lineTo(-hw, hh - r);
      p.quadraticCurveTo(-hw, hh, -hw + r, hh);
      p.lineTo(hw - r, hh);
      p.quadraticCurveTo(hw, hh, hw, hh - r);
      p.lineTo(hw, -hh + r);
      p.quadraticCurveTo(hw, -hh, hw - r, -hh);
      p.lineTo(-hw + r, -hh);
    }
    return p;
  }

  function roundedRectShape(w, h, r) {
    var s = new THREE.Shape(), hw = w / 2, hh = h / 2;
    s.moveTo(-hw + r, -hh);
    s.lineTo(hw - r, -hh);
    s.quadraticCurveTo(hw, -hh, hw, -hh + r);
    s.lineTo(hw, hh - r);
    s.quadraticCurveTo(hw, hh, hw - r, hh);
    s.lineTo(-hw + r, hh);
    s.quadraticCurveTo(-hw, hh, -hw, hh - r);
    s.lineTo(-hw, -hh + r);
    s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
    return s;
  }

  // Deterministic pseudo-random helper for procedural stone grain texture
  function hash(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  function makeStoneTextures() {
    var sz = 512, cCol = document.createElement('canvas'), cRough = document.createElement('canvas');
    cCol.width = cCol.height = cRough.width = cRough.height = sz;
    var gx = cCol.getContext('2d'), rx = cRough.getContext('2d');
    gx.fillStyle = '#EFE9E0'; gx.fillRect(0, 0, sz, sz);
    rx.fillStyle = '#B8B8B8'; rx.fillRect(0, 0, sz, sz);
    // Soft honed travertine mineral veins
    for (var i = 0; i < 42; i++) {
      var y = hash(i * 3.1) * sz, h = 2 + hash(i * 5.7) * 14, a = 0.025 + hash(i * 7.3) * 0.04;
      gx.fillStyle = hash(i * 11.2) > 0.45 ? 'rgba(182,168,150,' + a + ')' : 'rgba(255,252,247,' + (a * 1.1) + ')';
      gx.fillRect(0, y, sz, h);
      rx.fillStyle = hash(i * 13.7) > 0.5 ? 'rgba(210,210,210,0.08)' : 'rgba(155,155,155,0.08)';
      rx.fillRect(0, y, sz, h);
    }
    // Fine porcelain grain specks
    for (var j = 0; j < 2600; j++) {
      var px = hash(j * 1.7 + 9) * sz, py = hash(j * 2.3 + 41) * sz, r = 0.5 + hash(j * 4.1) * 1.6;
      var tone = hash(j * 9.3) > 0.5 ? 'rgba(150,138,124,0.045)' : 'rgba(255,255,255,0.05)';
      gx.fillStyle = tone; gx.fillRect(px, py, r, r);
      rx.fillStyle = hash(j * 6.1) > 0.5 ? 'rgba(225,225,225,0.12)' : 'rgba(140,140,140,0.12)';
      rx.fillRect(px, py, r, r);
    }
    var colTex = new THREE.CanvasTexture(cCol); colTex.wrapS = colTex.wrapT = THREE.RepeatWrapping; colTex.repeat.set(1.2, 1.4); colTex.encoding = THREE.sRGBEncoding;
    var rghTex = new THREE.CanvasTexture(cRough); rghTex.wrapS = rghTex.wrapT = THREE.RepeatWrapping; rghTex.repeat.set(1.2, 1.4);
    return { col: colTex, rgh: rghTex };
  }

  var stoneTex = makeStoneTextures();
  var slabMat = new THREE.MeshStandardMaterial({
    color: 0xFFFFFF,
    map: stoneTex.col,
    roughnessMap: stoneTex.rgh,
    bumpMap: stoneTex.rgh,
    bumpScale: 0.008,
    roughness: 0.72,
    metalness: 0.02,
    envMapIntensity: 0.36
  });

  var brassMat = new THREE.MeshStandardMaterial({
    color: K.lin(0xE0B56E),
    metalness: 0.96,
    roughness: 0.24,
    envMapIntensity: 1.25
  });
  var darkBrassMat = new THREE.MeshStandardMaterial({
    color: K.lin(0x9E7A42),
    metalness: 0.92,
    roughness: 0.36,
    envMapIntensity: 0.9
  });

  // Matrix layout: 4 columns x 5 rows = 20 open rounded-square sockets
  var COLS = 4, ROWS = 5, N = COLS * ROWS, PITCH = 0.84;
  var W_SLAB = COLS * PITCH + 0.62; // 3.98 (plus outer bevel 0.09 -> 4.07)
  var D_SLAB = ROWS * PITCH + 0.62; // 4.82 (plus outer bevel 0.09 -> 4.91)
  var S_DEPTH = 0.36, S_BEV = 0.045;
  var SLAB_BOT = 0.0, SLAB_TOP = S_DEPTH + 2 * S_BEV; // 0.45

  // Hole geometry math: ExtrudeGeometry shrinks holes inward by bevelSize!
  // So hole path = 0.76 -> tightest clear throat = 0.76 - 2*0.045 = 0.67
  var HOLE_PATH = 0.76, HOLE_R = 0.16;
  var slabShape = roundedRectShape(W_SLAB, D_SLAB, 0.36);

  var cells = [];
  for (var r = 0; r < ROWS; r++) {
    for (var c = 0; c < COLS; c++) {
      var x = (c - (COLS - 1) / 2) * PITCH;
      var z = (r - (ROWS - 1) / 2) * PITCH;
      // Shape is in XY; after rotateX(-PI/2), shape +Y becomes world -Z
      // So put hole at shape y = -z
      var hole = new THREE.Path();
      var hw = HOLE_PATH / 2, hh = HOLE_PATH / 2, hr = HOLE_R, cy = -z;
      hole.moveTo(x - hw + hr, cy - hh);
      hole.quadraticCurveTo(x - hw, cy - hh, x - hw, cy - hh + hr);
      hole.lineTo(x - hw, cy + hh - hr);
      hole.quadraticCurveTo(x - hw, cy + hh, x - hw + hr, cy + hh);
      hole.lineTo(x + hw - hr, cy + hh);
      hole.quadraticCurveTo(x + hw, cy + hh, x + hw, cy + hh - hr);
      hole.lineTo(x + hw, cy - hh + hr);
      hole.quadraticCurveTo(x + hw, cy - hh, x + hw - hr, cy - hh);
      hole.lineTo(x - hw + hr, cy - hh);
      slabShape.holes.push(hole);
      cells.push({ r: r, c: c, x: x, z: z, diag: r * 0.85 + c });
    }
  }

  // Sort cells along a graceful diagonal wave from top-left to bottom-right
  cells.sort(function (a, b) { return a.diag - b.diag || a.c - b.c; });

  var slabGeo = new THREE.ExtrudeGeometry(slabShape, {
    depth: S_DEPTH,
    bevelEnabled: true,
    bevelThickness: S_BEV,
    bevelSize: S_BEV,
    bevelSegments: 4,
    curveSegments: 8
  });
  slabGeo.rotateX(-PI / 2);
  slabGeo.translate(0, S_BEV, 0);
  // Normalize UVs onto gentle world scale so stone veins flow smoothly
  var sp = slabGeo.attributes.position, suv = slabGeo.attributes.uv;
  for (var vi = 0; vi < sp.count; vi++) {
    suv.setXY(vi, (sp.getX(vi) + 2.5) * 0.22, (sp.getZ(vi) + 3.0) * 0.22);
  }
  slabGeo.computeVertexNormals();
  var slabMesh = K.mesh(slabGeo, slabMat, 0, 0, 0);

  // Subtle recessed brass bezel collar around each open socket lip (top + bottom edges)
  var bezelShape = roundedRectShape(0.79, 0.79, 0.165);
  bezelShape.holes.push(roundedRectPath(0.69, 0.69, 0.13, false));
  var bezelGeo = new THREE.ExtrudeGeometry(bezelShape, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
    curveSegments: 7
  });
  bezelGeo.rotateX(-PI / 2);
  var bezels = new THREE.InstancedMesh(bezelGeo, brassMat, N * 2);
  bezels.castShadow = true; bezels.receiveShadow = true;
  var dummy = new THREE.Object3D();
  cells.forEach(function (cell, i) {
    dummy.position.set(cell.x, SLAB_TOP - 0.005, cell.z);
    dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
    bezels.setMatrixAt(i, dummy.matrix);
    dummy.position.set(cell.x, SLAB_BOT - 0.02, cell.z);
    dummy.updateMatrix();
    bezels.setMatrixAt(N + i, dummy.matrix);
  });
  K.scene.add(bezels);

  // Outer brass mounting cradles on left & right sides, sweeping back into the studio wall
  var armZ = -1.65;
  var halfSlabW = W_SLAB / 2 + S_BEV; // 2.035
  [-1, 1].forEach(function (side) {
    // Sleek brass clamp hugging the outer slab flank
    var clamp = K.mesh(new THREE.BoxGeometry(0.14, SLAB_TOP + 0.06, 0.58), brassMat, side * (halfSlabW + 0.04), SLAB_TOP / 2, armZ);
    var lugGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.10, 20); lugGeo.rotateZ(PI / 2);
    K.mesh(lugGeo, darkBrassMat, side * (halfSlabW + 0.13), SLAB_TOP / 2, armZ - 0.14);
    K.mesh(lugGeo, darkBrassMat, side * (halfSlabW + 0.13), SLAB_TOP / 2, armZ + 0.14);
    // Horizontal brass cantilever rail sweeping straight back behind the slab into the distant wall
    var rail = new THREE.CylinderGeometry(0.055, 0.065, 5.8, 20); rail.rotateX(PI / 2);
    K.mesh(rail, brassMat, side * (halfSlabW + 0.06), SLAB_TOP / 2, armZ - 2.95);
    // Wall flange collar at the back backdrop
    var flange = new THREE.CylinderGeometry(0.21, 0.24, 0.14, 24); flange.rotateX(PI / 2);
    K.mesh(flange, darkBrassMat, side * (halfSlabW + 0.06), SLAB_TOP / 2, -7.12);
    // Slim subtle outer perimeter trim rod linking front-to-back along left/right edges
    var trim = new THREE.CylinderGeometry(0.032, 0.032, D_SLAB - 0.55, 16); trim.rotateX(PI / 2);
    K.mesh(trim, brassMat, side * (halfSlabW + 0.04), SLAB_TOP / 2, 0);
    var capG = new THREE.SphereGeometry(0.048, 18, 12);
    K.mesh(capG, brassMat, side * (halfSlabW + 0.04), SLAB_TOP / 2, (D_SLAB - 0.55) / 2);
    K.mesh(capG, brassMat, side * (halfSlabW + 0.04), SLAB_TOP / 2, -(D_SLAB - 0.55) / 2);
    // Small chamfered side spacer linking trim rod smoothly into clamp
    void clamp;
  });

  // 4 tiny brass detent pins per socket (80 total, instanced)
  // They retract outward slightly when a cube passes, and glide inward underneath its lower bevel when seated
  var pinGeo = new THREE.SphereGeometry(0.034, 14, 10);
  pinGeo.scale(1.25, 0.72, 1.25);
  var pins = new THREE.InstancedMesh(pinGeo, darkBrassMat, N * 4);
  pins.castShadow = true; pins.receiveShadow = true;
  K.scene.add(pins);

  // Jewel-glass rounded cube geometry (outer footprint 0.628 x 0.628 vs clear hole throat 0.67 -> crisp 0.021 radial gap)
  var cubeShape = roundedRectShape(0.532, 0.532, 0.115);
  var C_DEPTH = 0.27, C_BEV = 0.048; // outer width = 0.628, height = 0.366
  var cubeGeo = new THREE.ExtrudeGeometry(cubeShape, {
    depth: C_DEPTH,
    bevelEnabled: true,
    bevelThickness: C_BEV,
    bevelSize: C_BEV,
    bevelSegments: 5,
    curveSegments: 8
  });
  cubeGeo.rotateX(-PI / 2);
  cubeGeo.translate(0, -C_DEPTH / 2, 0); // centered vertically: bottom = -0.183, top = +0.183
  cubeGeo.computeVertexNormals();

  // Subtle brass collar band wrapping each jewel cube equator (gives crisp luxury craftsmanship)
  var bandShape = roundedRectShape(0.629, 0.629, 0.145);
  bandShape.holes.push(roundedRectPath(0.59, 0.59, 0.125, false));
  var bandGeo = new THREE.ExtrudeGeometry(bandShape, {
    depth: 0.026, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.004, bevelSegments: 2, curveSegments: 7
  });
  bandGeo.rotateX(-PI / 2);
  bandGeo.translate(0, -0.013, 0);

  // Delicate glossy rounded-square seat pip inset on top of each cube
  var pipGeo = new THREE.ExtrudeGeometry(roundedRectShape(0.18, 0.18, 0.055), {
    depth: 0.014, bevelEnabled: true, bevelThickness: 0.009, bevelSize: 0.008, bevelSegments: 3, curveSegments: 6
  });
  pipGeo.rotateX(-PI / 2);
  pipGeo.translate(0, C_DEPTH / 2 + C_BEV - 0.006, 0);

  // Halo pulse ring shape (rounded square outline sitting flush right on the alabaster slab top)
  var ringOuter = roundedRectShape(0.92, 0.92, 0.21);
  ringOuter.holes.push(roundedRectPath(0.83, 0.83, 0.17, false));
  var ringGeo = new THREE.ShapeGeometry(ringOuter, 8);
  ringGeo.rotateX(-PI / 2);

  // Inner soft colored glow lining (thin rounded collar inside the hole glowing gently while cube is seated)
  var innerShape = roundedRectShape(0.674, 0.674, 0.145);
  innerShape.holes.push(roundedRectPath(0.64, 0.64, 0.13, false));
  var innerGeo = new THREE.ExtrudeGeometry(innerShape, {
    depth: 0.06, bevelEnabled: false, curveSegments: 6
  });
  innerGeo.rotateX(-PI / 2);

  // Rich jewel palette (deep enough that sunlight gives lush saturated glass, never pastel washout)
  var stops = [
    0x3320A8, // royal indigo
    0x144CCB, // deep cobalt
    0x0C80B4, // cerulean
    0x0A9684, // teal jade
    0x189A52, // emerald
    0x859E16, // chartreuse gold
    0xDF960C, // saffron
    0xE45E10, // tangerine
    0xD42C24, // vermilion
    0xB61C5E  // ruby rose
  ].map(K.lin);
  function jewelColor(u) {
    var x = u * (stops.length - 1), n = Math.min(stops.length - 2, Math.floor(x));
    return stops[n].clone().lerp(stops[n + 1], x - n);
  }

  // Consonant C major pentatonic notes across the 20-cube diagonal wave (zero half-tone clashes!)
  var SCALE = [52, 55, 57, 60, 57, 60, 62, 64, 60, 64, 67, 69, 64, 67, 72, 74, 69, 72, 76, 79];
  var STEP = 0.20, FIRST_IN = 0.15, FIRST_OUT = 5.15;
  var FALL = 0.78, EXIT = 0.78, DROP_H = 5.5, EXIT_H = 5.8;
  var Y_SEAT = SLAB_TOP + 0.055 - (C_DEPTH / 2 + C_BEV); // seated top sits +0.055 proud above slab surface!

  var items = [], events = [];
  cells.forEach(function (cell, i) {
    var uCol = i / (N - 1);
    var col = jewelColor(uCol);
    var note = SCALE[i];
    var tIn = +(FIRST_IN + i * STEP).toFixed(4);
    var tOut = +(FIRST_OUT + i * STEP).toFixed(4);
    var pan = +((cell.x / (PITCH * 1.5)) * 0.42).toFixed(2);
    var powIn = i % 4 === 0 ? 1.05 : 0.88;
    var powOut = i % 4 === 0 ? 0.86 : 0.72;
    events.push([tIn, note, powIn, pan]);
    events.push([tOut, note, powOut, pan]);

    var grp = new THREE.Group();
    var mat = new THREE.MeshPhysicalMaterial({
      color: col,
      roughness: 0.13,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      reflectivity: 0.95,
      envMapIntensity: 0.9,
      emissive: col,
      emissiveIntensity: 0.05
    });
    var cube = new THREE.Mesh(cubeGeo, mat); cube.castShadow = true; cube.receiveShadow = true; grp.add(cube);
    var band = new THREE.Mesh(bandGeo, brassMat); band.castShadow = false; band.receiveShadow = true; grp.add(band);
    var pip = new THREE.Mesh(pipGeo, darkBrassMat); pip.castShadow = false; pip.receiveShadow = true; grp.add(pip);
    K.scene.add(grp);

    var ringMat = new THREE.MeshBasicMaterial({
      color: col, transparent: true, opacity: 0, depthWrite: false, blending: THREE.NormalBlending
    });
    var ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(cell.x, SLAB_TOP + 0.012, cell.z);
    K.scene.add(ring);

    // Soft additive halo bloom ring inside bezel lip (subtle, gentle glow)
    var glowRimMat = K.glowMat(col, 0.0);
    var glowRim = new THREE.Mesh(innerGeo, glowRimMat);
    glowRim.position.set(cell.x, SLAB_TOP - 0.04, cell.z);
    K.scene.add(glowRim);

    items.push({
      cell: cell, i: i, col: col, tIn: tIn, tOut: tOut,
      hold: tOut - tIn,
      grp: grp, mat: mat, ring: ring, ringMat: ringMat, glowRimMat: glowRimMat
    });
  });

  // Sort events chronologically
  events.sort(function (a, b) { return a[0] - b[0]; });

  // Warm sunlit key light casting soft shadows + cool sky hemi fill + gentle back rim
  var key = new THREE.DirectionalLight(0xFFF3E2, 2.05);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.016;
  var sc = key.shadow.camera;
  sc.left = -4.2; sc.right = 4.2; sc.top = 7.2; sc.bottom = -6.5; sc.near = 1; sc.far = 28;
  var hemi = new THREE.HemisphereLight(0xE8F0FF, 0xC6B29E, 0.62);
  var rim = new THREE.DirectionalLight(0xC8DCFF, 0.45);
  rim.position.set(4.5, 4.0, -6.5);
  K.scene.add(key, hemi, rim);

  // Subtle corner pin offsets inside each rounded-square hole (on N/S/E/W faces)
  var PIN_DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  var PIN_Y = 0.125;

  K.pose = function (t, a, b) {
    // Sub-frame jittered soft key light for silky penumbra shadows
    key.position.set(-4.6 + a * 1.4, 8.8 + b * 1.4, 6.8);

    // Calm slow camera orbit; shifted slightly right of target so sculpture stays clear of right-edge Shorts UI
    var w = 2 * PI * t / DUR;
    K.camera.position.set(0.65 + 0.42 * Math.sin(w), 6.55 + 0.16 * Math.cos(w), 9.45 + 0.14 * Math.sin(w));
    K.camera.lookAt(0.18, 0.15, 0.08);

    var pinIdx = 0;
    for (var i = 0; i < items.length; i++) {
      var e = items[i];
      var u = K.mod(t - (e.tIn - FALL), DUR);
      var ageIn = K.mod(t - e.tIn, DUR);
      var ageOut = K.mod(t - e.tOut, DUR);
      var active = u < FALL + e.hold + EXIT;

      var y = 0, vis = false, pinOut = 1.0, emi = 0.04, rimOp = 0.0;
      if (active) {
        vis = true;
        if (u < FALL) {
          // Smooth gravity descent from above frame
          var pIn = u / FALL;
          var inv = 1 - pIn;
          y = Y_SEAT + DROP_H * inv * inv * (0.35 + 0.65 * inv);
          pinOut = 0.85 * Math.exp(-Math.pow(1 - pIn, 2) * 5); // pins open cleanly as cube approaches
          emi = 0.05 + 0.12 * Math.pow(pIn, 3);
        } else if (u < FALL + e.hold) {
          // Seated flush in socket with soft cushioned magnetic settle bounce
          var aHold = u - FALL;
          var bounce = 0.058 * Math.exp(-aHold * 10.5) * Math.sin(aHold * 28.0);
          var preOut = Math.max(0, 1 - (e.hold - aHold) / 0.18); // soft anticipation breath before drop
          y = Y_SEAT + bounce;
          pinOut = Math.max(preOut * preOut, 0.85 * Math.exp(-aHold * 16));
          // Calm wave shimmer during the full-mosaic hold window (around t = 4.1..5.1)
          var breath = 0.04 * Math.sin(2 * PI * (t / DUR) * 2 - e.i * 0.25);
          emi = 0.08 + 0.30 * Math.exp(-aHold * 3.8) + Math.max(0, breath);
          rimOp = 0.16 * (1 - Math.exp(-aHold * 8)) + 0.24 * Math.exp(-aHold * 3.8);
        } else {
          // Clean downward release through open aperture, fading gracefully below frame
          var pOut = (u - FALL - e.hold) / EXIT;
          y = Y_SEAT - EXIT_H * pOut * pOut * (0.45 + 0.55 * pOut);
          pinOut = 1.0 - Math.min(1, Math.max(0, (pOut - 0.35) / 0.45));
          emi = 0.06 + 0.20 * Math.exp(-pOut * 6.5);
          rimOp = 0.18 * Math.exp(-pOut * 5.2);
        }
      } else {
        pinOut = 0.0;
      }

      e.grp.visible = vis;
      if (vis) {
        // Gentle tilt settling purely on arrival/departure, flat when seated
        var tilt = 0;
        if (u < FALL) tilt = (1 - u / FALL) * 0.10 * (i % 2 ? 1 : -1);
        else if (u >= FALL + e.hold) {
          var pt = (u - FALL - e.hold) / EXIT;
          tilt = pt * 0.08 * (i % 2 ? -1 : 1);
        }
        e.grp.position.set(e.cell.x, y, e.cell.z);
        e.grp.rotation.set(tilt * 0.7, 0, tilt);
        e.mat.emissiveIntensity = emi;
      }

      // Soft expanding halo ring on landing (and quieter ring on release)
      var ringG = 0, ringOp = 0;
      if (ageIn < 0.72) {
        var gi = ageIn / 0.72;
        ringG = 0.88 + 0.42 * (1 - (1 - gi) * (1 - gi));
        ringOp = 0.68 * Math.pow(1 - gi, 1.6);
      } else if (ageOut < 0.58) {
        var go = ageOut / 0.58;
        ringG = 0.86 + 0.30 * (1 - (1 - go) * (1 - go));
        ringOp = 0.44 * Math.pow(1 - go, 1.8);
      }
      e.ring.visible = ringOp > 0.008;
      if (e.ring.visible) {
        e.ring.scale.set(ringG, 1, ringG);
        e.ringMat.opacity = ringOp;
      }

      e.glowRimMat.opacity = rimOp;

      // Update the 4 detent cradle pins (retract outward to +/-0.342 when cube passes, sit at +/-0.312 when cradling)
      var radial = 0.308 + 0.036 * pinOut;
      for (var d = 0; d < 4; d++) {
        dummy.position.set(e.cell.x + PIN_DIRS[d][0] * radial, PIN_Y, e.cell.z + PIN_DIRS[d][1] * radial);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        pins.setMatrixAt(pinIdx++, dummy.matrix);
      }
    }
    pins.instanceMatrix.needsUpdate = true;
  };

  K.start({ events: events });
})();
