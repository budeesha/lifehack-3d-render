/** 24 rounded ceramic tiles in a stone-and-brass tray flip one by one in an inward spiral wave and settle back with a soft wooden tap. */
(function () {
  'use strict';
  var DUR = 9.6, COLS = 4, ROWS = 6, N = COLS * ROWS, FIRST = 0.15, STEP = DUR / N, FLIP = 1.35, PITCH = 0.80, PI = Math.PI;
  var K = LoopKit({ duration: DUR, sub: 12, fov: 26, glowFrom: 0.95, glow: 0.35, vignette: 0.42, exposure: 0.88 });

  K.room(0xD4C8BA, [[-6, 7, 7, 6, 6, 4.8, 4.6, 4.3], [8, 2, 6, 3, 8, 2.5, 2.6, 2.9], [0, -8, 4, 8, 3, 1.2, 1.1, 1.0], [2, 9, -2, 8, 3, 1.8, 1.8, 1.8]]);

  var backdrop = K.mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: K.lin(0xEAE2D7), roughness: 0.92, envMapIntensity: 0.3 }), 0, 0, -0.55);
  backdrop.castShadow = false;

  var brass = new THREE.MeshStandardMaterial({ color: K.lin(0xDFB15B), metalness: 1, roughness: 0.24, envMapIntensity: 1.25 });
  var stone = new THREE.MeshStandardMaterial({ color: K.lin(0xDDD4C8), roughness: 0.78, envMapIntensity: 0.35 });
  var recessMat = new THREE.MeshStandardMaterial({ color: K.lin(0xC6BBB0), roughness: 0.88, envMapIntensity: 0.25 });

  function roundedRectShape(w, h, r) {
    var s = new THREE.Shape(), hw = w / 2, hh = h / 2;
    s.moveTo(-hw + r, -hh); s.lineTo(hw - r, -hh); s.quadraticCurveTo(hw, -hh, hw, -hh + r);
    s.lineTo(hw, hh - r); s.quadraticCurveTo(hw, hh, hw - r, hh);
    s.lineTo(-hw + r, hh); s.quadraticCurveTo(-hw, hh, -hw, hh - r);
    s.lineTo(-hw, -hh + r); s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
    return s;
  }

  // Tray base and brass frame
  var trayW = COLS * PITCH + 0.36, trayH = ROWS * PITCH + 0.36;
  var trayGeo = new THREE.ExtrudeGeometry(roundedRectShape(trayW, trayH, 0.22), { depth: 0.24, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 4 });
  trayGeo.translate(0, 0, -0.34);
  K.mesh(trayGeo, stone, 0, 0, 0);

  var rimGeo = new THREE.ExtrudeGeometry(roundedRectShape(trayW + 0.12, trayH + 0.12, 0.26), { depth: 0.14, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.025, bevelSegments: 3 });
  rimGeo.translate(0, 0, -0.30);
  K.mesh(rimGeo, brass, 0, 0, 0);

  // Tile geometry (centered at z=0) + brass back inlay plate
  var tileGeo = new THREE.ExtrudeGeometry(roundedRectShape(0.60, 0.60, 0.10), { depth: 0.10, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.035, bevelSegments: 5 });
  tileGeo.translate(0, 0, -0.05);
  var inlayGeo = new THREE.ExtrudeGeometry(roundedRectShape(0.42, 0.42, 0.06), { depth: 0.02, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2 });
  inlayGeo.translate(0, 0, -0.095);
  var slotGeo = new THREE.ExtrudeGeometry(roundedRectShape(0.66, 0.66, 0.11), { depth: 0.02, bevelEnabled: false });
  slotGeo.translate(0, 0, -0.10);
  var ringGeo = new THREE.RingGeometry(0.32, 0.365, 48);

  // Spiral order (outside-in clockwise)
  var order = [], r0 = 0, r1 = ROWS - 1, c0 = 0, c1 = COLS - 1, r, c;
  while (r0 <= r1 && c0 <= c1) {
    for (c = c0; c <= c1; c++) order.push([r0, c]);
    r0++;
    for (r = r0; r <= r1; r++) order.push([r, c1]);
    c1--;
    if (r0 <= r1) { for (c = c1; c >= c0; c--) order.push([r1, c]); r1--; }
    if (c0 <= c1) { for (r = r1; r >= r0; r--) order.push([r, c0]); c0++; }
  }

  var stops = [0x1F6E78, 0x2F8E8B, 0x5BA88E, 0xD69A3A, 0xD96B43, 0xB94446].map(K.lin);
  function tone(u) { var x = u * (stops.length - 1), n = Math.min(stops.length - 2, Math.floor(x)); return stops[n].clone().lerp(stops[n + 1], x - n); }

  var SCALE = [60, 62, 64, 67, 69, 72, 74, 76, 79];
  var tiles = [], events = [];
  order.forEach(function (rc, i) {
    var row = rc[0], col = rc[1];
    var x = (col - (COLS - 1) / 2) * PITCH;
    var y = ((ROWS - 1) / 2 - row) * PITCH;
    var u = i / (N - 1);
    var colLin = tone(u);
    var tLand = FIRST + i * STEP;
    var note = SCALE[i % SCALE.length];
    if (i >= 12) note = SCALE[(SCALE.length - 1) - (i - 12) % SCALE.length];
    events.push([+tLand.toFixed(4), note, +(0.75 + 0.2 * Math.sin(u * PI)).toFixed(2), +(x / 2.2).toFixed(2)]);

    K.mesh(slotGeo, recessMat, x, y, 0);
    var ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: colLin, transparent: true, opacity: 0, depthWrite: false }));
    ring.position.set(x, y, -0.075);
    K.scene.add(ring);

    var mat = new THREE.MeshPhysicalMaterial({ color: colLin, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 0.65, emissive: colLin, emissiveIntensity: 0.02 });
    var grp = new THREE.Group();
    grp.position.set(x, y, 0);
    var body = new THREE.Mesh(tileGeo, mat); body.castShadow = body.receiveShadow = true;
    var inlay = new THREE.Mesh(inlayGeo, brass); inlay.castShadow = inlay.receiveShadow = true;
    grp.add(body, inlay);
    K.scene.add(grp);

    tiles.push({ grp: grp, mat: mat, ring: ring, tLand: tLand, axis: i % 2 });
  });

  var key = new THREE.DirectionalLight(0xFFF3E4, 2.0), hemi = new THREE.HemisphereLight(0xFFFFFF, 0xD0BEAA, 0.58);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.012;
  var s = key.shadow.camera; s.left = -4; s.right = 4; s.top = 5; s.bottom = -5; s.near = 1; s.far = 30;
  K.scene.add(key, hemi);

  function easeInOut(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }

  K.pose = function (t, a, b) {
    key.position.set(-4.0 + a * 1.4, 4.8 + b * 1.4, 10.5);
    var w = 2 * PI * t / DUR;
    K.camera.position.set(0.45 * Math.sin(w), -5.2 + 0.28 * Math.cos(w), 18.6);
    K.camera.lookAt(0.14, -0.30, 0);

    tiles.forEach(function (e) {
      var age = K.mod(t - e.tLand, DUR);
      var z = 0, rx = 0, ry = 0, hit = 0;

      if (age >= DUR - FLIP) {
        var p = 1 - (DUR - age) / FLIP;
        var ep = easeInOut(p);
        z = 0.62 * Math.sin(PI * p);
        var ang = 2 * PI * ep;
        if (e.axis === 0) rx = ang; else ry = ang;
      } else if (age < 0.65) {
        z = -0.014 * Math.exp(-age * 9) * Math.sin(age * 24);
        hit = Math.exp(-age * 4.5);
      }

      e.grp.position.z = z;
      e.grp.rotation.set(rx, ry, 0);
      e.mat.emissiveIntensity = 0.02 + 0.26 * hit;

      if (age < 0.85) {
        var g = age / 0.85, sc = 0.92 + 0.36 * (1 - (1 - g) * (1 - g));
        e.ring.scale.set(sc, sc, 1);
        e.ring.material.opacity = 0.65 * Math.pow(1 - g, 1.6);
      } else {
        e.ring.material.opacity = 0;
      }
    });
  };

  K.start({ events: events });
})();
