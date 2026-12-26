(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, shadows = K.shadows, many = K.many;

  H.hacks['newspaper-cabinet'] = function () {
    var g = new THREE.Group(), W = 0.82, HT = 0.4, D = 0.46, i, r = K.rng(1326);
    // low wooden cabinet with two doors
    var body = mat(0xB0703A, 'wood'), door = mat(0xC98A4E), knob = mat(0xE8C04A, 'metal');
    g.add(mesh(K.roundBox(W, HT - 0.04, D, 0.03), body, 0, (HT - 0.04) / 2, -0.06));
    var topM = mat(0xD9A15F).clone(), cleanTop = new THREE.Color(0xD9A15F).convertSRGBToLinear(), dirtyTop = new THREE.Color(0x8A6A3A).convertSRGBToLinear();
    g.add(mesh(K.roundBox(W + 0.04, 0.05, D + 0.04, 0.022), topM, 0, HT - 0.02, -0.06));
    [-1, 1].forEach(function (k) {
      g.add(mesh(K.roundBox(W / 2 - 0.05, HT - 0.12, 0.04, 0.02), door, k * W / 4, (HT - 0.04) / 2, D / 2 - 0.04));
      g.add(K.ball(0.025, knob, k * 0.06, (HT - 0.04) / 2, D / 2 + 0.0));
    });
    var TOPY = HT + 0.005;
    // sticky grease blobs (grey-brown) that land on top
    var M = 22, gp = [];
    for (i = 0; i < M; i++) gp.push([(r() - 0.5) * (W - 0.12), -0.06 + (r() - 0.5) * (D - 0.1), r(), 0.02 + r() * 0.015]);
    var gGeo = new THREE.SphereGeometry(1, 12, 8); gGeo.scale(1, 0.4, 1);
    var oldGrime = many(gGeo, mat(0x5A4A2A), M), newGrime = many(gGeo, mat(0x6B5530), M), fall = many(new THREE.SphereGeometry(1, 10, 8), mat(0x8A8070), M);
    oldGrime.castShadow = newGrime.castShadow = fall.castShadow = false; g.add(oldGrime, newGrime, fall);
    // newspaper: thick soft grey sheet with darker column stripes (no letters)
    var paper = new THREE.Group(); g.add(paper);
    paper.add(mesh(K.roundBox(W - 0.04, 0.014, D - 0.02, 0.006), mat(0xE9E6DC), 0, 0, 0));
    for (i = 0; i < 4; i++) paper.add(mesh(K.roundBox(0.14, 0.006, D - 0.12, 0.003), mat(0xA9A69C), -0.27 + i * 0.18, 0.009, 0.02));
    paper.add(mesh(K.roundBox(W - 0.14, 0.007, 0.045, 0.003), mat(0x5E5B54), 0, 0.009, -(D - 0.02) / 2 + 0.05));
    // sponge that wipes the old grime off first
    var sponge = O.sponge(); sponge.scale.setScalar(0.55); g.add(sponge);
    var no = O.badge(false), yes = O.badge(true); g.add(no, yes);
    var stars = many(new THREE.OctahedronGeometry(1, 0), mat(0xFFF6B0, 'gloss'), 6); stars.castShadow = false; g.add(stars);
    return { group: g, zoom: 0.95, update: function (s, c) {
      var L = c.act1 - c.act0;
      // sponge wipes the dirty top clean during the tip
      var w0 = c.tip + 0.3, w1 = c.tip + 1.4, sIn = ease(s, w0 - 0.3, w0), sOut = ease(s, w1, w1 + 0.3), wipe = ease(s, w0, w1);
      sponge.visible = sIn > 0 && sOut < 1;
      sponge.position.set(lerp(-0.7, lerp(-0.3, 0.3, wipe) , sIn) + sOut * 0.6, lerp(0.7, TOPY, sIn) + sOut * 0.3, -0.06 + sin(s * 16) * 0.08 * sIn); shadows(sponge, false);
      for (i = 0; i < M; i++) { var p = gp[i], gone = K.clamp01((wipe - (p[0] + W / 2) / W * 0.8) / 0.2); oldGrime.set(i, p[0], TOPY, p[1], Math.max(1e-4, p[3] * 1.2 * (1 - gone))); }
      topM.color.copy(dirtyTop).lerp(cleanTop, wipe);
      // paper floats down onto the top
      var lay = ease(s, c.go + 0.1, c.act0 + 0.2), lift = ease(s, c.open - 0.35, c.open + 0.25);
      paper.visible = lay > 0 && lift < 1;
      var py = TOPY + 0.01 + (1 - lay) * 0.35 + lift * 0.4;
      paper.position.set(-lift * 0.75, py, -0.06 + (1 - lay) * 0.1); paper.rotation.set((1 - lay) * 0.25, 0, (1 - lay) * 0.15 + lift * 0.9); shadows(paper, lay >= 1 && lift <= 0);
      // grime drifts down over the weeks and sticks to the paper
      for (i = 0; i < M; i++) {
        var q = gp[i], t = c.act0 + 0.3 + q[2] * (L - 0.5), d = K.clamp01((s - t + 0.5) / 0.5), landed = s >= t;
        fall.set(i, q[0], TOPY + 0.02 + (1 - d) * 0.45, q[1], Math.max(1e-4, (d > 0 && !landed) ? 0.014 : 0));
        newGrime.set(i, paper.position.x + q[0], py + 0.012, q[1], Math.max(1e-4, (landed ? q[3] * 1.2 : 0) * (paper.visible ? 1 : 0)));
      }
      var gl = ease(s, c.open + 0.1, c.open + 0.4) * (1 - ease(s, c.why + 0.6, c.why + 1));
      for (i = 0; i < 6; i++) { var a = i / 6 * 6.28 + s * 1.2; stars.set(i, cos(a) * 0.36, TOPY + 0.12 + sin(a) * 0.05, 0.05 + sin(a) * 0.15, Math.max(1e-4, gl * (0.022 + 0.008 * sin(s * 7 + i)))); }
      no.position.set(0.52, 0.52, 0.22); no.scale.setScalar(Math.max(1e-3, K.pop(s, c.start + 0.2, 0.35) * (1 - ease(s, c.tip + 0.6, c.tip + 0.9))));
      yes.position.set(0.52, 0.52, 0.22); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.4, 0.4)));
    } };
  };
})();
