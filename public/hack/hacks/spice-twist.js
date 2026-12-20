(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var V = K.V, lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many, drop = K.drop;

  H.hacks['spice-twist'] = function () {
    var g = new THREE.Group(), i, r = K.rng(7), N = 46;
    var plate = O.plate({ color: 0xFFF6E8, rim: 0x6A4FC2 }); g.add(plate);
    var hold = new THREE.Group(); g.add(hold); // pivot at the cap
    var jar = O.spiceJar({ fill: 0xD2561C, cap: 0xFFFFFF }); jar.scale.setScalar(1.25); hold.add(jar);
    var cap = new THREE.Group(); jar.add(cap); cap.add(jar.children[2]); cap.add(jar.children[2]); // move the cap and holes into one group
    var notch = mesh(K.roundBox(0.03, 0.06, 0.02, 0.008), mat(0x6A4FC2, 'gloss'), 0, 0.39, 0.131); cap.add(notch);
    var clumps = []; for (i = 0; i < 5; i++) { var cl = ball(0.045 + r() * 0.02, mat(0xA8400F), cos(i * 1.3) * 0.06, 0.31 + (i % 2) * 0.02, sin(i * 1.3) * 0.06); jar.add(cl); clumps.push(cl); }
    var dust = many(new THREE.SphereGeometry(0.016, 8, 6), mat(0xD2561C), N), dp = [];
    for (i = 0; i < N; i++) dp.push([(r() - 0.5) * 0.06, (r() - 0.5) * 0.06, r()]);
    g.add(dust);
    var pile = mesh(K.lathe([[0, 0], [0.16, 0], [0.12, 0.03], [0.05, 0.07], [0, 0.08]], 24), mat(0xD2561C)); pile.position.y = 0.045; g.add(pile);
    var no = O.badge(false), yes = O.badge(true); g.add(no, yes);
    var CAPY = 0.36;
    return { group: g, zoom: 1.15, update: function (s, c) {
      var flip = ease(s, c.tip + 0.2, c.tip + 0.9), shake = ease(s, c.tip + 1.0, c.tip + 1.2) * (1 - ease(s, c.go - 0.4, c.go - 0.2));
      var tw = ease(s, c.act0, c.act0 + 0.2) * (1 - ease(s, c.act1 - 0.2, c.act1)), flow0 = c.act0 + 0.5, flow1 = c.open + 0.6;
      hold.position.set(0, lerp(0.58, CAPY, flip) + sin(flip * Math.PI) * 0.04 + shake * Math.abs(sin(s * 22)) * 0.05, 0); shadows(hold, flip === 0);
      hold.rotation.set(0, 0, Math.PI * flip + sin(s * 22) * 0.06 * shake);
      jar.position.set(0, -0.525, 0); // jar's cap top (0.42*1.25) sits at the pivot
      cap.rotation.y = sin(s * 14) * 0.7 * tw;
      var crush = ease(s, c.act0 + 0.1, c.act0 + 1.0); clumps.forEach(function (o, k) { o.scale.setScalar(Math.max(1e-3, 1 - crush)); o.position.x = cos(k * 1.3) * 0.06 + sin(s * 14 + k) * 0.01 * tw; });
      // spice falls from the holes only after twisting
      var on = 0;
      for (i = 0; i < N; i++) {
        var t0 = lerp(flow0, flow1, dp[i][2]), u = s - t0, y = CAPY - 4.9 * u * u;
        if (u < 0 || flip < 1) { dust.set(i, 0, 0, 0, 0); continue; }
        if (y < 0.08) { dust.set(i, 0, 0, 0, 0); continue; }
        dust.set(i, dp[i][0], y, dp[i][1], 1); on++;
      }
      dust.visible = on > 0; shadows(dust, false);
      var amt = ease(s, flow0 + 0.2, flow1 + 0.3); pile.visible = amt > 0.01; pile.scale.set(0.4 + amt * 1.1, Math.max(1e-3, amt * 1.3), 0.4 + amt * 1.1);
      no.position.set(-0.5, 0.42, 0.25); no.scale.setScalar(Math.max(1e-3, K.pop(s, c.tip + 1.6, 0.35) * (1 - ease(s, c.go - 0.3, c.go))));
      yes.position.set(0.52, 0.42, 0.25); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.6, 0.4)));
    } };
  };
})();
