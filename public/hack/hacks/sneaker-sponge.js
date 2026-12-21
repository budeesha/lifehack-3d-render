(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many;

  H.hacks['sneaker-sponge'] = function () {
    var g = new THREE.Group(), shoe = new THREE.Group(), r = K.rng(77), i, N = 8; g.add(shoe); shoe.position.set(-0.02, 0, -0.04);
    var canvas = mat(0x2F4FA0), dark = mat(0x22283A);
    var soleM = mat(0xB8B2A6).clone(), dullC = soleM.color.clone(), whiteC = new THREE.Color(0xFFFFFF).convertSRGBToLinear();
    shoe.add(mesh(K.roundBox(0.74, 0.11, 0.3, 0.045), soleM, 0, 0.055, 0));
    shoe.add(mesh(K.roundBox(0.3, 0.27, 0.26, 0.09), canvas, 0.18, 0.2, 0));
    var toe = ball(1, canvas, -0.1, 0.11, 0); toe.scale.set(0.27, 0.12, 0.13); shoe.add(toe);
    var mid = ball(1, canvas, 0.02, 0.16, 0); mid.scale.set(0.18, 0.12, 0.128); shoe.add(mid);
    var hole = ball(1, dark, 0.22, 0.33, 0); hole.scale.set(0.09, 0.025, 0.09); shoe.add(hole);
    var tongue = mesh(K.roundBox(0.1, 0.16, 0.14, 0.045), canvas, 0.1, 0.3, 0); tongue.rotation.z = 0.35; shoe.add(tongue);
    [-0.07, 0.0, 0.06].forEach(function (x, n) { var l = mesh(K.roundBox(0.035, 0.03, 0.27, 0.013), mat(0xFFFFFF, 'gloss'), x, 0.22 + n * 0.035, 0); l.rotation.z = -0.5; shoe.add(l); });
    var toeCap = ball(1, soleM, -0.27, 0.07, 0); toeCap.scale.set(0.1, 0.07, 0.14); shoe.add(toeCap);
    // black scuffs on the white rubber facing the camera
    var sg = new THREE.SphereGeometry(1, 14, 10); sg.scale(1.6, 0.55, 0.5);
    var scuffs = many(sg, mat(0x1E1E22), N), sp = []; scuffs.castShadow = false; shoe.add(scuffs);
    for (i = 0; i < N; i++) sp.push([-0.3 + i * 0.085 + (r() - 0.5) * 0.02, 0.04 + r() * 0.03, 0.022 + r() * 0.01]);
    var sponge = O.magicSponge(); g.add(sponge);
    var drips = many(new THREE.SphereGeometry(0.022, 10, 8), clear(0x7CC8F2, 0.9), 3); g.add(drips);
    var stars = [0, 1].map(function () { var q = new THREE.Group(); [[0.035, 0.14], [0.14, 0.035]].forEach(function (d) { var b = mesh(new THREE.OctahedronGeometry(1, 0), mat(0xFFF6B0, 'gloss')); b.scale.set(d[0], d[1], 0.022); q.add(b); }); shadows(q, false); g.add(q); return q; });
    var yes = O.badge(true); g.add(yes);
    return { group: g, zoom: 1.25, update: function (s, c) {
      var L = c.act1 - c.act0;
      // sponge pops in above the table, drips, then rubs from toe to heel along the sole
      var sin0 = K.pop(s, c.tip + 0.3, 0.4), on = ease(s, c.act0 - 0.35, c.act0), off = ease(s, c.act1, c.open + 0.35);
      var prog = K.clamp01((s - c.act0) / L), sx = lerp(-0.32, 0.36, prog) + sin(s * 16) * 0.05 * (prog > 0 && prog < 1 ? 1 : 0);
      sponge.visible = s > c.tip + 0.3 && off < 1;
      sponge.position.set(lerp(-0.05, sx - 0.02, on) + off * 0.7, lerp(0.42, 0.06, on) + off * 0.3, lerp(0.25, 0.125, on));
      sponge.rotation.set(lerp(0, 1.3, on), 0, sin(s * 16) * 0.08 * on);
      sponge.scale.set(sin0, sin0 * (1 - 0.25 * Math.max(0, sin((s - c.tip - 0.8) * 12)) * (s > c.tip + 0.8 && s < c.tip + 1.6 ? 1 : 0)), sin0);
      shadows(sponge, false);
      for (i = 0; i < 3; i++) { var t = c.tip + 0.8 + i * 0.25, f = K.clamp01((s - t) / 0.4); drips.set(i, -0.05 + (i - 1) * 0.05, 0.36 - f * 0.34, 0.25, s > t && f < 1 ? 1 : 1e-4); }
      var cleanAll = 0;
      for (i = 0; i < N; i++) { var p = sp[i], wipe = ease(sx, p[0] - 0.02, p[0] + 0.08) * (s > c.act0 ? 1 : 0); if (s > c.act1) wipe = 1; scuffs.set(i, p[0], p[1], 0.152, p[2] * (1 - wipe)); cleanAll += wipe / N; }
      soleM.color.copy(dullC).lerp(whiteC, cleanAll); toeCap.material = soleM;
      stars.forEach(function (q, n) { q.position.set(n ? 0.26 : -0.24, n ? 0.4 : 0.26, 0.22); var v = K.pop(s, c.open + 0.15 + n * 0.2, 0.35) * (1 - ease(s, c.why + 0.6, c.why + 1)); q.scale.setScalar(Math.max(1e-3, v * (0.8 + 0.2 * sin(s * 9 + n)))); });
      yes.position.set(0.52, 0.48, 0.2); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.45, 0.4)));
    } };
  };
})();
