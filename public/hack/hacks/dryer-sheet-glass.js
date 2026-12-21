(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, shadows = K.shadows, clear = K.clear, many = K.many;

  H.hacks['dryer-sheet-glass'] = function () {
    var g = new THREE.Group(), r = K.rng(31), W = 0.56, HT = 0.5, Y0 = 0.07, N = 14, i;
    var chrome = mat(0xC3CDD8, 'metal');
    // small glass shower door in a chrome frame on two feet
    [-1, 1].forEach(function (k) { g.add(mesh(K.roundBox(0.1, 0.05, 0.16, 0.02), chrome, k * (W / 2 - 0.03), 0.025, 0)); g.add(mesh(K.roundBox(0.04, HT + 0.04, 0.05, 0.016), chrome, k * W / 2, Y0 + HT / 2, 0)); });
    [Y0, Y0 + HT].forEach(function (y) { g.add(mesh(K.roundBox(W + 0.04, 0.04, 0.05, 0.016), chrome, 0, y, 0)); });
    g.add(mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.22, 10), chrome, W / 2 - 0.08, Y0 + HT / 2, 0.05));
    var glass = mesh(K.roundBox(W - 0.02, HT - 0.02, 0.016, 0.006), clear(0x7FC4EA, 0.45), 0, Y0 + HT / 2, 0); g.add(glass);
    var hazeM = mat(0xEDEAE0).clone(); hazeM.transparent = true; hazeM.depthWrite = false;
    var haze = mesh(K.roundBox(W - 0.03, HT - 0.03, 0.006, 0.003), hazeM, 0, Y0 + HT / 2, 0.012); haze.castShadow = false; g.add(haze);
    var sg = new THREE.SphereGeometry(1, 12, 8); sg.scale(1, 0.8, 0.25);
    var spots = many(sg, mat(0xF7F4EA), N), sp = []; spots.castShadow = false; g.add(spots);
    for (i = 0; i < N; i++) { var col = i % 4, row = Math.floor(i / 4); sp.push([-0.18 + col * 0.12 + (r() - 0.5) * 0.05, Y0 + 0.4 - row * 0.1 + (r() - 0.5) * 0.04, 0.025 + r() * 0.015]); }
    var sheet = new THREE.Group(); g.add(sheet);
    sheet.add(mesh(K.roundBox(0.2, 0.16, 0.025, 0.01), mat(0xFAFAF4)));
    sheet.add(mesh(K.roundBox(0.18, 0.14, 0.02, 0.008), mat(0xDDEBF8), 0.01, -0.005, 0.006));
    var shine = [[-0.1, 0.05, 0.22], [0.1, -0.04, 0.14]].map(function (p) { var b = mesh(K.roundBox(0.04, p[2], 0.01, 0.01), mat(0xFFFFFF, 'gloss'), p[0], Y0 + HT / 2 + p[1], 0.02); b.rotation.z = -0.6; b.castShadow = false; g.add(b); return b; });
    var yes = O.badge(true); g.add(yes);
    function at(k) { return sp[Math.max(0, Math.min(N - 1, k))]; }
    return { group: g, zoom: 1.1, update: function (s, c) {
      var L = c.act1 - c.act0, u = K.clamp01((s - c.act0) / L) * N - 0.5, k = Math.floor(u), f = ease(u - k, 0, 0.6), a0 = at(k), a1 = at(k + 1);
      var wig = s > c.act0 && s < c.act1 ? 0.03 : 0, rx = lerp(a0[0], a1[0], f) + cos(s * 20) * wig, ry = lerp(a0[1], a1[1], f) + sin(s * 20) * wig;
      var up = ease(s, c.go - 0.4, c.act0), back = ease(s, c.act1, c.open + 0.35), on = up * (1 - back), rest = [-0.45, 0.02, 0.24];
      sheet.visible = s > c.tip + 0.3;
      sheet.position.set(lerp(rest[0], rx, on), lerp(rest[1], ry, on) + sin(up * Math.PI) * 0.08 * (1 - back), lerp(rest[2], 0.045, on));
      sheet.rotation.set(lerp(-Math.PI / 2, 0, on), 0, lerp(0.3, sin(s * 10) * 0.15, on));
      sheet.scale.setScalar(Math.max(1e-3, 1.3 * K.pop(s, c.tip + 0.3, 0.4))); shadows(sheet, on === 0);
      for (i = 0; i < N; i++) { var t = c.act0 + (i + 0.55) / N * L, p = sp[i]; spots.set(i, p[0], p[1], 0.016, p[2] * (1 - ease(s, t, t + 0.12))); }
      var clean = ease(s, c.act0, c.act1); hazeM.opacity = 0.8 * (1 - clean); haze.visible = clean < 0.99;
      shine.forEach(function (b, n) { b.scale.set(1, Math.max(1e-3, K.pop(s, c.open + n * 0.15, 0.35)), 1); });
      yes.position.set(0.5, 0.36, 0.25); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.45, 0.4)));
    } };
  };
})();
