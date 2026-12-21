(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var V = K.V, lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many, drop = K.drop;

  H.hacks['toothpaste-sneakers'] = function () {
    var g = new THREE.Group(), shoe = new THREE.Group(), r = K.rng(58), i, N = 7; g.add(shoe); shoe.position.x = -0.04;
    var upperM = mat(0x9C8A6E).clone(), dirtyC = upperM.color.clone(), whiteC = new THREE.Color(0xFFFFFF).convertSRGBToLinear();
    var sole = mat(0xF4F1EA, 'gloss'), dark = mat(0x3A3440);
    shoe.add(mesh(K.roundBox(0.72, 0.075, 0.29, 0.034), sole, 0, 0.038, 0));
    shoe.add(mesh(K.roundBox(0.3, 0.27, 0.26, 0.09), upperM, 0.18, 0.17, 0));
    var toe = ball(1, upperM, -0.1, 0.075, 0); toe.scale.set(0.27, 0.13, 0.13); shoe.add(toe);
    var mid = ball(1, upperM, 0.02, 0.13, 0); mid.scale.set(0.18, 0.13, 0.128); shoe.add(mid);
    var hole = ball(1, dark, 0.22, 0.3, 0); hole.scale.set(0.09, 0.025, 0.09); shoe.add(hole);
    var tongue = mesh(K.roundBox(0.1, 0.16, 0.14, 0.045), upperM, 0.1, 0.27, 0); tongue.rotation.z = 0.35; shoe.add(tongue);
    [-0.07, 0.0, 0.06].forEach(function (x, n) { var l = mesh(K.roundBox(0.035, 0.03, 0.27, 0.013), mat(0xE0483C, 'gloss'), x, 0.19 + n * 0.035, 0); l.rotation.z = -0.5; shoe.add(l); });
    shoe.add(mesh(K.roundBox(0.6, 0.03, 0.296, 0.014), mat(0x2F8FE0, 'gloss'), 0.02, 0.08, 0));
    // brown scuffs on the side facing the camera, each later covered by a blob of paste
    var sg = new THREE.SphereGeometry(1, 14, 10); sg.scale(1, 0.7, 0.3);
    var scuffs = many(sg, mat(0x5A3A22), N), paste = many(new THREE.SphereGeometry(1, 14, 10), mat(0xFFFFFF, 'gloss'), N), sp = [];
    scuffs.castShadow = false; shoe.add(scuffs); shoe.add(paste);
    for (i = 0; i < N; i++) { var x = -0.25 + i * 0.075 + (r() - 0.5) * 0.02; sp.push([x, x < -0.12 ? 0.09 + r() * 0.03 : 0.11 + r() * 0.08, 0.04 + r() * 0.015]); }
    // toothpaste tube, cap pointing down
    var tube = new THREE.Group(); g.add(tube);
    var tb = mesh(new THREE.CylinderGeometry(0.065, 0.05, 0.3, 20), mat(0xFFFFFF, 'gloss'), 0, 0.2, 0); tb.scale.z = 0.55; tube.add(tb);
    var band = mesh(new THREE.CylinderGeometry(0.067, 0.062, 0.08, 20), mat(0x2F8FE0, 'gloss'), 0, 0.23, 0); band.scale.z = 0.56; tube.add(band);
    tube.add(mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.06, 14), mat(0x2F8FE0, 'gloss'), 0, 0.03, 0));
    tube.add(mesh(K.roundBox(0.13, 0.03, 0.05, 0.012), mat(0xFFFFFF, 'gloss'), 0, 0.36, 0));
    // scrub brush, bristles toward the shoe (-z)
    var brush = new THREE.Group(); g.add(brush);
    brush.add(mesh(K.roundBox(0.34, 0.06, 0.07, 0.028), mat(0xE88A2E, 'gloss'), 0, 0, 0));
    brush.add(mesh(K.roundBox(0.24, 0.07, 0.06, 0.02), mat(0x2F6FD6), 0, 0, -0.06));
    var stars = [0, 1].map(function () { var q = new THREE.Group(); [[0.035, 0.14], [0.14, 0.035]].forEach(function (d) { var b = mesh(new THREE.OctahedronGeometry(1, 0), mat(0xFFF6B0, 'gloss')); b.scale.set(d[0], d[1], 0.022); q.add(b); }); K.shadows(q, false); g.add(q); return q; });
    var yes = O.badge(true); g.add(yes);
    return { group: g, zoom: 1.3, update: function (s, c) {
      var L = c.act1 - c.act0, sc0 = c.act0 + L * 0.35, scrub = ease(s, sc0, c.act1);
      // tube dabs paste on each scuff
      var tin = ease(s, c.tip + 0.2, c.tip + 0.5), tout = ease(s, c.tip + 1.7, c.tip + 2.1), u = K.clamp01((s - c.tip - 0.5) / 1.1) * (N - 1), k = Math.floor(u), f = ease(u - k, 0.3, 1);
      var a0 = sp[Math.min(k, N - 1)], a1 = sp[Math.min(k + 1, N - 1)], tx = lerp(a0[0], a1[0], f) - 0.04, ty = lerp(a0[1], a1[1], f) + 0.05;
      tube.visible = tin > 0 && tout < 1;
      tube.position.set(lerp(-0.7, tx, tin) - tout * 0.6, lerp(0.6, ty, tin) + tout * 0.4 + 0.03 * Math.abs(sin((u) * Math.PI)), 0.24); tube.rotation.set(-1.15, 0, 0); shadows(tube, false);
      var gone = ease(s, sc0 + 0.1, c.act1 - 0.1);
      for (i = 0; i < N; i++) { var p = sp[i], t = c.tip + 0.5 + i / (N - 1) * 1.1; scuffs.set(i, p[0], p[1], 0.135, p[2] * (1 - gone)); paste.set(i, p[0], p[1], 0.14, Math.max(1e-3, K.pop(s, t, 0.25) * 0.03 * (1 - gone) * (1 + 0.3 * ease(s, t, t + 0.6)))); }
      upperM.color.copy(dirtyC).lerp(whiteC, gone);
      // brush scrubs back and forth along the side
      var bin = ease(s, sc0 - 0.45, sc0), bout = ease(s, c.act1, c.open + 0.4), on = bin * (1 - bout);
      brush.visible = bin > 0 && bout < 1;
      brush.position.set(lerp(0.75, -0.08 + sin((s - sc0) * 14) * 0.17 * scrub * (1 - bout), on), lerp(0.55, 0.15, on), lerp(0.4, 0.27, on)); brush.rotation.set(0, 0, sin(s * 14) * 0.1 * on); shadows(brush, false);
      stars.forEach(function (q, n) { q.position.set(n ? 0.22 : -0.2, n ? 0.38 : 0.26, 0.2); var v = K.pop(s, c.open + 0.15 + n * 0.2, 0.35) * (1 - ease(s, c.why + 0.6, c.why + 1)); q.scale.setScalar(Math.max(1e-3, v * (0.8 + 0.2 * sin(s * 9 + n)))); });
      yes.position.set(0.5, 0.45, 0.2); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.45, 0.4)));
    } };
  };
})();
