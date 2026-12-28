/** A sculpted three-tier porcelain lotus rests in a glazed ceramic basin on warm travertine stone. All 24 petals unfold outward from a deep berry-and-jade bud into a rich coral-amber bloom, the golden stamen crown opens, and every petal folds gently back into a bud. */
(function () {
  'use strict';
  var DUR = 10.5, FIRST = 0.15, STEP = 0.175, MOVE = 0.85, PI = Math.PI;
  var K = LoopKit({ duration: DUR, sub: 12, fov: 28, glowFrom: 1.15, glow: 0.22, vignette: 0.44, exposure: 0.80 });

  // Warm sunlit gallery room for soft reflections (no harsh white hotspots)
  K.room(0xB8A692, [
    [-7, 7, 5, 7, 6, 3.4, 3.1, 2.7],
    [8, 3, 5, 3, 8, 1.5, 1.7, 2.0],
    [0, -8, 4, 8, 3, 0.7, 0.65, 0.6],
    [2, 10, -4, 9, 4, 1.3, 1.25, 1.2]
  ]);

  var brass = new THREE.MeshStandardMaterial({ color: K.lin(0xC99138), metalness: 1, roughness: 0.25, envMapIntensity: 1.2 });
  var brassSoft = new THREE.MeshStandardMaterial({ color: K.lin(0xB27A2B), metalness: 0.9, roughness: 0.34, envMapIntensity: 1.0 });

  // Warm sandstone / travertine table surface with deep rich tone so the cream basin pops crisply
  var tableMat = new THREE.MeshStandardMaterial({ color: K.lin(0xBFA992), roughness: 0.93, envMapIntensity: 0.2 });
  var table = K.mesh(new THREE.PlaneGeometry(50, 50), tableMat, 0, -0.24, 0);
  table.rotation.x = -PI / 2;
  table.castShadow = false;

  // Subtle stepped travertine coaster plinth framing the basin cleanly inside 9:16 margins
  var plinthGeo = new THREE.LatheGeometry([
    [0.01, -0.24], [3.26, -0.24], [3.34, -0.22], [3.34, -0.14], [3.26, -0.11], [0.01, -0.11]
  ].map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 84);
  var plinthMat = new THREE.MeshStandardMaterial({ color: K.lin(0xAA937B), roughness: 0.88, envMapIntensity: 0.22 });
  K.mesh(plinthGeo, plinthMat, 0, 0, 0);

  // Subtle brass inlay ring around the plinth edge
  var plinthRim = new THREE.Mesh(new THREE.TorusGeometry(3.28, 0.018, 12, 96), brassSoft);
  plinthRim.rotation.x = PI / 2;
  plinthRim.position.y = -0.115;
  K.scene.add(plinthRim);

  // Subtle concentric carved stone ring around the plinth
  var grooveGeo = new THREE.RingGeometry(3.82, 3.87, 96);
  var grooveMat = new THREE.MeshStandardMaterial({ color: K.lin(0x967F68), roughness: 0.92, envMapIntensity: 0.15 });
  var groove = new THREE.Mesh(grooveGeo, grooveMat);
  groove.rotation.x = -PI / 2;
  groove.position.y = -0.236;
  K.scene.add(groove);

  // Sculpted warm ivory-stone ceramic basin with steep inner wall passing cleanly through water at r=2.66
  var basinPts = [
    [0.01, -0.11], [2.06, -0.11], [2.56, -0.05], [2.88, 0.08],
    [3.04, 0.22], [3.08, 0.30], [3.00, 0.35], [2.84, 0.33],
    [2.72, 0.22], [2.66, 0.06], [2.65, -0.04], [2.46, -0.09], [0.01, -0.10]
  ].map(function (p) { return new THREE.Vector2(p[0], p[1]); });
  var basinGeo = new THREE.LatheGeometry(basinPts, 84);
  var basinMat = new THREE.MeshPhysicalMaterial({
    color: K.lin(0xCFC4B2), roughness: 0.38, clearcoat: 0.45, clearcoatRoughness: 0.20, envMapIntensity: 0.45
  });
  K.mesh(basinGeo, basinMat, 0, 0, 0);

  // Brass inlay rim & clean inner waterline brass bezel (completely prevents any wall/water z-fighting)
  var rimBand = new THREE.Mesh(new THREE.TorusGeometry(2.94, 0.036, 18, 96), brass);
  rimBand.rotation.x = PI / 2;
  rimBand.position.y = 0.335;
  rimBand.castShadow = rimBand.receiveShadow = true;
  K.scene.add(rimBand);

  var innerBrassRing = new THREE.Mesh(new THREE.TorusGeometry(2.65, 0.026, 14, 96), brassSoft);
  innerBrassRing.rotation.x = PI / 2;
  innerBrassRing.position.y = 0.026;
  K.scene.add(innerBrassRing);

  // Rich calm jewel-jade water surface ending cleanly INSIDE the steep basin wall (zero sawtooth edge!)
  var waterMat = new THREE.MeshPhysicalMaterial({
    color: K.lin(0x1B5456), roughness: 0.10, metalness: 0.08,
    clearcoat: 1.0, clearcoatRoughness: 0.06, envMapIntensity: 1.15
  });
  var water = K.mesh(new THREE.CircleGeometry(2.655, 84), waterMat, 0, 0.02, 0);
  water.rotation.x = -PI / 2;
  water.castShadow = false;

  // 5 organic emerald-jade lily pads nestled harmoniously inside the water ring
  function makePadGeo(radius, notch) {
    var s = new THREE.Shape(), segs = 44;
    s.moveTo(0.05 * radius, 0);
    for (var i = 0; i <= segs; i++) {
      var a = notch + (2 * PI - 2 * notch) * (i / segs);
      var rr = radius * (0.93 + 0.07 * Math.cos(a * 2) + 0.02 * Math.sin(a * 3));
      s.lineTo(rr * Math.cos(a), rr * Math.sin(a));
    }
    s.closePath();
    var g = new THREE.ExtrudeGeometry(s, { depth: 0.020, bevelEnabled: true, bevelThickness: 0.011, bevelSize: 0.016, bevelSegments: 3 });
    g.rotateX(-PI / 2);
    return g;
  }
  var padMat = new THREE.MeshPhysicalMaterial({
    color: K.lin(0x1E4E3E), roughness: 0.46, clearcoat: 0.28, clearcoatRoughness: 0.28, envMapIntensity: 0.4
  });
  var padData = [
    [2.16, 0.40, 0.42, 0.95],
    [2.12, 1.72, 0.34, 2.35],
    [2.15, 2.86, 0.45, 3.85],
    [2.14, 4.12, 0.36, 5.15],
    [2.16, 5.40, 0.41, 0.25]
  ];
  var pads = padData.map(function (d) {
    var m = K.mesh(makePadGeo(d[2], 0.22), padMat, d[0] * Math.cos(d[1]), 0.026, d[0] * Math.sin(d[1]));
    m.rotation.y = d[3];
    return { mesh: m, baseRot: d[3] };
  });

  // Sculpted jade-and-brass calyx pedestal anchoring the lotus solidly into the water
  var stemGeo = new THREE.LatheGeometry([
    [0.01, -0.04], [0.50, -0.03], [0.58, 0.06], [0.53, 0.16], [0.44, 0.24], [0.24, 0.26], [0.01, 0.24]
  ].map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 44);
  var calyxMat = new THREE.MeshPhysicalMaterial({
    color: K.lin(0x1F493A), roughness: 0.48, clearcoat: 0.25, clearcoatRoughness: 0.3, envMapIntensity: 0.4
  });
  K.mesh(stemGeo, calyxMat, 0, 0, 0);

  var calyxCollar = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.026, 12, 48), brassSoft);
  calyxCollar.rotation.x = PI / 2;
  calyxCollar.position.y = 0.08;
  K.scene.add(calyxCollar);

  // Closed thick sculpted lotus petal BufferGeometry with fuller shoulders, soft rounded tip, and separate inner/outer vertex colors
  // Local +Y = base->tip, local +X = outer convex back, local -X = inner concave face, local Z = width
  function makePetalGeo(len, maxW, archOut, tipCurl, cupDepth, baseT, outerCols, innerCols) {
    var NU = 16, NV = 10;
    var pos = [], col = [], idx = [];

    function sample(u, v) {
      // Lush broad lotus silhouette with soft rounded teardrop tip (no spiky needle point!)
      var baseW = Math.pow(Math.sin(PI * Math.pow(u, 0.66)), 0.56);
      var shoulder = 1.0 + 0.10 * Math.sin(PI * u) * u;
      var hw = 0.5 * maxW * Math.max(0.012, baseW * shoulder * (1 - 0.05 * u));
      var z = v * hw;
      var y = u * len;
      var spine = archOut * Math.sin(PI * Math.pow(u, 0.85)) - tipCurl * Math.pow(u, 2.5);
      var cup = -cupDepth * Math.sin(PI * u) * (v * v);
      var xMid = spine + cup;
      var edgeRound = Math.sqrt(Math.max(0, 1 - v * v));
      var halfT = baseT * (0.28 + 0.72 * edgeRound) * (1 - 0.64 * u) + 0.006;
      return { xMid: xMid, halfT: halfT, y: y, z: z };
    }

    function lerpCol(stops, u) {
      var x = u * (stops.length - 1), n = Math.min(stops.length - 2, Math.floor(x));
      return stops[n].clone().lerp(stops[n + 1], x - n);
    }

    var row = NV + 1;
    var innerOff = (NU + 1) * row;
    var i, j, p, c;

    // Outer convex surface (+X)
    for (i = 0; i <= NU; i++) {
      var u = i / NU;
      c = lerpCol(outerCols, u);
      for (j = 0; j <= NV; j++) {
        var v = -1 + 2 * j / NV;
        p = sample(u, v);
        // Subtle darker shading near petal edges gives rich dimensional sculpting
        var shade = 0.90 + 0.10 * Math.cos(v * PI * 0.45);
        pos.push(p.xMid + p.halfT, p.y, p.z);
        col.push(c.r * shade, c.g * shade, c.b * shade);
      }
    }
    // Inner concave surface (-X)
    for (i = 0; i <= NU; i++) {
      var u2 = i / NU;
      c = lerpCol(innerCols, u2);
      for (j = 0; j <= NV; j++) {
        var v2 = -1 + 2 * j / NV;
        p = sample(u2, v2);
        // Subtle concave crease depth along center spine
        var crease = 0.93 + 0.07 * (v2 * v2);
        pos.push(p.xMid - p.halfT, p.y, p.z);
        col.push(c.r * crease, c.g * crease, c.b * crease);
      }
    }

    function oIdx(ii, jj) { return ii * row + jj; }
    function iIdx(ii, jj) { return innerOff + ii * row + jj; }

    for (i = 0; i < NU; i++) {
      for (j = 0; j < NV; j++) {
        idx.push(oIdx(i, j), oIdx(i + 1, j), oIdx(i, j + 1));
        idx.push(oIdx(i + 1, j), oIdx(i + 1, j + 1), oIdx(i, j + 1));
        idx.push(iIdx(i, j), iIdx(i, j + 1), iIdx(i + 1, j));
        idx.push(iIdx(i, j + 1), iIdx(i + 1, j + 1), iIdx(i + 1, j));
      }
    }
    for (i = 0; i < NU; i++) {
      idx.push(oIdx(i, NV), oIdx(i + 1, NV), iIdx(i, NV));
      idx.push(oIdx(i + 1, NV), iIdx(i + 1, NV), iIdx(i, NV));
      idx.push(oIdx(i, 0), iIdx(i, 0), oIdx(i + 1, 0));
      idx.push(iIdx(i, 0), iIdx(i + 1, 0), oIdx(i + 1, 0));
    }
    for (j = 0; j < NV; j++) {
      idx.push(oIdx(0, j), oIdx(0, j + 1), iIdx(0, j));
      idx.push(oIdx(0, j + 1), iIdx(0, j + 1), iIdx(0, j));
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

  // 8 smaller outer calyx sepals sitting cleanly BELOW and BETWEEN the outer petals (zero clipping!)
  var sepalGeo = makePetalGeo(
    0.76, 0.44, 0.08, 0.04, 0.06, 0.020,
    [0x193E30, 0x224D3C, 0x2E5D46].map(K.lin),
    [0x244E3D, 0x33604B, 0x4A7559].map(K.lin)
  );
  var sepalMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, vertexColors: true, roughness: 0.46, clearcoat: 0.24, clearcoatRoughness: 0.28, envMapIntensity: 0.4
  });
  var sepals = [];
  for (var si = 0; si < 8; si++) {
    var sth = si * 2 * PI / 8 + PI / 8;
    var spiv = new THREE.Group();
    spiv.position.set(0.42 * Math.cos(sth), 0.14, 0.42 * Math.sin(sth));
    spiv.rotation.y = -sth;
    var smesh = new THREE.Mesh(sepalGeo, sepalMat);
    smesh.castShadow = smesh.receiveShadow = true;
    spiv.add(smesh);
    K.scene.add(spiv);
    sepals.push(spiv);
  }

  // 3 concentric petal tiers (8 each = 24 petals) with deeper, velvety satin porcelain colors
  var TIERS = [
    {
      count: 8, offset: 0, hingeR: 0.32, hingeY: 0.26,
      len: 1.88, width: 0.94, arch: 0.30, curl: 0.26, cup: 0.15, thick: 0.026,
      closed: 0.18, open: 1.24, rippleR: 1.98,
      outer: [0x334738, 0x5E1A36, 0x48102A].map(K.lin),
      inner: [0xDF963C, 0xCC3546, 0x9E1C36].map(K.lin),
      emissive: 0xB83238
    },
    {
      count: 8, offset: PI / 8, hingeR: 0.27, hingeY: 0.29,
      len: 1.58, width: 0.80, arch: 0.26, curl: 0.22, cup: 0.13, thick: 0.024,
      closed: 0.13, open: 1.00, rippleR: 1.62,
      outer: [0x581E37, 0x7E2240, 0x661532].map(K.lin),
      inner: [0xEAB24B, 0xDB563C, 0xBE2C40].map(K.lin),
      emissive: 0xD45238
    },
    {
      count: 8, offset: 0, hingeR: 0.21, hingeY: 0.32,
      len: 1.26, width: 0.66, arch: 0.22, curl: 0.19, cup: 0.11, thick: 0.020,
      closed: 0.07, open: 0.68, rippleR: 1.24,
      outer: [0x782A42, 0x9E3650, 0x862341].map(K.lin),
      inner: [0xF3CA6B, 0xE8864D, 0xD14A4C].map(K.lin),
      emissive: 0xE07D48
    }
  ];

  // Alternating symmetric activation order inside each ring
  var RING_ORDER = [0, 4, 2, 6, 1, 5, 3, 7];

  // F major pentatonic across octaves (zero half-tone clashes mathematically possible)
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

  // Delicate razor-thin ripple ring geometry
  var ringGeo = new THREE.RingGeometry(0.24, 0.258, 48);
  var petals = [], events = [];
  var petalGeos = TIERS.map(function (t) {
    return makePetalGeo(t.len, t.width, t.arch, t.curl, t.cup, t.thick, t.outer, t.inner);
  });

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
    var closeIdx = 23 - idx;
    var tClose = 5.35 + closeIdx * STEP;
    var pan = +(0.52 * Math.cos(th)).toFixed(2);

    events.push([+tOpen.toFixed(4), OPEN_NOTES[idx], +(0.78 + 0.14 * (ref.tier / 2)).toFixed(2), pan]);
    events.push([+tClose.toFixed(4), CLOSE_NOTES[closeIdx], +(0.68 + 0.10 * ((2 - ref.tier) / 2)).toFixed(2), pan]);

    var pivot = new THREE.Group();
    pivot.position.set(T.hingeR * Math.cos(th), T.hingeY, T.hingeR * Math.sin(th));
    pivot.rotation.y = -th;

    // Velvety satin porcelain material (no harsh plastic specular dots)
    var mat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff, vertexColors: true, roughness: 0.38, clearcoat: 0.24,
      clearcoatRoughness: 0.26, envMapIntensity: 0.42, emissive: K.lin(T.emissive), emissiveIntensity: 0.0
    });
    var mesh = new THREE.Mesh(petalGeos[ref.tier], mat);
    mesh.castShadow = mesh.receiveShadow = true;
    pivot.add(mesh);
    K.scene.add(pivot);

    var ripMat = new THREE.MeshBasicMaterial({
      color: K.lin(0xE8D29B), transparent: true, opacity: 0, depthWrite: false
    });
    var rip = new THREE.Mesh(ringGeo, ripMat);
    rip.rotation.x = -PI / 2;
    rip.position.set(T.rippleR * Math.cos(th), 0.025, T.rippleR * Math.sin(th));
    K.scene.add(rip);

    petals.push({
      pivot: pivot, mat: mat, rip: rip, ripMat: ripMat,
      closed: T.closed, open: T.open, tOpen: tOpen, tClose: tClose,
      th: th, tier: ref.tier
    });
  });

  // Sculpted golden lotus seed pod (receptacle)
  var podGrp = new THREE.Group();
  var podGeo = new THREE.LatheGeometry([
    [0.01, 0.20], [0.16, 0.26], [0.24, 0.38], [0.31, 0.52], [0.29, 0.59], [0.01, 0.61]
  ].map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 40);
  var podMat = new THREE.MeshPhysicalMaterial({
    color: K.lin(0xC88A20), metalness: 0.68, roughness: 0.28, clearcoat: 0.45,
    emissive: K.lin(0xA66212), emissiveIntensity: 0.06, envMapIntensity: 0.95
  });
  var pod = new THREE.Mesh(podGeo, podMat);
  pod.castShadow = pod.receiveShadow = true;
  podGrp.add(pod);

  // 7 dark-bronze recessed lotus seed pips
  var pipGeo = new THREE.SphereGeometry(0.046, 16, 12);
  var pipMat = new THREE.MeshStandardMaterial({ color: K.lin(0x4E280A), roughness: 0.42, metalness: 0.25 });
  for (var pi = 0; pi < 7; pi++) {
    var pip = new THREE.Mesh(pipGeo, pipMat);
    if (pi === 0) pip.position.set(0, 0.60, 0);
    else {
      var pa = (pi - 1) * 2 * PI / 6;
      pip.position.set(0.155 * Math.cos(pa), 0.585, 0.155 * Math.sin(pa));
    }
    pip.scale.y = 0.62;
    podGrp.add(pip);
  }
  K.scene.add(podGrp);

  // 12 warm antique-gold stamen filaments with amber pearl anthers
  var stStemGeo = new THREE.CylinderGeometry(0.010, 0.013, 0.40, 10);
  stStemGeo.translate(0, 0.20, 0);
  var stPearlGeo = new THREE.SphereGeometry(0.040, 16, 12);
  var stPearlMat = new THREE.MeshPhysicalMaterial({
    color: K.lin(0xEBB44A), roughness: 0.22, metalness: 0.35, clearcoat: 0.7,
    emissive: K.lin(0xD88A1E), emissiveIntensity: 0.12, envMapIntensity: 0.9
  });
  var stamens = [];
  for (var st = 0; st < 12; st++) {
    var sa = st * 2 * PI / 12;
    var sp = new THREE.Group();
    sp.position.set(0.24 * Math.cos(sa), 0.29, 0.24 * Math.sin(sa));
    sp.rotation.y = -sa;
    var filament = new THREE.Mesh(stStemGeo, brass);
    var anther = new THREE.Mesh(stPearlGeo, stPearlMat);
    anther.position.set(0, 0.41, 0);
    sp.add(filament, anther);
    K.scene.add(sp);
    stamens.push(sp);
  }

  var CROWN_T1 = 4.62, CROWN_T2 = 4.95;
  events.push([CROWN_T1, 84, 0.72, -0.18]);
  events.push([CROWN_T2, 77, 0.68, 0.18]);
  events.sort(function (a, b) { return a[0] - b[0]; });

  // Lower, warmer raking sunlight casts rich soft sculptural shadows across basin & travertine
  var key = new THREE.DirectionalLight(0xFFEDD0, 2.2);
  var hemi = new THREE.HemisphereLight(0xFFF6E8, 0x7A6A58, 0.56);
  var rimLight = new THREE.DirectionalLight(0xA6C8CE, 0.48);
  rimLight.position.set(6, 3.5, -5.5);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.014;
  var sc = key.shadow.camera;
  sc.left = -4.5; sc.right = 4.5; sc.top = 4.5; sc.bottom = -4.5; sc.near = 1; sc.far = 28;
  K.scene.add(key, hemi, rimLight);

  function easeInOut(x) {
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }
  function smooth01(x) {
    x = Math.max(0, Math.min(1, x));
    return x * x * (3 - 2 * x);
  }

  K.pose = function (t, a, b) {
    key.position.set(-7.2 + a * 1.3, 6.2 + b * 1.3, 5.4);
    var w = 2 * PI * t / DUR;
    // Frame the full basin and brass plinth cleanly with breathing margin on both sides
    K.camera.position.set(0.55 * Math.sin(w), 17.6 + 0.42 * Math.cos(w), 19.6 + 0.30 * Math.sin(w));
    K.camera.lookAt(0.20, 0.0, 0.0);

    var tt = K.mod(t, DUR);
    var bloomSum = 0;
    var outerOpen = [0, 0, 0, 0, 0, 0, 0, 0];

    petals.forEach(function (p) {
      var openAmt;
      if (tt < p.tOpen) openAmt = 0;
      else if (tt < p.tOpen + MOVE) {
        var u = (tt - p.tOpen) / MOVE;
        openAmt = easeInOut(u) + 0.03 * Math.sin(u * PI) * Math.pow(u, 1.5);
      } else if (tt < p.tClose) {
        openAmt = 1;
      } else if (tt < p.tClose + MOVE) {
        var v = (tt - p.tClose) / MOVE;
        openAmt = 1 - easeInOut(v);
      } else {
        openAmt = 0;
      }
      var clampedOpen = Math.max(0, Math.min(1, openAmt));
      bloomSum += clampedOpen;
      if (p.tier === 0) {
        var slotIdx = Math.round(p.th / (2 * PI / 8)) % 8;
        outerOpen[slotIdx] = clampedOpen;
      }

      var tilt = p.closed + (p.open - p.closed) * openAmt;
      var breath = 0.012 * openAmt * Math.sin(2 * PI * tt / DUR * 2 + p.th);
      p.pivot.rotation.z = -(tilt + breath);

      var ageO = K.mod(t - p.tOpen, DUR);
      var ageC = K.mod(t - p.tClose, DUR);
      var pulseO = ageO < 1.1 ? Math.exp(-ageO * 3.4) : 0;
      var pulseC = ageC < 0.9 ? Math.exp(-ageC * 4.0) : 0;
      var glow = Math.max(pulseO, pulseC * 0.6);
      p.mat.emissiveIntensity = 0.03 * openAmt + 0.14 * glow;

      var rAge = ageO < ageC ? ageO : ageC;
      var rStrength = ageO < ageC ? 0.56 : 0.34;
      if (rAge < 1.2) {
        var g = rAge / 1.2;
        p.rip.scale.setScalar(0.55 + 2.2 * (1 - (1 - g) * (1 - g)));
        p.ripMat.opacity = rStrength * Math.pow(1 - g, 1.6);
      } else {
        p.ripMat.opacity = 0;
      }
    });

    var bloomAvg = bloomSum / petals.length;

    // Each sepal opens ahead of/below its adjacent outer petals so it cradles cleanly underneath
    sepals.forEach(function (sp, idx) {
      var sOpen = Math.max(outerOpen[idx], outerOpen[(idx + 1) % 8]);
      var stilt = 0.88 + 0.56 * sOpen + 0.01 * Math.sin(w * 2 + idx);
      sp.rotation.z = -stilt;
    });

    podGrp.position.y = 0.08 * bloomAvg;
    var c1 = K.mod(t - CROWN_T1, DUR), c2 = K.mod(t - CROWN_T2, DUR);
    var cPulse = Math.max(c1 < 1.2 ? Math.exp(-c1 * 2.8) : 0, c2 < 1.2 ? Math.exp(-c2 * 2.8) : 0);
    podMat.emissiveIntensity = 0.05 + 0.10 * bloomAvg + 0.18 * cPulse;
    stPearlMat.emissiveIntensity = 0.10 + 0.14 * bloomAvg + 0.32 * cPulse;

    stamens.forEach(function (st, i) {
      var fan = 0.04 + 0.72 * smooth01((bloomAvg - 0.35) / 0.65) + 0.03 * cPulse;
      st.rotation.z = -fan;
      st.position.y = 0.29 + 0.06 * bloomAvg;
      var scP = 1 + 0.16 * cPulse * (i % 2 ? 0.7 : 1.0);
      st.children[1].scale.setScalar(scP);
    });

    pads.forEach(function (pd, i) {
      pd.mesh.position.y = 0.026 + 0.006 * Math.sin(w * 2 + i * 1.3);
      pd.mesh.rotation.y = pd.baseRot + 0.022 * Math.sin(w + i * 1.1);
    });
  };

  K.start({ events: events });
})();
