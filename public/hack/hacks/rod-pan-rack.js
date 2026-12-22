(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin;
  var lerp = K.lerp, shadows = K.shadows, HP = Math.PI / 2;

  H.hacks['rod-pan-rack'] = function () {
    var g = new THREE.Group(), w = new THREE.Group(), W = 0.84, HT = 0.55, D = 0.42, CZ = -0.12, i;
    // open-front cabinet
    g.add(w); w.rotation.y = 0.6; w.position.x = 0.04;
    var cab = new THREE.Group(), wood = mat(0x2E6FB0, 'gloss'), inside = mat(0xF3E7CF); cab.position.z = CZ; w.add(cab);
    [[W, 0.05, D, 0, 0.025, 0], [W, 0.05, D, 0, HT - 0.025, 0], [0.05, HT, D, -W / 2 + 0.025, HT / 2, 0], [0.05, HT, D, W / 2 - 0.025, HT / 2, 0]].forEach(function (p) { cab.add(mesh(K.roundBox(p[0], p[1], p[2], 0.02), wood, p[3], p[4], p[5])); });
    cab.add(mesh(K.roundBox(W - 0.06, HT - 0.06, 0.03, 0.01), inside, 0, HT / 2, -D / 2 + 0.02));
    // 4 white tension rods with grey rubber feet
    var RX = [-0.27, -0.09, 0.09, 0.27], rods = [];
    RX.forEach(function (x) {
      var r = new THREE.Group(); r.position.set(x, 0.05, CZ - 0.02); w.add(r);
      var lo = mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.24, 14), mat(0xFFFFFF, 'gloss'), 0, 0.12, 0); r.add(lo);
      var hi = mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.24, 14), mat(0xDDE3EA, 'gloss'), 0, 0.3, 0); r.add(hi);
      var f1 = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 16), mat(0x5A6470), 0, 0.015, 0); r.add(f1);
      var f2 = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 16), mat(0x5A6470), 0, 0.435, 0); r.add(f2);
      rods.push({ g: r, hi: hi, f2: f2 });
    });
    // pans and a board, lying in a messy pile at first
    var SX = [-0.18, 0, 0.18], COLS = [[0xD64A3A, 'gloss'], [0xC98A4B, 'matte'], [0x1F9BA0, 'gloss']], pans = [];
    for (i = 0; i < 3; i++) { var p = mesh(K.roundBox(0.045, 0.4, 0.32, 0.018), mat(COLS[i][0], COLS[i][1])); w.add(p); pans.push(p); }
    var no = O.badge(false), yes = O.badge(true); g.add(no); g.add(yes);
    return { group: g, zoom: 0.85, update: function (s, c) {
      // rods twist in and stretch up to the top
      for (i = 0; i < 4; i++) {
        var u = ease(s, c.tip + 0.5 + i * 0.3, c.tip + 1.0 + i * 0.3), r = rods[i];
        r.g.visible = u > 0; r.g.scale.setScalar(Math.max(1e-3, Math.min(1, u * 3)));
        r.g.rotation.y = (1 - u) * 6; r.hi.position.y = lerp(0.14, 0.3, u); r.f2.position.y = lerp(0.275, 0.435, u);
      }
      no.position.set(0.5, 0.4, 0.3); no.scale.setScalar(Math.max(1e-3, K.pop(s, c.tip + 0.3, 0.3) * (1 - ease(s, c.go - 0.4, c.go - 0.1))));
      var a0 = c.act0, L = c.act1 - c.act0;
      for (i = 0; i < 3; i++) {
        var p = pans[i], k = 2 - i, st = ease(s, a0 + L * (i * 0.3), a0 + L * (i * 0.3 + 0.16)), go = ease(s, a0 + L * (i * 0.3 + 0.12), a0 + L * (i * 0.3 + 0.3));
        var x = lerp(-0.05 + k * 0.03, SX[i], st), y = lerp(0.02 + k * 0.04, 0.26, st) + sin(st * Math.PI) * 0.12, z = lerp(0.32, 0.34, st);
        z = lerp(z, CZ, go); y = lerp(y, 0.25, go);
        // after the reveal, the middle one slides out and back in with no effort
        if (i === 1) { var pull = ease(s, c.open, c.open + 0.5) * (1 - ease(s, c.open + 0.8, c.open + 1.3)); z += pull * 0.3; }
        p.position.set(x, y, z); p.rotation.set(0, 0, (1 - st) * HP + (1 - st) * k * 0.08);
        shadows(p, st === 0 || go === 1);
      }
      yes.position.set(0.52, 0.4, 0.3); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.45, 0.4)));
    } };
  };
})();
