(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, shadows = K.shadows, many = K.many;

  H.hacks['leftover-ring'] = function () {
    var g = new THREE.Group(), MX = -0.2, MZ = -0.16, CX = MX - 0.075, CZ = MZ - 0.02, PX = 0.38, PZ = 0.2, N = 40, i;
    var mw = O.microwave({ color: 0xE8F4FF, dial: 0xD9580A }); mw.position.set(MX, 0, MZ); g.add(mw);
    var door = mw.getObjectByName('door'), glow = mw.getObjectByName('glow').material, warm = new THREE.Color(0xFFC83A).convertSRGBToLinear();
    // plate of leftover pasta: a heap of chunky noodle pieces
    var dish = new THREE.Group(); g.add(dish);
    dish.add(O.plate({ r: 0.3, rim: 0x2F80D9 }));
    var pasta = many(new THREE.SphereGeometry(0.035, 10, 8).scale(1, 1.9, 1), mat(0xF2C14E, 'gloss'), N); dish.add(pasta);
    var cold = many(new THREE.SphereGeometry(0.05, 12, 10), mat(0x5FB8F0, 'gloss'), 8); dish.add(cold);
    var pts = [], r = K.rng(7);
    for (i = 0; i < N; i++) { var a = r() * Math.PI * 2, d = Math.sqrt(r()) * 0.22; pts.push([cos(a) * d, sin(a) * d, r() * 3, r() * 3]); }
    var spoon = O.spoon(); g.add(spoon);
    var steam = many(new THREE.TorusGeometry(0.045, 0.012, 6, 18), mat(0xFFFFFF), 8); g.add(steam);
    var yes = O.badge(true); g.add(yes);
    var dummy = new THREE.Object3D();
    g.scale.setScalar(1.08);
    return { group: g, zoom: 0.9, update: function (s, c) {
      // spoon pushes the middle out into a ring
      var sIn = ease(s, c.tip + 0.3, c.tip + 0.7), push = ease(s, c.tip + 0.7, c.tip + 1.6), sOut = ease(s, c.tip + 1.6, c.tip + 2.0);
      spoon.visible = sIn > 0 && sOut < 1;
      spoon.position.set(PX + 0.18 + sOut * 0.4, lerp(0.7, 0.2, sIn) + sOut * 0.3, PZ + 0.04); spoon.rotation.set(0, 0, 0.9 - push * 0.2 + sin(push * Math.PI * 3) * 0.15); shadows(spoon, false);
      // into the microwave and back out, like the plate rides on the turntable
      var hopIn = ease(s, c.go + 0.4, c.act0), shut = ease(s, c.act0, c.act0 + 0.3), op = ease(s, c.act1 - 0.55, c.act1 - 0.25), out = ease(s, c.act1 - 0.25, c.open + 0.3);
      var on = ease(s, c.act0 + 0.3, c.act0 + 0.45) * (1 - ease(s, c.act1 - 0.7, c.act1 - 0.6));
      door.rotation.y = -1.9 * (1 - shut) - 1.9 * op; shadows(door, false);
      glow.emissive.copy(warm).multiplyScalar(on * 0.9);
      var tilt = 0.42, x = PX, y = 0.3 * sin(tilt), z = PZ, k = 1, tl = tilt;
      if (hopIn > 0) { tl = tilt * (1 - hopIn); x = lerp(PX, CX, hopIn); y = lerp(0.3 * sin(tilt), 0.066, hopIn) + sin(hopIn * Math.PI) * 0.3; z = lerp(PZ, CZ, hopIn); k = lerp(1, 0.6, hopIn); }
      if (out > 0) { tl = tilt * out; x = lerp(CX, PX, out); y = lerp(0.066, 0.3 * sin(tilt), out) + sin(out * Math.PI) * 0.3; z = lerp(CZ, PZ, out); k = lerp(0.6, 1, out); }
      var spin = 2.2 * Math.max(0, Math.min(s, c.act1 - 0.6) - (c.act0 + 0.3));
      dish.position.set(x, y, z); dish.scale.setScalar(k); dish.rotation.set(tl, out > 0 ? spin * (1 - out) : spin, 0, 'XYZ');
      shadows(dish, hopIn === 0 || (hopIn === 1 && out === 0) || out === 1);
      for (i = 0; i < N; i++) {
        var p = pts[i], d = Math.hypot(p[0], p[1]), ux = d > 0 ? p[0] / d : 1, uz = d > 0 ? p[1] / d : 0;
        var rd = lerp(d, 0.11 + d * 0.5, push), h = lerp(0.08 + (0.22 - d) * 0.55, 0.09 + sin(i) * 0.015, push);
        dummy.position.set(ux * rd, h, uz * rd); dummy.rotation.set(p[2], p[3], 0); dummy.scale.setScalar(1); dummy.updateMatrix(); pasta.setMatrixAt(i, dummy.matrix);
      }
      pasta.instanceMatrix.needsUpdate = true;
      // blue icy bits in the middle stay until the ring is made and heated
      var melt = ease(s, c.act0 + 0.6, c.act1 - 0.7);
      for (i = 0; i < 8; i++) { var aa = i / 8 * Math.PI * 2; cold.set(i, cos(aa) * 0.05 * (1 + push * 1.6), 0.12 + (1 - push) * 0.06, sin(aa) * 0.05 * (1 + push * 1.6), Math.max(1e-4, 1 - melt)); }
      // steam rises evenly all around the ring
      var st = ease(s, c.open + 0.1, c.open + 0.5);
      for (i = 0; i < 8; i++) { var ph = (s * 0.8 + i / 8) % 1, b = i / 8 * Math.PI * 2; steam.set(i, PX + cos(b) * 0.15, 0.3 + ph * 0.25, PZ + sin(b) * 0.1, Math.max(1e-4, st * sin(ph * Math.PI) * 1.1)); }
      shadows(steam, false);
      yes.position.set(0.05, 0.5, 0.36); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.5, 0.4)));
    } };
  };
})();
