(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var V = K.V, lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many, drop = K.drop;

  H.hacks['ginger-spoon'] = function () {
    var g = new THREE.Group(), root = new THREE.Group(), r = K.rng(41), i, LU = O.gingerLumps, ORDER = [1, 0, 3, 2, 4], NP = 15;
    root.scale.setScalar(1.35); root.position.set(-0.02, 0, 0); g.add(root);
    var flesh = mat(0xF2C53D, 'gloss'), skin = mat(0xA8723E), skins = [];
    LU.forEach(function (p) {
      var f = ball(1, flesh, p[0], p[1], p[2]); f.scale.set(p[3], p[4], p[5]); root.add(f);
      var k = ball(1, skin, p[0], p[1], p[2]); k.scale.set(p[3] * 1.07, p[4] * 1.07, p[5] * 1.07); root.add(k); skins.push(k);
    });
    // brown peel curls that fly off and land on the table in front
    var cg = new THREE.TorusGeometry(1, 0.38, 6, 12, Math.PI * 1.3), curls = many(cg, mat(0x8E5A2E), NP), cp = []; g.add(curls);
    for (i = 0; i < NP; i++) cp.push({ lump: ORDER[i % 5], x: -0.42 + r() * 0.84, z: 0.28 + r() * 0.12, rot: r() * 6, k: 0.025 + r() * 0.012, d: r() * 0.3 });
    // spoon held by its handle, cup edge scraping the top of each knob
    var pivot = new THREE.Group(), spoon = O.spoon(); spoon.position.x = 0.3; pivot.add(spoon); pivot.scale.setScalar(1.25); g.add(pivot);
    var stars = [0, 1].map(function () { var q = new THREE.Group(); [[0.035, 0.14], [0.14, 0.035]].forEach(function (d) { var b = mesh(new THREE.OctahedronGeometry(1, 0), mat(0xFFF6B0, 'gloss')); b.scale.set(d[0], d[1], 0.022); q.add(b); }); K.shadows(q, false); g.add(q); return q; });
    var yes = O.badge(true); g.add(yes);
    function top(n) { var p = LU[n]; return [p[0] * 1.35 - 0.02, (p[1] + p[4]) * 1.35 + 0.01, p[2] * 1.35]; }
    return { group: g, zoom: 1.2, update: function (s, c) {
      var L = c.act1 - c.act0, u = K.clamp01((s - c.act0) / L) * 5, k = Math.min(4, Math.floor(u)), f = u - k;
      var a = top(ORDER[k]), b = top(ORDER[Math.min(4, k + 1)]), hop = ease(f, 0.75, 1), on = ease(s, c.go - 0.3, c.act0) * (1 - ease(s, c.act1, c.open + 0.4));
      var stroke = s > c.act0 && s < c.act1 ? sin(f * Math.PI * 4) * 0.05 : 0;
      var px = lerp(a[0], b[0], hop) + stroke, py = lerp(a[1], b[1], hop) + sin(hop * Math.PI) * 0.06, pz = lerp(a[2], b[2], hop) + 0.04;
      pivot.visible = s > c.tip + 0.2;
      pivot.position.set(lerp(0.75, px, on), lerp(0.08, py, on), lerp(0.3, pz, on));
      pivot.rotation.set(0, lerp(0, -0.5, on), lerp(0, 0.85, on)); shadows(pivot, on === 0);
      pivot.scale.setScalar(1.25 * Math.max(1e-3, K.pop(s, c.tip + 0.2, 0.4)));
      // each knob loses its skin when the spoon passes it
      ORDER.forEach(function (n, j) { var t = c.act0 + (j + 0.55) / 5 * L, p = LU[n], q = lerp(1.07, 0.9, ease(s, t - 0.15, t + 0.15)); skins[n].scale.set(p[3] * q, p[4] * q, p[5] * q); skins[n].visible = q > 0.92; });
      for (i = 0; i < NP; i++) {
        var P = cp[i], j = ORDER.indexOf(P.lump), t0 = c.act0 + (j + 0.4 + P.d) / 5 * L, w = K.clamp01((s - t0) / 0.45), st = top(P.lump);
        if (s < t0) { curls.set(i, 0, 0, 0, 1e-4); continue; }
        curls.set(i, lerp(st[0], P.x, w), lerp(st[1], 0.02, w) + sin(w * Math.PI) * 0.18, lerp(st[2] + 0.05, P.z, w), P.k);
      }
      stars.forEach(function (q, n) { q.position.set(n ? 0.3 : -0.3, n ? 0.38 : 0.32, 0.15); var v = K.pop(s, c.open + 0.15 + n * 0.2, 0.35) * (1 - ease(s, c.why + 0.6, c.why + 1)); q.scale.setScalar(Math.max(1e-3, v * (0.8 + 0.2 * sin(s * 9 + n)))); });
      yes.position.set(0.5, 0.42, 0.2); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.45, 0.4)));
    } };
  };
})();
