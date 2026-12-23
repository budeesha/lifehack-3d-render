(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, shadows = K.shadows, many = K.many, drop = K.drop;

  H.hacks['towel-board-grip'] = function () {
    var g = new THREE.Group(), i;
    var board = new THREE.Group(); g.add(board);
    board.add(mesh(K.roundBox(0.7, 0.06, 0.44, 0.025), mat(0xE0A86C, 'wood'), 0, 0.03, 0));
    board.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.065, 16), mat(0x8A5A2E), 0.29, 0.03, -0.14));
    // a carrot that gets sliced into coins
    var carrot = mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.4, 20), mat(0xF07A12, 'gloss'), 0, 0, 0); carrot.rotation.z = Math.PI / 2; board.add(carrot);
    var leaves = mesh(new THREE.ConeGeometry(0.05, 0.14, 10), mat(0x3E9A1E), 0, 0, 0); leaves.rotation.z = Math.PI / 2; board.add(leaves);
    var coins = many(new THREE.CylinderGeometry(0.055, 0.055, 0.035, 18), mat(0xF58A22, 'gloss'), 10); board.add(coins);
    var knife = new THREE.Group(); g.add(knife);
    knife.add(mesh(K.roundBox(0.28, 0.13, 0.025, 0.012), mat(0xC9D2DC, 'metal'), 0, 0.065, 0));
    knife.add(mesh(K.roundBox(0.16, 0.06, 0.05, 0.022), mat(0x2E333B, 'gloss'), 0.22, 0.11, 0));
    // damp paper towel: white with blue wet patches, a bit bigger than the board
    var towel = new THREE.Group(); g.add(towel);
    towel.add(mesh(K.roundBox(0.82, 0.03, 0.54, 0.012), mat(0xF6FBFF), 0, 0.015, 0));
    var wet = many(new THREE.CylinderGeometry(0.07, 0.07, 0.006, 16), mat(0x8CC8F0), 6); towel.add(wet);
    for (i = 0; i < 6; i++) wet.set(i, -0.3 + (i % 3) * 0.3 + (i > 2 ? 0.08 : 0), 0.031, i > 2 ? 0.19 : -0.19, 1);
    var lines = many(K.roundBox(0.18, 0.035, 0.035, 0.015), mat(0x6A6A78), 4); g.add(lines); lines.castShadow = false;
    var no = O.badge(false), yes = O.badge(true); g.add(no, yes);
    function chopY(s, a, n) { if (s < a || s > a + n * 0.38) return 0.3; var p = (s - a) / 0.38; return 0.12 + 0.18 * (0.5 + 0.5 * cos(p * Math.PI * 2)); }
    function cuts(s, a, n) { return Math.max(0, Math.min(n, Math.floor((s - a) / 0.38 + 0.5))); }
    return { group: g, zoom: 1.15, update: function (s, c) {
      var a = c.act0, t0 = c.tip + 0.15, a1 = a + 0.95;
      var n = cuts(s, t0, 4) + cuts(s, a1, 4), ky = Math.min(chopY(s, t0, 4), chopY(s, a1, 4));
      // before: each chop shoves the board sideways
      var slide = 0, k; for (k = 0; k < 4; k++) slide += ease(s, t0 + 0.38 * k + 0.12, t0 + 0.38 * k + 0.3) * (k % 2 ? -0.07 : 0.1);
      var back = ease(s, c.go - 0.5, c.go - 0.1); slide *= 1 - back;
      var rot = sin(Math.min(1, Math.max(0, (s - t0) / 1.52)) * Math.PI * 4) * 0.08 * (1 - back);
      // the board lifts, the towel lands, the board settles on top
      var up = ease(s, a, a + 0.3) * (1 - ease(s, a + 0.55, a + 0.8)), onT = s > a + 0.6 ? 1 : 0;
      board.position.set(-0.02 + slide, up * 0.3 + onT * 0.03, 0); board.rotation.y = rot; shadows(board, up < 0.05);
      towel.visible = s > a + 0.05; towel.position.set(-0.02, drop(s, a + 0.5, 0, 0.5), 0); shadows(towel, s > a + 0.5);
      var len = 0.4 * (1 - n * 0.07); carrot.position.set(-0.26 + len / 2, 0.12, 0.02); carrot.scale.set(1, len / 0.4, 1);
      leaves.position.set(-0.33, 0.12, 0.02);
      for (i = 0; i < 10; i++) coins.set(i, 0.2 + (i % 4) * 0.03, 0.08 + Math.floor(i / 4) * 0.035, -0.15 + (i % 2) * 0.03, i < n ? 1 : 0);
      var kx = -0.26 + len + 0.1; knife.position.set(board.position.x + kx, board.position.y + ky, 0.05); knife.visible = s < c.win + 0.6; shadows(knife, false);
      // motion lines next to the board while it skids
      var skid = s > t0 && s < t0 + 1.52 ? 1 - back : 0;
      for (i = 0; i < 4; i++) lines.set(i, (i < 2 ? -0.47 : 0.45) + board.position.x, 0.06 + (i % 2) * 0.07, 0.1, skid * (0.6 + 0.4 * sin(s * 20 + i)));
      lines.visible = skid > 0;
      no.position.set(-0.45, 0.42, 0.2); no.scale.setScalar(Math.max(1e-3, K.pop(s, c.tip + 1.0, 0.35) * (1 - back)));
      yes.position.set(-0.45, 0.42, 0.2); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win - 0.05, 0.4)));
    } };
  };
})();
