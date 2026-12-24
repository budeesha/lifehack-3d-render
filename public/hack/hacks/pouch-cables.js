(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var V = K.V, lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many, drop = K.drop;

  H.hacks['pouch-cables'] = function () {
    var g = new THREE.Group(), r = K.rng(122), XS = [-0.25, 0, 0.25], COL = [0xF4F4F0, 0x2F7FE0, 0xF08A24], TOP = 0.1, CR = 0.085, CT = 0.024;
    // open zip pouch: padded base lying on the table, lid standing up behind it
    var pouch = new THREE.Group(); g.add(pouch); pouch.rotation.x = 0.28; pouch.position.set(0, 0.09, 0.02);
    var navy = mat(0x22355E), lining = mat(0x3FA88C), zip = mat(0xF2C230, 'gloss');
    pouch.add(mesh(K.roundBox(0.84, 0.08, 0.44, 0.035), navy, 0, 0.0, 0));
    pouch.add(mesh(K.roundBox(0.78, 0.02, 0.38, 0.01), lining, 0, 0.04, 0));
    pouch.add(mesh(K.roundBox(0.84, 0.03, 0.03, 0.012), zip, 0, 0.035, -0.215));
    var lid = mesh(K.roundBox(0.84, 0.36, 0.06, 0.03), navy, 0, 0.17, -0.25); lid.rotation.x = -0.32; pouch.add(lid);
    var lidIn = mesh(K.roundBox(0.76, 0.3, 0.02, 0.01), lining, 0, 0.17, -0.215); lidIn.rotation.x = -0.32; pouch.add(lidIn);
    g.add(mesh(K.roundBox(0.84, 0.12, 0.26, 0.035), navy, 0, 0.06, -0.08));
    // elastic loops across the lining, one per cable
    XS.forEach(function (x) {
      pouch.add(mesh(K.roundBox(0.06, 0.026, 0.3, 0.012), mat(0x1C1C24), x, 0.11, 0));
      [-1, 1].forEach(function (k) { pouch.add(mesh(K.roundBox(0.06, 0.07, 0.03, 0.012), mat(0x1C1C24), x, 0.075, k * 0.15)); });
    });
    // the knotted tangle: three cable loops wound through each other
    var knot = COL.map(function (c, k) {
      var pts = [], j; for (j = 0; j < 9; j++) { var a = j / 9 * Math.PI * 2 + k; pts.push(V(cos(a) * (0.1 + r() * 0.07), 0.08 + r() * 0.12, sin(a) * (0.08 + r() * 0.06))); }
      var m = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 80, 0.022, 8, true), mat(c, 'gloss')); g.add(m); return m;
    });
    // neat coils, each with its plug
    var coils = COL.map(function (c) {
      var q = new THREE.Group(), t = mesh(new THREE.TorusGeometry(CR, CT, 10, 32), mat(c, 'gloss')); t.rotation.x = Math.PI / 2; q.add(t);
      q.add(mesh(K.roundBox(0.07, 0.05, 0.1, 0.02), mat(c === 0xF4F4F0 ? 0xDADAD4 : c, 'gloss'), 0, 0, CR + 0.05));
      g.add(q); return q;
    });
    var no = O.badge(false), yes = O.badge(true); g.add(no, yes);
    var tmp = V(0, 0, 0);
    return { group: g, zoom: 0.95, update: function (s, c) {
      var L = c.act1 - c.act0;
      XS.forEach(function (x, k) {
        var t0 = c.act0 + k * L * 0.3, u = ease(s, t0, t0 + L * 0.4);
        knot[k].scale.setScalar(Math.max(1e-3, 1 - ease(s, t0, t0 + L * 0.15)));
        knot[k].position.set(0, 0.1, 0.06 + 0.02 * sin(s * 30) * (s > c.go && s < c.act0 ? 1 : 0));
        tmp.set(x, TOP + 0.03, 0.03).applyEuler(pouch.rotation).add(pouch.position);
        var q = coils[k]; q.visible = u > 0;
        q.position.set(lerp(0, tmp.x, u), lerp(0.2, tmp.y, u) + sin(u * Math.PI) * 0.3, lerp(0.06, tmp.z, u));
        q.rotation.set(lerp(1.2, pouch.rotation.x, u), 0, 0);
        q.scale.setScalar(Math.max(1e-3, lerp(0.4, 1, ease(u, 0, 0.4))));
        shadows(q, u === 1);
      });
      no.position.set(0.5, 0.42, 0.22); no.scale.setScalar(Math.max(1e-3, K.pop(s, c.start + 0.1, 0.35) * (1 - ease(s, c.act0 - 0.3, c.act0))));
      yes.position.set(0.5, 0.42, 0.22); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.4, 0.4)));
    } };
  };
})();
