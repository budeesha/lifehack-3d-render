(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var V = K.V, lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many, drop = K.drop;

  H.hacks['bag-bandana'] = function () {
    var g = new THREE.Group(), bag = O.handbag({ color: 0xC8384A, flap: 0x9A2236, handle: 0x7A4A2A }), R = 0.17, HY = 0.34, SEG = 300, RS = 8, TURNS = 12, NW = 9, i;
    bag.scale.setScalar(1.25); g.add(bag);
    // pale cracked patches on the worn handle
    var wg = new THREE.SphereGeometry(1, 10, 8); wg.scale(1, 1, 0.45);
    var worn = many(wg, mat(0xE6C79C), NW), wp = []; worn.castShadow = false; bag.add(worn);
    for (i = 0; i < NW; i++) { var a = 0.25 + i / (NW - 1) * (Math.PI - 0.5); wp.push([cos(a) * R, HY + sin(a) * R, 0.026, a]); }
    // bandana spiral around the handle, revealed from the left end to the right
    function at(t, target) {
      var a = Math.PI * (1 - t), ph = t * Math.PI * 2 * TURNS, cx = cos(a) * R, cy = HY + sin(a) * R, rr = 0.036;
      return (target || new THREE.Vector3()).set(cx + cos(a) * cos(ph) * rr, cy + sin(a) * cos(ph) * rr, sin(ph) * rr);
    }
    var curve = new THREE.Curve(); curve.getPoint = at;
    var blue = mat(0x1F4FB8, 'gloss'), wrapGeo = new THREE.TubeGeometry(curve, SEG, 0.022, RS, false), wrap = mesh(wrapGeo, blue); bag.add(wrap);
    var knot = new THREE.Group(); knot.add(ball(0.045, blue, 0, 0, 0), ball(0.03, blue, -0.04, -0.04, 0.02), ball(0.03, blue, 0.02, -0.05, 0.02)); knot.position.set(-R, HY + 0.01, 0.03); bag.add(knot);
    var head = ball(0.03, blue, 0, 0, 0); bag.add(head);
    var dots = many(new THREE.SphereGeometry(1, 8, 6), mat(0xFFFFFF), 24); dots.castShadow = false; bag.add(dots);
    // rolled bandana strip waiting on the table, it gets shorter as it wraps
    var strip = mesh(K.roundBox(0.6, 0.045, 0.06, 0.022), blue, 0, 0.023, 0.32); g.add(strip);
    var stars = [0, 1].map(function () { var q = new THREE.Group(); [[0.035, 0.14], [0.14, 0.035]].forEach(function (d) { var b = mesh(new THREE.OctahedronGeometry(1, 0), mat(0xFFF6B0, 'gloss')); b.scale.set(d[0], d[1], 0.022); q.add(b); }); K.shadows(q, false); g.add(q); return q; });
    var yes = O.badge(true); g.add(yes);
    var tmp = new THREE.Vector3();
    return { group: g, zoom: 1.0, update: function (s, c) {
      var p = ease(s, c.act0, c.act1), n = Math.floor(p * SEG);
      wrapGeo.setDrawRange(0, n * RS * 6); wrap.visible = n > 0;
      knot.scale.setScalar(Math.max(1e-3, K.pop(s, c.go - 0.2, 0.35)));
      at(Math.max(0.002, p), tmp); head.position.copy(tmp); head.visible = s > c.go - 0.2 && p < 1; head.scale.setScalar(Math.max(1e-3, K.pop(s, c.go - 0.2, 0.35)));
      for (i = 0; i < NW; i++) { var q = wp[i], cov = 1 - q[3] / Math.PI; worn.set(i, q[0], q[1], q[2], (p > cov ? 0 : 0.022)); }
      // white dots on the bandana, only on the wrapped part
      for (i = 0; i < 24; i++) { var t = (i + 0.5) / 24; if (t < p) { at(t, tmp); var a = Math.PI * (1 - t), ph = t * Math.PI * 2 * TURNS; tmp.x += cos(a) * cos(ph) * 0.02; tmp.y += sin(a) * cos(ph) * 0.02; tmp.z += sin(ph) * 0.02; dots.set(i, tmp.x, tmp.y, tmp.z, 0.009); } else dots.set(i, 0, HY, 0, 1e-4); }
      var left = 1 - p; strip.visible = left > 0.02 && s > c.tip + 0.2; strip.scale.set(Math.max(0.02, left), 1, 1); strip.position.x = -0.3 * (1 - left) + 0.05;
      strip.scale.y = Math.max(1e-3, K.pop(s, c.tip + 0.2, 0.35));
      stars.forEach(function (q, k) { q.position.set(k ? 0.3 : -0.32, k ? 0.62 : 0.5, 0.15); var v = K.pop(s, c.open + 0.15 + k * 0.2, 0.35) * (1 - ease(s, c.why + 0.6, c.why + 1)); q.scale.setScalar(Math.max(1e-3, v * (0.8 + 0.2 * sin(s * 9 + k)))); });
      yes.position.set(0.48, 0.3, 0.25); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.45, 0.4)));
    } };
  };
})();
