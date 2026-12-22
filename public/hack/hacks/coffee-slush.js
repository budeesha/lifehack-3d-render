(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many;

  H.hacks['coffee-slush'] = function () {
    var g = new THREE.Group(), FX = 0.34, W = 0.74, HT = 0.55, D = 0.56, i;
    // small freezer with a door hinged on the right
    var box = new THREE.Group(), shell = mat(0xEAF2FA, 'gloss'), inner = mat(0x9ED6F2); box.position.set(FX, 0, -0.14); g.add(box);
    [[W, 0.06, D, 0, 0.03, 0], [W, 0.06, D, 0, HT - 0.03, 0], [0.06, HT, D, -W / 2 + 0.03, HT / 2, 0], [0.06, HT, D, W / 2 - 0.03, HT / 2, 0]].forEach(function (p) { box.add(mesh(K.roundBox(p[0], p[1], p[2], 0.025), shell, p[3], p[4], p[5])); });
    box.add(mesh(K.roundBox(W - 0.08, HT - 0.08, 0.04, 0.01), inner, 0, HT / 2, -D / 2 + 0.03));
    for (i = 0; i < 6; i++) box.add(ball(0.05 + (i % 3) * 0.014, mat(0xFFFFFF), -0.26 + i * 0.1, 0.075, -0.16 + (i % 2) * 0.05));
    var door = new THREE.Group(); door.position.set(W / 2, 0, D / 2 + 0.03); box.add(door);
    door.add(mesh(K.roundBox(W, HT, 0.07, 0.03), shell, -W / 2, HT / 2, 0)); door.add(mesh(K.roundBox(0.045, 0.28, 0.05, 0.02), mat(0x8FA3B5, 'metal'), -W + 0.1, HT / 2, 0.06));
    var flake = new THREE.Group(); flake.position.set(-W / 2 + 0.04, HT / 2, 0.045); door.add(flake);
    for (i = 0; i < 3; i++) { var bar = mesh(K.roundBox(0.28, 0.04, 0.03, 0.014), mat(0x2F9BE0, 'gloss')); bar.rotation.z = i * Math.PI / 3; flake.add(bar); }
    // bottle of iced coffee: glass, coffee inside, a cap
    var bottle = new THREE.Group(); g.add(bottle);
    bottle.add(mesh(K.lathe([[0, 0], [0.1, 0], [0.115, 0.03], [0.115, 0.26], [0.1, 0.32], [0.05, 0.4], [0.045, 0.44], [0.045, 0.46]], 32), clear(0xE8F6FF, 0.3)));
    var coffeeMat = mat(0x5A341C, 'gloss').clone(), coffee = mesh(K.lathe([[0, 0.02], [0.1, 0.02], [0.103, 0.05], [0.103, 0.26], [0.09, 0.31], [0, 0.31]], 28), coffeeMat); bottle.add(coffee);
    var label = mesh(new THREE.CylinderGeometry(0.118, 0.118, 0.1, 32, 1, true), mat(0xF2E3C6)); label.position.y = 0.15; label.material = label.material.clone(); label.material.side = THREE.DoubleSide; bottle.add(label);
    var cap = mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.05, 20), mat(0xD9580A, 'gloss'), 0, 0.47, 0); bottle.add(cap);
    var ice = many(new THREE.SphereGeometry(0.026, 8, 6), mat(0xF4FBFF, 'gloss'), 18), ip = [], r = K.rng(11); bottle.add(ice);
    for (i = 0; i < 18; i++) { var a = r() * Math.PI * 2, d = 0.092 + r() * 0.006; ip.push([cos(a) * d, 0.06 + r() * 0.24, sin(a) * d]); }
    var foam = mesh(new THREE.SphereGeometry(0.06, 16, 10), mat(0xC79A6E)); foam.scale.set(1, 0.6, 1); g.add(foam);
    var straw = new THREE.Group(); g.add(straw);
    straw.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 12), mat(0xE0483C, 'gloss'), 0, 0.25, 0));
    for (i = 0; i < 3; i++) straw.add(mesh(new THREE.CylinderGeometry(0.0215, 0.0215, 0.04, 12), mat(0xFFFFFF, 'gloss'), 0, 0.12 + i * 0.13, 0));
    var yes = O.badge(true); g.add(yes); g.scale.setScalar(1.05);
    var liquid = new THREE.Color(0x5A341C).convertSRGBToLinear(), slush = new THREE.Color(0xA87C55).convertSRGBToLinear();
    return { group: g, zoom: 0.85, update: function (s, c) {
      var X0 = -0.3, go = ease(s, c.go + 0.3, c.act0 - 0.05), shut = ease(s, c.act0 - 0.1, c.act0 + 0.3), op = ease(s, c.act1 - 0.5, c.act1 - 0.1), out = ease(s, c.act1 - 0.1, c.open + 0.25);
      var x = lerp(X0, FX, go), y = sin(go * Math.PI) * 0.2, z = lerp(0.12, -0.14, go);
      if (out > 0) { x = lerp(FX, X0, out); y = sin(out * Math.PI) * 0.2; z = lerp(-0.14, 0.12, out); }
      var slosh = s < c.go ? sin(s * 5) * 0.08 * ease(s, c.tip + 0.2, c.tip + 0.6) : 0;
      bottle.position.set(x, y, z); bottle.rotation.z = slosh; shadows(bottle, go === 0 || (go === 1 && out === 0) || out === 1);
      door.rotation.y = lerp(1.9, 0, shut) + op * 1.9; shadows(door, shut > 0.98 && op === 0);
      var cold = shut * (1 - op); flake.rotation.z = Math.max(0, s - c.act0) * 1.2; flake.scale.setScalar(1 + 0.1 * cold * sin(s * 6));
      // cap pops, straw stirs, coffee turns to frosty slush
      var capOff = ease(s, c.open + 0.15, c.open + 0.45), sIn = ease(s, c.open + 0.4, c.open + 0.8), frz = ease(s, c.open + 0.6, c.win + 0.3);
      cap.position.set(capOff * 0.25, 0.47 + sin(capOff * Math.PI) * 0.25, 0); cap.rotation.z = -capOff * 2.5; cap.visible = capOff < 1;
      coffeeMat.color.copy(liquid).lerp(slush, frz);
      for (i = 0; i < 18; i++) { var q = ip[i]; ice.set(i, q[0] + sin(s * 3 + i) * 0.01 * frz, q[1], q[2], Math.max(1e-4, frz * (0.8 + 0.4 * sin(i * 1.7)))); }
      foam.position.set(X0 * 1, 0.33 + 0.02 * frz, 0.12); foam.scale.set(1.4 * frz + 1e-3, 0.7 * frz + 1e-3, 1.4 * frz + 1e-3); foam.visible = frz > 0;
      straw.visible = sIn > 0; straw.position.set(X0 + cos(s * 7) * 0.02 * sIn, lerp(0.75, 0.12, sIn), 0.12 + sin(s * 7) * 0.02 * sIn); straw.rotation.z = -0.25; shadows(straw, false);
      yes.position.set(-0.05, 0.42, 0.3); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.5, 0.4)));
    } };
  };
})();
