(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin;
  var lerp = K.lerp, shadows = K.shadows, many = K.many, ball = K.ball;

  H.hacks['swab-keyboard'] = function () {
    var g = new THREE.Group(), r = K.rng(83), i, j, P = 0.155, C = 6, TILT = 0.55, GZ = [-P / 2, P / 2], TOP = 0.09;
    var kb = new THREE.Group(); kb.rotation.x = TILT; kb.position.set(0, 0.2, 0.02); g.add(kb);
    kb.add(mesh(K.roundBox(C * P + 0.07, 0.09, 3 * P + 0.07, 0.035), mat(0x22408F, 'gloss'), 0, 0.045, 0));
    var stand = mesh(K.roundBox(0.7, 0.26, 0.06, 0.03), mat(0x22408F, 'gloss'), 0, 0.13, -0.17); g.add(stand);
    var geo = K.roundBox(0.108, 0.07, 0.108, 0.026), white = many(geo, mat(0xF3EEE2, 'gloss'), 3 * C); kb.add(white);
    var col = new THREE.Color();
    for (j = 0; j < 3; j++) for (i = 0; i < C; i++) { white.set(j * C + i, (i - (C - 1) / 2) * P, TOP + 0.03, (j - 1) * P, 1); white.setColorAt(j * C + i, col.setHex(i === 0 && j === 0 ? 0xF0643C : i === C - 1 && j === 2 ? 0x2FB3A2 : 0xFFFFFF).convertSRGBToLinear()); }
    // fluffy dust: along both grooves, and in the short gaps between neighbouring keys. [x, z, size, groove that clears it]
    var dp = [], a;
    GZ.forEach(function (z, n) { for (a = 0; a < 20; a++) dp.push([-0.45 + a * 0.9 / 19 + (r() - 0.5) * 0.03, z + (r() - 0.5) * 0.03, 0.026 + r() * 0.016, n]); });
    for (j = 0; j < 3; j++) for (i = 0; i < C - 1; i++) for (a = 0; a < 2; a++) dp.push([(i - (C - 2) / 2) * P + (r() - 0.5) * 0.02, (j - 1) * P + (a - 0.5) * 0.06, 0.022 + r() * 0.012, j ? 1 : 0]);
    var dust = many(new THREE.IcosahedronGeometry(1, 1), mat(0xA79A86), dp.length); dust.castShadow = false; kb.add(dust);
    // swab: the working tip is the group origin, the stick points up
    var swab = new THREE.Group(); g.add(swab); var cotton = mat(0xFFFFFF);
    swab.add(mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.44, 12), mat(0x5CC3F0, 'gloss'), 0, 0.24, 0));
    [0.02, 0.46].forEach(function (y) { var b = ball(1, cotton, 0, y, 0); b.scale.set(0.034, 0.062, 0.034); swab.add(b); });
    var fluff = new THREE.Group(); swab.add(fluff);
    for (i = 0; i < 9; i++) fluff.add(ball(0.03 + r() * 0.014, mat(0xA79A86), (r() - 0.5) * 0.07, 0.005 + r() * 0.07, (r() - 0.5) * 0.07));
    var no = O.badge(false), yes = O.badge(true); g.add(no, yes);
    var c0 = Math.cos(TILT), s0 = Math.sin(TILT);
    function world(x, y, z) { return [x, 0.2 + y * c0 - z * s0, 0.02 + y * s0 + z * c0]; }
    return { group: g, zoom: 1.12, update: function (s, c) {
      var a0 = c.act0 + 0.1, half = (c.act1 - c.act0 - 0.3) / 2, i;
      function passed(d) { var u = d[3] ? (0.46 - d[0]) / 0.92 : (d[0] + 0.46) / 0.92; return a0 + (d[3] ? half + 0.1 : 0) + u * (half - 0.05); }
      for (i = 0; i < dp.length; i++) { var d = dp[i], w = 1 - ease(s, passed(d) - 0.03, passed(d) + 0.09); dust.set(i, d[0], TOP + 0.012 + d[2] * 0.6, d[1], d[2] * w); }
      // down the first groove, back along the second
      var p1 = ease(s, a0, a0 + half), p2 = ease(s, a0 + half, a0 + half + 0.1), p3 = ease(s, a0 + half + 0.1, a0 + 2 * half + 0.05);
      var x = lerp(-0.46, 0.46, p1) - 0.92 * p3, z = lerp(GZ[0], GZ[1], p2), work = s > a0 && s < c.act1 ? 1 : 0;
      var q = world(x, TOP + 0.03 + work * 0.008 * sin(s * 26), z), inn = ease(s, c.go - 0.5, c.act0), out = ease(s, c.open - 0.05, c.open + 0.45);
      var E = [-0.6, 0.5, 0.25];
      swab.visible = s > c.go - 0.5;
      swab.position.set(lerp(lerp(-0.95, q[0], inn), E[0], out), lerp(q[1] + (1 - inn) * 0.15, E[1], out) + sin(out * Math.PI) * 0.06, lerp(q[2], E[2], out));
      swab.rotation.set(lerp(0.35, 0, out), 0, lerp(-0.35 + work * sin(s * 13) * 0.08, Math.PI + 0.12, out)); shadows(swab, false);
      var got = ease(s, a0, a0 + 2 * half); fluff.visible = got > 0.02; fluff.scale.setScalar(Math.max(1e-3, 0.4 + got * 0.75));
      no.position.set(0.56, 0.5, 0.2); no.scale.setScalar(Math.max(1e-3, K.pop(s, c.tip + 0.9, 0.35) * (1 - ease(s, c.go - 0.3, c.go))));
      yes.position.set(0.56, 0.5, 0.2); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.5, 0.4)));
    } };
  };
})();
