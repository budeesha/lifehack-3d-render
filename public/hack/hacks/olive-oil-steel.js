(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var V = K.V, lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many, drop = K.drop;

  H.hacks['olive-oil-steel'] = function () {
    var g = new THREE.Group(), i, r = K.rng(67), PX = 0.08, SC = 1.15, R = 0.285 * SC, CX = -0.42, CZ = 0.2;
    var pot = O.steelPot(); pot.scale.setScalar(SC); pot.position.x = PX; g.add(pot);
    var shell = pot.children[0].material.clone(); pot.children[0].material = shell; var dullC = new THREE.Color(0x8C939B).convertSRGBToLinear(), shineC = shell.color.clone();
    var prints = [], pm = clear(0x7C6A58, 0.62); pm.side = THREE.FrontSide;
    for (i = 0; i < 9; i++) {
      var a = -0.75 + (i % 5) * 0.37 + (r() - 0.5) * 0.12, h = i < 5 ? 0.22 + r() * 0.04 : 0.1 + r() * 0.04; if (i >= 5) a = -0.6 + (i - 5) * 0.4 + (r() - 0.5) * 0.1;
      var m = ball(1, pm); m.scale.set(0.05, 0.034, 0.01); m.position.set(sin(a) * 0.284, h, cos(a) * 0.284); m.rotation.set(0, a, r() * 1.5); m.castShadow = false; pot.add(m);
      prints.push([m, PX + sin(a) * R, h > 0.17 ? 0 : 1]);
    }
    var bottle = O.oilBottle(); g.add(bottle);
    var oil = many(new THREE.SphereGeometry(0.03, 12, 10), mat(0xD9B320, 'gloss'), 3); g.add(oil); oil.castShadow = false;
    var cloth = new THREE.Group(); g.add(cloth);
    cloth.add(mesh(K.roundBox(0.3, 0.06, 0.24, 0.026), mat(0x3A6FE0), 0, 0, 0));
    var spot = mesh(K.roundBox(0.14, 0.012, 0.11, 0.005), mat(0xD9B320, 'gloss'), 0, 0.032, 0); cloth.add(spot);
    var stars = [0, 1].map(function () { var q = new THREE.Group(); [[0.04, 0.16], [0.16, 0.04]].forEach(function (d) { var b = mesh(new THREE.OctahedronGeometry(1, 0), mat(0xFFF6B0, 'gloss')); b.scale.set(d[0], d[1], 0.025); q.add(b); }); K.shadows(q, false); g.add(q); return q; });
    var yes = O.badge(true); g.add(yes);
    return { group: g, zoom: 1.0, update: function (s, c) {
      var L = c.act1 - c.act0;
      // bottle tips over the cloth, three drops fall, then it steps back
      var tilt = ease(s, c.tip + 0.4, c.tip + 0.8) * (1 - ease(s, c.tip + 1.7, c.tip + 2.1)), away = ease(s, c.go - 0.5, c.go);
      bottle.position.set(CX - 0.12 + tilt * 0.02 - away * 0.12, tilt * 0.3, CZ - 0.12 - away * 0.2); bottle.rotation.set(0, 0, -tilt * 2.0); shadows(bottle, tilt === 0);
      for (i = 0; i < 3; i++) { var t0 = c.tip + 0.85 + i * 0.25, u = ease(s, t0, t0 + 0.3); oil.set(i, CX + 0.0, lerp(0.42, 0.06, u * u), CZ, s > t0 && u < 1 ? 1 : 0); }
      spot.visible = s > c.tip + 1.15; spot.scale.setScalar(Math.min(1, 0.4 + ease(s, c.tip + 1.1, c.tip + 1.7) * 0.6));
      // cloth wipes the front of the pot: top row left to right, bottom row back
      var lift = ease(s, c.act0 - 0.45, c.act0), back = ease(s, c.act1, c.open + 0.4), w1 = ease(s, c.act0, c.act0 + L * 0.5), w2 = ease(s, c.act0 + L * 0.5, c.act1);
      var x = w2 > 0 ? lerp(PX + 0.27, PX - 0.27, w2) : lerp(PX - 0.27, PX + 0.27, w1), y = (w2 > 0 ? lerp(0.27, 0.13, ease(w2, 0, 0.15)) : 0.27) * SC, z = Math.sqrt(Math.max(0, R * R - (x - PX) * (x - PX))) + 0.04;
      var on = lift * (1 - back);
      cloth.position.set(lerp(CX, x, on), lerp(0.025, y, on) + sin(lift * Math.PI) * 0.1, lerp(CZ, z, on)); cloth.rotation.set(on * Math.PI / 2, -on * Math.asin(Math.max(-1, Math.min(1, (x - PX) / R))) * 0.8, 0); shadows(cloth, on === 0);
      var clean = ease(s, c.act0, c.act1); shell.color.copy(dullC).lerp(shineC, clean); shell.roughness = lerp(0.6, 0.22, clean); shell.metalness = lerp(0.3, 0.6, clean);
      prints.forEach(function (p) { var gone = p[2] === 0 ? (w1 > 0 && x > p[1] && w2 === 0) || w2 > 0 : w2 > 0 && x < p[1]; p[0].visible = !gone; });
      stars.forEach(function (q, k) { q.position.set(PX + (k ? 0.17 : -0.2), (k ? 0.18 : 0.3) * SC, (k ? 0.29 : 0.27) * SC + 0.05); var u = K.pop(s, c.open + 0.1 + k * 0.2, 0.35) * (1 - ease(s, c.why + 0.6, c.why + 1)); q.scale.setScalar(Math.max(1e-3, u * (0.8 + 0.2 * sin(s * 9 + k))));  });
      yes.position.set(0.56, 0.44, 0.3); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.45, 0.4)));
    } };
  };
})();
