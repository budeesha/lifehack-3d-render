(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, shadows = K.shadows, clear = K.clear, many = K.many;

  H.hacks['microwave-herbs'] = function () {
    var g = new THREE.Group(), r = K.rng(57), i, NL = 9, MX = 0.16, MZ = -0.16, CX = MX - 0.075, CZ = MZ - 0.02;
    var mw = O.microwave({ color: 0xE8473C, frame: 0x3B2F2F, dial: 0xFFF3DC }); mw.position.set(MX, 0, MZ); g.add(mw);
    var door = mw.getObjectByName('door'), glow = mw.getObjectByName('glow').material, warm = new THREE.Color(0xFFC83A).convertSRGBToLinear();
    // plate with a heap of big mint leaves, tilted up so the camera sees them
    var plate = new THREE.Group(); g.add(plate);
    plate.add(O.plate({ r: 0.2, rim: 0x2F9E3A }));
    var leafM = mat(0x2F9E3A, 'gloss').clone(), fresh = leafM.color.clone(), dry = new THREE.Color(0x8A7430).convertSRGBToLinear();
    var lg = new THREE.SphereGeometry(1, 14, 10); lg.scale(0.11, 0.03, 0.065);
    var leaves = new THREE.InstancedMesh(lg, leafM, NL), lp = [], o3 = new THREE.Object3D(); leaves.castShadow = true; leaves.receiveShadow = true; leaves.frustumCulled = false; plate.add(leaves);
    for (i = 0; i < NL; i++) { var a = i * 2.4, d = i ? 0.05 + (i % 3) * 0.035 : 0; lp.push([cos(a) * d, 0.075 + (i < 3 ? 0.055 : 0) + r() * 0.02, sin(a) * d * 0.7, a, -0.5 - r() * 0.4]); }
    // one leaf lifted at the end, crumbling into flakes
    var big = mesh(lg, leafM); big.scale.setScalar(1.4); g.add(big);
    var flakes = many(new THREE.DodecahedronGeometry(0.02, 0), mat(0x8A7430), 12); g.add(flakes);
    var vapor = many(new THREE.SphereGeometry(0.022, 10, 8), clear(0x8FD3FF, 0.9), 6); g.add(vapor);
    var yes = O.badge(true); g.add(yes);
    return { group: g, zoom: 1.15, update: function (s, c) {
      var shut = ease(s, c.act0, c.act0 + 0.35), op = ease(s, c.act1 - 0.6, c.act1 - 0.25), on = ease(s, c.act0 + 0.35, c.act0 + 0.5) * (1 - ease(s, c.act1 - 0.7, c.act1 - 0.6));
      door.rotation.y = -1.9 * (1 - shut) - 1.9 * op; shadows(door, false);
      glow.emissive.copy(warm).multiplyScalar(0.25 + on * 0.7);
      var dryU = ease(s, c.act0 + 0.5, c.act1 - 0.7);
      leafM.color.copy(fresh).lerp(dry, dryU);
      // plate hops into the microwave, turns while heating, then slides out to the front
      var hopIn = ease(s, c.tip + 0.8, c.tip + 1.5), out = ease(s, c.act1 - 0.3, c.open + 0.3), spin = 2.2 * Math.max(0, Math.min(s, c.act1 - 0.6) - (c.act0 + 0.35));
      var x = CX, y = lerp(0, 0.066, hopIn) + sin(hopIn * Math.PI) * 0.3, z = lerp(0.42, CZ, hopIn);
      if (out > 0) { y = lerp(0.066, 0, out) + sin(out * Math.PI) * 0.08; z = lerp(CZ, 0.42, out); }
      plate.position.set(x, y, z); plate.rotation.y = spin; shadows(plate, hopIn === 0 || (hopIn === 1 && out === 0) || out === 1);
      for (i = 0; i < NL; i++) {
        var p = lp[i], kk = 1 - 0.22 * dryU; o3.position.set(p[0], p[1], p[2]); o3.rotation.set(p[4] + dryU * 0.3 * sin(i), p[3], 0.25 * sin(i * 3)); o3.scale.set(kk, kk * (1 + dryU * 0.8), kk);
        if (i === 0) o3.scale.setScalar(s > c.win - 0.1 ? 1e-4 : kk); o3.updateMatrix(); leaves.setMatrixAt(i, o3.matrix);
      }
      leaves.instanceMatrix.needsUpdate = true;
      // water leaves the leaves while they heat
      for (i = 0; i < 6; i++) { var ph = (s * 0.8 + i / 6) % 1; vapor.set(i, CX + sin(i * 2.1) * 0.08, 0.16 + ph * 0.2, CZ + 0.03, Math.max(1e-4, on * sin(ph * Math.PI) * 1.3)); }
      shadows(vapor, false);
      // a dry leaf rises and crumbles into flakes
      var lift = ease(s, c.win - 0.1, c.win + 0.35), crum = K.clamp01((s - c.win - 0.45) / 0.9);
      big.visible = lift > 0 && crum === 0; big.position.set(CX, lerp(0.12, 0.62, lift), 0.48); big.rotation.set(-1.1, 0.4, 0.2); shadows(big, false);
      for (i = 0; i < 12; i++) { var aa = i * 0.52, sp = 0.05 + (i % 4) * 0.035; flakes.set(i, CX + cos(aa) * sp * (0.3 + crum), 0.62 - crum * crum * 0.52 + sin(aa) * 0.03, 0.45 + sin(aa) * 0.03, crum > 0 && s < c.why + 1.6 ? 1 + (i % 3) * 0.3 : 1e-4); }
      shadows(flakes, false); flakes.rotation.set(0, 0, 0);
      yes.position.set(0.44, 0.22, 0.42); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.5, 0.4)));
    } };
  };
})();
