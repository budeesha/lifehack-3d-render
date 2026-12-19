(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var V = K.V, lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many, drop = K.drop;

  H.hacks['garlic-bowls'] = function () {
    var g = new THREE.Group(), low = O.bowl({ color: 0x3E9BD6 }), top = O.bowl({ color: 0xE8793C }), pair = new THREE.Group();
    top.rotation.x = Math.PI; pair.add(low, top); g.add(pair);
    var r = K.rng(2026), cloves = [], skins = [], i;
    for (i = 0; i < 8; i++) {
      var c = { raw: O.clove(), done: O.clove({ peeled: true }), x: (i % 3 - 1) * 0.12 + r() * 0.03, z: (Math.floor(i / 3) - 1) * 0.11, y: 0.1 + (i % 2) * 0.05, rz: 1.1 + r() * 0.9, ry: r() * 6 };
      pair.add(c.raw, c.done); cloves.push(c);
    }
    for (i = 0; i < 16; i++) { var k = O.skin(); g.add(k); skins.push({ o: k, a: r() * 6.28, v: 0.35 + r() * 0.5, u: 1.5 + r() * 0.9, w: r() * 8 }); }
    var bulb = O.garlic(); bulb.position.set(-0.85, 0, 0.05); g.add(bulb);
    /** Real seconds to action time, so each action waits for its words. */
    function actionTime(s, c) {
      var k = [[c.start, 0.9], [c.tip + 0.2, 1.7], [c.tip + 1.8, 3.3], [c.act0, 4.2], [c.act0 + 0.3, 4.5], [c.act1 - 0.4, 6.5], [c.act1, 6.9], [c.open, 7]], i;
      for (i = 1; i < k.length; i++) if (s < k[i][0]) return k[i - 1][1] + (s - k[i - 1][0]) / (k[i][0] - k[i - 1][0]) * (k[i][1] - k[i - 1][1]);
      return 7 + s - c.open;
    }
    return { group: g, zoom: 0.5, update: function (s, c) {
      var t = actionTime(s, c), shut = ease(t, 3.6, 4.2), open = ease(t, 7.0, 7.5), shake = ease(t, 4.2, 4.5) - ease(t, 6.5, 6.9);
      pair.position.set(sin(s * 31) * 0.07 * shake, shake * (0.05 + Math.abs(sin(s * 24)) * 0.12), shake * 0.12);
      pair.rotation.z = sin(s * 27) * 0.2 * shake; pair.scale.setScalar(1.12);
      top.visible = t > 3.3; shadows(top, shut > 0.97); // a lowering bowl would black out a face
      top.position.set(open * 0.72, Math.max(0.34, 0.68 + (1 - shut) * 1.1 + sin(open * Math.PI) * 0.35 - open * 0.34), open * 0.02);
      var peeled = t > 5.6;
      cloves.forEach(function (c, k) {
        var fall = ease(t, 1.7 + k * 0.16, 2.1 + k * 0.16), o = peeled ? c.done : c.raw;
        c.raw.visible = !peeled && fall > 0; c.done.visible = peeled;
        o.position.set(c.x + shake * sin(s * 40 + k) * 0.05, c.y + (1 - fall) * 1.2 + shake * 0.12 + shake * Math.abs(sin(s * 29 + k * 2)) * 0.12, c.z);
        o.rotation.set(0, c.ry, c.rz + shake * s * 9);
        var hop = ease(t, 7.5 + k * 0.07, 7.95 + k * 0.07); // peeled cloves hop out and line up
        if (hop > 0) { o.position.lerp(V((k - 3.5) * 0.15, 0.005, 0.36), hop); o.position.y += sin(hop * Math.PI) * 0.45; o.rotation.set(0, c.ry * (1 - hop), c.rz * (1 - hop)); }
        o.scale.setScalar(1 + hop * 0.35 - shake * 0.25);
      });
      var f = t - 7.15;
      skins.forEach(function (k) {
        k.o.visible = f > 0; if (f <= 0) return;
        var g = Math.min(f, 1.15); k.o.position.set(cos(k.a) * k.v * g, Math.max(0.03, 0.45 + k.u * f - 2.3 * f * f), sin(k.a) * k.v * g * 0.5); k.o.rotation.set(k.w + g * 5, k.w * 2 + g * 4, g * 3);
      });
    } };
  };
})();
