(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var V = K.V, lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many, drop = K.drop;

  H.hacks['shower-vinegar'] = function () {
    var g = new THREE.Group(), sh = O.showerHead(), head = sh.getObjectByName('head'), r = K.rng(19), i, NZ = 10, NS = 12, ND = 40;
    sh.position.x = -0.05; g.add(sh);
    // nozzle holes on the face, and chalky crust that blocks most of them
    var nz = []; nz.push([0, 0]); for (i = 0; i < NZ - 1; i++) { var a = i / (NZ - 1) * Math.PI * 2; nz.push([cos(a) * 0.095, sin(a) * 0.095]); }
    var holes = many(new THREE.SphereGeometry(1, 8, 6), mat(0x1E242A), NZ); holes.castShadow = false; head.add(holes);
    nz.forEach(function (p, k) { holes.set(k, p[0], -0.153, p[1], 0.014); });
    var cg = new THREE.SphereGeometry(1, 10, 8); cg.scale(1, 0.35, 1);
    var crust = many(cg, mat(0xF2EBD6), NS), cp = []; crust.castShadow = false; head.add(crust);
    for (i = 0; i < NS; i++) { var b = i / NS * Math.PI * 2 + r() * 0.4, d = 0.03 + r() * 0.09; cp.push([cos(b) * d, sin(b) * d, 0.022 + r() * 0.016]); }
    // water drops: a weak crooked dribble before, full straight streams after
    var drops = many(new THREE.SphereGeometry(1, 8, 6), mat(0x4FA8F0, 'gloss'), ND); drops.castShadow = false; head.add(drops);
    // bag of vinegar tied over the head
    var bag = new THREE.Group(); head.add(bag);
    bag.add(mesh(K.lathe([[0.02, -0.36], [0.15, -0.34], [0.21, -0.24], [0.19, -0.1], [0.08, -0.02], [0.065, 0.02]], 32), clear(0xEAF6FF, 0.32)));
    bag.add(mesh(K.lathe([[0.0, -0.345], [0.14, -0.33], [0.195, -0.24], [0.2, -0.17], [0, -0.17]], 32), clear(0xE8C860, 0.86)));
    var band = mesh(new THREE.TorusGeometry(0.068, 0.016, 8, 24), mat(0xE0483C, 'gloss'), 0, 0.0, 0); band.rotation.x = Math.PI / 2; bag.add(band);
    var stars = [0, 1].map(function () { var q = new THREE.Group(); [[0.035, 0.14], [0.14, 0.035]].forEach(function (d) { var b = mesh(new THREE.OctahedronGeometry(1, 0), mat(0xFFF6B0, 'gloss')); b.scale.set(d[0], d[1], 0.022); q.add(b); }); K.shadows(q, false); g.add(q); return q; });
    var yes = O.badge(true), no = O.badge(false); g.add(yes); g.add(no);
    return { group: g, zoom: 1.05, update: function (s, c) {
      var on = ease(s, c.go - 0.3, c.act0 + 0.2), off = ease(s, c.act1 - 0.1, c.open + 0.15), fit = on * (1 - off);
      bag.visible = on > 0 && off < 1;
      bag.position.set(0, lerp(-0.45, 0, fit) - off * 0.2, off * 0.25); bag.scale.setScalar(Math.max(1e-3, lerp(0.4, 1, on)));
      for (i = 0; i < NS; i++) { var q = cp[i]; crust.set(i, q[0], -0.156, q[1], q[2] * (1 - ease(s, c.act0 + 0.4, c.act1 - 0.3))); }
      // spray: before = two crooked weak jets, after = every hole sprays straight
      var before = s < c.go - 0.2, after = s > c.open;
      for (i = 0; i < ND; i++) {
        var k = i % NZ, ph = ((s * 1.7 + i * 0.137) % 1), p = nz[k], v = 0;
        if (after) v = 0.018;
        else if (before && (k === 2 || k === 6) && i < 20) v = 0.016;
        if (v === 0) { drops.set(i, 0, 0, 0, 1e-4); continue; }
        var sx = after ? 0 : (k === 2 ? 0.55 : -0.7), sz = after ? 0 : 0.4, dist = ph * (after ? 0.5 : 0.28);
        drops.set(i, p[0] + sx * dist, -0.16 - dist + (after ? 0 : dist * dist * 1.2), p[1] + sz * dist, v * (1 - ph * 0.3));
      }
      no.position.set(0.45, 0.3, 0.25); no.scale.setScalar(Math.max(1e-3, K.pop(s, c.tip + 0.6, 0.35) * (1 - ease(s, c.go - 0.4, c.go - 0.1))));
      stars.forEach(function (q, k) { q.position.set(k ? 0.3 : -0.35, k ? 0.62 : 0.5, 0.15); var w = K.pop(s, c.open + 0.15 + k * 0.2, 0.35) * (1 - ease(s, c.why + 0.6, c.why + 1)); q.scale.setScalar(Math.max(1e-3, w * (0.8 + 0.2 * sin(s * 9 + k)))); });
      yes.position.set(0.45, 0.3, 0.25); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.45, 0.4)));
    } };
  };
})();
