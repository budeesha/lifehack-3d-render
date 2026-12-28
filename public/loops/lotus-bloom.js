/** A sculpted three-tier porcelain lotus rests in a celadon ceramic basin. All 24 petals unfold outward from a dark berry-and-jade bud into a radiant coral-and-gold bloom, the golden stamen crown opens, and every petal folds gently back into a bud. */
(function () {
  'use strict';
  var DUR = 10.5, FIRST = 0.15, STEP = 0.175, MOVE = 0.85, PI = Math.PI;
  var K = LoopKit({ duration: DUR, sub: 12, fov: 30, glowFrom: 0.92, glow: 0.36, vignette: 0.36, exposure: 0.86 });

  K.room(0xD8CCBD, [
    [-7, 8, 6, 7, 6, 4.6, 4.3, 3.8],
    [8, 3, 5, 3, 8, 2.2, 2.4, 2.7],
    [0, -8, 4, 8, 3, 1.0, 0.95, 0.85],
    [1, 10, -4, 9, 4, 1.9, 1.85, 1.75]
  ]);

  var brass = new THREE.MeshStandardMaterial({ color: K.lin(0xD9A74E), metalness: 1, roughness: 0.24, envMapIntensity: 1.25 });
  var brassSoft = new THREE.MeshStandardMaterial({ color: K.lin(0xC99036), metalness: 0.92, roughness: 0.32, envMapIntensity: 1.05 });
  var tableMat = new THREE.MeshStandardMaterial({ color: K.lin(0xDDD2C2), roughness: 0.92, envMapIntensity: 0.22 });
  var table = K.mesh(new THREE.PlaneGeometry(50, 50), tableMat, 0, -0.22, 0);
  table.rotation.x = -PI / 2;
  table.castShadow = false;

  // Sculpted celadon-cream porcelain basin (lathed closed wall resting firmly on table at y = -0.22)
  var basinPts = [
    [0.01, -0.22], [2.10, -0.22], [2.62, -0.14], [2.98, 0.02],
    [3.18, 0.20], [3.22, 0.29], [3.14, 0.34], [2.98, 0.32],
    [2.88, 0.22], [2.76, 0.02], [2.42, -0.09], [0.01, -0.11]
  ].map(function (p) { return new THREE.Vector2(p[0], p[1]); });
  var basinGeo = new THREE.LatheGeometry(basinPts, 72);
  var basinMat = new THREE.MeshPhysicalMaterial({
    color: K.lin(0xD4CEC0), roughness: 0.32, clearcoat: 0.72, clearcoatRoughness: 0.14, envMapIntensity: 0.55
  });
  K.mesh(basinGeo, basinMat, 0, 0, 0);

  // Brass inlay rim & outer foot collar on basin
  var rimBand = new THREE.Mesh(new THREE.TorusGeometry(3.09, 0.036, 18, 96), brass);
  rimBand.rotation.x = PI / 2;
  rimBand.position.y = 0.325;
  rimBand.castShadow = rimBand.receiveShadow = true;
  K.scene.add(rimBand);

  var innerBrassRing = new THREE.Mesh(new THREE.TorusGeometry(2.79, 0.016, 12, 96), brassSoft);
  innerBrassRing.rotation.x = PI / 2;
  innerBrassRing.position.y = 0.008;
  K.scene.add(innerBrassRing);

  // Calm pale celadon-teal shallow water surface
  var waterMat = new THREE.MeshPhysicalMaterial({
    color: K.lin(0x467E7B), roughness: 0.08, metalness: 0.06,
    clearcoat: 1.0, clearcoatRoughness: 0.05, envMapIntensity: 0.95
  });
  var water = K.mesh(new THREE.CircleGeometry(2.82, 72), waterMat, 0, 0.0, 0);
  water.rotation.x = -PI / 2;
  water.castShadow = false;

  // 5 subtle emerald-jade lily pads nestled along the outer water rim
  function makePadGeo(radius, notch) {
    var s = new THREE.Shape(), segs = 40;
    s.moveTo(0.06 * radius, 0);
    for (var i = 0; i <= segs; i++) {
      var a = notch + (2 * PI - 2 * notch) * (i / segs);
      var rr = radius * (0.94 + 0.06 * Math.cos(a * 2));
      s.lineTo(rr * Math.cos(a), rr * Math.sin(a));
    }
    s.closePath();
    var g = new THREE.ExtrudeGeometry(s, { depth: 0.022, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.014, bevelSegments: 3 });
    g.rotateX(-PI / 2);
    return g;
  }
  var padMat = new THREE.MeshPhysicalMaterial({
    color: K.lin(0x2F6652), roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.25, envMapIntensity: 0.45
  });
  var padData = [
    [2.30, 0.42, 0.44, 0.95],
    [2.26, 1.72, 0.38, 2.30],
    [2.34, 2.86, 0.46, 3.80],
    [2.28, 4.10, 0.40, 5.10],
    [2.32, 5.38, 0.42, 0.25]
  ];
  var pads = padData.map(function (d) {
    var m = K.mesh(makePadGeo(d[2], 0.28), padMat, d[0] * Math.cos(d[1]), 0.008, d[0] * Math.sin(d[1]));
    m.rotation.y = d[3];
    return { mesh: m, baseR: d[0], ang: d[1], baseRot: d[3] };
  });

  // Sculpted jade-and-brass calyx pedestal anchoring the lotus solidly into the water
  var stemGeo = new THREE.LatheGeometry([
    [0.01, -0.05], [0.48, -0.04], [0.56, 0.05], [0.52, 0.17], [0.44, 0.26], [0.24, 0.28], [0.01, 0.26]
  ].map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 40);
  var calyxMat = new THREE.MeshPhysicalMaterial({
    color: K.lin(0x2B5947), roughness: 0.44, clearcoat: 0.4, clearcoatRoughness: 0.22, envMapIntensity: 0.48
  });
  K.mesh(stemGeo, calyxMat, 0, 0, 0);

  var calyxCollar = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.025, 12, 48), brassSoft);
  calyxCollar.rotation.x = PI / 2;
  calyxCollar.position.y = 0.08;
  K.scene.add(calyxCollar);

  // Build closed thick organic teardrop lotus petal BufferGeometry with separate inner/outer vertex colors
  // Local +Y = base->tip, local +X = outer convex back, local -X = inner concave face, local Z = width
  function makePetalGeo(len, maxW, archOut, tipCurl, cupDepth, baseT, outerCols, innerCols) {
    var NU = 16, NV = 10;
    var pos = [], col = [], idx = [];

    function sample(u, v) {
      var shape = Math.pow(Math.sin(PI * Math.pow(u, 0.68)), 0.72) * (1 - 0.10 * u) + 0.18 * Math.pow(1 - u, 2.2) * Math.sin(PI * Math.min(1, u * 5 + 0.1));
      var hw = 0.5 * maxW * Math.max(0.008, shape);
      var z = v * hw;
      var y = u * len;
      var spine = archOut * Math.sin(PI * Math.pow(u, 0.85)) - tipCurl * Math.pow(u, 2.6);
      var cup = -cupDepth * Math.sin(PI * u) * (v * v);
      var xMid = spine + cup;
      var edgeRound = Math.sqrt(Math.max(0, 1 - v * v));
      var halfT = baseT * (0.28 + 0.72 * edgeRound) * (1 - 0.68 * u) + 0.005;
      return { xMid: xMid, halfT: halfT, y: y, z: z };
    }

    function lerpCol(stops, u) {
      var x = u * (stops.length - 1), n = Math.min(stops.length - 2, Math.floor(x));
      return stops[n].clone().lerp(stops[n + 1], x - n);
    }

    var row = NV + 1;
    var innerOff = (NU + 1) * row;

    // Outer convex surface (+X)
    var i, j, p, c;
    for (i = 0; i <= NU; i++) {
      var u = i / NU;
      c = lerpCol(outerCols, u);
      for (j = 0; j <= NV; j++) {
        var v = -1 + 2 * j / NV;
        p = sample(u, v);
        pos.push(p.xMid + p.halfT, p.y, p.z);
        col.push(c.r, c.g, c.b);
      }
    }
    // Inner concave surface (-X)
    for (i = 0; i <= NU; i++) {
      var u2 = i / NU;
      c = lerpCol(innerCols, u2);
      for (j = 0; j <= NV; j++) {
        var v2 = -1 + 2 * j / NV;
        p = sample(u2, v2);
        pos.push(p.xMid - p.halfT, p.y, p.z);
        col.push(c.r, c.g, c.b);
      }
    }

    function oIdx(ii, jj) { return ii * row + jj; }
    function iIdx(ii, jj) { return innerOff + ii * row + jj; }

    for (i = 0; i < NU; i++) {
      for (j = 0; j < NV; j++) {
        // Outer (+X normal: +Y x +Z = +X)
        idx.push(oIdx(i, j), oIdx(i + 1, j), oIdx(i, j + 1));
        idx.push(oIdx(i + 1, j), oIdx(i + 1, j + 1), oIdx(i, j + 1));
        // Inner (-X normal: +Z x +Y = -X)
        idx.push(iIdx(i, j), iIdx(i, j + 1), iIdx(i + 1, j));
        idx.push(iIdx(i, j + 1), iIdx(i + 1, j + 1), iIdx(i + 1, j));
      }
    }
    // Stitch perimeter rim cleanly (shares outer/inner edge positions to seal solid)
    for (i = 0; i < NU; i++) {
      // +Z edge (j = NV)
      idx.push(oIdx(i, NV), oIdx(i + 1, NV), iIdx(i, NV));
      idx.push(oIdx(i + 1, NV), iIdx(i + 1, NV), iIdx(i, NV));
      // -Z edge (j = 0)
      idx.push(oIdx(i, 0), iIdx(i, 0), oIdx(i + 1, 0));
      idx.push(iIdx(i, 0), iIdx(i + 1, 0), oIdx(i + 1, 0));
    }
    for (j = 0; j < NV; j++) {
      // Base edge (i = 0)
      idx.push(oIdx(0, j), oIdx(0, j + 1), iIdx(0, j));
      idx.push(oIdx(0, j + 1), iIdx(0, j + 1), iIdx(0, j));
      // Tip edge (i = NU)
      idx.push(oIdx(NU, j), iIdx(NU, j), oIdx(NU, j + 1));
      idx.push(iIdx(NU, j), iIdx(NU, j + 1), oIdx(NU, j + 1));
    }

    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }

  // 6 sculpted dark-jade outer calyx sepals underneath the lotus petals
  var sepalGeo = makePetalGeo(
    0.96, 0.56, 0.16, 0.05, 0.08, 0.022,
    [0x214A3B, 0x2B5B47, 0x3D6E55].map(K.lin),
    [0x315F4B, 0x457558, 0x6D8C65].map(K.lin)
  );
  var sepalMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, vertexColors: true, roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.2, envMapIntensity: 0.5
  });
  var sepals = [];
  for (var si = 0; si < 6; si++) {
    var sth = si * 2 * PI / 6 + PI / 6;
    var spiv = new THREE.Group();
    spiv.position.set(0.36 * Math.cos(sth), 0.18, 0.36 * Math.sin(sth));
    spiv.rotation.y = -sth;
    var smesh = new THREE.Mesh(sepalGeo, sepalMat);
    smesh.castShadow = smesh.receiveShadow = true;
    spiv.add(smesh);
    K.scene.add(spiv);
    sepals.push(spiv);
  }

  // 3 concentric petal tiers (8 each = 24 petals)
  var TIERS = [
    {
      count: 8, offset: 0, hingeR: 0.32, hingeY: 0.24,
      len: 1.92, width: 0.90, arch: 0.34, curl: 0.28, cup: 0.15, thick: 0.026,
      closed: 0.19, open: 1.24, rippleR: 2.02,
      outer: [0x3D5242, 0x6C2340, 0x581734].map(K.lin),
      inner: [0xF2BA68, 0xDF4856, 0xB82942].map(K.lin),
      emissive: 0xCF464C
    },
    {
      count: 8, offset: PI / 8, hingeR: 0.27, hingeY: 0.27,
      len: 1.62, width: 0.78, arch: 0.30, curl: 0.24, cup: 0.13, thick: 0.024,
      closed: 0.14, open: 1.02, rippleR: 1.66,
      outer: [0x6A2A43, 0x902C49, 0x7A1E3D].map(K.lin),
      inner: [0xFAD582, 0xEF724D, 0xD84152].map(K.lin),
      emissive: 0xEB724E
    },
    {
      count: 8, offset: 0, hingeR: 0.21, hingeY: 0.30,
      len: 1.30, width: 0.64, arch: 0.24, curl: 0.20, cup: 0.11, thick: 0.020,
      closed: 0.08, open: 0.72, rippleR: 1.24,
      outer: [0x8E3D52, 0xB1485F, 0x9B3250].map(K.lin),
      inner: [0xFFE9A8, 0xF8A66E, 0xE76A64].map(K.lin),
      emissive: 0xF6AE70
    }
  ];

  // Alternating symmetric activation order inside each ring for serene visual & stereo balance
  var RING_ORDER = [0, 4, 2, 6, 1, 5, 3, 7];

  // F major pentatonic across octaves (zero half-tones possible!)
  var OPEN_NOTES = [
    53, 55, 57, 60, 62, 60, 57, 65,
    62, 65, 67, 69, 72, 69, 67, 74,
    72, 74, 77, 79, 81, 79, 77, 81
  ];
  var CLOSE_NOTES = [
    79, 77, 74, 72, 74, 72, 69, 67,
    69, 67, 65, 62, 65, 62, 60, 57,
    60, 57, 55, 53, 57, 55, 53, 53
  ];

  var ringGeo = new THREE.RingGeometry(0.18, 0.22, 40);
  var petals = [], events = [];
  var petalGeos = TIERS.map(function (t) {
    return makePetalGeo(t.len, t.width, t.arch, t.curl, t.cup, t.thick, t.outer, t.inner);
  });

  // Assign opening times (outer -> mid -> inner) and closing times (inner -> mid -> outer)
  var openSeq = [];
  for (var ti = 0; ti < 3; ti++) {
    for (var oi = 0; oi < 8; oi++) {
      openSeq.push({ tier: ti, slot: RING_ORDER[oi] });
    }
  }

  openSeq.forEach(function (ref, idx) {
    var T = TIERS[ref.tier];
    var th = ref.slot * 2 * PI / T.count + T.offset;
    var tOpen = FIRST + idx * STEP;
    var closeIdx = 23 - idx; // exact mirror: inner closes first, outer closes last
    var tClose = 5.35 + closeIdx * STEP;
    var pan = +(0.52 * Math.cos(th)).toFixed(2);

    var openNote = OPEN_NOTES[idx];
    var closeNote = CLOSE_NOTES[closeIdx];
    events.push([+tOpen.toFixed(4), openNote, +(0.78 + 0.14 * (ref.tier / 2)).toFixed(2), pan]);
    events.push([+tClose.toFixed(4), closeNote, +(0.68 + 0.10 * ((2 - ref.tier) / 2)).toFixed(2), pan]);

    var pivot = new THREE.Group();
    pivot.position.set(T.hingeR * Math.cos(th), T.hingeY, T.hingeR * Math.sin(th));
    pivot.rotation.y = -th;

    var mat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff, vertexColors: true, roughness: 0.22, clearcoat: 0.85,
      clearcoatRoughness: 0.08, envMapIntensity: 0.62, emissive: K.lin(T.emissive), emissiveIntensity: 0.0
    });
    var mesh = new THREE.Mesh(petalGeos[ref.tier], mat);
    mesh.castShadow = mesh.receiveShadow = true;
    pivot.add(mesh);
    K.scene.add(pivot);

    var ripMat = new THREE.MeshBasicMaterial({
      color: K.lin(0xF6DFA8), transparent: true, opacity: 0, depthWrite: false
    });
    var rip = new THREE.Mesh(ringGeo, ripMat);
    rip.rotation.x = -PI / 2;
    rip.position.set(T.rippleR * Math.cos(th), 0.012, T.rippleR * Math.sin(th));
    K.scene.add(rip);

    petals.push({
      pivot: pivot, mat: mat, rip: rip, ripMat: ripMat,
      closed: T.closed, open: T.open, tOpen: tOpen, tClose: tClose,
      th: th, tier: ref.tier
    });
  });

  // Sculpted golden lotus seed pod (receptacle) at center, revealed at full bloom
  var podGrp = new THREE.Group();
  var podGeo = new THREE.LatheGeometry([
    [0.01, 0.18], [0.16, 0.24], [0.24, 0.36], [0.30, 0.50], [0.28, 0.56], [0.01, 0.58]
  ].map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 40);
  var podMat = new THREE.MeshPhysicalMaterial({
    color: K.lin(0xD89A2A), metalness: 0.65, roughness: 0.26, clearcoat: 0.6,
    emissive: K.lin(0xC87A18), emissiveIntensity: 0.08, envMapIntensity: 1.0
  });
  var pod = new THREE.Mesh(podGeo, podMat);
  pod.castShadow = pod.receiveShadow = true;
  podGrp.add(pod);

  // 7 dark-amber recessed lotus seed pips arranged on the flat top of the pod
  var pipGeo = new THREE.SphereGeometry(0.044, 16, 12);
  var pipMat = new THREE.MeshStandardMaterial({ color: K.lin(0x6B3A12), roughness: 0.38, metalness: 0.2 });
  for (var pi = 0; pi < 7; pi++) {
    var pip = new THREE.Mesh(pipGeo, pipMat);
    if (pi === 0) pip.position.set(0, 0.57, 0);
    else {
      var pa = (pi - 1) * 2 * PI / 6;
      pip.position.set(0.15 * Math.cos(pa), 0.555, 0.15 * Math.sin(pa));
    }
    pip.scale.y = 0.65;
    podGrp.add(pip);
  }
  K.scene.add(podGrp);

  // 12 golden stamen filaments with glowing pearl anthers circling the seed pod
  var stStemGeo = new THREE.CylinderGeometry(0.009, 0.012, 0.36, 10);
  stStemGeo.translate(0, 0.18, 0);
  var stPearlGeo = new THREE.SphereGeometry(0.036, 16, 12);
  var stPearlMat = new THREE.MeshPhysicalMaterial({
    color: K.lin(0xFFE08C), roughness: 0.18, metalness: 0.25, clearcoat: 1.0,
    emissive: K.lin(0xFFB844), emissiveIntensity: 0.2, envMapIntensity: 0.9
  });
  var stamens = [];
  for (var st = 0; st < 12; st++) {
    var sa = st * 2 * PI / 12;
    var sp = new THREE.Group();
    sp.position.set(0.24 * Math.cos(sa), 0.27, 0.24 * Math.sin(sa));
    sp.rotation.y = -sa;
    var filament = new THREE.Mesh(stStemGeo, brass);
    var anther = new THREE.Mesh(stPearlGeo, stPearlMat);
    anther.position.set(0, 0.37, 0);
    sp.add(filament, anther);
    K.scene.add(sp);
    stamens.push(sp);
  }

  // Two soft golden crown harp chimes right at full bloom
  var CROWN_T1 = 4.62, CROWN_T2 = 4.95;
  events.push([CROWN_T1, 84, 0.72, -0.18]);
  events.push([CROWN_T2, 77, 0.68, 0.18]);

  // Sort events chronologically for clarity
  events.sort(function (a, b) { return a[0] - b[0]; });

  // Soft sunlit directional key light with jitterable shadow position
  var key = new THREE.DirectionalLight(0xFFF3DF, 2.15);
  var hemi = new THREE.HemisphereLight(0xFFFBF2, 0xA89B86, 0.62);
  var rimLight = new THREE.DirectionalLight(0xD2E6F0, 0.45);
  rimLight.position.set(5, 4, -6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.015;
  var sc = key.shadow.camera;
  sc.left = -4.2; sc.right = 4.2; sc.top = 4.2; sc.bottom = -4.2; sc.near = 1; sc.far = 26;
  K.scene.add(key, hemi, rimLight);

  function easeInOut(x) {
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }
  function smooth01(x) {
    x = Math.max(0, Math.min(1, x));
    return x * x * (3 - 2 * x);
  }

  K.pose = function (t, a, b) {
    key.position.set(-4.6 + a * 1.4, 7.6 + b * 1.4, 6.2);
    var w = 2 * PI * t / DUR;
    // Gentle camera orbit drift; look slightly right so the basin sits left of Shorts buttons
    K.camera.position.set(0.65 * Math.sin(w), 18.4 + 0.45 * Math.cos(w), 18.6 + 0.35 * Math.sin(w));
    K.camera.lookAt(0.24, -0.25, 0.0);

    var tt = K.mod(t, DUR);

    // Overall bloom envelope for sepals, seed pod, and golden stamens
    var bloomSum = 0;

    petals.forEach(function (p) {
      var openAmt;
      if (tt < p.tOpen) openAmt = 0;
      else if (tt < p.tOpen + MOVE) {
        var u = (tt - p.tOpen) / MOVE;
        // Soft ease with a gentle porcelain settle at the end of opening
        openAmt = easeInOut(u) + 0.032 * Math.sin(u * PI) * Math.pow(u, 1.5);
      } else if (tt < p.tClose) {
        openAmt = 1;
      } else if (tt < p.tClose + MOVE) {
        var v = (tt - p.tClose) / MOVE;
        openAmt = 1 - easeInOut(v);
      } else {
        openAmt = 0;
      }
      bloomSum += Math.max(0, Math.min(1, openAmt));

      var tilt = p.closed + (p.open - p.closed) * openAmt;
      // Subtle living breath while open
      var breath = 0.012 * openAmt * Math.sin(2 * PI * tt / DUR * 2 + p.th);
      p.pivot.rotation.z = -(tilt + breath);

      // Soft warm glow pulse triggered at opening and closing events (wraps cleanly across DUR)
      var ageO = K.mod(t - p.tOpen, DUR);
      var ageC = K.mod(t - p.tClose, DUR);
      var pulseO = ageO < 1.1 ? Math.exp(-ageO * 3.4) : 0;
      var pulseC = ageC < 0.9 ? Math.exp(-ageC * 4.0) : 0;
      var glow = Math.max(pulseO, pulseC * 0.65);
      p.mat.emissiveIntensity = 0.05 * openAmt + 0.22 * glow;

      // Water ripple ring beneath the petal when it opens or closes
      var rAge = ageO < ageC ? ageO : ageC;
      var rStrength = ageO < ageC ? 0.58 : 0.36;
      if (rAge < 1.15) {
        var g = rAge / 1.15;
        p.rip.scale.setScalar(0.6 + 2.4 * (1 - (1 - g) * (1 - g)));
        p.ripMat.opacity = rStrength * Math.pow(1 - g, 1.55);
      } else {
        p.ripMat.opacity = 0;
      }
    });

    var bloomAvg = bloomSum / petals.length;

    // Sepals open subtly to cradle the outer petals above the water
    sepals.forEach(function (sp, idx) {
      var stilt = 0.54 + 0.64 * bloomAvg + 0.012 * Math.sin(w * 2 + idx);
      sp.rotation.z = -stilt;
    });

    // Golden seed pod gently rises and warms as the flower opens
    podGrp.position.y = 0.08 * bloomAvg;
    var c1 = K.mod(t - CROWN_T1, DUR), c2 = K.mod(t - CROWN_T2, DUR);
    var cPulse = Math.max(c1 < 1.2 ? Math.exp(-c1 * 2.8) : 0, c2 < 1.2 ? Math.exp(-c2 * 2.8) : 0);
    podMat.emissiveIntensity = 0.06 + 0.14 * bloomAvg + 0.22 * cPulse;
    stPearlMat.emissiveIntensity = 0.14 + 0.18 * bloomAvg + 0.42 * cPulse;

    // Stamens fan gracefully outward when the inner flower blooms
    stamens.forEach(function (st, i) {
      var fan = 0.08 + 0.66 * smooth01((bloomAvg - 0.35) / 0.65) + 0.03 * cPulse;
      st.rotation.z = -fan;
      st.position.y = 0.27 + 0.06 * bloomAvg;
      var scP = 1 + 0.18 * cPulse * (i % 2 ? 0.7 : 1.0);
      st.children[1].scale.setScalar(scP);
    });

    // Lily pads float softly on the gentle breathing water
    pads.forEach(function (pd, i) {
      pd.mesh.position.y = 0.008 + 0.008 * Math.sin(w * 2 + i * 1.3);
      pd.mesh.rotation.y = pd.baseRot + 0.025 * Math.sin(w + i * 1.1);
    });
  };

  K.start({ events: events });
})();
