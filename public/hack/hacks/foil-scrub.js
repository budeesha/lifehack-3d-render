(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, shadows = K.shadows, many = K.many;

  H.hacks['foil-scrub'] = function () {
    var g = new THREE.Group(), r = K.rng(43), i, N = 14, TH = 0.45, KP = 1.35, PX = -0.2, PZ = -0.02, LIFT = 0.235 * KP * Math.sin(TH) + 0.006, FL = 0.023;
    // stainless pan tilted toward the camera, back edge resting on a rolled towel
    var pan = new THREE.Group(); pan.position.set(PX, LIFT, PZ); pan.rotation.x = TH; g.add(pan);
    var fp = O.fryPan(); fp.scale.setScalar(KP); pan.add(fp);
    var steel = mat(0xB4BFCB, 'metal'); fp.children[0].material = steel;
    var water = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.01, 32), K.clear(0x9ED8F2, 0.5), 0, 0.028, 0); water.castShadow = false; pan.add(water);
    var TR = 0.235 * KP * Math.sin(TH), TZ = PZ - 0.235 * KP * Math.cos(TH) - 0.05;
    var towel = mesh(new THREE.CylinderGeometry(TR, TR, 0.6, 24), mat(0x2F7FD0), PX, TR, TZ); towel.rotation.z = Math.PI / 2; g.add(towel);
    [-0.18, 0, 0.18].forEach(function (x) { var t = mesh(new THREE.CylinderGeometry(TR + 0.004, TR + 0.004, 0.05, 24), mat(0xFFF3DC), PX + x, TR, TZ); t.rotation.z = Math.PI / 2; g.add(t); });
    // black burnt crust patches on the pan floor (pan coordinates)
    var sg = new THREE.SphereGeometry(1, 14, 8); sg.scale(1, 0.3, 1);
    var burnt = many(sg, mat(0x2A1A10), N), bp = []; burnt.castShadow = false; pan.add(burnt);
    for (i = 0; i < N; i++) { var a = i * 2.39 + r() * 0.5, d = 0.03 + r() * 0.17; bp.push([cos(a) * d, sin(a) * d, 0.04 + r() * 0.03]); }
    // flat foil sheet that crumples into a ball
    var sheet = mesh(K.roundBox(0.34, 0.012, 0.26, 0.005), mat(0xD9DEE6, 'metal')); g.add(sheet);
    var ball = O.foilBall(); g.add(ball);
    var stars = [0, 1].map(function () { var q = new THREE.Group(); [[0.035, 0.13], [0.13, 0.035]].forEach(function (dd) { var m = mesh(new THREE.OctahedronGeometry(1, 0), mat(0xFFF6B0, 'gloss')); m.scale.set(dd[0], dd[1], 0.022); q.add(m); }); shadows(q, false); g.add(q); return q; });
    var yes = O.badge(true); g.add(yes);
    var c0 = Math.cos(TH), s0 = Math.sin(TH);
    function toW(lx, ly, lz) { return [PX + lx, LIFT + ly * c0 - lz * s0, PZ + ly * s0 + lz * c0]; }
    var A = [0.4, 0, 0.36];
    return { group: g, zoom: 1.0, update: function (s, c) {
      var L = c.act1 - c.act0, prog = K.clamp01((s - c.act0 - 0.1) / (L - 0.45));
      // sheet appears, then crumples
      var crumple = ease(s, c.tip + 0.8, c.tip + 1.4);
      sheet.visible = s > c.tip && crumple < 1; sheet.position.set(A[0], 0.006, A[2]);
      sheet.scale.set(Math.max(1e-3, K.pop(s, c.tip, 0.35) * (1 - crumple)), 1 + crumple * 6, Math.max(1e-3, 1 - crumple));
      sheet.rotation.set(crumple * 0.6, crumple * 2, crumple * 0.4);
      var fly = ease(s, c.act0 - 0.45, c.act0 + 0.1), back = ease(s, c.act1 - 0.3, c.open + 0.3);
      var ang = 9 * Math.max(0, Math.min(s, c.act1 - 0.3) - c.act0 - 0.1), rad = 0.11 * ease(s, c.act0, c.act0 + 0.3);
      var inP = toW(rad * cos(ang) * 1.2, FL - 0.02, rad * sin(ang) * 0.9), x, y, z;
      ball.visible = crumple > 0.6;
      var k = 1.25 * ease(crumple, 0.6, 1);
      if (fly < 1) { x = lerp(A[0], inP[0], fly); y = lerp(0, inP[1], fly) + sin(fly * Math.PI) * 0.4; z = lerp(A[2], inP[2], fly); }
      else if (back === 0) { x = inP[0]; y = inP[1] + 0.008 * Math.abs(sin(ang * 2)); z = inP[2]; }
      else { x = lerp(inP[0], A[0], back); y = lerp(inP[1], 0, back) + sin(back * Math.PI) * 0.35; z = lerp(inP[2], A[2], back); }
      ball.position.set(x, y, z); ball.rotation.set(ang * 0.4, ang * 0.7, 0); ball.scale.setScalar(Math.max(1e-3, k));
      shadows(ball, fly === 0 || (fly === 1 && back === 0) || back === 1);
      // crust disappears where the ball scrubs
      for (i = 0; i < N; i++) { var w = ease(prog, i / N * 0.75, i / N * 0.75 + 0.22); burnt.set(i, bp[i][0], FL, bp[i][1], bp[i][2] * (1 - w)); }
      water.visible = s > c.go;
      stars.forEach(function (q, n) { var p = toW(n ? 0.12 : -0.1, 0.06, n ? 0.05 : -0.08); q.position.set(p[0], p[1] + 0.05, p[2] + 0.1); var v = K.pop(s, c.open + 0.1 + n * 0.2, 0.35) * (1 - ease(s, c.why + 0.6, c.why + 1)); q.scale.setScalar(Math.max(1e-3, v * (0.8 + 0.2 * sin(s * 9 + n)))); });
      yes.position.set(0.45, 0.42, 0.3); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.45, 0.4)));
    } };
  };
})();
