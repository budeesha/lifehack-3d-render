(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin;
  var lerp = K.lerp, shadows = K.shadows;

  H.hacks['sudoku-pack'] = function () {
    var g = new THREE.Group(), i, r, col;
    // rows from back to front: tops, bottoms, layers
    var COLS = [[0xD64A3A, 0xF2B705, 0x22A3A0], [0x24417A, 0xB8834A, 0x4F5866], [0x3E9A1E, 0x7A3FB5, 0xE8662E]];
    var items = [], gx = [-0.25, 0, 0.25], gz = [-0.2, 0, 0.2];
    for (r = 0; r < 3; r++) for (col = 0; col < 3; col++) {
      var it = new THREE.Group(), m = mat(COLS[r][col]);
      it.add(mesh(K.roundBox(0.21, 0.06, 0.16, 0.026), m, 0, 0.03, 0));
      it.add(mesh(K.roundBox(0.19, 0.012, 0.02, 0.006), mat(new THREE.Color(COLS[r][col]).multiplyScalar(0.7).getHex()), 0, 0.062, 0.04));
      it.r = r; it.c = col; g.add(it); items.push(it);
    }
    // small carry-on: open case body with a lid hinged at the back
    var bag = new THREE.Group(); g.add(bag);
    var shell = mat(0x1E7FC9, 'gloss');
    bag.add(mesh(K.roundBox(0.62, 0.2, 0.4, 0.05), shell, 0, 0.1, 0));
    bag.add(mesh(K.roundBox(0.54, 0.02, 0.32, 0.01), mat(0x14507E), 0, 0.2, 0));
    var lidP = new THREE.Group(); lidP.position.set(0, 0.2, -0.2); bag.add(lidP);
    lidP.add(mesh(K.roundBox(0.62, 0.07, 0.4, 0.035), shell, 0, 0.035, 0.2));
    lidP.add(mesh(K.roundBox(0.2, 0.03, 0.05, 0.015), mat(0x2E333B, 'gloss'), 0, 0.08, 0.2));
    var yes = O.badge(true); g.add(yes); g.scale.setScalar(1.2);
    return { group: g, zoom: 1.1, update: function (s, c) {
      var a = c.act0, L = c.act1 - c.act0;
      var come = ease(s, a + 0.42 * L, a + 0.52 * L), close = ease(s, a + 0.82 * L, a + 0.92 * L);
      bag.position.set(lerp(1.4, 0, come), 0, 0); bag.visible = come > 0;
      lidP.rotation.x = lerp(-1.2, 0, close);
      for (i = 0; i < 9; i++) {
        var it = items[i], pin = K.pop(s, c.tip + 0.25 + i * 0.17, 0.35);
        // mix and match: each column (top, bottom, layer) hops up together, one column at a time
        var hop = 0, k = it.c; var h0 = a + 0.05 * L + k * 0.1 * L; hop = Math.sin(Math.PI * ease(s, h0, h0 + 0.12 * L)) * 0.14;
        // then the grid lifts, the case slides in underneath, and each piece drops in
        var rise = ease(s, a + 0.36 * L, a + 0.44 * L), order = (2 - it.r) * 3 + it.c, d0 = a + 0.55 * L + order * 0.025 * L, dd = ease(s, d0, d0 + 0.07 * L);
        var x = lerp(gx[it.c], gx[it.c] * 0.68, rise), z = lerp(gz[it.r], (it.r - 1) * 0.1, rise), y = hop + rise * 0.3 - dd * 0.16;
        it.position.set(x, y, z); it.scale.setScalar(Math.max(1e-3, pin * (1 - 0.25 * rise)));
        it.visible = close < 0.6; shadows(it, y < 0.02 || dd > 0.98);
      }
      yes.position.set(0.42, 0.36, 0.2); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win - 0.05, 0.4)));
    } };
  };
})();
