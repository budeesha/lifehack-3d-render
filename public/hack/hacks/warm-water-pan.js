(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, shadows = K.shadows, many = K.many;

  H.hacks['warm-water-pan'] = function () {
    var g = new THREE.Group(), r = K.rng(77), i, N = 13, NB = 14, TH = 0.32, BD = 0.78, BH = 0.09, KP = 1.3, FL = 0.03, WY = 0.075;
    var COLD = mat(0x3C3F46).color.clone(), HOT = mat(0xFF2A10).color.clone();
    // a little hot plate, tilted toward the camera on a back block so the pan floor shows
    var tilt = new THREE.Group(); tilt.position.set(0, 0, BD / 2); tilt.rotation.x = TH; g.add(tilt);
    var top = new THREE.Group(); top.position.set(0, 0, -BD / 2); tilt.add(top);
    top.add(mesh(K.roundBox(0.84, BH, BD, 0.035), mat(0xF3EFE6, 'gloss'), 0, BH / 2, 0));
    var coilM = mat(0x3C3F46, 'gloss').clone();
    var coil = mesh(new THREE.TorusGeometry(0.355, 0.024, 10, 48), coilM, -0.05, BH + 0.004, 0); coil.rotation.x = Math.PI / 2; top.add(coil);
    var coil2 = mesh(new THREE.TorusGeometry(0.2, 0.02, 10, 32), coilM, -0.05, BH + 0.004, 0); coil2.rotation.x = Math.PI / 2; top.add(coil2);
    var knob = mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.05, 20), mat(0x2B2B30, 'gloss'), 0.32, BH / 2, BD / 2 + 0.01); knob.rotation.x = Math.PI / 2; top.add(knob);
    var lamp = mesh(new THREE.SphereGeometry(0.018, 12, 10), mat(0x5A2020, 'gloss').clone(), 0.34, BH + 0.005, 0.3); top.add(lamp);
    var BK = BD * Math.sin(TH);
    g.add(mesh(K.roundBox(0.7, BK, 0.1, 0.02), mat(0x9A9AA2), 0, BK / 2, BD / 2 - BD * Math.cos(TH) + 0.06));
    // stainless pan on the plate
    var pan = new THREE.Group(); pan.position.set(-0.05, BH + 0.012, 0); top.add(pan);
    var fp = O.fryPan(); fp.scale.setScalar(KP); pan.add(fp); fp.children[0].material = mat(0xB4BFCB, 'metal');
    // burnt bits stuck to the floor, later floating
    var sg = new THREE.SphereGeometry(1, 14, 8); sg.scale(1, 0.32, 1);
    var bitM = mat(0x2A1A10).clone(), bits = many(sg, bitM, N), BURN = mat(0x2A1A10).color.clone(), SOFT = mat(0x8A5530).color.clone(), bp = []; bits.castShadow = false; pan.add(bits);
    for (i = 0; i < N; i++) { var a = i * 2.39 + r() * 0.5, d = 0.03 + r() * 0.18; bp.push({ x: cos(a) * d, z: sin(a) * d * 0.9, k: 0.04 + r() * 0.03, fx: cos(a) * 0.235, fz: sin(a) * 0.2, t: r() }); }
    // water
    var water = mesh(new THREE.CylinderGeometry(0.27, 0.25, 1, 36), K.clear(0x7FC8EE, 0.5), 0, 0, 0); water.castShadow = false; pan.add(water);
    var bub = many(new THREE.SphereGeometry(1, 10, 8), K.clear(0xFFFFFF, 0.75), NB), bq = []; pan.add(bub);
    for (i = 0; i < NB; i++) { var b = i * 2.1 + r(); bq.push([cos(b) * (0.04 + r() * 0.18), sin(b) * (0.04 + r() * 0.16), r(), 0.012 + r() * 0.01]); }
    // measuring cup that pours, and a plastic spatula
    var cup = O.measuringCup(); cup.scale.setScalar(0.75); g.add(cup);
    var stream = mesh(new THREE.CylinderGeometry(0.02, 0.026, 1, 12), K.clear(0x7FC8EE, 0.85)); g.add(stream); stream.castShadow = false;
    var spat = new THREE.Group(); pan.add(spat);
    spat.add(mesh(K.roundBox(0.16, 0.022, 0.11, 0.01), mat(0xF06A1E, 'gloss'), 0, 0.011, 0));
    var sh = mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.36, 14), mat(0xF06A1E, 'gloss'), 0.2, 0.08, 0); sh.rotation.z = Math.PI / 2 - 0.45; spat.add(sh);
    // steam puffs
    var steam = many(new THREE.SphereGeometry(1, 12, 10), K.clear(0xFFFFFF, 0.55), 4); g.add(steam);
    var stars = [0, 1].map(function () { var q = new THREE.Group(); [[0.035, 0.13], [0.13, 0.035]].forEach(function (dd) { var m = mesh(new THREE.OctahedronGeometry(1, 0), mat(0xFFF6B0, 'gloss')); m.scale.set(dd[0], dd[1], 0.022); q.add(m); }); shadows(q, false); g.add(q); return q; });
    var yes = O.badge(true); g.add(yes);
    var c0 = Math.cos(TH), s0 = Math.sin(TH), PY = BH + 0.012;
    function toW(lx, ly, lz) { var y = PY + ly, z = lz - BD / 2; return [-0.05 + lx, y * c0 - z * s0, BD / 2 + y * s0 + z * c0]; }
    return { group: g, zoom: 1.15, update: function (s, c) {
      var L = c.act1 - c.act0;
      // pour: the cup comes in after the tip, tips, then leaves
      var cin = ease(s, c.tip + 0.2, c.tip + 0.7) * (1 - ease(s, c.go + 0.2, c.go + 0.7)), tip = ease(s, c.tip + 0.6, c.tip + 0.95) * (1 - ease(s, c.go - 0.1, c.go + 0.2));
      var lipW = toW(0.03, 0.02, 0);
      cup.visible = cin > 0.001; cup.position.set(lerp(0.62, 0.3, cin), lerp(0, 0.3, cin), lerp(-0.3, lipW[2], cin)); cup.rotation.z = tip * 1.5; shadows(cup, cin < 0.05);
      var fill = ease(s, c.tip + 0.85, c.go - 0.05);
      stream.visible = tip > 0.9 && fill < 1;
      var sy = cup.position.y + 0.12; stream.position.set(0.16, (sy + lipW[1]) / 2, lipW[2]); stream.scale.set(1, Math.max(0.01, sy - lipW[1]), 1);
      var h = Math.max(0.001, fill * 0.05); water.visible = fill > 0; water.scale.set(1, h, 1); water.position.y = 0.026 + h / 2;
      var surf = 0.026 + h;
      // heat on from the go line
      var heat = ease(s, c.go, c.go + 0.6) * (1 - ease(s, c.why + 0.4, c.why + 1.0));
      coilM.color.copy(COLD).lerp(HOT, heat); lamp.material.color.setHex(heat > 0.3 ? 0xFF4A3A : 0x5A2020);
      var boil = ease(s, c.act0, c.act0 + 0.5) * (1 - ease(s, c.open + 0.5, c.why));
      for (i = 0; i < NB; i++) { var u = ((s * 0.9 + bq[i][2]) % 1); bub.set(i, bq[i][0], 0.03 + u * (surf - 0.03), bq[i][1], boil * bq[i][3] * (u < 0.9 ? 1 : (1 - u) * 10)); }
      for (i = 0; i < 4; i++) { var v = ((s * 0.45 + i / 4) % 1), p = toW(-0.12 + i * 0.08, 0.06, -0.05); steam.set(i, p[0] + sin(s * 2 + i) * 0.04, p[1] + v * 0.45, p[2], boil * 0.07 * sin(v * Math.PI)); }
      // spatula scrapes in the second half; each bit lets go and floats up
      var sIn = ease(s, c.act0 + 0.4 * L, c.act0 + 0.55 * L) * (1 - ease(s, c.act1 - 0.05, c.open + 0.35));
      var ang = 7 * Math.max(0, s - c.act0 - 0.5 * L), sx = sin(ang) * 0.14, sz = cos(ang * 0.5) * 0.09;
      spat.visible = sIn > 0.001; spat.position.set(lerp(0.5, sx, sIn), FL + (1 - sIn) * 0.35, lerp(0.15, sz, sIn)); spat.rotation.y = sin(ang) * 0.3; shadows(spat, false);
      for (i = 0; i < N; i++) {
        var P = bp[i], t0 = c.act0 + (0.5 + 0.42 * (i / N)) * L, f = ease(s, t0, t0 + 0.5), dr = ease(s, t0 + 0.4, c.why + 0.5);
        bits.set(i, lerp(P.x, P.fx, dr), lerp(FL, surf - 0.004, f) + 0.004 * sin(s * 3 + i) * f, lerp(P.z, P.fz, dr), P.k * (1 - 0.35 * f));
      }
      bitM.color.copy(BURN).lerp(SOFT, ease(s, c.act0 + 0.6 * L, c.open));
      stars.forEach(function (q, n) { var p = toW(n ? 0.12 : -0.12, 0.08, n ? 0.06 : -0.06); q.position.set(p[0], p[1] + 0.05, p[2] + 0.1); var w = K.pop(s, c.open + 0.1 + n * 0.2, 0.35) * (1 - ease(s, c.why + 0.6, c.why + 1)); q.scale.setScalar(Math.max(1e-3, w * (0.8 + 0.2 * sin(s * 9 + n)))); });
      yes.position.set(0.47, 0.42, 0.32); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.45, 0.4)));
    } };
  };
})();
