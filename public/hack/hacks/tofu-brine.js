(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many, drop = K.drop;

  H.hacks['tofu-brine'] = function () {
    var g = new THREE.Group(), r = K.rng(19), i, BX = -0.3, BS = 0.8, PX = 0.26, PS = 0.85;
    var bowl = O.bowl({ color: 0xF2F2EC, rim: 0xE0483C }); bowl.scale.setScalar(BS); bowl.position.x = BX; g.add(bowl);
    var water = mesh(new THREE.CylinderGeometry(0.27, 0.25, 0.02, 40), clear(0x8FD3F5, 0.85), BX, 0.22, 0); g.add(water);
    var pan = O.fryPan(); pan.scale.setScalar(PS); pan.position.set(PX, 0, 0.02); g.add(pan);
    var oil = mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.01, 32), clear(0xF2C14E, 0.85), PX, 0.03, 0.02); g.add(oil);
    // salt grains pour in; steam puffs rise from the hot water
    var salt = many(K.roundBox(0.03, 0.03, 0.03, 0.01), mat(0xFFFFFF, 'gloss'), 18), sp = [];
    for (i = 0; i < 18; i++) sp.push([(r() - 0.5) * 0.24, (r() - 0.5) * 0.2]);
    g.add(salt);
    var steam = many(new THREE.SphereGeometry(0.04, 12, 10), clear(0xFFFFFF, 0.85), 6); g.add(steam);
    var tofuM = mat(0xF6F0DC).clone(), paleC = tofuM.color.clone(), goldC = new THREE.Color(0xC9822A).convertSRGBToLinear();
    var cubes = [], bowlSlot = [[-0.09, -0.04], [0.06, -0.07], [-0.05, 0.08], [0.09, 0.06]], panSlot = [[-0.08, -0.07], [0.08, -0.07], [-0.08, 0.08], [0.08, 0.08]];
    for (i = 0; i < 4; i++) { var cb = mesh(K.roundBox(0.11, 0.11, 0.11, 0.022), tofuM); g.add(cb); cubes.push(cb); }
    var sizzle = many(new THREE.SphereGeometry(0.018, 8, 6), mat(0xFFF2C0, 'gloss'), 10), zp = [];
    for (i = 0; i < 10; i++) zp.push([(r() - 0.5) * 0.3, (r() - 0.5) * 0.25, r()]);
    g.add(sizzle);
    var yes = O.badge(true); g.add(yes);
    return { group: g, zoom: 0.95, update: function (s, c) {
      var L = c.act1 - c.act0, move0 = c.act0 + L * 0.42, fry0 = c.act0 + L * 0.62;
      for (i = 0; i < 18; i++) { var a = c.tip + 0.4 + i * 0.04, p = sp[i], vis = s > a - 0.45; salt.set(i, BX + p[0], vis ? drop(s, a, 0.23, 0.22) : 0, p[1], vis ? 1 - ease(s, a + 0.2, a + 1.0) : 1e-4); }
      salt.visible = s > c.tip - 0.1; shadows(salt, false);
      for (i = 0; i < 6; i++) { var ph = ((s * 0.6 + i / 6) % 1), on = ease(s, c.tip, c.tip + 0.4) * (1 - ease(s, move0, move0 + 0.3)); steam.set(i, BX + sin(i * 2.1) * 0.12, 0.26 + ph * 0.16, cos(i * 2.1) * 0.08, Math.max(1e-4, on * sin(ph * Math.PI) * 1.1)); }
      shadows(steam, false);
      cubes.forEach(function (cb, k) {
        var tIn = c.act0 + 0.1 + k * 0.16, b = bowlSlot[k], pz = panSlot[k], m0 = move0 + k * 0.1, u = ease(s, m0, m0 + 0.35);
        var by = drop(s, tIn, 0.2 + sin(s * 2.5 + k) * 0.006, 0.28), py = 0.03 + 0.055;
        cb.visible = s > tIn - 0.45;
        cb.position.set(lerp(BX + b[0], PX + pz[0], u), lerp(by, py, u) + sin(u * Math.PI) * 0.18, lerp(b[1], 0.02 + pz[1], u));
        cb.rotation.set(0, k * 0.4 + u * Math.PI / 2, 0); shadows(cb, s > tIn && (u === 0 || u === 1));
      });
      var fry = ease(s, fry0, c.act1); tofuM.color.copy(paleC).lerp(goldC, fry);
      for (i = 0; i < 10; i++) { var z = zp[i], ph2 = (s * 2 + z[2]) % 1, on2 = ease(s, fry0, fry0 + 0.2) * (1 - ease(s, c.why, c.why + 0.4)); sizzle.set(i, PX + z[0], 0.04 + ph2 * 0.08, 0.02 + z[1], Math.max(1e-4, on2 * (1 - ph2))); }
      shadows(sizzle, false);
      yes.position.set(0.5, 0.42, 0.25); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.45, 0.4)));
    } };
  };
})();
