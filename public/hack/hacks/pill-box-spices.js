(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin;
  var lerp = K.lerp, shadows = K.shadows, many = K.many, clear = K.clear;

  H.hacks['pill-box-spices'] = function () {
    var g = new THREE.Group(), r = K.rng(47), i, k, P = 0.23, SPICE = [0xD23A1A, 0xE8A800, 0x3E8A2E, 0x7A3E1C], JS = 0.8, CAP = 0.425 * JS, BZ = 0.2, TILT = 0.38;
    function X(n) { return (n - 1.5) * P; }
    // pill organizer: 4 boxes in a row, each with its own hinged lid, tipped a little toward the camera
    var box = new THREE.Group(); g.add(box); box.rotation.x = TILT;
    var blue = mat(0x1F7FC4, 'gloss');
    box.add(mesh(K.roundBox(4 * P + 0.05, 0.04, 0.3, 0.018), blue, 0, 0.02, 0));
    [-0.135, 0.135].forEach(function (z) { box.add(mesh(K.roundBox(4 * P + 0.05, 0.16, 0.03, 0.012), blue, 0, 0.08, z)); });
    for (i = 0; i < 5; i++) box.add(mesh(K.roundBox(0.03, 0.16, 0.28, 0.012), blue, (i - 2) * P, 0.08, 0));
    var fills = [], lids = [], jars = [];
    for (k = 0; k < 4; k++) {
      var f = new THREE.Group(); f.position.set(X(k), 0.035, 0); f.add(mesh(K.roundBox(P - 0.03, 0.09, 0.24, 0.02), mat(SPICE[k]), 0, 0.045, 0));
      var dome = mesh(new THREE.SphereGeometry(1, 20, 12), mat(SPICE[k]), 0, 0.085, 0); dome.scale.set(0.09, 0.035, 0.11); f.add(dome); box.add(f); fills.push(f);
      var lid = new THREE.Group(); lid.position.set(X(k), 0.165, -0.14);
      lid.add(mesh(K.roundBox(P - 0.015, 0.025, 0.29, 0.011), clear(0xBFE3FF, 0.16), 0, 0.012, 0.145), mesh(K.roundBox(0.1, 0.035, 0.045, 0.014), mat(0xFFFFFF, 'gloss'), 0, 0.012, 0.3)); box.add(lid); lids.push(lid);
      var hold = new THREE.Group(), jar = O.spiceJar({ fill: SPICE[k], cap: 0xFFF6E8 }); jar.scale.setScalar(JS); jar.position.y = -CAP; hold.add(jar); g.add(hold); jars.push(hold);
    }
    var N = 22, dust = many(new THREE.SphereGeometry(0.021, 8, 6), mat(0xFFFFFF), 4 * N), dp = [], col = new THREE.Color(); g.add(dust);
    for (i = 0; i < 4 * N; i++) { dp.push([(r() - 0.5) * 0.09, (r() - 0.5) * 0.07, r()]); dust.setColorAt(i, col.setHex(SPICE[Math.floor(i / N)]).convertSRGBToLinear()); }
    var no = O.badge(false), yes = O.badge(true); g.add(no, yes);
    return { group: g, zoom: 1.3, update: function (s, c) {
      var step = (c.act1 - c.act0 - 0.95) / 3, shown = K.pop(s, c.go - 0.45, 0.45), lift = ease(s, c.open + 0.6, c.open + 1.0) * 0.06, k, i;
      box.visible = shown > 0; box.scale.setScalar(Math.max(1e-3, shown)); box.position.set(0, 0.06 + lift, BZ);
      for (k = 0; k < 4; k++) {
        var t0 = c.act0 - 0.1 + k * step, up = ease(s, t0, t0 + 0.32), down = ease(s, t0 + 0.75, t0 + 1.05), u = up * (1 - down);
        var gone = 1 - ease(s, c.open - 0.1 + k * 0.05, c.open + 0.25 + k * 0.05), hop = K.pop(s, c.tip - 0.25 + k * 0.1, 0.35);
        jars[k].position.set(X(k), lerp(CAP, 0.5, u), lerp(-0.2, BZ - 0.03, u)); jars[k].rotation.set(2.35 * u, 0, u * sin(s * 30) * 0.05);
        jars[k].scale.setScalar(Math.max(1e-3, gone * (0.6 + 0.4 * hop))); jars[k].visible = gone > 0.02; shadows(jars[k], u === 0);
        if (gone < 1) jars[k].position.y = CAP * gone;
        var full = ease(s, t0 + 0.32, t0 + 0.85); fills[k].visible = full > 0.02; fills[k].scale.set(1, Math.max(1e-3, full), 1);
        lids[k].rotation.x = lerp(-2.0, 0, ease(s, c.open - 0.02 + k * 0.12, c.open + 0.12 + k * 0.12));
        for (i = 0; i < N; i++) {
          var d = dp[k * N + i], v = s - (t0 + 0.24 + d[2] * 0.48), y = 0.47 - 0.6 * v - 3.5 * v * v;
          dust.set(k * N + i, X(k) + d[0], y, BZ - 0.01 + d[1], v > 0 && y > 0.13 ? 1 : 0);
        }
      }
      shadows(dust, false);
      no.position.set(0, 0.5, 0.05); no.scale.setScalar(Math.max(1e-3, K.pop(s, c.tip + 0.8, 0.35) * (1 - ease(s, c.go - 0.6, c.go - 0.4))));
      yes.position.set(0, 0.46, 0.15); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.5, 0.4)));
    } };
  };
})();
