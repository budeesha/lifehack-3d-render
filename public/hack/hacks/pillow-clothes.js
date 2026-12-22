(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin;
  var lerp = K.lerp, shadows = K.shadows;

  H.hacks['pillow-clothes'] = function () {
    var g = new THREE.Group(), i, PW = 0.74, PD = 0.48;
    // the pillowcase: flat and empty at first, plump once it is full
    var cas = new THREE.Group(); g.add(cas);
    var body = mesh(K.roundBox(PW, 0.24, PD, 0.11), mat(0xF7F2EA)); body.position.y = 0.12; cas.add(body);
    var trim = mesh(K.roundBox(0.1, 0.25, PD + 0.012, 0.05), mat(0x2E7BD6, 'gloss'), -PW / 2 + 0.05, 0.125, 0); cas.add(trim);
    var dots = K.many(new THREE.SphereGeometry(0.025, 10, 8), mat(0x8CC4F2), 6); cas.add(dots);
    // folded clothes: a stack of soft colored slabs on the left
    var COLS = [0xD64A3A, 0x3E9A1E, 0xE0A100, 0x6A3FB5], clothes = [];
    for (i = 0; i < 4; i++) { var c = mesh(K.roundBox(0.34, 0.075, 0.3, 0.035), mat(COLS[i])); g.add(c); clothes.push(c); }
    var yes = O.badge(true); g.add(yes);
    return { group: g, zoom: 1.0, update: function (s, c) {
      var a0 = c.act0, L = c.act1 - c.act0;
      var slideCase = ease(s, c.tip + 0.3, c.tip + 1.2);
      var full = 0; for (i = 0; i < 4; i++) full += ease(s, a0 + L * (0.08 + i * 0.2), a0 + L * (0.24 + i * 0.2));
      full /= 4;
      var squish = s > c.open && s < c.open + 0.6 ? sin((s - c.open) / 0.6 * Math.PI) : 0;
      cas.position.set(lerp(1.3, 0.18, slideCase), 0, 0.02); cas.visible = slideCase > 0;
      body.scale.set(1 + squish * 0.05, Math.max(0.17, full) * (1 - squish * 0.2), 1);
      body.position.y = 0.12 * body.scale.y; trim.scale.y = body.scale.y; trim.position.y = 0.125 * body.scale.y;
      for (i = 0; i < 6; i++) dots.set(i, -0.25 + (i % 3) * 0.17, 0.24 * body.scale.y + 0.005, -0.1 + Math.floor(i / 3) * 0.2, 0.9);
      // each shirt hops from the stack into the open end of the case and disappears inside
      for (i = 0; i < 4; i++) {
        var m = clothes[i], k = 3 - i, u; // top shirt first
        var sx = -0.42, sy = 0.04 + k * 0.078;
        var ex = cas.position.x - PW / 2 + 0.16, ey = 0.12;
        u = ease(s, a0 + L * (0.04 + (3 - k) * 0.2), a0 + L * (0.24 + (3 - k) * 0.2));
        m.position.set(lerp(sx, ex, u), lerp(sy, ey, u) + sin(u * Math.PI) * 0.18, lerp(0.05, 0.02, u));
        m.rotation.z = -sin(u * Math.PI) * 0.4; m.scale.setScalar(u > 0.85 ? Math.max(1e-3, (1 - u) / 0.15) : 1);
        m.visible = u < 1; shadows(m, u === 0);
      }
      yes.position.set(0.42, 0.55, 0.3); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.45, 0.4)));
    } };
  };
})();
