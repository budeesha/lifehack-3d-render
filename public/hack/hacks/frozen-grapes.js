(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var V = K.V, lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many, drop = K.drop;

  H.hacks['frozen-grapes'] = function () {
    var g = new THREE.Group(), sides = [], fresh = new THREE.Color(0xE0406A).convertSRGBToLinear(), pale = new THREE.Color(0xF3A9B8).convertSRGBToLinear();
    [-1, 1].forEach(function (k) {
      var q = new THREE.Group(); q.position.x = k * 0.42; g.add(q);
      var drink = clear(0xE0406A, 0.72); drink.side = THREE.FrontSide;
      var liquid = mesh(new THREE.CylinderGeometry(0.262, 0.215, 1, 40), drink); q.add(liquid);
      q.add(mesh(K.lathe([[0, 0], [0.21, 0], [0.235, 0.03], [0.265, 0.4], [0.285, 0.74]], 44), clear(0xDFF3FF, 0.28)));
      var rim = mesh(new THREE.TorusGeometry(0.285, 0.012, 10, 44), clear(0xFFFFFF, 0.65), 0, 0.74, 0); rim.rotation.x = Math.PI / 2; q.add(rim);
      sides.push({ q: q, liquid: liquid, drink: drink });
    });
    var ice = [], grapes = [], i;
    for (i = 0; i < 3; i++) { var c = O.iceCube(); sides[0].q.add(c); ice.push(c); }
    for (i = 0; i < 6; i++) { var b = new THREE.Group(), m = ball(0.09, mat(i % 2 ? 0x8FBF3A : 0x6C3F9E, 'gloss')); m.scale.y = 1.15; b.add(m, mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.05, 8), mat(0x7A5A30), 0, 0.12, 0), ball(0.022, mat(0xFFFFFF), 0.04, 0.05, 0.066)); sides[1].q.add(b); grapes.push(b); }
    function badge(ok) { // round tick or cross
      var q = new THREE.Group(), bar = mat(0xFFFFFF); var disc = mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.05, 32), mat(ok ? 0x46B04A : 0xE0483C, 'gloss')); disc.rotation.x = Math.PI / 2; q.add(disc);
      (ok ? [[-0.045, -0.015, 0.08, -0.8], [0.025, 0.005, 0.15, 0.75]] : [[0, 0, 0.17, 0.785], [0, 0, 0.17, -0.785]]).forEach(function (p) { var x = mesh(K.roundBox(p[2], 0.034, 0.03, 0.012), bar, p[0], p[1], 0.035); x.rotation.z = p[3]; q.add(x); });
      g.add(q); return q;
    }
    var no = badge(false), yes = badge(true);
    return { group: g, zoom: 1.2, update: function (s, c) {
      var melt = ease(s, c.act0 + 0.5, c.open + 0.2), clink = ease(s, c.win - 0.15, c.win + 0.12) - ease(s, c.win + 0.35, c.win + 0.8);
      sides.forEach(function (d, k) { var h = 0.5 + (k === 0 ? 0.13 * melt : 0); d.liquid.scale.set(1, h, 1); d.liquid.position.y = h / 2 + 0.02; });
      sides[0].drink.color.copy(fresh).lerp(pale, melt); sides[0].drink.opacity = 0.72 - melt * 0.1;
      sides[0].q.position.x = -0.42 + clink * 0.12; sides[1].q.position.x = 0.42 - clink * 0.12; sides[0].q.rotation.z = -clink * 0.1; sides[1].q.rotation.z = clink * 0.1;
      ice.forEach(function (o, k) { var a = c.tip + 0.6 + k * 0.17, bob = sin(s * 2.2 + k * 2) * 0.012; o.visible = s > a - 0.45; o.position.set([-0.09, 0.1, 0][k], drop(s, a, 0.33 + [0, 0.02, 0.14][k] + melt * 0.16, 0.9) + bob, [0.05, 0.02, -0.06][k]); o.rotation.set(0.2 * k, k * 1.1, 0.15 - 0.2 * k); o.scale.setScalar(0.85 * (1 - melt * 0.82)); });
      grapes.forEach(function (o, k) { var a = c.act0 + 0.3 + k * 0.14; o.visible = s > a - 0.45; o.position.set(cos(k * 2.4) * 0.12, drop(s, a, 0.16 + Math.floor(k / 2) * 0.14, 1.1) + sin(s * 2 + k) * 0.008, sin(k * 2.4) * 0.12); o.rotation.set(0.4 * sin(k), k, 0.5 * cos(k)); shadows(o, s > a); });
      no.position.set(-0.42, 0.36, 0.33); yes.position.set(0.42, 0.36, 0.33); no.scale.setScalar(Math.max(1e-3, K.pop(s, c.why - 0.05, 0.4))); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.why + 0.2, 0.4)));
    } };
  };
})();
