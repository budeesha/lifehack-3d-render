(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var V = K.V, lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many, drop = K.drop;

  H.hacks['banana-box'] = function () {
    var g = new THREE.Group(), i, r = K.rng(23), LX = -0.4, RX = 0.36;
    var loose = O.banana(), boxed = O.banana(); loose.position.set(LX, 0, 0.05); loose.rotation.y = 0.2; g.add(loose, boxed); loose.scale.setScalar(0.9); boxed.scale.setScalar(0.9);
    var peel = loose.getObjectByName('peel').material, yellow = new THREE.Color(0xFFD21F).convertSRGBToLinear(), brown = new THREE.Color(0x7A4A1E).convertSRGBToLinear();
    var spots = many(new THREE.SphereGeometry(0.026, 8, 6), mat(0x3A2412), 14), sp = [];
    for (i = 0; i < 14; i++) { var u = 0.12 + r() * 0.76, a = (r() - 0.2) * 2.2; sp.push([u, a]); }
    loose.add(spots);
    var curve = new THREE.CatmullRomCurve3([K.V(-0.27, 0.16, 0), K.V(-0.15, 0.07, 0), K.V(0, 0.055, 0), K.V(0.15, 0.07, 0), K.V(0.26, 0.15, 0)]);
    // clear airtight box with a snap lid
    var box = new THREE.Group(); box.position.set(RX, 0, 0); g.add(box);
    box.add(mesh(K.roundBox(0.6, 0.26, 0.34, 0.05), clear(0xDFF3FF, 0.3), 0, 0.13, 0));
    var lid = new THREE.Group(); g.add(lid);
    lid.add(mesh(K.roundBox(0.63, 0.05, 0.37, 0.024), mat(0x1FA6A0, 'gloss'), 0, 0.025, 0));
    [-1, 1].forEach(function (k) { lid.add(mesh(K.roundBox(0.1, 0.07, 0.03, 0.012), mat(0x168A85, 'gloss'), k * 0.16, -0.01, 0.19)); });
    var no = O.badge(false), yes = O.badge(true); g.add(no, yes);
    return { group: g, zoom: 1.1, update: function (s, c) {
      var inn = ease(s, c.tip + 0.5, c.tip + 1.3), shut = c.go + 0.35, age = ease(s, c.act0 + 0.4, c.act1);
      boxed.visible = true; boxed.position.set(lerp(RX + 0.05, RX, inn), sin(inn * Math.PI) * 0.45 + inn * 0.02, lerp(0.42, 0, inn)); boxed.rotation.set(0, lerp(-0.6, 0, inn), 0); shadows(boxed, inn === 0 || inn === 1);
      var lin = ease(s, c.go - 0.4, shut - 0.1); lid.position.set(RX + (1 - lin) * 0.5, lin < 1 ? lerp(0.75, 0.6, lin) : drop(s, shut, 0.265, 0.3), 0); lid.rotation.z = (1 - lin) * -0.5; lid.visible = lin > 0; shadows(lid, s > shut);
      peel.color.copy(yellow).lerp(brown, age * 0.9);
      for (i = 0; i < 14; i++) {
        var p = curve.getPoint(sp[i][0]); var k = ease(age, i / 20, i / 20 + 0.4);
        spots.set(i, p.x + 0, p.y + cos(sp[i][1]) * 0.055, sin(sp[i][1]) * 0.055, Math.max(1e-3, k * (0.7 + (i % 3) * 0.25)));
      }
      loose.scale.set(0.9, 0.9 * (1 - age * 0.12), 0.9 * (1 - age * 0.1));
      no.position.set(LX, 0.44, 0.28); no.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.45, 0.4)));
      yes.position.set(RX, 0.52, 0.28); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.65, 0.4)));
    } };
  };
})();
