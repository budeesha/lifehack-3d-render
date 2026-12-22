(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, shadows = K.shadows, clear = K.clear, many = K.many, drop = K.drop;

  H.hacks['shake-potatoes'] = function () {
    var g = new THREE.Group(), PX = 0.28, PZ = -0.08, TX = -0.33, TZ = 0.22, r = K.rng(42), i, j, N = 6, F = 9;
    var pot = O.pot(), lid = new THREE.Group(); lid.add(pot.children[2]); lid.add(pot.children[1]);
    var potG = new THREE.Group(); potG.add(pot); potG.position.set(PX, 0, PZ); potG.scale.setScalar(0.9); g.add(potG);
    lid.scale.setScalar(0.9); g.add(lid);
    var tray = new THREE.Group(); tray.add(mesh(K.roundBox(0.56, 0.035, 0.38, 0.015), mat(0x3A4048, 'gloss'), 0, 0.018, 0));
    [[0, 0.04, 0.18, 0.56, 0.04, 0.025], [0, 0.04, -0.18, 0.56, 0.04, 0.025], [0.27, 0.04, 0, 0.025, 0.04, 0.38], [-0.27, 0.04, 0, 0.025, 0.04, 0.38]].forEach(function (p) { tray.add(mesh(K.roundBox(p[3], p[4], p[5], 0.01), mat(0x3A4048, 'gloss'), p[0], p[1], p[2])); });
    tray.position.set(TX, 0, TZ); g.add(tray);
    var potM = mat(0xF2D88A).clone(), pale = potM.color.clone(), gold = new THREE.Color(0xD98A1E).convertSRGBToLinear();
    var chunks = [], slots = [[-0.15, -0.08], [0, -0.09], [0.15, -0.08], [-0.15, 0.08], [0, 0.08], [0.15, 0.08]], fluff = many(new THREE.SphereGeometry(0.028, 8, 6), potM, N * F), fp = [];
    for (i = 0; i < N; i++) { var cb = mesh(K.roundBox(0.12, 0.1, 0.12, 0.03), potM); g.add(cb); chunks.push(cb); }
    for (i = 0; i < N * F; i++) fp.push([(r() - 0.5) * 0.13, 0.03 + r() * 0.04, (r() - 0.5) * 0.13]);
    g.add(fluff);
    var steam = many(new THREE.SphereGeometry(0.045, 12, 10), clear(0xFFFFFF, 0.85), 5); g.add(steam);
    var crisp = many(new THREE.SphereGeometry(0.016, 8, 6), mat(0xFFF2C0, 'gloss'), 8); g.add(crisp);
    var yes = O.badge(true); g.add(yes);
    return { group: g, zoom: 0.85, update: function (s, c) {
      var lidOn = ease(s, c.go - 0.1, c.act0 + 0.15), shake = ease(s, c.act0 + 0.2, c.act0 + 0.35) * (1 - ease(s, c.act1 - 0.5, c.act1 - 0.35)), lidOff = ease(s, c.act1 - 0.35, c.act1 + 0.05);
      var tip = ease(s, c.act1 - 0.05, c.open + 0.3) * (1 - ease(s, c.open + 0.9, c.open + 1.3));
      var sx = shake * sin(s * 31) * 0.05, sy = shake * Math.abs(sin(s * 23)) * 0.05, sr = shake * sin(s * 27) * 0.14;
      potG.position.set(PX + sx - tip * 0.05, sy + tip * 0.08, PZ); potG.rotation.set(0, 0, sr + tip * 0.95); shadows(potG, shake === 0 && tip === 0);
      var lx = PX, ly = lerp(0.3, 0.0, lidOn);
      if (lidOff > 0) { lx = PX + lidOff * 0.15; ly = lidOff * 0.25; }
      lid.visible = lidOn > 0 && lidOff < 1; lid.scale.setScalar(0.9 * (lidOn < 1 ? 0.5 + 0.5 * lidOn : 1 - lidOff * 0.9));
      lid.position.set(lx + (lidOn === 1 && lidOff === 0 ? sx : 0), ly + (lidOn === 1 && lidOff === 0 ? sy : 0), PZ); lid.rotation.set(0, 0, (lidOn === 1 && lidOff === 0) ? sr : 0); shadows(lid, false);
      var rough = ease(s, c.act0 + 0.6, c.act1 - 0.5), roast = ease(s, c.win - 0.1, c.win + 0.8);
      chunks.forEach(function (cb, k) {
        var tIn = c.tip + 0.5 + k * 0.12, out = ease(s, c.open + 0.05 + k * 0.06, c.open + 0.45 + k * 0.06), sl = slots[k];
        var x = PX + sin(k * 2.1) * 0.1, y = drop(s, tIn, 0.12 + (k % 2) * 0.05, 0.6), z = PZ + cos(k * 2.1) * 0.08;
        var inPot = s > tIn + 0.1 && out === 0; if (inPot) y = 0.12 + (k % 2) * 0.05;
        cb.visible = s > tIn - 0.45 && !(inPot && (lidOn > 0 && lidOff < 1 || shake > 0));
        if (out > 0) { x = lerp(PX - 0.15, TX + sl[0], out); y = lerp(0.4, 0.09, out) + sin(out * Math.PI) * 0.25; z = lerp(PZ, TZ + sl[1], out); }
        cb.position.set(x, y, z); cb.rotation.set(0, k * 0.5 + out * 2, 0); shadows(cb, out === 1);
        for (j = 0; j < F; j++) { var p = fp[k * F + j]; fluff.set(k * F + j, x + p[0], y - 0.05 + p[1] + 0.02, z + p[2], cb.visible && out > 0 ? Math.max(1e-4, rough * (0.8 + 0.4 * ((j * 7) % 5) / 5)) : 1e-4); }
      });
      shadows(fluff, false);
      potM.color.copy(pale).lerp(gold, roast);
      for (i = 0; i < 5; i++) { var ph = (s * 0.7 + i / 5) % 1, on = ease(s, c.tip, c.tip + 0.4) * (1 - ease(s, c.go - 0.2, c.go)); steam.set(i, PX + sin(i * 2.1) * 0.1, 0.33 + ph * 0.2, PZ + cos(i * 2.1) * 0.06, Math.max(1e-4, on * sin(ph * Math.PI))); }
      shadows(steam, false);
      for (i = 0; i < 8; i++) { var ph2 = (s * 1.8 + i / 8) % 1, on2 = roast * (1 - ease(s, c.end - 0.4, c.end)); crisp.set(i, TX + sin(i * 1.9) * 0.2, 0.1 + ph2 * 0.12, TZ + cos(i * 1.9) * 0.12, Math.max(1e-4, on2 * (1 - ph2))); }
      shadows(crisp, false);
      yes.position.set(-0.02, 0.4, 0.4); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.6, 0.4)));
    } };
  };
})();
