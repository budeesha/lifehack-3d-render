(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var V = K.V, lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many, drop = K.drop;

  H.hacks['teabag-mirror'] = function () {
    var g = new THREE.Group(), r = K.rng(23), MY = 0.4, MR = 0.25, N = 12, i;
    var gold = mat(0xC98A22, 'gloss');
    g.add(mesh(K.lathe([[0, 0], [0.17, 0], [0.19, 0.03], [0.15, 0.06], [0, 0.065]], 36), gold));
    g.add(mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.12, 14), gold, 0, 0.1, 0));
    g.add(mesh(new THREE.TorusGeometry(MR + 0.025, 0.04, 14, 48), gold, 0, MY, 0));
    var glassM = mat(0x8C9AA3, 'gloss').clone(), dullC = glassM.color.clone(), brightC = new THREE.Color(0x5E9ED8).convertSRGBToLinear();
    var glass = mesh(new THREE.CylinderGeometry(MR + 0.01, MR + 0.01, 0.03, 48), glassM, 0, MY, 0); glass.rotation.x = Math.PI / 2; g.add(glass);
    var shine = [[-0.07, 0.05, 0.24], [0.08, -0.06, 0.12]].map(function (p) { var b = mesh(K.roundBox(0.045, p[2], 0.012, 0.012), mat(0xFFFFFF, 'gloss'), p[0], MY + p[1], 0.02); b.rotation.z = -0.7; b.castShadow = false; g.add(b); return b; });
    // chalky water spots, rubbed off one by one in a loop around the mirror
    var sg = new THREE.SphereGeometry(1, 12, 8); sg.scale(1, 1, 0.3);
    var spots = many(sg, mat(0xF2EBD6), N), sp = []; spots.castShadow = false; g.add(spots);
    for (i = 0; i < N; i++) { var a = i / N * Math.PI * 2 + 0.3 + (r() - 0.5) * 0.3, d = i % 3 === 2 ? 0.07 + r() * 0.04 : 0.15 + r() * 0.05; sp.push([cos(a) * d, MY + sin(a) * d, 0.028 + r() * 0.018]); }
    var bag = new THREE.Group(), tea = mat(0x8A5428); g.add(bag);
    bag.add(mesh(K.roundBox(0.15, 0.19, 0.05, 0.022), tea));
    bag.add(mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.16, 6), mat(0xFFFFFF), 0, 0.17, 0));
    bag.add(mesh(K.roundBox(0.075, 0.065, 0.018, 0.007), mat(0xE8662E, 'gloss'), 0, 0.27, 0));
    var stars = [0, 1].map(function () { var q = new THREE.Group(); [[0.035, 0.14], [0.14, 0.035]].forEach(function (d) { var b = mesh(new THREE.OctahedronGeometry(1, 0), mat(0xFFF6B0, 'gloss')); b.scale.set(d[0], d[1], 0.022); q.add(b); }); K.shadows(q, false); g.add(q); return q; });
    var yes = O.badge(true); g.add(yes);
    function spotAt(k) { k = Math.max(0, Math.min(N - 1, k)); return sp[k]; }
    return { group: g, zoom: 1.15, update: function (s, c) {
      var L = c.act1 - c.act0, u = K.clamp01((s - c.act0) / L) * N - 0.5, k = Math.floor(u), f = ease(u - k, 0, 0.6);
      var a0 = spotAt(k), a1 = spotAt(k + 1), wig = s > c.act0 && s < c.act1 ? 0.025 : 0;
      var rx = lerp(a0[0], a1[0], f) + cos(s * 22) * wig, ry = lerp(a0[1], a1[1], f) + sin(s * 22) * wig;
      // bag pops in lying on the table, lifts to the mirror, rubs, then goes back
      var up = ease(s, c.go - 0.4, c.act0), back = ease(s, c.act1, c.open + 0.35), on = up * (1 - back);
      var rest = [-0.5, 0.03, 0.22];
      bag.visible = s > c.tip + 0.3;
      bag.position.set(lerp(rest[0], rx, on), lerp(rest[1], ry, on) + sin(up * Math.PI) * 0.08 * (1 - back), lerp(rest[2], 0.075, on));
      bag.rotation.set(lerp(-Math.PI / 2, 0, on), 0, lerp(0.4, sin(s * 11) * 0.15, on));
      bag.scale.setScalar(Math.max(1e-3, K.pop(s, c.tip + 0.3, 0.4))); shadows(bag, on === 0);
      for (i = 0; i < N; i++) { var t = c.act0 + (i + 0.55) / N * L, p = sp[i]; spots.set(i, p[0], p[1], 0.02, p[2] * (1 - ease(s, t, t + 0.12))); }
      var clean = ease(s, c.act0, c.act1); glassM.color.copy(dullC).lerp(brightC, clean); glassM.roughness = lerp(0.55, 0.15, clean); glassM.metalness = lerp(0.1, 0.45, clean);
      shine.forEach(function (b, n) { b.scale.set(1, Math.max(1e-3, K.pop(s, c.open + n * 0.15, 0.35)), 1); });
      stars.forEach(function (q, n) { q.position.set(n ? 0.17 : -0.16, MY + (n ? -0.13 : 0.17), 0.09); var v = K.pop(s, c.open + 0.15 + n * 0.2, 0.35) * (1 - ease(s, c.why + 0.6, c.why + 1)); q.scale.setScalar(Math.max(1e-3, v * (0.8 + 0.2 * sin(s * 9 + n)))); });
      yes.position.set(0.48, 0.3, 0.25); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.45, 0.4)));
    } };
  };
})();
