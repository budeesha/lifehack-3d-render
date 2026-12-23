(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, shadows = K.shadows, clear = K.clear, many = K.many;

  H.hacks['tongs-lemon'] = function () {
    var g = new THREE.Group(), i, GX = 0.12;
    // half a lemon, cut side down
    var lem = new THREE.Group(); g.add(lem);
    lem.add(mesh(new THREE.SphereGeometry(0.17, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xFFCF1A, 'gloss')));
    lem.add(mesh(new THREE.CylinderGeometry(0.168, 0.168, 0.02, 28), mat(0xFFF1A8, 'gloss'), 0, -0.005, 0));
    lem.add(mesh(new THREE.SphereGeometry(0.03, 10, 8), mat(0xC9A70E, 'gloss'), 0, 0.165, 0));
    // tongs: hinge on the left, two steel arms (front and back) with green grips
    var tg = new THREE.Group(); g.add(tg); var arms = [];
    [1, -1].forEach(function (k) {
      var arm = new THREE.Group(); tg.add(arm); arms.push(arm);
      arm.add(mesh(K.roundBox(0.62, 0.05, 0.03, 0.012), mat(0xC4CDD8, 'metal'), 0.31, 0, 0));
      arm.add(mesh(K.roundBox(0.24, 0.07, 0.05, 0.02), mat(0x2F9E5A, 'gloss'), 0.13, 0, 0));
      arm.add(mesh(K.roundBox(0.09, 0.12, 0.04, 0.018), mat(0xC4CDD8, 'metal'), 0.6, -0.02, 0));
      arm.k = k;
    });
    tg.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 16), mat(0x2F9E5A, 'gloss'), -0.02, 0, 0));
    tg.children[2].rotation.x = Math.PI / 2;
    // glass bowl that fills
    var cup = new THREE.Group(); g.add(cup); cup.position.set(GX, 0, 0);
    cup.add(mesh(K.lathe([[0, 0], [0.17, 0], [0.2, 0.03], [0.23, 0.26]], 40), clear(0xDFF3FF, 0.3)));
    var rim = mesh(new THREE.TorusGeometry(0.23, 0.012, 10, 40), clear(0xFFFFFF, 0.65), 0, 0.26, 0); rim.rotation.x = Math.PI / 2; cup.add(rim);
    var jm = clear(0xFFE14A, 0.88); jm.side = THREE.FrontSide;
    var juice = mesh(new THREE.CylinderGeometry(0.21, 0.185, 1, 36), jm); cup.add(juice);
    var drops = many(new THREE.SphereGeometry(0.024, 10, 8), mat(0xFFE14A, 'gloss'), 8); g.add(drops); drops.castShadow = false;
    var yes = O.badge(true); g.add(yes);
    return { group: g, zoom: 1.1, update: function (s, c) {
      var a = c.act0, L = c.act1 - c.act0;
      var come = ease(s, c.tip + 0.3, c.tip + 1.1), grip = ease(s, c.tip + 1.0, c.tip + 1.2);
      var lift = ease(s, a, a + 0.2 * L) * (1 - ease(s, c.open + 0.3, c.open + 0.8));
      var q = ease(s, a + 0.18 * L, a + 0.3 * L) * (1 - ease(s, a + 0.88 * L, a + L)), pump = q * (0.65 + 0.35 * sin((s - a) * 11.4));
      // lemon: on the table at the left, then up over the glass
      var lx = lerp(-0.22, GX, lift), ly = lerp(0.012, 0.42, lift); lem.position.set(lx, ly, 0);
      lem.scale.set(1 + pump * 0.08, 1 - pump * 0.12, 1 - pump * 0.45); shadows(lem, lift < 0.02);
      // tongs slide in from the left and hold the lemon from front and back
      var armZ = (1 - grip) * 0.26 + grip * (0.17 * (1 - 0.45 * pump) + 0.025), tipX = lx;
      tg.position.set(tipX - 0.6 - (1 - come) * 1.0, ly + 0.08, 0); tg.rotation.z = -0.08 * lift;
      tg.visible = come > 0; shadows(tg, false);
      arms.forEach(function (arm) { arm.position.z = arm.k * armZ; arm.rotation.y = -arm.k * 0.12 * (1 - grip); });
      tg.children[2].scale.set(1, armZ * 2 / 0.1, 1);
      // juice
      var fill = ease(s, a + 0.25 * L, a + 0.92 * L), h = 0.004 + fill * 0.15; juice.visible = fill > 0.01; juice.scale.set(1, h, 1); juice.position.y = 0.02 + h / 2;
      for (i = 0; i < 8; i++) {
        var p = ((s - a) * 2.6 + i / 8) % 1, on = s > a + 0.25 * L && s < a + 0.92 * L;
        drops.set(i, GX + sin(i * 2.1) * 0.06, lerp(0.4, 0.04 + h, p), cos(i * 1.7) * 0.04, on ? 1 : 0);
      }
      yes.position.set(0.48, 0.32, 0.2); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win - 0.05, 0.4)));
    } };
  };
})();
