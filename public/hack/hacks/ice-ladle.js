(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var V = K.V, lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many, drop = K.drop;

  H.hacks['ice-ladle'] = function () {
    var g = new THREE.Group(), i, R = 0.44, LV = 0.27;
    var broth = clear(0xE39A1C, 0.86); broth.side = THREE.FrontSide;
    g.add(mesh(K.lathe([[0, 0.03], [0.2, 0.03], [0.33, 0.08], [0.4, 0.17], [0.425, LV], [0, LV]], 44), broth));
    g.add(mesh(K.lathe([[0, 0], [0.2, 0], [0.35, 0.06], [0.43, 0.16], [0.465, 0.3], [0.475, 0.4]], 48), clear(0xDFF3FF, 0.26)));
    var rim = mesh(new THREE.TorusGeometry(0.475, 0.016, 10, 48), clear(0xFFFFFF, 0.7), 0, 0.4, 0); rim.rotation.x = Math.PI / 2; g.add(rim);
    [[-0.2, 0.11, 0.14], [0.05, 0.09, 0.24], [0.24, 0.12, 0.1], [-0.05, 0.12, 0.02]].forEach(function (p, k) { var m = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 20), mat(0xF27A1E, 'gloss'), p[0], p[1], p[2]); m.rotation.set(0.9, 0, k); g.add(m); });
    [[0.16, 0.18, 0.22], [-0.26, 0.2, 0.05], [-0.1, 0.19, 0.28]].forEach(function (p) { g.add(ball(0.035, mat(0x6FAE2B, 'gloss'), p[0], p[1], p[2])); });
    var fat = mesh(new THREE.CylinderGeometry(0.437, 0.425, 1, 44), mat(0xD9481C, 'gloss')); g.add(fat); // thick layer of grease
    var blobs = []; for (i = 0; i < 9; i++) { var b = mesh(new THREE.CylinderGeometry(1, 1, 0.02, 20), mat(0xF0782C, 'gloss')); g.add(b); blobs.push(b); }
    var ladle = O.ladle({ ice: false }), ice = [], lumps = []; g.add(ladle);
    for (i = 0; i < 4; i++) { var q = O.iceCube(); q.scale.setScalar(0.62); ladle.add(q); ice.push(q); }
    for (i = 0; i < 13; i++) { var a = i * 2.4, rr = 0.06 + 0.1 * Math.sqrt(i / 12), l = ball(0.05, mat(i % 3 ? 0xF0782C : 0xFF9A4A, 'gloss'), cos(a) * rr, 0.012 + rr * rr * 2.2, sin(a) * rr); ladle.add(l); lumps.push(l); }
    var yes = O.badge(true); g.add(yes); g.scale.setScalar(1.05);
    return { group: g, zoom: 1.0, update: function (s, c) {
      var come = ease(s, c.tip + 0.3, c.tip + 0.9), down = ease(s, c.act0 - 0.3, c.act0 + 0.1), work = ease(s, c.act0 + 0.1, c.act1), up = ease(s, c.open - 0.05, c.open + 0.4), side = ease(s, c.open + 0.3, c.open + 0.9);
      var sweep = sin(Math.max(0, s - c.act0 - 0.1) * 5.2) * 0.2 * (1 - up) * (s > c.act0 + 0.1 ? 1 : 0);
      ladle.position.set(sweep + side * 0.02, lerp(0.5, LV - 0.03, down) + (1 - come) * 1.2 + up * 0.24, 0.1 + cos(Math.max(0, s - c.act0) * 5.2) * 0.07 * down * (1 - up)); ladle.scale.setScalar(1.0); ladle.rotation.set(-0.5 * up, 0, sweep * 0.5); ladle.visible = come > 0; shadows(ladle, false);
      ice.forEach(function (o, k) { var at = c.tip + 1.25 + k * 0.16; o.visible = s > at - 0.45; o.position.set([-0.075, 0.08, 0, 0.0][k], drop(s, at, [0.05, 0.05, 0.07, 0.15][k], 0.8), [0.02, 0.03, -0.07, 0.05][k]); o.rotation.set(0, k * 0.9, 0); shadows(o, false); });
      var h = 0.075 * (1 - work * 0.97); var patch = 1 - ease(work, 0.55, 1) * 0.85; fat.scale.set(patch, Math.max(0.002, h), patch); fat.position.y = LV + h / 2; fat.visible = work < 0.985;
      blobs.forEach(function (o, k) { var a = k * 2.4 + s * 0.12, r = 0.34 * patch * Math.sqrt((k + 0.5) / 9), z = (0.06 + (k % 3) * 0.02) * (1 - ease(work, k / 12, k / 12 + 0.25)); o.position.set(cos(a) * r, LV + h + 0.006, sin(a) * r); o.scale.set(Math.max(1e-3, z), 1, Math.max(1e-3, z)); o.visible = z > 0.004; });
      lumps.forEach(function (o, k) { o.scale.setScalar(Math.max(1e-3, ease(work, k / 16, k / 16 + 0.2))); });
      yes.position.set(0.56, 0.34, 0.3); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win - 0.05, 0.4)));
    } };
  };
})();
