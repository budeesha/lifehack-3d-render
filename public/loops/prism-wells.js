/** Twenty beveled jewel-glass cubes glide down into an open travertine-alabaster and brass matrix slab, gleam together as a full mosaic, then release smoothly out the bottom and return. Voice: glass. */
(function () {
  'use strict';
  var DUR = 10.0, PI = Math.PI;
  var K = LoopKit({ duration: DUR, sub: 16, fov: 36, glowFrom: 0.92, glow: 0.36, vignette: 0.34, exposure: 0.78 });

  // Balanced gallery studio reflections: soft warm left window, cool sky right, muted zenith so clearcoat never washes white
  K.room(0x6D7B8F, [
    [-7, 7, 7, 6.5, 6.5, 3.6, 3.4, 3.1],
    [8, 4.5, 6, 4.2, 8, 2.0, 2.25, 2.75],
    [0, -9, 2, 10, 4, 0.85, 0.78, 0.70],
    [0, 9, -4, 8, 4.5, 1.35, 1.45, 1.65],
    [-2, 1.5, 9, 4.5, 4.5, 1.15, 1.12, 1.08]
  ]);

  // Crisp cool pearl-sky cyclorama backdrop so the warm honed alabaster slab and jewel glass pop cleanly
  var bgMat = new THREE.ShaderMaterial({
    depthWrite: false,
    uniforms: {
      topCol: { value: new THREE.Color(0.68, 0.75, 0.84) },
      midCol: { value: new THREE.Color(0.50, 0.58, 0.69) },
      botCol: { value: new THREE.Color(0.32, 0.39, 0.50) }
    },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: [
      'varying vec3 vW;',
      'uniform vec3 topCol, midCol, botCol;',
      'void main(){',
      '  float h = clamp((vW.y + 9.0) / 20.0, 0.0, 1.0);',
      '  vec3 c = h < 0.48 ? mix(botCol, midCol, smoothstep(0.0, 0.48, h)) : mix(midCol, topCol, smoothstep(0.48, 1.0, h));',
      '  float sun = length((vW.xy - vec2(-2.6, 5.2)) * vec2(0.08, 0.10));',
      '  c += vec3(0.20, 0.17, 0.13) * exp(-sun * sun * 1.8);',
      '  float center = length((vW.xy - vec2(0.0, 0.2)) * vec2(0.14, 0.16));',
      '  c += vec3(0.04, 0.05, 0.07) * exp(-center * center * 2.2);',
      '  // Subtle vertical gallery wall ribbing fading smoothly away from center',
      '  float rib = 0.012 * sin(vW.x * 5.2) * smoothstep(-5.5, -1.0, vW.y);',
      '  gl_FragColor = vec4(c + rib, 1.0);',
      '}'
    ].join('\n')
  });
  var backdrop = new THREE.Mesh(new THREE.PlaneGeometry(48, 52), bgMat);
  backdrop.position.set(0, 0.4, -7.8);
  K.scene.add(backdrop);
  K.scene.background = new THREE.Color(0.44, 0.51, 0.62);

  function roundedRectPath(w, h, r, ccw) {
    var hw = w / 2, hh = h / 2, p = new THREE.Path();
    if (ccw) {
      p.moveTo(-hw + r, -hh);
      p.lineTo(hw - r, -hh); p.quadraticCurveTo(hw, -hh, hw, -hh + r);
      p.lineTo(hw, hh - r); p.quadraticCurveTo(hw, hh, hw - r, hh);
      p.lineTo(-hw + r, hh); p.quadraticCurveTo(-hw, hh, -hw, hh - r);
      p.lineTo(-hw, -hh + r); p.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
    } else {
      p.moveTo(-hw + r, -hh); p.quadraticCurveTo(-hw, -hh, -hw, -hh + r);
      p.lineTo(-hw, hh - r); p.quadraticCurveTo(-hw, hh, -hw + r, hh);
      p.lineTo(hw - r, hh); p.quadraticCurveTo(hw, hh, hw, hh - r);
      p.lineTo(hw, -hh + r); p.quadraticCurveTo(hw, -hh, hw - r, -hh);
      p.lineTo(-hw + r, -hh);
    }
    return p;
  }

  function roundedRectShape(w, h, r) {
    var s = new THREE.Shape(), hw = w / 2, hh = h / 2;
    s.moveTo(-hw + r, -hh);
    s.lineTo(hw - r, -hh); s.quadraticCurveTo(hw, -hh, hw, -hh + r);
    s.lineTo(hw, hh - r); s.quadraticCurveTo(hw, hh, hw - r, hh);
    s.lineTo(-hw + r, hh); s.quadraticCurveTo(-hw, hh, -hw, hh - r);
    s.lineTo(-hw, -hh + r); s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
    return s;
  }

  function hash(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  function makeStoneTextures() {
    var sz = 512, cCol = document.createElement('canvas'), cRough = document.createElement('canvas');
    cCol.width = cCol.height = cRough.width = cRough.height = sz;
    var gx = cCol.getContext('2d'), rx = cRough.getContext('2d');
    // Rich warm honed travertine base (reads as silky cream-ivory under sunlit exposure without blowing white!)
    gx.fillStyle = '#D4C7B6'; gx.fillRect(0, 0, sz, sz);
    rx.fillStyle = '#C4C4C4'; rx.fillRect(0, 0, sz, sz);
    for (var i = 0; i < 65; i++) {
      var y = hash(i * 3.1) * sz, h = 2 + hash(i * 5.7) * 18, a = 0.05 + hash(i * 7.3) * 0.08;
      gx.fillStyle = hash(i * 11.2) > 0.42 ? 'rgba(148,130,108,' + a + ')' : 'rgba(242,235,224,' + (a * 1.1) + ')';
      gx.fillRect(0, y, sz, h);
      rx.fillStyle = hash(i * 13.7) > 0.5 ? 'rgba(220,220,220,0.12)' : 'rgba(150,150,150,0.12)';
      rx.fillRect(0, y, sz, h);
    }
    for (var j = 0; j < 3400; j++) {
      var px = hash(j * 1.7 + 9) * sz, py = hash(j * 2.3 + 41) * sz, r = 0.6 + hash(j * 4.1) * 1.8;
      gx.fillStyle = hash(j * 9.3) > 0.46 ? 'rgba(125,110,92,0.08)' : 'rgba(248,242,232,0.07)';
      gx.fillRect(px, py, r, r);
      rx.fillStyle = hash(j * 6.1) > 0.5 ? 'rgba(235,235,235,0.15)' : 'rgba(135,135,135,0.15)';
      rx.fillRect(px, py, r, r);
    }
    var colTex = new THREE.CanvasTexture(cCol); colTex.wrapS = colTex.wrapT = THREE.RepeatWrapping; colTex.encoding = THREE.sRGBEncoding;
    var rghTex = new THREE.CanvasTexture(cRough); rghTex.wrapS = rghTex.wrapT = THREE.RepeatWrapping;
    return { col: colTex, rgh: rghTex };
  }

  var stoneTex = makeStoneTextures();
  var slabMat = new THREE.MeshStandardMaterial({
    color: 0xFFFFFF,
    map: stoneTex.col,
    roughnessMap: stoneTex.rgh,
    bumpMap: stoneTex.rgh,
    bumpScale: 0.012,
    roughness: 0.80,
    metalness: 0.02,
    envMapIntensity: 0.30
  });

  var walnutMat = new THREE.MeshStandardMaterial({
    color: K.lin(0x4E3626),
    roughness: 0.58,
    metalness: 0.04,
    envMapIntensity: 0.35
  });

  var brassMat = new THREE.MeshStandardMaterial({
    color: K.lin(0xD8AB60),
    metalness: 0.96,
    roughness: 0.26,
    envMapIntensity: 1.1
  });
  var satinBrassMat = new THREE.MeshStandardMaterial({
    color: K.lin(0xDFB670),
    metalness: 0.88,
    roughness: 0.36,
    envMapIntensity: 0.85
  });
  var darkBrassMat = new THREE.MeshStandardMaterial({
    color: K.lin(0x8E6B36),
    metalness: 0.92,
    roughness: 0.36,
    envMapIntensity: 0.85
  });

  // Matrix layout: 4 columns x 5 rows = 20 open rounded-square sockets
  var COLS = 4, ROWS = 5, N = COLS * ROWS, PITCH = 0.84;
  var W_SLAB = COLS * PITCH + 0.58; // 3.94
  var D_SLAB = ROWS * PITCH + 0.58; // 4.78
  var S_DEPTH = 0.34, S_BEV = 0.045;
  var SLAB_BOT = 0.0, SLAB_TOP = S_DEPTH + 2 * S_BEV; // 0.43

  // Hole path 0.76 -> shrunk by bevelSize 0.045 => clear throat 0.67
  var HOLE_PATH = 0.76, HOLE_R = 0.16;
  var slabShape = roundedRectShape(W_SLAB, D_SLAB, 0.38);

  var cells = [];
  for (var r = 0; r < ROWS; r++) {
    for (var c = 0; c < COLS; c++) {
      var x = (c - (COLS - 1) / 2) * PITCH;
      var z = (r - (ROWS - 1) / 2) * PITCH;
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
  cells.sort(function (a, b) { return a.diag - b.diag || a.c - b.c; });

  var slabGeo = new THREE.ExtrudeGeometry(slabShape, {
    depth: S_DEPTH, bevelEnabled: true, bevelThickness: S_BEV, bevelSize: S_BEV, bevelSegments: 3, curveSegments: 10
  });
  slabGeo.rotateX(-PI / 2);
  slabGeo.translate(0, S_BEV, 0);
  var sp = slabGeo.attributes.position, suv = slabGeo.attributes.uv;
  for (var vi = 0; vi < sp.count; vi++) {
    suv.setXY(vi, (sp.getX(vi) + 2.5) * 0.24, (sp.getZ(vi) + 3.0) * 0.24);
  }
  slabGeo.computeVertexNormals();
  K.mesh(slabGeo, slabMat, 0, 0, 0);

  // Subtle walnut-and-brass architectural equator molding wrapping the slab perimeter
  var waistShape = roundedRectShape(W_SLAB + 0.145, D_SLAB + 0.145, 0.44);
  waistShape.holes.push(roundedRectPath(W_SLAB + 0.06, D_SLAB + 0.06, 0.40, false));
  var waistGeo = new THREE.ExtrudeGeometry(waistShape, {
    depth: 0.13, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 2, curveSegments: 10
  });
  waistGeo.rotateX(-PI / 2);
  K.mesh(waistGeo, walnutMat, 0, SLAB_TOP * 0.36, 0);

  // Fine upper brass inlay rim accent hugging the walnut molding
  var trimShape = roundedRectShape(W_SLAB + 0.155, D_SLAB + 0.155, 0.445);
  trimShape.holes.push(roundedRectPath(W_SLAB + 0.075, D_SLAB + 0.075, 0.405, false));
  var trimGeo = new THREE.ExtrudeGeometry(trimShape, {
    depth: 0.022, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.005, bevelSegments: 1, curveSegments: 10
  });
  trimGeo.rotateX(-PI / 2);
  K.mesh(trimGeo, brassMat, 0, SLAB_TOP * 0.36 + 0.135, 0);

  // Sleek vertical satin-brass suspension rods rising gracefully off the top edge from side clamp lugs
  // (No awkward wall discs; completely unobstructed view of falling and exiting cubes!)
  var halfFrameX = (W_SLAB + 0.16) / 2;
  [-1, 1].forEach(function (side) {
    [-1.15, 1.15].forEach(function (rz) {
      var lugX = side * (halfFrameX + 0.065);
      // Small brass clamp block anchored directly into the walnut rim
      K.mesh(new THREE.BoxGeometry(0.14, 0.18, 0.22), brassMat, lugX, SLAB_TOP * 0.36 + 0.07, rz);
      // Fine knurled brass nut collar on top of clamp
      K.mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.06, 16), darkBrassMat, lugX + side * 0.015, SLAB_TOP * 0.36 + 0.19, rz);
      // Slender vertical tension rod going cleanly up out of frame
      K.mesh(new THREE.CylinderGeometry(0.020, 0.020, 12.0, 12), brassMat, lugX + side * 0.015, SLAB_TOP * 0.36 + 6.19, rz, true);
    });
  });

  // Top + bottom brass bezel collars around all 20 open rounded-square sockets
  var bezelShape = roundedRectShape(0.79, 0.79, 0.165);
  bezelShape.holes.push(roundedRectPath(0.688, 0.688, 0.13, false));
  var bezelGeo = new THREE.ExtrudeGeometry(bezelShape, {
    depth: 0.020, bevelEnabled: true, bevelThickness: 0.007, bevelSize: 0.006, bevelSegments: 2, curveSegments: 5
  });
  bezelGeo.rotateX(-PI / 2);
  var bezels = new THREE.InstancedMesh(bezelGeo, brassMat, N * 2);
  bezels.castShadow = true; bezels.receiveShadow = true;
  var dummy = new THREE.Object3D();
  cells.forEach(function (cell, i) {
    dummy.position.set(cell.x, SLAB_TOP - 0.005, cell.z);
    dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
    bezels.setMatrixAt(i, dummy.matrix);
    dummy.position.set(cell.x, SLAB_BOT - 0.016, cell.z);
    dummy.updateMatrix();
    bezels.setMatrixAt(N + i, dummy.matrix);
  });
  K.scene.add(bezels);

  // 4 anchored brass cradle pins per socket (cylindrical stems recessed right into the stone wall!)
  var pinGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.088, 10);
  pinGeo.rotateZ(PI / 2); // oriented along X; rotated per direction
  var pins = new THREE.InstancedMesh(pinGeo, darkBrassMat, N * 4);
  pins.castShadow = true; pins.receiveShadow = true;
  K.scene.add(pins);

  // Jewel-glass rounded cube geometry (outer 0.626 x 0.626 vs throat 0.67 -> crisp 0.022 radial clearance)
  var cubeShape = roundedRectShape(0.530, 0.530, 0.115);
  var C_DEPTH = 0.27, C_BEV = 0.048; // height = 0.366
  var cubeGeo = new THREE.ExtrudeGeometry(cubeShape, {
    depth: C_DEPTH, bevelEnabled: true, bevelThickness: C_BEV, bevelSize: C_BEV, bevelSegments: 4, curveSegments: 6
  });
  cubeGeo.rotateX(-PI / 2);
  cubeGeo.translate(0, -C_DEPTH / 2, 0);
  cubeGeo.computeVertexNormals();

  // Sleek brass waist band wrapping each cube equator
  var bandShape = roundedRectShape(0.628, 0.628, 0.145);
  bandShape.holes.push(roundedRectPath(0.588, 0.588, 0.125, false));
  var bandGeo = new THREE.ExtrudeGeometry(bandShape, {
    depth: 0.026, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.004, bevelSegments: 2, curveSegments: 5
  });
  bandGeo.rotateX(-PI / 2);
  bandGeo.translate(0, -0.013, 0);

  // Delicate inlaid champagne-brass ring medallion on top of each jewel (clean luxury watch-like detail)
  var medOuter = roundedRectShape(0.28, 0.28, 0.085);
  medOuter.holes.push(roundedRectPath(0.22, 0.22, 0.062, false));
  var medGeo = new THREE.ExtrudeGeometry(medOuter, {
    depth: 0.010, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.003, bevelSegments: 1, curveSegments: 5
  });
  medGeo.rotateX(-PI / 2);
  medGeo.translate(0, C_DEPTH / 2 + C_BEV - 0.005, 0);

  // Crisp expanding rounded-square pulse ring on landing and release
  var ringOuter = roundedRectShape(0.92, 0.92, 0.21);
  ringOuter.holes.push(roundedRectPath(0.80, 0.80, 0.165, false));
  var ringGeo = new THREE.ShapeGeometry(ringOuter, 8);
  ringGeo.rotateX(-PI / 2);

  // Subtle colored halo collar inside bezel while seated
  var innerShape = roundedRectShape(0.674, 0.674, 0.145);
  innerShape.holes.push(roundedRectPath(0.640, 0.640, 0.130, false));
  var innerGeo = new THREE.ExtrudeGeometry(innerShape, { depth: 0.055, bevelEnabled: false, curveSegments: 5 });
  innerGeo.rotateX(-PI / 2);

  // Deep saturated murano jewel glass colors (richer so sunlit clearcoat turns them luminous, never milky!)
  var stops = [
    0x1E0F78, // deep royal indigo
    0x0C349E, // midnight cobalt
    0x065C8E, // deep cerulean
    0x057363, // deep viridian teal
    0x0E763B, // rich emerald
    0x5A7E0A, // olive chartreuse
    0xB86E04, // honey amber
    0xC43E08, // burnt tangerine
    0xA81818, // ruby vermilion
    0x8C0E48  // deep plum berry
  ].map(K.lin);
  function jewelColor(u) {
    var x = u * (stops.length - 1), n = Math.min(stops.length - 2, Math.floor(x));
    return stops[n].clone().lerp(stops[n + 1], x - n);
  }

  // Consonant C major pentatonic notes across the 20-cube diagonal wave
  var SCALE = [52, 55, 57, 60, 57, 60, 62, 64, 60, 64, 67, 69, 64, 67, 72, 74, 69, 72, 76, 79];
  var STEP = 0.20, FIRST_IN = 0.15, FIRST_OUT = 5.15;
  var FALL = 0.88, EXIT = 0.88, DROP_H = 4.4, EXIT_H = 4.6;
  var Y_SEAT = SLAB_TOP + 0.052 - (C_DEPTH / 2 + C_BEV); // top sits +0.052 proud above slab surface

  var items = [], events = [];
  cells.forEach(function (cell, i) {
    var col = jewelColor(i / (N - 1));
    var note = SCALE[i];
    var tIn = +(FIRST_IN + i * STEP).toFixed(4);
    var tOut = +(FIRST_OUT + i * STEP).toFixed(4);
    var pan = +((cell.x / (PITCH * 1.5)) * 0.42).toFixed(2);
    events.push([tIn, note, i % 4 === 0 ? 1.05 : 0.88, pan]);
    events.push([tOut, note, i % 4 === 0 ? 0.86 : 0.72, pan]);

    var grp = new THREE.Group();
    var mat = new THREE.MeshPhysicalMaterial({
      color: col,
      roughness: 0.11,
      metalness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      reflectivity: 0.9,
      envMapIntensity: 0.55,
      emissive: col,
      emissiveIntensity: 0.02
    });
    var cube = new THREE.Mesh(cubeGeo, mat); cube.castShadow = true; cube.receiveShadow = true; grp.add(cube);
    var band = new THREE.Mesh(bandGeo, satinBrassMat); band.receiveShadow = true; grp.add(band);
    var med = new THREE.Mesh(medGeo, satinBrassMat); med.receiveShadow = true; grp.add(med);
    K.scene.add(grp);

    var ringMat = new THREE.MeshBasicMaterial({
      color: col, transparent: true, opacity: 0, depthWrite: false
    });
    var ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(cell.x, SLAB_TOP + 0.014, cell.z);
    K.scene.add(ring);

    var glowRimMat = K.glowMat(col, 0.0);
    var glowRim = new THREE.Mesh(innerGeo, glowRimMat);
    glowRim.position.set(cell.x, SLAB_TOP - 0.036, cell.z);
    K.scene.add(glowRim);

    items.push({
      cell: cell, i: i, col: col, tIn: tIn, tOut: tOut,
      hold: tOut - tIn,
      grp: grp, mat: mat, ring: ring, ringMat: ringMat, glowRimMat: glowRimMat
    });
  });
  events.sort(function (a, b) { return a[0] - b[0]; });

  // Warm key sunlight with silky soft penumbra + cool sky fill + crisp back rim
  var key = new THREE.DirectionalLight(0xFFF0DB, 1.85);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.015;
  var sc = key.shadow.camera;
  sc.left = -4.5; sc.right = 4.5; sc.top = 7.5; sc.bottom = -6.5; sc.near = 1; sc.far = 28;
  var hemi = new THREE.HemisphereLight(0xDDE8FA, 0xA8927B, 0.48);
  var rim = new THREE.DirectionalLight(0xBFD4F5, 0.36);
  rim.position.set(4.5, 4.0, -6.5);
  K.scene.add(key, hemi, rim);

  // Pin directions and rotation angle so cylindrical stems physically enter the stone socket walls
  var PIN_DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, PI / 2], [0, -1, PI / 2]];
  var PIN_Y = 0.118;

  K.pose = function (t, a, b) {
    key.position.set(-4.6 + a * 1.3, 8.8 + b * 1.3, 6.8);

    // Wide balanced portrait framing: all 4 brass clamps + full walnut cradle sit cleanly inside margins
    var w = 2 * PI * t / DUR;
    K.camera.position.set(0.32 + 0.30 * Math.sin(w), 7.95 + 0.16 * Math.cos(w), 12.25 + 0.15 * Math.sin(w));
    K.camera.lookAt(0.06, 0.22, 0.05);

    var pinIdx = 0;
    for (var i = 0; i < items.length; i++) {
      var e = items[i];
      var u = K.mod(t - (e.tIn - FALL), DUR);
      var ageIn = K.mod(t - e.tIn, DUR);
      var ageOut = K.mod(t - e.tOut, DUR);
      var active = u < FALL + e.hold + EXIT;

      var y = 0, vis = false, pinOut = 1.0, emi = 0.02, rimOp = 0.0;
      if (active) {
        vis = true;
        if (u < FALL) {
          var pIn = u / FALL;
          var inv = 1 - pIn;
          // Smooth quadratic silk-gravity glide into socket
          y = Y_SEAT + DROP_H * inv * inv;
          pinOut = 0.90 * Math.exp(-Math.pow(1 - pIn, 2) * 4.5);
          emi = 0.03 + 0.10 * pIn * pIn;
        } else if (u < FALL + e.hold) {
          var aHold = u - FALL;
          var bounce = 0.050 * Math.exp(-aHold * 10.5) * Math.sin(aHold * 28.0);
          var preOut = Math.max(0, 1 - (e.hold - aHold) / 0.18);
          var breath = 0.035 * Math.sin(2 * PI * (t / DUR) * 2 - e.i * 0.28);
          y = Y_SEAT + bounce;
          pinOut = Math.max(preOut * preOut, 0.90 * Math.exp(-aHold * 16));
          emi = 0.04 + 0.26 * Math.exp(-aHold * 3.6) + Math.max(0, breath);
          rimOp = 0.14 * (1 - Math.exp(-aHold * 8)) + 0.20 * Math.exp(-aHold * 3.6);
        } else {
          var pOut = (u - FALL - e.hold) / EXIT;
          // Clean downward release with gentle ease-out acceleration
          y = Y_SEAT - EXIT_H * pOut * pOut;
          pinOut = 1.0 - Math.min(1, Math.max(0, (pOut - 0.35) / 0.45));
          emi = 0.04 + 0.16 * Math.exp(-pOut * 6.0);
          rimOp = 0.15 * Math.exp(-pOut * 5.0);
        }
      } else {
        pinOut = 0.0;
      }

      e.grp.visible = vis;
      if (vis) {
        var tilt = 0;
        if (u < FALL) tilt = (1 - u / FALL) * 0.11 * (i % 2 ? 1 : -1);
        else if (u >= FALL + e.hold) {
          var pt = (u - FALL - e.hold) / EXIT;
          tilt = (0.04 + pt * 0.10) * (i % 2 ? -1 : 1);
        }
        e.grp.position.set(e.cell.x, y, e.cell.z);
        e.grp.rotation.set(tilt * 0.65, 0, tilt);
        e.mat.emissiveIntensity = emi;
      }

      var ringG = 0, ringOp = 0;
      if (ageIn < 0.72) {
        var gi = ageIn / 0.72;
        ringG = 0.88 + 0.44 * (1 - (1 - gi) * (1 - gi));
        ringOp = 0.74 * Math.pow(1 - gi, 1.5);
      } else if (ageOut < 0.56) {
        var go = ageOut / 0.56;
        ringG = 0.86 + 0.30 * (1 - (1 - go) * (1 - go));
        ringOp = 0.48 * Math.pow(1 - go, 1.7);
      }
      e.ring.visible = ringOp > 0.008;
      if (e.ring.visible) {
        e.ring.scale.set(ringG, 1, ringG);
        e.ringMat.opacity = ringOp;
      }
      e.glowRimMat.opacity = rimOp;

      // Retract cylindrical pin stems seamlessly back into the stone walls when releasing/admitting a cube
      var radial = 0.335 + 0.040 * pinOut;
      for (var d = 0; d < 4; d++) {
        dummy.position.set(e.cell.x + PIN_DIRS[d][0] * radial, PIN_Y, e.cell.z + PIN_DIRS[d][1] * radial);
        dummy.rotation.set(0, PIN_DIRS[d][2], 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        pins.setMatrixAt(pinIdx++, dummy.matrix);
      }
    }
    pins.instanceMatrix.needsUpdate = true;
  };

  K.start({ events: events });
})();
