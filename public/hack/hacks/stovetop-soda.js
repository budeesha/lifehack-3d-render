(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, shadows = K.shadows, many = K.many;

  H.hacks['stovetop-soda'] = function () {
    var g = new THREE.Group(), r = K.rng(311), i, TH = 0.32, SW = 0.86, SD = 0.58, LIFT = SD / 2 * Math.sin(TH) + 0.01, TOP = 0.05;
    var c0 = Math.cos(TH), s0 = Math.sin(TH);
    // black glass cooktop, tilted toward the camera, back edge on a wooden block
    var top = new THREE.Group(); top.position.set(0, LIFT, 0); top.rotation.x = TH; g.add(top);
    top.add(mesh(K.roundBox(SW, TOP, SD, 0.02), mat(0x15171C, 'gloss'), 0, TOP / 2, 0));
    top.add(mesh(K.roundBox(SW + 0.03, 0.03, SD + 0.03, 0.014), mat(0x9AA3AE, 'metal'), 0, 0.012, 0));
    var BX = -0.13, BZ = 0.03;
    [[BX, BZ, 0.17], [0.27, -0.12, 0.1], [0.27, 0.15, 0.08]].forEach(function (b) {
      var t = mesh(new THREE.TorusGeometry(b[2], 0.012, 8, 40), mat(0xB8454A, 'gloss'), b[0], TOP + 0.002, b[1]); t.rotation.x = Math.PI / 2; t.castShadow = false; top.add(t);
    });
    var BH = 2 * LIFT - 0.02, block = mesh(K.roundBox(0.7, BH, 0.12, 0.03), mat(0, 'wood'), 0, BH / 2, -SD / 2 * c0 - 0.03); g.add(block);
    // burnt brown ring and spots (cooktop coordinates)
    var sg = new THREE.SphereGeometry(1, 14, 8); sg.scale(1, 0.25, 1);
    var NR = 26, NS = 10, N = NR + NS, grime = many(sg, mat(0xB06A2C), N), gp = []; grime.castShadow = false; top.add(grime);
    for (i = 0; i < NR; i++) { var a = i / NR * Math.PI * 2; gp.push([BX + cos(a) * 0.12, BZ + sin(a) * 0.12, 0.045 + r() * 0.015, a]); }
    for (i = 0; i < NS; i++) { var a2 = r() * Math.PI * 2, d = 0.03 + r() * 0.07; gp.push([BX + cos(a2) * d, BZ + sin(a2) * d, 0.028 + r() * 0.02, a2]); }
    // baking soda powder that lands on the ring
    var NP = 44, powder = many(new THREE.SphereGeometry(1, 10, 8), mat(0xFFFFFF), NP), pp = []; powder.castShadow = false; top.add(powder);
    for (i = 0; i < NP; i++) { var a3 = r() * Math.PI * 2, d3 = Math.sqrt(r()) * 0.17; pp.push([BX + cos(a3) * d3, BZ + sin(a3) * d3 * 0.9, 0.018 + r() * 0.012]); }
    var NF = 6, fall = many(new THREE.SphereGeometry(1, 8, 6), mat(0xFFFFFF), NF); fall.castShadow = false; g.add(fall);
    // baking soda box and a sponge with the green side down
    var box = new THREE.Group(), sb = O.sodaBox(); sb.position.y = -0.14; box.add(sb); g.add(box);
    var sp = new THREE.Group(), sponge = O.sponge(); sponge.rotation.x = Math.PI; sponge.position.y = 0.155; sponge.scale.setScalar(0.8); sp.add(sponge); g.add(sp);
    var drops = many(new THREE.SphereGeometry(1, 10, 8), K.clear(0x6EC6F0, 0.9), 3); drops.castShadow = false; g.add(drops);
    var stars = [0, 1, 2].map(function () { var q = new THREE.Group(); [[0.035, 0.13], [0.13, 0.035]].forEach(function (dd) { var m = mesh(new THREE.OctahedronGeometry(1, 0), mat(0xFFF6B0, 'gloss')); m.scale.set(dd[0], dd[1], 0.022); q.add(m); }); shadows(q, false); g.add(q); return q; });
    var yes = O.badge(true); g.add(yes);
    function toW(lx, ly, lz) { return [lx, LIFT + ly * c0 - lz * s0, ly * s0 + lz * c0]; }
    var BOXH = [0.58, 0.14, 0.2], SPH = [-0.6, 0, 0.26];
    return { group: g, zoom: 0.95, update: function (s, c) {
      // 1) soda box flies over the ring, shakes powder out, goes home
      var up = ease(s, c.tip + 0.4, c.tip + 0.9), home = ease(s, c.tip + 1.95, c.tip + 2.35), pourT0 = c.tip + 0.95, pourT1 = c.tip + 1.9;
      var over = toW(BX + 0.06, 0.5, BZ), bx, by, bz, tilt = 2.1 * ease(s, c.tip + 0.75, c.tip + 0.95) * (1 - home);
      if (home === 0) { bx = lerp(BOXH[0], over[0], up); by = lerp(BOXH[1], over[1], up) + sin(up * Math.PI) * 0.12; bz = lerp(BOXH[2], over[2], up); }
      else { bx = lerp(over[0], BOXH[0], home); by = lerp(over[1], BOXH[1], home) + sin(home * Math.PI) * 0.12; bz = lerp(over[2], BOXH[2], home); }
      var shake = s > pourT0 && s < pourT1 ? sin(s * 38) * 0.03 : 0;
      box.position.set(bx + shake, by, bz); box.rotation.z = tilt + shake * 2; shadows(box, up === 0 || home === 1);
      // falling powder: mouth of the tilted box to the ring
      var mouth = [bx - sin(tilt) * 0.14 - 0.02, by + cos(tilt) * 0.14, bz];
      for (i = 0; i < NF; i++) {
        var ph = ((s - pourT0) * 2.6 + i / NF) % 1, on = s > pourT0 && s < pourT1, tgt = toW(pp[i * 7][0], 0.06, pp[i * 7][1]);
        fall.set(i, lerp(mouth[0], tgt[0], ph), lerp(mouth[1], tgt[1], ph * ph), lerp(mouth[2], tgt[2], ph), on ? 0.02 : 0);
      }
      // 2) sponge hops onto the ring, scrubs in circles, hops back
      var prog = K.clamp01((s - c.act0 - 0.15) / (c.act1 - c.act0 - 0.5));
      var spIn = ease(s, c.act0 - 0.35, c.act0 + 0.1), spOut = ease(s, c.act1 - 0.3, c.act1 + 0.15);
      var ang = 13 * Math.max(0, Math.min(s, c.act1 - 0.3) - c.act0), rad = 0.07 * ease(s, c.act0, c.act0 + 0.3);
      var onP = toW(BX + cos(ang) * rad * 1.3, TOP, BZ + sin(ang) * rad), x, y, z, u;
      if (spOut === 0) { u = spIn; x = lerp(SPH[0], onP[0], u); y = lerp(SPH[1], onP[1], u) + sin(u * Math.PI) * 0.3; z = lerp(SPH[2], onP[2], u); }
      else { u = 1 - spOut; x = lerp(SPH[0], onP[0], u); y = lerp(SPH[1], onP[1], u) + sin(u * Math.PI) * 0.3; z = lerp(SPH[2], onP[2], u); }
      sp.position.set(x, y, z); sp.rotation.set(TH * u, (s > c.act0 && spOut === 0 ? sin(ang) * 0.25 : 0), 0);
      sp.scale.setScalar(Math.max(1e-3, K.pop(s, c.go - 0.2, 0.4)));
      shadows(sp, u === 0 || u === 1);
      // water drops squeezed from the damp sponge when it lands
      for (i = 0; i < 3; i++) { var dt = s - c.act0 - 0.05 - i * 0.12, dv = dt > 0 && dt < 0.35; var dp = toW(BX + (i - 1) * 0.12, TOP + 0.03 + Math.max(0, 0.15 - dt * 0.4), BZ + 0.14); drops.set(i, dp[0], dp[1], dp[2], dv ? 0.03 : 0); }
      // grime and powder vanish as the sponge passes
      for (i = 0; i < N; i++) { var w = ease(prog, (i % 13) / 13 * 0.7, (i % 13) / 13 * 0.7 + 0.25); var k = gp[i][2] * (1 - w); grime.set(i, gp[i][0], TOP + 0.001, gp[i][1], k); }
      for (i = 0; i < NP; i++) { var land = K.pop(s, pourT0 + 0.2 + i / NP * (pourT1 - pourT0 - 0.2), 0.25), wp = ease(prog, (i % 11) / 11 * 0.7, (i % 11) / 11 * 0.7 + 0.25); powder.set(i, pp[i][0], TOP + 0.012, pp[i][1], pp[i][2] * land * (1 - wp)); }
      stars.forEach(function (q, n) { var p = toW(BX + [-0.1, 0.12, 0.02][n], TOP + 0.08, BZ + [0.05, -0.04, 0.12][n]); q.position.set(p[0], p[1] + 0.04, p[2] + 0.05); var v = K.pop(s, c.open + 0.05 + n * 0.18, 0.35) * (1 - ease(s, c.why + 0.6, c.why + 1)); q.scale.setScalar(Math.max(1e-3, v * (0.85 + 0.15 * sin(s * 9 + n)))); });
      yes.position.set(0.5, 0.46, 0.32); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.4, 0.4)));
    } };
  };
})();
