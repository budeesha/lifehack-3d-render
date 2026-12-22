(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin;
  var lerp = K.lerp, shadows = K.shadows, HP = Math.PI / 2;

  H.hacks['diagonal-gift'] = function () {
    var g = new THREE.Group(), B = 0.42, HB = 0.24, T = 0.022, W = B + 2 * T, i;
    var red = mat(0xC21E3A, 'gloss'), gold = mat(0xE8B020, 'gloss');
    function tri(w, h) {
      var sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, h); sh.lineTo(-w / 2, 0);
      var geo = new THREE.ExtrudeGeometry(sh, { depth: T * 0.6, bevelEnabled: true, bevelThickness: T * 0.2, bevelSize: 0.006, bevelSegments: 2 });
      geo.rotateX(HP); geo.translate(0, T, 0); return geo;
    }
    var triGeo = tri(W, W / 2);
    // the paper: a square base with 4 flaps, turned 45 degrees so it looks like a diamond
    var paper = new THREE.Group(); g.add(paper); paper.rotation.y = Math.PI / 4;
    paper.add(mesh(K.roundBox(W, T, W, 0.008), red, 0, T / 2, 0));
    var flaps = [];
    for (i = 0; i < 4; i++) {
      var arm = new THREE.Group(); arm.rotation.y = i * HP; paper.add(arm);
      var hinge = new THREE.Group(); hinge.position.z = W / 2; arm.add(hinge);
      hinge.add(mesh(K.roundBox(W, T, HB + 2 * T + 0.012, 0.008), red, 0, T / 2, (HB + 2 * T + 0.012) / 2));
      hinge.add(mesh(K.roundBox(W * 0.9, T * 1.1, 0.04, 0.008), gold, 0, T / 2, HB * 0.5));
      var top = new THREE.Group(); top.position.z = HB + 2 * T + 0.012; hinge.add(top);
      top.add(mesh(triGeo, red, 0, 0, 0));
      flaps.push([hinge, top]);
    }
    // plain brown box
    var box = new THREE.Group(); g.add(box);
    box.add(mesh(K.roundBox(B, HB, B, 0.025), mat(0xB98550), 0, HB / 2, 0));
    var bow = new THREE.Group(); g.add(bow);
    [-1, 1].forEach(function (k) { var b = mesh(new THREE.TorusGeometry(0.06, 0.022, 8, 20), gold, k * 0.065, 0.05, 0); b.rotation.y = k * 0.4; b.scale.set(1, 0.75, 1); bow.add(b); });
    bow.add(K.ball(0.035, gold, 0, 0.03, 0));
    var no = O.badge(false), yes = O.badge(true); g.add(no); g.add(yes);
    return { group: g, zoom: 1.05, update: function (s, c) {
      var slide = ease(s, c.tip + 0.2, c.tip + 0.9), land = ease(s, c.tip + 0.8, c.tip + 1.3), turn = ease(s, c.tip + 1.7, c.go - 0.1);
      paper.position.x = lerp(-1.6, 0, slide); paper.visible = slide > 0;
      box.position.y = T + (1 - land) * 0.5; box.rotation.y = Math.PI / 4 * turn; shadows(box, land === 1);
      // a cross while the box is square on the paper (corners would stay bare), gone once it turns
      no.position.set(0.5, 0.45, 0.25); no.scale.setScalar(Math.max(1e-3, K.pop(s, c.tip + 1.2, 0.3) * (1 - ease(s, c.tip + 1.7, c.tip + 2.0))));
      var a0 = c.act0, L = c.act1 - c.act0;
      for (i = 0; i < 4; i++) {
        var u0 = 0.18 * i, up = ease(s, a0 + L * u0, a0 + L * (u0 + 0.2)), over = ease(s, a0 + L * (u0 + 0.12), a0 + L * (u0 + 0.3));
        flaps[i][0].rotation.x = -HP * up; flaps[i][1].rotation.x = -HP * over;
      }
      var b = K.pop(s, c.act1 - 0.2, 0.35); bow.position.set(0, HB + 2 * T + 0.02, 0); bow.rotation.y = Math.PI / 4; bow.scale.setScalar(Math.max(1e-3, b));
      yes.position.set(0.5, 0.5, 0.25); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.45, 0.4)));
    } };
  };
})();
