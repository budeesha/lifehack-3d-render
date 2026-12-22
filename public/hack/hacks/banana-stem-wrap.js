(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, shadows = K.shadows, clear = K.clear, many = K.many;

  H.hacks['banana-stem-wrap'] = function () {
    var g = new THREE.Group(), r = K.rng(19), i, j, S = 0.88, NS = 8;
    // two bunches, stems meeting in the middle: plain on the left, wrapped on the right
    var plain = O.bananaBunch(), wrapped = O.bananaBunch(); g.add(plain, wrapped);
    plain.scale.setScalar(S); plain.position.set(-0.13, 0, 0);
    wrapped.scale.setScalar(S); wrapped.rotation.y = Math.PI; wrapped.position.set(0.13, 0, 0);
    var yellow = new THREE.Color(0xFFD21F).convertSRGBToLinear(), brown = new THREE.Color(0x7A4A1E).convertSRGBToLinear();
    // brown spots on each banana of the plain bunch
    var curve = new THREE.CatmullRomCurve3([K.V(-0.27, 0.16, 0), K.V(-0.15, 0.07, 0), K.V(0, 0.055, 0), K.V(0.15, 0.07, 0), K.V(0.26, 0.15, 0)]);
    var spots = [], sp = [];
    plain.children.forEach(function (piv) {
      if (!piv.isGroup) return; var b = piv.children[0], m = many(new THREE.SphereGeometry(0.03, 8, 6), mat(0x3A2412), NS); b.add(m); spots.push(m);
    });
    for (i = 0; i < NS; i++) sp.push([0.12 + r() * 0.72, (r() - 0.3) * 2.0]);
    // clear plastic wrap bunched around the right stems
    var wrap = new THREE.Group(); g.add(wrap);
    var film = mesh(new THREE.SphereGeometry(1, 20, 14), clear(0xEAF6FF, 0.6), 0, 0, 0); film.scale.set(0.085, 0.07, 0.11); wrap.add(film);
    [-0.04, 0.035].forEach(function (x) { var t = mesh(new THREE.TorusGeometry(0.065, 0.014, 8, 24), clear(0xFFFFFF, 0.85), x, 0, 0); t.rotation.y = Math.PI / 2; t.scale.set(1, 1, 1.4); wrap.add(t); });
    var cp = new THREE.Vector3(0.13 - 0.07 * S, 0.2 * S, 0); // the crown of the right bunch
    var no = O.badge(false), yes = O.badge(true); g.add(no, yes);
    return { group: g, zoom: 1.2, update: function (s, c) {
      var age = ease(s, c.act0 + 0.2, c.act1);
      plain.peel.color.copy(yellow).lerp(brown, age * 0.85);
      wrapped.peel.color.copy(yellow).lerp(brown, age * 0.12);
      spots.forEach(function (m, n) {
        for (j = 0; j < NS; j++) { var p = curve.getPoint(sp[j][0]), k = ease(age, j / 14 + n * 0.05, j / 14 + n * 0.05 + 0.4); m.set(j, p.x, p.y + cos(sp[j][1]) * 0.058, sin(sp[j][1]) * 0.058, Math.max(1e-3, k * (0.7 + (j % 3) * 0.25))); }
      });
      // the wrap spins on during the tip
      var on = K.pop(s, c.tip + 1.0, 0.5);
      wrap.position.copy(cp); wrap.rotation.set(0, 0, 0.5 + (1 - Math.min(1, on)) * 4); wrap.scale.setScalar(Math.max(1e-3, on));
      no.position.set(-0.2, 0.55, 0.3); no.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.45, 0.4)));
      yes.position.set(0.2, 0.55, 0.3); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.65, 0.4)));
    } };
  };
})();
