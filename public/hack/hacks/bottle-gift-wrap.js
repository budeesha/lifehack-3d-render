(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var V = K.V, lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many, drop = K.drop;

  H.hacks['bottle-gift-wrap'] = function () {
    var g = new THREE.Group(), i, R = 0.135, SH = 0.42, ND = 18, red = mat(0xC8283C, 'gloss').clone(), gold = mat(0xF2B705, 'gloss');
    red.side = THREE.DoubleSide;
    var bottle = new THREE.Group(); g.add(bottle);
    bottle.add(mesh(K.lathe([[0, 0], [0.105, 0], [0.115, 0.03], [0.115, 0.33], [0.09, 0.41], [0.042, 0.47], [0.04, 0.56], [0.046, 0.58]], 32), clear(0x2E7D32, 0.85)));
    bottle.add(mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.05, 16), mat(0xE5A832, 'metal'), 0, 0.585, 0));
    bottle.add(mesh(new THREE.CylinderGeometry(0.117, 0.117, 0.14, 32), mat(0xFFF3DC), 0, 0.2, 0));
    // flat sheet of wrapping paper with gold dots
    var sheet = new THREE.Group(); sheet.position.y = 0.014; g.add(sheet);
    sheet.add(mesh(K.roundBox(0.7, 0.028, 0.5, 0.012), red));
    var dg = new THREE.SphereGeometry(1, 10, 8); dg.scale(1, 0.35, 1);
    var sdots = many(dg, gold, 12); sdots.castShadow = false; sheet.add(sdots);
    for (i = 0; i < 12; i++) sdots.set(i, -0.28 + (i % 4) * 0.19 + (Math.floor(i / 4) % 2) * 0.09, 0.016, -0.17 + Math.floor(i / 4) * 0.17, 0.025);
    // sleeve that grows up around the bottle
    var sleeve = mesh(K.lathe([[R, 0], [R + 0.008, 0.5], [R, 1]], 36), red); g.add(sleeve);
    var cg = new THREE.SphereGeometry(1, 10, 8); cg.scale(0.3, 1, 1);
    var dots = many(cg, gold, ND), dp = []; dots.castShadow = false; g.add(dots);
    for (i = 0; i < ND; i++) { var a = i * 2.4 + (i % 3) * 0.3; dp.push([a, 0.05 + (i / ND) * (SH - 0.08)]); }
    var ruffle = new THREE.Group(); g.add(ruffle);
    ruffle.add(mesh(K.lathe([[R + 0.006, 0], [0.11, 0.05], [0.055, 0.11], [0.05, 0.15], [0.085, 0.21], [0.11, 0.24]], 36), red));
    var bow = new THREE.Group(); bow.position.y = SH + 0.13; g.add(bow);
    var tie = mesh(new THREE.TorusGeometry(0.058, 0.018, 8, 24), gold); tie.rotation.x = Math.PI / 2; bow.add(tie);
    [-1, 1].forEach(function (k) { var l = mesh(new THREE.TorusGeometry(0.055, 0.02, 8, 20), gold, k * 0.1, 0, 0.06); l.scale.set(1, 0.7, 1); l.rotation.y = k * 0.3; bow.add(l); });
    bow.add(ball(0.03, gold, 0, 0, 0.065));
    var yes = O.badge(true); g.add(yes);
    var stars = [0, 1].map(function () { var q = new THREE.Group(); [[0.035, 0.14], [0.14, 0.035]].forEach(function (d) { var b = mesh(new THREE.OctahedronGeometry(1, 0), mat(0xFFF6B0, 'gloss')); b.scale.set(d[0], d[1], 0.022); q.add(b); }); K.shadows(q, false); g.add(q); return q; });
    return { group: g, zoom: 1.15, update: function (s, c) {
      var L = c.act1 - c.act0, land = c.tip + 0.7;
      bottle.visible = s > land - 0.45; bottle.position.set(0, drop(s, land, 0.028, 0.8), 0); shadows(bottle, s > land);
      var up = ease(s, c.act0, c.act0 + L * 0.55), h = Math.max(1e-3, up * SH);
      sheet.scale.set(Math.max(1e-3, 1 - up * 0.82), 1, Math.max(1e-3, 1 - up * 0.75)); sheet.visible = up < 0.98;
      sleeve.visible = up > 0; sleeve.scale.set(1, h, 1); sleeve.position.y = 0.02;
      for (i = 0; i < ND; i++) { var p = dp[i]; dots.set(i, cos(p[0]) * (R + 0.012), p[1] + 0.02, sin(p[0]) * (R + 0.012), p[1] < h - 0.02 ? 0.024 : 0); }
      var gat = ease(s, c.act0 + L * 0.55, c.act0 + L * 0.78);
      ruffle.visible = gat > 0; ruffle.position.y = SH + 0.015; ruffle.scale.set(lerp(1.4, 1, gat), Math.max(1e-3, gat), lerp(1.4, 1, gat));
      var b = K.pop(s, c.act0 + L * 0.8, 0.4); bow.scale.setScalar(Math.max(1e-3, b)); bow.rotation.y = (1 - ease(s, c.act0 + L * 0.8, c.act1)) * 3;
      stars.forEach(function (q, n) { q.position.set(n ? 0.24 : -0.24, n ? 0.3 : 0.5, 0.15); var v = K.pop(s, c.open + 0.15 + n * 0.2, 0.35) * (1 - ease(s, c.why + 0.6, c.why + 1)); q.scale.setScalar(Math.max(1e-3, v * (0.8 + 0.2 * sin(s * 9 + n)))); });
      yes.position.set(0.48, 0.38, 0.22); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.45, 0.4)));
    } };
  };
})();
