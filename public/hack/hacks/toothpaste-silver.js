(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var V = K.V, lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many, drop = K.drop;

  H.hacks['toothpaste-silver'] = function () {
    var g = new THREE.Group(), r = K.rng(104), i, N = 7, R = 0.23, TB = 0.055, CY = 0.09 + R + TB * 0.55;
    // soft cushion that holds the ring upright
    g.add(mesh(K.roundBox(0.62, 0.09, 0.34, 0.045), mat(0x2C3E8C), 0, 0.045, 0));
    g.add(mesh(K.roundBox(0.2, 0.03, 0.12, 0.014), mat(0x1F2C66), 0, 0.095, 0));
    // the ring: dull grey-brown that turns bright silver
    var ringM = mat(0x8A8A90, 'metal').clone(), dullC = new THREE.Color(0x6A6152).convertSRGBToLinear(), shinyC = new THREE.Color(0xD8DEE8).convertSRGBToLinear();
    var ring = mesh(new THREE.TorusGeometry(R, TB, 20, 56), ringM, 0, CY, 0); g.add(ring); ring.scale.z = 1.6;
    // dark tarnish patches on the front of the ring, each later covered by a dab of paste
    var sg = new THREE.SphereGeometry(1, 14, 10); sg.scale(1, 1, 0.45);
    var spots = many(sg, mat(0x2A2420), N), paste = many(new THREE.SphereGeometry(1, 14, 10), mat(0xFFFFFF, 'gloss'), N), sp = [];
    spots.castShadow = false; g.add(spots); g.add(paste);
    for (i = 0; i < N; i++) { var a = Math.PI * 0.15 + i / (N - 1) * Math.PI * 1.7 + (r() - 0.5) * 0.15; sp.push([R * cos(a), CY + R * sin(a), 0.03 + r() * 0.012]); }
    // toothpaste tube, cap pointing down
    var tube = new THREE.Group(); g.add(tube);
    var tb = mesh(new THREE.CylinderGeometry(0.065, 0.05, 0.3, 20), mat(0xFFFFFF, 'gloss'), 0, 0.2, 0); tb.scale.z = 0.55; tube.add(tb);
    var band = mesh(new THREE.CylinderGeometry(0.067, 0.062, 0.08, 20), mat(0x18A0A0, 'gloss'), 0, 0.23, 0); band.scale.z = 0.56; tube.add(band);
    tube.add(mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.06, 14), mat(0x18A0A0, 'gloss'), 0, 0.03, 0));
    tube.add(mesh(K.roundBox(0.13, 0.03, 0.05, 0.012), mat(0xFFFFFF, 'gloss'), 0, 0.36, 0));
    // soft old toothbrush, bristles toward the ring (-z)
    var brush = new THREE.Group(); g.add(brush);
    brush.add(mesh(K.roundBox(0.4, 0.045, 0.05, 0.022), mat(0xE8466E, 'gloss'), 0.16, 0, 0));
    brush.add(mesh(K.roundBox(0.11, 0.05, 0.05, 0.02), mat(0xE8466E, 'gloss'), -0.06, 0, 0));
    brush.add(mesh(K.roundBox(0.1, 0.045, 0.05, 0.016), mat(0xF4FBFF), -0.06, 0, -0.045));
    var stars = [0, 1, 2].map(function () { var q = new THREE.Group(); [[0.035, 0.14], [0.14, 0.035]].forEach(function (d) { var b = mesh(new THREE.OctahedronGeometry(1, 0), mat(0xFFF6B0, 'gloss')); b.scale.set(d[0], d[1], 0.022); q.add(b); }); K.shadows(q, false); g.add(q); return q; });
    var no = O.badge(false), yes = O.badge(true); g.add(no, yes);
    return { group: g, zoom: 1.15, update: function (s, c) {
      var L = c.act1 - c.act0, sc0 = c.act0 + L * 0.2, scrub = ease(s, sc0, c.act1);
      // tube dabs paste on each dark patch
      var tin = ease(s, c.tip + 0.2, c.tip + 0.5), tout = ease(s, c.tip + 1.7, c.tip + 2.1), u = K.clamp01((s - c.tip - 0.5) / 1.1) * (N - 1), k = Math.floor(u), f = ease(u - k, 0.3, 1);
      var a0 = sp[Math.min(k, N - 1)], a1 = sp[Math.min(k + 1, N - 1)], tx = lerp(a0[0], a1[0], f), ty = lerp(a0[1], a1[1], f) + 0.04;
      tube.visible = tin > 0 && tout < 1;
      tube.position.set(lerp(-0.7, tx, tin) - tout * 0.6, lerp(0.6, ty, tin) + tout * 0.3 + 0.03 * Math.abs(sin(u * Math.PI)), 0.2); tube.rotation.set(-1.15, 0, 0); shadows(tube, false);
      var gone = ease(s, sc0 + 0.1, c.act1 - 0.05);
      for (i = 0; i < N; i++) { var p = sp[i], t = c.tip + 0.5 + i / (N - 1) * 1.1; spots.set(i, p[0], p[1], TB * 1.35, p[2] * (1 - gone)); paste.set(i, p[0], p[1], TB * 1.55, Math.max(1e-3, K.pop(s, t, 0.25) * 0.026 * (1 - gone))); }
      ringM.color.copy(dullC).lerp(shinyC, gone); ringM.roughness = lerp(0.8, 0.14, gone); ringM.metalness = lerp(0.15, 0.95, gone);
      // brush scrubs round the front of the ring
      var bin = ease(s, sc0 - 0.45, sc0), bout = ease(s, c.act1, c.open + 0.4), on = bin * (1 - bout), ang = Math.PI * 0.2 + (s - sc0) * 3.2;
      brush.visible = bin > 0 && bout < 1;
      var bx = R * cos(ang) * scrub, by = CY + R * sin(ang) * scrub;
      brush.position.set(lerp(0.8, bx + sin(s * 22) * 0.03, on), lerp(0.5, by, on), lerp(0.4, 0.12, on)); brush.rotation.set(0, 0, sin(s * 22) * 0.12 * on); shadows(brush, false);
      stars.forEach(function (q, n) { q.position.set([-0.26, 0.27, 0.05][n], [0.62, 0.5, 0.72][n] - 0.1, 0.15); var v = K.pop(s, c.open + 0.1 + n * 0.18, 0.35) * (1 - ease(s, c.why + 0.6, c.why + 1)); q.scale.setScalar(Math.max(1e-3, v * (0.8 + 0.2 * sin(s * 9 + n)))); });
      no.position.set(0.44, 0.42, 0.2); no.scale.setScalar(Math.max(1e-3, K.pop(s, c.start + 0.1, 0.35) * (1 - ease(s, c.tip + 1.0, c.tip + 1.3))));
      yes.position.set(0.46, 0.42, 0.2); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.45, 0.4)));
    } };
  };
})();
