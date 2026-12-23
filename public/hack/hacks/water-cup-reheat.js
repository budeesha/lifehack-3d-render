(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, shadows = K.shadows, clear = K.clear, many = K.many;

  H.hacks['water-cup-reheat'] = function () {
    var g = new THREE.Group(), MX = -0.2, MZ = -0.16, CX = MX - 0.075, CZ = MZ - 0.02, PX = 0.36, PZ = 0.2, N = 46, i;
    var mw = O.microwave({ color: 0xFFF1E0, dial: 0x2D6BD1 }); mw.position.set(MX, 0, MZ); g.add(mw);
    var door = mw.getObjectByName('door'), glow = mw.getObjectByName('glow').material, warm = new THREE.Color(0xFFC83A).convertSRGBToLinear();
    var dish = new THREE.Group(); g.add(dish);
    dish.add(O.plate({ r: 0.26, rim: 0xD9480F }));
    // rice heap: grains that start dull, small and hard, then turn plump and white
    var riceMat = mat(0xC9B07A, 'gloss').clone();
    var rice = many(new THREE.SphereGeometry(0.03, 10, 8).scale(1, 0.7, 1.7), riceMat, N); dish.add(rice);
    var pts = [], r = K.rng(11);
    for (i = 0; i < N; i++) { var a = r() * Math.PI * 2, d = Math.sqrt(r()) * 0.15; pts.push([cos(a) * d - 0.07, sin(a) * d, r() * 3, r() * 3]); }
    var dry = new THREE.Color(0xC9B07A).convertSRGBToLinear(), soft = new THREE.Color(0xFFFFFF).convertSRGBToLinear();
    // little bowl of water beside the rice, on the same plate
    var cup = new THREE.Group(); cup.add(mesh(K.lathe([[0, 0], [0.07, 0], [0.09, 0.03], [0.095, 0.1], [0.085, 0.1], [0.075, 0.03], [0, 0.015]], 28), mat(0x2D6BD1, 'gloss')));
    var wtr = mesh(new THREE.CylinderGeometry(0.083, 0.075, 0.06, 28), clear(0x7FD0F5, 0.88), 0, 0.055, 0); cup.add(wtr); dish.add(cup);
    var steam = many(new THREE.TorusGeometry(0.045, 0.012, 6, 18), mat(0xFFFFFF), 8); g.add(steam);
    var no = O.badge(false), yes = O.badge(true); g.add(no, yes);
    var dummy = new THREE.Object3D();
    g.scale.setScalar(1.08);
    return { group: g, zoom: 0.9, update: function (s, c) {
      var cp = K.pop(s, c.tip + 0.8, 0.4); cup.position.set(0.15, 0.03 + (1 - Math.min(1, cp)) * 0.25, 0.05); cup.scale.setScalar(Math.max(1e-3, cp)); cup.visible = s > c.tip + 0.8;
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
      var plump = ease(s, c.act0 + 0.6, c.act1 - 0.7);
      riceMat.color.copy(dry).lerp(soft, plump);
      for (i = 0; i < N; i++) {
        var p = pts[i], d = Math.hypot(p[0] + 0.07, p[1]);
        dummy.position.set(p[0], 0.05 + (0.15 - d) * 0.6 * (0.8 + plump * 0.3) + (i % 3) * 0.015, p[1]); dummy.rotation.set(p[2], p[3], 0); dummy.scale.setScalar(0.8 + plump * 0.4); dummy.updateMatrix(); rice.setMatrixAt(i, dummy.matrix);
      }
      rice.instanceMatrix.needsUpdate = true;
      wtr.scale.set(1, Math.max(0.3, 1 - plump * 0.6), 1);
      // steam over the rice after it comes out
      var st = ease(s, c.open + 0.1, c.open + 0.5);
      for (i = 0; i < 8; i++) { var ph = (s * 0.8 + i / 8) % 1, b = i / 8 * Math.PI * 2; steam.set(i, PX - 0.07 + cos(b) * 0.1, 0.3 + ph * 0.25, PZ + sin(b) * 0.07, Math.max(1e-4, st * sin(ph * Math.PI) * 1.1)); }
      shadows(steam, false);
      // a cross on the dry rice at the start, a tick at the end
      no.position.set(PX + 0.3, 0.45, PZ + 0.1); no.scale.setScalar(Math.max(1e-3, K.pop(s, c.tip + 0.2, 0.35) * (1 - ease(s, c.tip + 0.7, c.tip + 0.9))));
      yes.position.set(PX + 0.3, 0.45, PZ + 0.1); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.5, 0.4)));
    } };
  };
})();
