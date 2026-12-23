(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, shadows = K.shadows, many = K.many, drop = K.drop;

  H.hacks['avocado-masher'] = function () {
    var g = new THREE.Group(), i, r = K.rng(29), N = 40;
    var bowl = O.plate({ r: 0.4, rim: 0xD9480F }); g.add(bowl);
    // two avocado halves, flat face up, pit hole showing
    var halves = [-1, 1].map(function (k) {
      var h = new THREE.Group();
      var dome = mesh(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat(0x2F5A16, 'gloss')); dome.scale.set(0.13, 0.11, 0.17); h.add(dome);
      var face = mesh(new THREE.CylinderGeometry(1, 1, 0.02, 26), mat(0x9CCB2E, 'gloss')); face.scale.set(0.125, 1, 0.165); h.add(face);
      var ring = mesh(new THREE.CylinderGeometry(1, 1, 0.022, 26), mat(0xE6EE8A, 'gloss')); ring.scale.set(0.06, 1, 0.075); h.add(ring);
      if (k > 0) h.add(mesh(new THREE.SphereGeometry(0.065, 18, 14), mat(0x7A4A22, 'gloss'), 0, 0.02, 0));
      h.userData.k = k; g.add(h); return h;
    });
    // diced cubes appear where the halves were
    var cubes = many(K.roundBox(0.065, 0.065, 0.065, 0.016), mat(0xA9CF3A, 'gloss'), N), pts = [];
    for (i = 0; i < N; i++) { var a = r() * Math.PI * 2, d = Math.sqrt(r()) * 0.24; pts.push([cos(a) * d, sin(a) * d * 0.9, r(), r() * 3]); }
    g.add(cubes);
    var dummy = new THREE.Object3D();
    // potato masher: handle, neck and a chunky grid plate
    var masher = new THREE.Group(), steel = mat(0xB9C3CC, 'metal');
    masher.add(mesh(K.roundBox(0.36, 0.035, 0.3, 0.015), steel, 0, 0, 0));
    var holes = many(K.roundBox(0.065, 0.04, 0.065, 0.01), mat(0x46505A), 12);
    for (i = 0; i < 12; i++) holes.set(i, -0.12 + (i % 4) * 0.08, 0.002, -0.08 + Math.floor(i / 4) * 0.08, 1);
    masher.add(holes);
    [-1, 1].forEach(function (k) { var rod = mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.3, 10), steel, k * 0.1, 0.15, 0); rod.rotation.z = -k * 0.32; masher.add(rod); });
    masher.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.24, 16), mat(0x1E6FC4, 'gloss'), 0, 0.4, 0));
    masher.add(mesh(new THREE.SphereGeometry(0.04, 14, 10), mat(0x1E6FC4, 'gloss'), 0, 0.52, 0));
    g.add(masher);
    var yes = O.badge(true); g.add(yes);
    return { group: g, zoom: 1.15, update: function (s, c) {
      halves.forEach(function (h, j) {
        var t = c.tip + 0.7 + j * 0.35; h.visible = s > t - 0.45;
        h.position.set(h.userData.k * 0.15, drop(s, t, 0.16, 0.5), 0); h.rotation.set(0.75, h.userData.k * 0.25, 0); shadows(h, s > t);
      });
      // masher comes down twice
      var come = ease(s, c.go, c.act0 + 0.2), leave = ease(s, c.act1 - 0.1, c.act1 + 0.4);
      var p1 = ease(s, c.act0 + 0.25, c.act0 + 0.5) - ease(s, c.act0 + 0.7, c.act0 + 0.95);
      var p2 = ease(s, c.act0 + 1.15, c.act0 + 1.4) - ease(s, c.act0 + 1.6, c.act0 + 1.85);
      var press = Math.max(p1, p2);
      masher.visible = come > 0 && leave < 1;
      masher.position.set(leave * 0.7, lerp(0.7, 0.45, come) - press * 0.3 + leave * 0.2, 0.02); masher.rotation.set(0.25 * (1 - press), 0, -leave * 0.6);
      shadows(masher, false);
      var cut = ease(s, c.act0 + 0.4, c.act0 + 0.5), fall = ease(s, c.act0 + 1.4, c.act1 + 0.2);
      halves.forEach(function (h) { h.scale.set(1, 1 - cut * 0.4, 1); if (cut >= 1) h.visible = false; });
      for (i = 0; i < N; i++) {
        var p = pts[i], k = cut >= 1 ? 1 : 0;
        // cubes start in two grid patches and settle into a heap
        var gx = (p[0] < 0 ? -0.15 : 0.15) + Math.round(p[0] * 10 % 1 * 2) * 0.07 - 0.035, gz = Math.round(p[1] * 6) * 0.07 * 0.6;
        dummy.position.set(lerp(gx, p[0] * 1.2, fall), lerp(0.13, 0.08 + p[2] * 0.07, fall), lerp(gz, p[1] * 0.9 + 0.04, fall));
        dummy.rotation.set(p[3] * fall, p[3], 0); dummy.scale.setScalar(Math.max(1e-4, k)); dummy.updateMatrix(); cubes.setMatrixAt(i, dummy.matrix);
      }
      cubes.instanceMatrix.needsUpdate = true;
      yes.position.set(0.52, 0.42, 0.25); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.5, 0.4)));
    } };
  };
})();
