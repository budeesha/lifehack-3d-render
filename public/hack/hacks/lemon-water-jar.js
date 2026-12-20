(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var V = K.V, lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many, drop = K.drop;

  H.hacks['lemon-water-jar'] = function () {
    var g = new THREE.Group(), i, r = K.rng(71), LX = -0.42, JX = 0.24;
    // loose lemon on the left: it shrivels and goes dull
    var loose = O.lemon({ centred: true }); loose.scale.setScalar(0.62); g.add(loose);
    var skin = loose.children[0].material.clone(); loose.children[0].material = skin;
    var bright = new THREE.Color(0xFFD21F).convertSRGBToLinear(), dull = new THREE.Color(0xB39A3A).convertSRGBToLinear();
    var spots = many(new THREE.SphereGeometry(0.022, 8, 6), mat(0x7E6A2A), 10), sp = []; for (i = 0; i < 10; i++) sp.push([(r() - 0.5) * 0.4, r() * 2.4 - 0.2]); loose.add(spots);
    // jar of water with three lemons
    var jar = new THREE.Group(); jar.position.x = JX; g.add(jar);
    var water = mesh(new THREE.CylinderGeometry(0.205, 0.195, 0.42, 36), clear(0x5EC8F2, 0.2), 0, 0.235, 0); jar.add(water);
    var ins = [[-0.06, 0.11, 0.03, 0.5], [0.07, 0.25, -0.02, -0.6], [-0.02, 0.39, 0.02, 1.5]].map(function (p) { var l = O.lemon({ centred: true }); l.children[0].material = mat(0xFFC400, 'gloss'); l.userData.p = p; jar.add(l); return l; });
    jar.add(mesh(K.lathe([[0, 0], [0.2, 0], [0.225, 0.03], [0.228, 0.5], [0.21, 0.54]], 40), clear(0xBFE6FF, 0.14)));
    var lid = mesh(new THREE.CylinderGeometry(0.215, 0.215, 0.07, 36), mat(0x2FA35A, 'gloss')); jar.add(lid);
    var bub = many(new THREE.SphereGeometry(0.022, 10, 8), mat(0xEAF8FF, 'gloss'), 8); jar.add(bub); bub.castShadow = false;
    var flake = new THREE.Group(); for (i = 0; i < 3; i++) { var b = mesh(K.roundBox(0.2, 0.035, 0.03, 0.014), mat(0x38A8E8, 'gloss')); b.rotation.z = i * Math.PI / 3; flake.add(b); } K.shadows(flake, false); g.add(flake);
    var no = O.badge(false), yes = O.badge(true); g.add(no, yes);
    return { group: g, zoom: 0.95, update: function (s, c) {
      var age = ease(s, c.act0 + 0.4, c.act1);
      loose.position.set(LX, 0.127 * (1 - age * 0.25), 0.08); loose.rotation.set(0, 0.35, age * 0.15); loose.scale.set(0.62 * (1 - age * 0.18), 0.62 * (1 - age * 0.25), 0.62 * (1 - age * 0.3));
      skin.color.copy(bright).lerp(dull, age);
      for (i = 0; i < 10; i++) { var a = sp[i][1], k = i < 5 ? ease(age, i / 10, i / 10 + 0.4) : 0; spots.set(i, sp[i][0] * 0.6, cos(a) * 0.2, sin(a) * 0.2, Math.max(1e-3, k)); }
      ins.forEach(function (l, k) {
        var p = l.userData.p, t = c.tip + 0.6 + k * 0.3, u = ease(s, t - 0.5, t); l.visible = s > t - 0.5;
        l.position.set(p[0], s < t ? 0.64 : lerp(0.64, p[1], ease(s, t, t + 0.35)) + sin(s * 2 + k) * 0.006, p[2]); l.scale.setScalar(0.42 * Math.max(1e-3, K.pop(s, t - 0.5, 0.4))); l.rotation.set(0.2, p[3] + (1 - u) * 1.2, (1 - u) * 0.8); shadows(l, false);
      });
      for (i = 0; i < 8; i++) { var t0 = c.tip + 0.65 + (i % 3) * 0.3, q = (s - t0) / 0.9; bub.set(i, cos(i * 2.4) * 0.12, 0.15 + q * 0.3, sin(i * 2.4) * 0.1, q > 0 && q < 1 ? 1 - q * 0.5 : 0); }
      var lt = c.go + 0.1; lid.visible = s > lt - 0.45; lid.position.y = drop(s, lt, 0.56, 0.5); shadows(lid, s > lt);
      flake.visible = false; flake.scale.setScalar(Math.max(1e-3, K.pop(s, c.act0 + 0.1, 0.35) * (1 - ease(s, c.act1 - 0.2, c.act1 + 0.1)))); flake.rotation.z = s * 1.2;
      no.position.set(LX, 0.36, 0.3); no.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.4, 0.4)));
      yes.position.set(JX + 0.3, 0.42, 0.3); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.6, 0.4)));
    } };
  };
})();
