(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, shadows = K.shadows, clear = K.clear, many = K.many;

  H.hacks['microwave-steam-clean'] = function () {
    var g = new THREE.Group(), r = K.rng(43), i, N = 14, MX = 0.14, MZ = -0.16, CX = MX - 0.075, CZ = MZ - 0.02;
    var mw = O.microwave({ color: 0xE8473C, frame: 0x3B2F2F, dial: 0xFFF3DC }); mw.position.set(MX, 0, MZ); g.add(mw);
    var door = mw.getObjectByName('door'), glow = mw.getObjectByName('glow').material, warm = new THREE.Color(0xFFE2A0).convertSRGBToLinear();
    // dried brown splatters on the back wall inside (microwave coordinates)
    var sg = new THREE.SphereGeometry(1, 14, 10); sg.scale(1, 1, 0.35);
    var mess = many(sg, mat(0x8B3A1E), N), mp = []; mess.castShadow = false; mw.add(mess);
    for (i = 0; i < N; i++) mp.push([-0.33 + (i / (N - 1)) * 0.48 + (r() - 0.5) * 0.03, 0.2 + r() * 0.2, 0.026 + r() * 0.026]);
    // bowl of water with half a lemon floating in it
    var bowl = new THREE.Group(); g.add(bowl);
    var bw = O.bowl({ color: 0x2F80D9, rim: 0xFFF3DC }); bw.scale.setScalar(0.45); bowl.add(bw);
    bowl.add(mesh(new THREE.CylinderGeometry(0.155, 0.1, 0.02, 30), clear(0x9AD8FF, 0.88), 0, 0.13, 0));
    var lem = mesh(new THREE.SphereGeometry(0.1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xFFD21F, 'gloss'), 0, 0.17, 0); lem.rotation.x = Math.PI; lem.scale.set(1, 0.9, 1);
    var face = mesh(new THREE.CylinderGeometry(0.098, 0.098, 0.014, 24), mat(0xFFE45C), 0, 0.177, 0); face.rotation.x = 0.3; lem.rotation.x = Math.PI + 0.3;
    bowl.add(lem, face);
    var steam = many(new THREE.SphereGeometry(0.05, 12, 10), mat(0xFFFFFF), 10); g.add(steam);
    var sponge = O.sponge(); g.add(sponge);
    var stars = [0, 1].map(function () { var q = new THREE.Group(); [[0.035, 0.13], [0.13, 0.035]].forEach(function (d) { var m = mesh(new THREE.OctahedronGeometry(1, 0), mat(0xFFF6B0, 'gloss')); m.scale.set(d[0], d[1], 0.022); q.add(m); }); shadows(q, false); g.add(q); return q; });
    var yes = O.badge(true); g.add(yes);
    var BZ = MZ - 0.19 + 0.012; // back wall surface, microwave coordinates
    return { group: g, zoom: 1.15, update: function (s, c) {
      var L = c.act1 - c.act0, tOpen = c.act0 + L * 0.5, w0 = tOpen + 0.45, w1 = c.act1 + 0.05;
      var shut = ease(s, c.act0, c.act0 + 0.35), op = ease(s, tOpen, tOpen + 0.3), on = ease(s, c.act0 + 0.35, c.act0 + 0.5) * (1 - ease(s, tOpen - 0.1, tOpen));
      door.rotation.y = -1.9 * (1 - shut) - 1.9 * op; shadows(door, false);
      glow.emissive.copy(warm).multiplyScalar(0.35 + on * 0.6);
      // bowl hops in during the tip and stays
      var hopIn = ease(s, c.tip + 0.8, c.tip + 1.5);
      bowl.position.set(CX, lerp(0, 0.066, hopIn) + sin(hopIn * Math.PI) * 0.3, lerp(0.42, CZ + 0.02, hopIn)); shadows(bowl, hopIn === 0 || hopIn === 1);
      // steam fills the oven, then rolls out of the open door and fades
      var fill = ease(s, c.act0 + 0.4, tOpen - 0.1), leave = ease(s, tOpen, tOpen + 0.9);
      for (i = 0; i < 10; i++) {
        var ph = (s * 0.6 + i / 10) % 1, x = CX + sin(i * 2.3) * 0.2, y = 0.18 + ph * 0.2, z = CZ + cos(i * 1.7) * 0.1;
        steam.set(i, x, y + leave * 0.35, z + leave * 0.45, Math.max(1e-4, (fill * (0.8 + 0.5 * sin(ph * Math.PI)) + on * 0.2) * (1 - leave)));
      }
      shadows(steam, false);
      // sponge wipes the back wall from left to right; splatters vanish behind it
      var sin0 = K.pop(s, w0 - 0.3, 0.3), prog = K.clamp01((s - w0) / (w1 - w0)), gone = ease(s, w1, w1 + 0.35);
      var sx = lerp(-0.36, 0.17, prog), sy = 0.3 + sin(s * 15) * 0.07 * (prog > 0 && prog < 1 ? 1 : 0);
      sponge.visible = s > w0 - 0.3 && gone < 1;
      sponge.position.set(MX + sx, sy + gone * 0.15, (prog > 0 ? BZ + 0.075 : lerp(0.45, BZ + 0.075, ease(s, w0 - 0.3, w0))) + gone * 0.6);
      sponge.rotation.set(-Math.PI / 2, 0, 0); sponge.scale.setScalar(Math.max(1e-3, 0.45 * sin0)); shadows(sponge, false);
      for (i = 0; i < N; i++) { var p = mp[i], wipe = ease(sx, p[0] - 0.02, p[0] + 0.06) * (s > w0 ? 1 : 0); if (s > w1) wipe = 1; mess.set(i, p[0], p[1], -0.19 + 0.012, p[2] * (1 - wipe)); }
      stars.forEach(function (q, n) { q.position.set(MX + (n ? 0.05 : -0.24), n ? 0.36 : 0.26, 0.2); var v = K.pop(s, c.open + 0.1 + n * 0.2, 0.35) * (1 - ease(s, c.why + 0.6, c.why + 1)); q.scale.setScalar(Math.max(1e-3, v * (0.8 + 0.2 * sin(s * 9 + n)))); });
      yes.position.set(0.44, 0.22, 0.42); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.45, 0.4)));
    } };
  };
})();
