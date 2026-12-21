(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var V = K.V, lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many, drop = K.drop;

  H.hacks['apple-potatoes'] = function () {
    var g = new THREE.Group(), r = K.rng(91), kraft = mat(0xB0773E), inner = mat(0x6B4422), sprM = mat(0xC79AD6, 'gloss'), sides = [];
    var potGeo = new THREE.SphereGeometry(1, 20, 14), PP = [[-0.08, 0.31, -0.03, 0.4], [0.08, 0.32, 0.02, 1.9], [0, 0.3, 0.08, 3.1]];
    [-1, 1].forEach(function (k) {
      var q = new THREE.Group(); q.position.x = k * 0.3; g.add(q);
      q.add(mesh(K.roundBox(0.36, 0.3, 0.28, 0.04), kraft, 0, 0.15, 0));
      q.add(mesh(K.roundBox(0.39, 0.05, 0.31, 0.024), mat(0xC98E52), 0, 0.29, 0));
      q.add(mesh(K.roundBox(0.31, 0.02, 0.23, 0.008), inner, 0, 0.312, 0));
      var skin = mat(0xA8743E).clone(), pots = [], spr = [];
      PP.forEach(function (p, n) {
        var m = mesh(potGeo, skin, p[0], p[1], p[2]); m.scale.set(0.115, 0.085, 0.09); m.rotation.y = p[3]; q.add(m); pots.push(m);
        if (k < 0) [0, 1].forEach(function (j) { // sprouts, only on the bag without an apple
          var s = new THREE.Group(), a = p[3] + j * 2.2, tilt = 0.5 + r() * 0.3; s.position.set(p[0] + cos(a) * 0.05, p[1] + 0.05, p[2] + sin(a) * 0.04); s.rotation.set(sin(a) * tilt, 0, -cos(a) * tilt);
          s.add(mesh(new THREE.CylinderGeometry(0.012, 0.016, 1, 8), sprM, 0, 0.5, 0)); var tip = ball(0.022, sprM, 0, 1, 0); s.add(tip); q.add(s); spr.push([s, tip, n * 0.12 + j * 0.06]);
        });
      });
      sides.push({ skin: skin, spr: spr });
    });
    var apple = new THREE.Group(); g.add(apple);
    var body = ball(1, mat(0xD8222E, 'gloss')); body.scale.set(0.105, 0.095, 0.105); apple.add(body);
    apple.add(mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.06, 8), mat(0x6A4A2A), 0, 0.11, 0));
    var leaf = ball(1, mat(0x4E9A22)); leaf.scale.set(0.045, 0.012, 0.022); leaf.position.set(0.035, 0.12, 0); leaf.rotation.z = 0.4; apple.add(leaf);
    var no = O.badge(false), yes = O.badge(true); g.add(no); g.add(yes);
    var freshC = sides[0].skin.color.clone(), oldC = new THREE.Color(0x7E5A34).convertSRGBToLinear();
    return { group: g, zoom: 1.25, update: function (s, c) {
      var land = c.act0 + 0.25, grow = ease(s, c.act0 + 0.6, c.act1);
      var sl = ease(s, c.go - 0.2, land - 0.35); apple.visible = sl > 0; apple.position.set(lerp(1.0, 0.3, sl), s < land - 0.35 ? 0.58 : drop(s, land, 0.43, 0.15), 0.03); apple.rotation.y = 0.5; shadows(apple, s > land);
      sides[0].spr.forEach(function (p) { var u = ease(grow, p[2], p[2] + 0.6), len = Math.max(1e-3, u * 0.15); p[0].visible = u > 0; p[0].children[0].scale.y = len; p[0].children[0].position.y = len / 2; p[1].position.y = len; });
      sides[0].skin.color.copy(freshC).lerp(oldC, grow * 0.6);
      no.position.set(-0.3, 0.16, 0.24); no.scale.setScalar(Math.max(1e-3, K.pop(s, c.open + 0.1, 0.4)));
      yes.position.set(0.3, 0.16, 0.24); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.35, 0.4)));
    } };
  };
})();
