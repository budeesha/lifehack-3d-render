(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, shadows = K.shadows, many = K.many;

  H.hacks['baking-soda-fridge'] = function () {
    var g = new THREE.Group(), i, SY = 0.085, SZ = 0.12;
    // a fridge shelf taken out and laid on the table: frosted glass with a white frame and little feet
    var glass = mesh(K.roundBox(0.84, 0.03, 0.36, 0.012), K.clear(0xCFEFFF, 0.6), 0, SY, SZ); g.add(glass);
    var frame = mat(0xF4F6F8, 'gloss');
    [-1, 1].forEach(function (k) { g.add(mesh(K.roundBox(0.88, 0.05, 0.04, 0.018), frame, 0, SY, SZ + k * 0.19)); g.add(mesh(K.roundBox(0.04, 0.05, 0.4, 0.018), frame, k * 0.44, SY, SZ)); });
    [[-0.4, -0.06], [0.4, -0.06], [-0.4, 0.3], [0.4, 0.3]].forEach(function (p) { g.add(mesh(new THREE.CylinderGeometry(0.03, 0.035, SY - 0.01, 12), frame, p[0], (SY - 0.01) / 2, p[1])); });
    // sticky spills on the shelf
    var spots = [[-0.28, 0.05, 0xB5341E, 0.07], [-0.08, 0.17, 0x8A4B12, 0.06], [0.1, 0.06, 0xD2861A, 0.075], [0.29, 0.18, 0x7A2E8E, 0.055], [0.3, 0.04, 0xB5341E, 0.05]];
    var spotM = spots.map(function (p) { var m = mesh(new THREE.SphereGeometry(p[3], 20, 10), mat(p[2], 'gloss'), p[0], SY + 0.015, p[1]); m.scale.set(1, 0.22, 0.8); g.add(m); return m; });
    // stink puffs rising from the spills
    var puffs = many(new THREE.SphereGeometry(0.05, 12, 10), K.clear(0x8BC34A, 0.7), 10); g.add(puffs);
    // bowl of cloudy baking soda water behind the shelf
    var bowl = O.bowl({ color: 0x2A9D8F }); bowl.scale.setScalar(0.55); bowl.position.set(0, 0, -0.3); g.add(bowl);
    var water = mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.02, 32), mat(0xF2F6F7, 'gloss'), 0, 0.27, 0); bowl.add(water);
    var powder = mesh(new THREE.SphereGeometry(0.12, 16, 10), mat(0xFFFFFF), 0, 0.27, 0); powder.scale.set(1, 0.35, 1); bowl.add(powder);
    // sponge
    var sp = O.sponge(); sp.scale.setScalar(0.62); g.add(sp);
    var sparkle = many(new THREE.OctahedronGeometry(0.035, 0), mat(0xFFFFFF, 'gloss'), 6); g.add(sparkle); sparkle.castShadow = false;
    var yes = O.badge(true); g.add(yes);
    var rr = K.rng(23), ph = []; for (i = 0; i < 10; i++) ph.push(rr());
    return { group: g, zoom: 1.25, update: function (s, c) {
      var a = c.act0, D = c.act1 - c.act0;
      // sponge: in from the right, dips into the bowl, then wipes left to right across the shelf
      var w0 = a + 1.2, w1 = c.act1 - 0.1;
      var inU = ease(s, a - 0.4, a + 0.3), dip = sin(Math.PI * ease(s, a + 0.35, a + 0.85));
      var toShelf = ease(s, a + 0.9, w0), wipe = ease(s, w0, w1), out = ease(s, c.act1, c.act1 + 0.5);
      var bx = lerp(0.7, 0, inU), by = 0.42 - dip * 0.17, bz = -0.3;
      var wx = lerp(-0.36, 0.36, wipe), wz = SZ + sin(wipe * Math.PI * 6) * 0.09, wy = SY + 0.03;
      var x = lerp(bx, wx, toShelf), z = lerp(bz, wz, toShelf), y = lerp(by, wy, toShelf) + sin(Math.PI * toShelf) * 0.15;
      x = lerp(x, 0.7, out); y += out * 0.25;
      sp.position.set(x, y, z); sp.rotation.set(0, 0.3 + sin(wipe * Math.PI * 6) * 0.25, 0); sp.visible = inU > 0.001 && out < 0.999;
      shadows(sp, toShelf > 0.95 && out < 0.05);
      // spills vanish as the sponge passes them
      var clean = 0;
      spots.forEach(function (p, n) { var t = w0 + (p[0] + 0.36) / 0.72 * (w1 - w0), k = 1 - ease(s, t - 0.05, t + 0.25); spotM[n].visible = k > 0.01; spotM[n].scale.set(Math.max(k, 1e-3), 0.22 * k + 1e-3, 0.8 * k + 1e-3); clean += 1 - k; });
      clean /= spots.length;
      // puffs: wobble upward on a loop, fade out as the shelf gets clean
      for (i = 0; i < 10; i++) {
        var p = spots[i % 5], u = ((s * 0.45 + ph[i]) % 1), kk = (1 - clean) * (1 - ease(s, w0 + (p[0] + 0.36) / 0.72 * (w1 - w0) - 0.1, w0 + (p[0] + 0.36) / 0.72 * (w1 - w0) + 0.2));
        puffs.set(i, p[0] + sin(u * 6 + i) * 0.04, SY + 0.06 + u * 0.38, p[1], kk * sin(Math.PI * u) * (0.8 + (i % 3) * 0.2));
      }
      puffs.visible = clean < 0.99;
      var sh = ease(s, c.open, c.open + 0.3) * (1 - ease(s, c.why + 0.8, c.why + 1.2));
      for (i = 0; i < 6; i++) { var sx = -0.3 + i * 0.12; sparkle.set(i, sx, SY + 0.08 + (i % 2) * 0.06, SZ + (i % 3 - 1) * 0.08, sh * (0.6 + 0.4 * sin(s * 9 + i * 1.7))); }
      sparkle.visible = sh > 0.001;
      yes.position.set(0.42, 0.4, 0.32); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win - 0.05, 0.4)));
    } };
  };
})();
