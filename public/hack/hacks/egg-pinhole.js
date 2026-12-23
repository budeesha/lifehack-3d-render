(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, shadows = K.shadows, many = K.many;

  H.hacks['egg-pinhole'] = function () {
    var g = new THREE.Group(), i, NB = 12;
    var EK = 1.35;
    // cracked egg leaking white: the problem
    var bad = O.egg(); bad.scale.setScalar(EK); g.add(bad);
    var dark = mat(0x5A3A1E);
    [[-0.04, 0.17, 0.4], [0.0, 0.14, -0.6], [0.04, 0.17, 0.5], [0.075, 0.135, -0.5]].forEach(function (p) { var cr = mesh(K.roundBox(0.06, 0.012, 0.012, 0.005), dark, p[0], p[1], 0.098); cr.rotation.z = p[2]; bad.add(cr); });
    var white = mesh(new THREE.SphereGeometry(0.12, 18, 10), mat(0xFFFDF5, 'gloss'), 0.06, 0.0, 0.08); white.scale.set(1.3, 0.2, 1); white.castShadow = false; g.add(white);
    var no = O.badge(false); g.add(no);
    // fresh egg and the push pin
    var egg = O.egg(); egg.scale.setScalar(EK); g.add(egg);
    var pin = O.pushPin(); pin.scale.setScalar(1.4); g.add(pin);
    // open steel pot of water
    var pot = new THREE.Group(); g.add(pot);
    var steel = mat(0xB4BFCB, 'metal').clone(); steel.side = THREE.DoubleSide;
    pot.add(mesh(K.lathe([[0, 0], [0.25, 0], [0.28, 0.04], [0.28, 0.3], [0.295, 0.31]], 44), steel));
    var prim = mesh(new THREE.TorusGeometry(0.29, 0.016, 10, 44), mat(0x2E333B, 'gloss'), 0, 0.31, 0); prim.rotation.x = Math.PI / 2; pot.add(prim);
    [-1, 1].forEach(function (sd) { pot.add(mesh(K.roundBox(0.1, 0.04, 0.07, 0.018), mat(0x2E333B, 'gloss'), sd * 0.32, 0.25, 0)); });
    var water = mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.02, 40), K.clear(0x5FB8E8, 0.88), 0, 0.24, 0); water.castShadow = false; pot.add(water);
    var bub = many(new THREE.SphereGeometry(0.025, 10, 8), mat(0xFFFFFF, 'gloss'), NB); pot.add(bub); bub.castShadow = false;
    var steam = many(new THREE.SphereGeometry(0.05, 10, 8), K.clear(0xFFFFFF, 0.6), 5); pot.add(steam); steam.castShadow = false;
    var yes = O.badge(true); g.add(yes);
    var PX = -0.08, PINX = 0.4, EX = 0.12, OUTX = 0.4;
    return { group: g, zoom: 1.0, update: function (s, c) {
      // problem egg
      var kb = K.pop(s, c.tip + 0.1, 0.4) * (1 - ease(s, c.go + 0.2, c.go + 0.5));
      bad.position.set(-0.32, 0, 0.12); bad.rotation.z = 0.15; bad.scale.setScalar(Math.max(1e-3, kb * EK)); bad.visible = kb > 0.001;
      white.position.set(-0.26, 0.005, 0.16); white.scale.set(Math.max(1e-3, kb * 1.3), 0.2, Math.max(1e-3, kb)); white.visible = kb > 0.001;
      no.position.set(-0.32, 0.58, 0.2); no.scale.setScalar(Math.max(1e-3, K.pop(s, c.tip + 0.6, 0.4) * (1 - ease(s, c.go + 0.1, c.go + 0.4))));
      // pin appears, point up
      var kp = K.pop(s, c.tip + 1.0, 0.4) * (1 - ease(s, c.act0, c.act0 + 0.25));
      pin.position.set(PINX, 0, 0.18); pin.scale.setScalar(Math.max(1e-3, kp * 1.4)); pin.visible = kp > 0.001;
      // pot arrives once the cracked egg is gone
      var kq = K.pop(s, c.go + 0.6, 0.45);
      pot.position.set(PX, 0, -0.06); pot.scale.setScalar(Math.max(1e-3, kq)); pot.visible = kq > 0.001;
      // egg: sits, moves over the pin and touches it, then goes into the pot and later jumps out
      var ke = K.pop(s, c.tip + 0.5, 0.4), x = EX, y = 0, z = 0.16, poke = 0;
      var toPin = ease(s, c.go + 0.2, c.go + 0.7), back = ease(s, c.go + 1.4, c.go + 1.8);
      x = lerp(EX, PINX, toPin); y = sin(toPin * Math.PI) * 0.15;
      z = lerp(0.16, 0.18, toPin);
      if (toPin >= 1) { poke = sin(K.clamp01((s - c.go - 0.75) / 0.5) * Math.PI); y = 0.2 * 1.4 - 0.02 - poke * 0.03 + (1 - poke) * 0.02; y = lerp(0.28, 0.26, poke); }
      if (toPin >= 1 && back > 0) { y = lerp(0.26, 0.34, back); }
      var fly = ease(s, c.act0 - 0.1, c.act0 + 0.4), out = ease(s, c.open - 0.35, c.open + 0.15);
      if (fly > 0) { x = lerp(PINX, PX, fly); z = lerp(0.18, -0.06, fly); y = lerp(0.34, 0.12, fly) + sin(fly * Math.PI) * 0.35; }
      if (fly >= 1) y = 0.12 + 0.01 * sin(s * 12);
      if (out > 0) { x = lerp(PX, OUTX, out); z = lerp(-0.06, 0.18, out); y = lerp(0.12, 0, out) + sin(out * Math.PI) * 0.45; }
      egg.position.set(x, y, z); egg.scale.setScalar(Math.max(1e-3, ke * EK)); egg.visible = ke > 0.001;
      egg.rotation.set(0, 0, 0);
      shadows(egg, y < 0.02 || (fly >= 1 && out === 0));
      // boiling
      var boil = ease(s, c.act0 + 0.4, c.act0 + 0.6) * (1 - ease(s, c.open + 0.3, c.open + 0.6));
      for (i = 0; i < NB; i++) { var q = (s * 1.8 + i / NB) % 1, a = i * 2.4; bub.set(i, cos(a) * (0.08 + (i % 4) * 0.045), 0.25, sin(a) * (0.08 + (i % 4) * 0.045), Math.max(1e-4, boil * sin(q * Math.PI))); }
      for (i = 0; i < 5; i++) { var q2 = (s * 0.7 + i / 5) % 1; steam.set(i, cos(i * 1.7) * 0.1, 0.3 + q2 * 0.25, sin(i * 1.7) * 0.06, Math.max(1e-4, boil * sin(q2 * Math.PI) * 0.9)); }
      yes.position.set(OUTX, 0.55, 0.22); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.4, 0.4)));
    } };
  };
})();
