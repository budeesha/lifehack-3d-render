(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, shadows = K.shadows, many = K.many;

  H.hacks['potato-salt-pan'] = function () {
    var g = new THREE.Group(), r = K.rng(31), i, N = 12, TH = 0.45, KP = 1.35, PX = -0.2, PZ = -0.02, LIFT = 0.235 * KP * Math.sin(TH) + 0.006, FL = 0.023;
    // pan tilted toward the camera, its back edge resting on a rolled dish towel
    var pan = new THREE.Group(); pan.position.set(PX, LIFT, PZ); pan.rotation.x = TH; g.add(pan);
    var fp = O.fryPan(); fp.scale.setScalar(KP); pan.add(fp);
    var TR = 0.235 * KP * Math.sin(TH), TZ = PZ - 0.235 * KP * Math.cos(TH) - 0.05;
    var towel = mesh(new THREE.CylinderGeometry(TR, TR, 0.6, 24), mat(0xE5484D), PX, TR, TZ); towel.rotation.z = Math.PI / 2; g.add(towel);
    [-0.18, 0, 0.18].forEach(function (x) { var t = mesh(new THREE.CylinderGeometry(TR + 0.004, TR + 0.004, 0.05, 24), mat(0xFFF3DC), PX + x, TR, TZ); t.rotation.z = Math.PI / 2; g.add(t); });
    // rusty grime spots and dark rings on the pan floor (pan coordinates)
    var sg = new THREE.SphereGeometry(1, 14, 8); sg.scale(1, 0.3, 1);
    var grime = many(sg, mat(0x9A4E1E), N), gp = []; grime.castShadow = false; pan.add(grime);
    for (i = 0; i < N; i++) { var a = i * 2.39 + r() * 0.5, d = 0.05 + r() * 0.15; gp.push([cos(a) * d, sin(a) * d, 0.035 + r() * 0.025]); }
    var rings = [0.09, 0.17].map(function (rr) { var t = mesh(new THREE.TorusGeometry(rr, 0.013, 8, 40), mat(0x5A3418), 0, FL, 0); t.rotation.x = Math.PI / 2; t.castShadow = false; pan.add(t); return t; });
    // potato half with salt grains stuck on its cut face
    var pot = O.potatoHalf(); pot.scale.setScalar(1.1); g.add(pot);
    var salt = many(new THREE.BoxGeometry(0.03, 0.03, 0.03), mat(0xFFFFFF, 'gloss'), 16), sp = []; pot.add(salt);
    for (i = 0; i < 16; i++) { var b = i * 2.4; sp.push([cos(b) * 0.11 * Math.sqrt((i + 0.5) / 16), sin(b) * 0.08 * Math.sqrt((i + 0.5) / 16), i * 0.04]); }
    var stars = [0, 1].map(function () { var q = new THREE.Group(); [[0.035, 0.13], [0.13, 0.035]].forEach(function (dd) { var m = mesh(new THREE.OctahedronGeometry(1, 0), mat(0xFFF6B0, 'gloss')); m.scale.set(dd[0], dd[1], 0.022); q.add(m); }); shadows(q, false); g.add(q); return q; });
    var yes = O.badge(true); g.add(yes);
    var c0 = Math.cos(TH), s0 = Math.sin(TH);
    function toW(lx, ly, lz) { return [PX + lx, LIFT + ly * c0 - lz * s0, PZ + ly * s0 + lz * c0]; }
    var A = [0.36, 0, 0.4], UP = Math.PI + 0.55;
    return { group: g, zoom: 1.0, update: function (s, c) {
      var L = c.act1 - c.act0, prog = K.clamp01((s - c.act0 - 0.1) / (L - 0.45));
      var fly = ease(s, c.act0 - 0.45, c.act0 + 0.1), back = ease(s, c.act1 - 0.3, c.open + 0.3);
      var ang = 9 * Math.max(0, Math.min(s, c.act1 - 0.3) - c.act0 - 0.1), rad = 0.1 * ease(s, c.act0, c.act0 + 0.3);
      var inP = toW(rad * cos(ang) * 1.2, FL, rad * sin(ang) * 0.9), start = toW(0.1, FL, 0), x, y, z, rx;
      pot.visible = s > c.tip + 0.1;
      var k = 1.1 * K.pop(s, c.tip + 0.1, 0.4);
      if (fly < 1) { // face up on the table, then flips into the pan
        x = lerp(A[0], start[0], fly); y = lerp(0.13, start[1], fly) + sin(fly * Math.PI) * 0.4; z = lerp(A[2], start[2], fly); rx = lerp(UP, TH, fly);
      } else if (back === 0) { x = inP[0]; y = inP[1] + 0.006 * Math.abs(sin(ang * 2)); z = inP[2]; rx = TH; }
      else { x = lerp(inP[0], A[0], back); y = lerp(inP[1], 0, back) + sin(back * Math.PI) * 0.35; z = lerp(inP[2], A[2], back); rx = TH * (1 - back); }
      pot.position.set(x, y, z); pot.rotation.set(rx, fly === 1 && back === 0 ? ang * 0.3 : 0, 0); pot.scale.setScalar(Math.max(1e-3, k));
      shadows(pot, fly === 0 || (fly === 1 && back === 0) || back === 1);
      // salt rains onto the cut face during the tip (the face points up while the potato is flipped)
      for (i = 0; i < 16; i++) { var t0 = c.tip + 0.6 + sp[i][2] * 0.5, f = K.clamp01((s - t0) / 0.35); salt.set(i, sp[i][0], -0.015 - (1 - f) * 0.5, sp[i][1], s > t0 && back < 0.5 ? 1 : 1e-4); }
      shadows(salt, false);
      // grime disappears as the potato scrubs round and round
      var clean = 0;
      for (i = 0; i < N; i++) { var w = ease(prog, i / N * 0.75, i / N * 0.75 + 0.22); grime.set(i, gp[i][0], FL, gp[i][1], gp[i][2] * (1 - w)); clean += w / N; }
      rings[0].position.y = FL - 0.016 * ease(prog, 0.2, 0.55); rings[1].position.y = FL - 0.016 * ease(prog, 0.5, 0.95);
      stars.forEach(function (q, n) { var p = toW(n ? 0.12 : -0.1, 0.06, n ? 0.05 : -0.08); q.position.set(p[0], p[1] + 0.05, p[2] + 0.1); var v = K.pop(s, c.open + 0.1 + n * 0.2, 0.35) * (1 - ease(s, c.why + 0.6, c.why + 1)); q.scale.setScalar(Math.max(1e-3, v * (0.8 + 0.2 * sin(s * 9 + n)))); });
      yes.position.set(0.45, 0.42, 0.3); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.45, 0.4)));
    } };
  };
})();
