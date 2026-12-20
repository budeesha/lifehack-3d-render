(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var V = K.V, lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many, drop = K.drop;

  H.hacks['onion-towel'] = function () {
    var g = new THREE.Group(), i, r = K.rng(53), OX = -0.27, KX = -0.04, TX = 0.42;
    g.add(mesh(K.roundBox(0.66, 0.05, 0.42, 0.02), mat(0xE6B47C, 'wood'), -0.12, 0.025, 0));
    var onion = O.onion(); onion.position.set(OX, 0.05, 0); g.add(onion);
    var cut = mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.02, 24), mat(0xF3E3F0), 0, 0, 0); cut.rotation.z = Math.PI / 2; g.add(cut);
    var dice = many(K.roundBox(0.055, 0.045, 0.055, 0.015), mat(0xE7C6E0, 'gloss'), 16), dp = [];
    for (i = 0; i < 16; i++) dp.push([KX + 0.02 + (r() - 0.5) * 0.12, (r() - 0.3) * 0.22, r() * 3]);
    g.add(dice);
    var knife = new THREE.Group(); g.add(knife);
    knife.add(mesh(K.roundBox(0.3, 0.13, 0.025, 0.012), mat(0xC9D2DC, 'metal'), 0, 0.065, 0));
    knife.add(mesh(K.roundBox(0.17, 0.06, 0.05, 0.022), mat(0x2E333B, 'gloss'), 0.23, 0.11, 0));
    var towel = new THREE.Group(); g.add(towel);
    towel.add(mesh(K.roundBox(0.36, 0.06, 0.3, 0.025), mat(0xF4FAFF), 0, 0.03, 0));
    towel.add(mesh(K.roundBox(0.3, 0.012, 0.24, 0.006), mat(0x7FC0EC), 0, 0.062, 0));
    var drops = many(new THREE.SphereGeometry(0.02, 10, 8), mat(0x5DB4EA, 'gloss'), 6); for (i = 0; i < 6; i++) drops.set(i, cos(i * 2.4) * 0.11, 0.07, sin(i * 2.4) * 0.09, 1); towel.add(drops);
    var fumes = many(new THREE.SphereGeometry(0.055, 14, 10), clear(0xB5E04A, 0.72), 12); g.add(fumes); fumes.castShadow = false;
    var no = O.badge(false), yes = O.badge(true); g.add(no, yes); g.scale.setScalar(1.25);
    function chopY(s, a, b) { if (s < a || s > b) return 0.38; var p = (s - a) / 0.42; return 0.08 + 0.3 * (0.5 + 0.5 * cos(p * Math.PI * 2)); }
    return { group: g, zoom: 0.95, update: function (s, c) {
      var p1a = c.tip + 0.25, p1b = c.tip + 1.5, ky = Math.min(chopY(s, p1a, p1b), chopY(s, c.act0, c.act1 - 0.05));
      var kin = ease(s, c.start, c.start + 0.4) * (1 - ease(s, c.win - 0.1, c.win + 0.3));
      knife.visible = kin > 0; knife.position.set(KX + 0.15 * (1 - kin) + 0.05, ky + (1 - kin) * 0.3, 0.02); shadows(knife, false);
      var chops = Math.max(0, Math.floor((Math.min(s, p1b) - p1a) / 0.42 + 0.5)) + Math.max(0, Math.floor((Math.min(s, c.act1) - c.act0) / 0.42 + 0.5));
      var used = Math.min(1, chops / 10); onion.scale.set(1 - used * 0.45, 1, 1); onion.position.x = OX - used * 0.04;
      cut.visible = chops > 0; cut.position.set(OX - used * 0.04 + 0.155 * (1 - used * 0.45), 0.2, 0); cut.scale.set(1, 1, 1);
      for (i = 0; i < 16; i++) { var on = i < chops * 1.6; dice.set(i, dp[i][0], 0.075 + (i % 3) * 0.02, dp[i][1], on ? 1 : 0); }
      // towel lands before the real chopping
      var tl = c.go - 0.15; towel.visible = s > tl - 0.45; towel.position.set(TX, drop(s, tl, 0, 0.6), 0.04); shadows(towel, s > tl);
      // fumes: straight up toward the eyes at first, into the wet towel after
      var up = ease(s, p1a + 0.2, p1a + 0.6) * (1 - ease(s, c.go - 0.6, c.go - 0.1)), side = ease(s, c.act0 + 0.15, c.act0 + 0.5) * (1 - ease(s, c.win + 0.4, c.win + 1.0));
      for (i = 0; i < 12; i++) {
        var p = (s * 0.7 + i / 12) % 1, x, y, z = (i % 3 - 1) * 0.05, k;
        if (up > 0) { x = KX - 0.02 + sin(p * 6 + i) * 0.05; y = 0.3 + p * 0.38; k = up * sin(p * Math.PI) * (0.7 + p * 0.7); }
        else { var q = p; x = lerp(KX - 0.05, TX, q); y = 0.32 + sin(q * Math.PI) * 0.16 - q * 0.26; k = side * sin(Math.min(1, q * 1.3) * Math.PI) * (1.1 - q * 0.5); }
        fumes.set(i, x, y, z, Math.max(1e-3, k));
      }
      fumes.visible = up > 0 || side > 0;
      no.position.set(-0.44, 0.42, 0.2); no.scale.setScalar(Math.max(1e-3, K.pop(s, c.tip + 1.0, 0.35) * (1 - ease(s, c.go - 0.5, c.go - 0.1))));
      yes.position.set(-0.44, 0.42, 0.2); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.5, 0.4)));
    } };
  };
})();
