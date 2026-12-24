(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, ball = K.ball, shadows = K.shadows, many = K.many;

  H.hacks['freezer-nuts'] = function () {
    var g = new THREE.Group(), r = K.rng(907), i, FX = 0.36, W = 0.74, HT = 0.58, D = 0.56, FZ = -0.12, JS = 0.8;
    var FRESH = new THREE.Color(0xC9833E).convertSRGBToLinear(), STALE = new THREE.Color(0x5E5236).convertSRGBToLinear();
    // small freezer with a door hinged on the right
    var fr = new THREE.Group(), shell = mat(0xF4F8FC, 'gloss'), inner = mat(0xA9DCF5); fr.position.set(FX, 0, FZ); g.add(fr);
    [[W, 0.06, D, 0, 0.03, 0], [W, 0.06, D, 0, HT - 0.03, 0], [0.06, HT, D, -W / 2 + 0.03, HT / 2, 0], [0.06, HT, D, W / 2 - 0.03, HT / 2, 0]].forEach(function (p) { fr.add(mesh(K.roundBox(p[0], p[1], p[2], 0.025), shell, p[3], p[4], p[5])); });
    fr.add(mesh(K.roundBox(W - 0.08, HT - 0.08, 0.04, 0.01), inner, 0, HT / 2, -D / 2 + 0.03));
    for (i = 0; i < 6; i++) fr.add(ball(0.045 + (i % 3) * 0.014, mat(0xFFFFFF), -0.27 + i * 0.11, 0.07, -0.16 + (i % 2) * 0.05));
    var door = new THREE.Group(); door.position.set(W / 2, 0, D / 2 + 0.03); fr.add(door);
    door.add(mesh(K.roundBox(W, HT, 0.07, 0.03), shell, -W / 2, HT / 2, 0)); door.add(mesh(K.roundBox(0.045, 0.28, 0.05, 0.02), mat(0x8FA3B5, 'metal'), -W + 0.1, HT / 2, 0.06));
    var flake = new THREE.Group(); flake.position.set(-W / 2 + 0.05, HT / 2, 0.045); door.add(flake);
    for (i = 0; i < 3; i++) { var bar = mesh(K.roundBox(0.3, 0.04, 0.03, 0.014), mat(0x38A8E8, 'gloss')); bar.rotation.z = i * Math.PI / 3; flake.add(bar); }
    for (i = 0; i < 6; i++) flake.add(ball(0.036, mat(0x38A8E8, 'gloss'), cos(i * Math.PI / 3) * 0.15, sin(i * Math.PI / 3) * 0.15, 0));
    // nut shape (almond-like)
    var ng = new THREE.SphereGeometry(1, 14, 10); ng.scale(1, 0.62, 0.72);
    // open pouch of nuts on the left, with a pile in front of it that is left out
    var pouch = new THREE.Group(), bag = O.snackBag({ color: 0x8E5A2E }); bag.scale.setScalar(0.7); pouch.add(bag); g.add(pouch);
    var PX = -0.55, PZ = -0.12;
    var staleM = mat(0xC9833E).clone(), NPILE = 11, pile = many(ng, staleM, NPILE), pileP = []; g.add(pile);
    for (i = 0; i < NPILE; i++) { var a = i * 2.4, d = i === 0 ? 0 : 0.05 + (i % 3) * 0.04; pileP.push([-0.5 + cos(a) * d, 0.03 + (i < 3 ? 0.035 : 0) , 0.24 + sin(a) * d * 0.7]); }
    var stink = [0, 1, 2].map(function (n) {
      var pts = []; for (var k = 0; k <= 12; k++) pts.push(new THREE.Vector3(sin(k * 0.9 + n) * 0.025, k * 0.018, 0));
      var t = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.012, 6, false), mat(0x7DBA3A, 'gloss')); t.castShadow = false; g.add(t); return t;
    });
    // glass jar (lid starts on the table) with nuts that fill it
    var jar = new THREE.Group(), jg = O.jar({ lid: 0x2E8B57 }); jg.children[0].visible = false; jar.add(jg); jar.scale.setScalar(JS); g.add(jar);
    var lid = jg.children[2], NJ = 38, jarNuts = many(ng, mat(0xC9833E, 'gloss'), NJ), jp = []; jar.add(jarNuts);
    for (i = 0; i < NJ; i++) { var lay = Math.floor(i / 8), a4 = i * 2.2 + lay, d4 = 0.04 + (i % 4) * 0.03; jp.push([cos(a4) * d4, 0.07 + lay * 0.06 + r() * 0.02, sin(a4) * d4]); }
    var NF = 5, flying = many(ng, mat(0xC9833E, 'gloss'), NF); flying.castShadow = false; g.add(flying);
    var stars = [0, 1].map(function () { var q = new THREE.Group(); [[0.035, 0.13], [0.13, 0.035]].forEach(function (dd) { var m = mesh(new THREE.OctahedronGeometry(1, 0), mat(0xFFF6B0, 'gloss')); m.scale.set(dd[0], dd[1], 0.022); q.add(m); }); shadows(q, false); g.add(q); return q; });
    var yes = O.badge(true), no = O.badge(false); g.add(yes); g.add(no);
    var J0 = [-0.08, 0, 0.16], JIN = [FX, 0.06, FZ + 0.02], JOUT = [-0.02, 0, 0.2];
    return { group: g, zoom: 0.85, update: function (s, c) {
      // 1) the pouch lifts and pours nuts into the jar
      var lift = ease(s, c.tip + 0.3, c.tip + 0.8), back = ease(s, c.tip + 1.7, c.tip + 2.1), pT0 = c.tip + 0.8, pT1 = c.tip + 1.7;
      var pu = lift * (1 - back);
      pouch.position.set(lerp(PX, -0.36, pu), lerp(0, 0.5, pu), lerp(PZ, 0.16, pu)); pouch.rotation.z = -1.85 * pu; shadows(pouch, pu === 0);
      var mx = pouch.position.x + 0.35 * sin(1.85 * pu), my = pouch.position.y + 0.35 * cos(1.85 * pu), mz = pouch.position.z;
      // 2) jar: lid goes on, then into the freezer, then back out
      var lidOn = ease(s, c.tip + 2.0, c.tip + 2.4), goIn = ease(s, c.go + 0.25, c.act0 - 0.15), out = ease(s, c.act1 - 0.15, c.open + 0.3);
      var jx, jy, jz;
      if (out === 0) { jx = lerp(J0[0], JIN[0], goIn); jy = lerp(J0[1], JIN[1], goIn) + sin(goIn * Math.PI) * 0.18; jz = lerp(J0[2], JIN[2], goIn); }
      else { jx = lerp(JIN[0], JOUT[0], out); jy = lerp(JIN[1], JOUT[1], out) + sin(out * Math.PI) * 0.18; jz = lerp(JIN[2], JOUT[2], out); }
      jar.position.set(jx, jy, jz); shadows(jar, (goIn === 0 || goIn === 1) && (out === 0 || out === 1));
      jar.rotation.z = out > 0 && out < 1 ? sin(s * 30) * 0.04 : 0;
      var lidUp = ease(s, c.open + 0.35, c.open + 0.6) * (1 - ease(s, c.why, c.why + 0.4));
      lid.position.set(lerp(0.32, 0, lidOn) + lidUp * 0.12, lerp(0.035, 0.49, lidOn) + lidUp * 0.16 + sin(lidOn * Math.PI) * 0.15, lerp(0.1, 0, lidOn)); lid.rotation.z = lidUp * 0.5;
      for (i = 0; i < NJ; i++) jarNuts.set(i, jp[i][0], jp[i][1], jp[i][2], 0.045 * K.pop(s, pT0 + 0.1 + i / NJ * (pT1 - pT0 - 0.15), 0.2));
      var jm = [jx, 0.4, jz];
      for (i = 0; i < NF; i++) { var ph = ((s - pT0) * 2.4 + i / NF) % 1, on = s > pT0 && s < pT1; flying.set(i, lerp(mx, jm[0], ph), lerp(my, jm[1], ph * ph), lerp(mz, jm[2], ph), on ? 0.045 : 0); }
      // 3) door shuts for the months; the pile left out goes stale
      var shut = ease(s, c.act0 - 0.15, c.act0 + 0.3), op = ease(s, c.act1 - 0.5, c.act1 - 0.1);
      door.rotation.y = lerp(1.95, 0, shut) + op * 1.95; shadows(door, shut > 0.98 && op === 0);
      var chill = shut * (1 - op); fr.position.x = FX + chill * sin(s * 42) * 0.004; flake.rotation.z = shut > 0 ? (s - c.act0) * 0.9 : 0;
      var st = ease(s, c.act0 + 0.2, c.act1 - 0.3); staleM.color.copy(FRESH).lerp(STALE, st);
      for (i = 0; i < NPILE; i++) pile.set(i, pileP[i][0], pileP[i][1], pileP[i][2], 0.045 * (1 - 0.12 * st));
      stink.forEach(function (t, n) { var v = ease(s, c.act0 + 0.6 + n * 0.25, c.act0 + 1.1 + n * 0.25) * (1 - ease(s, c.why + 0.8, c.why + 1.2)); t.visible = v > 0.01; t.scale.set(1, Math.max(1e-3, v), 1); t.position.set(-0.58 + n * 0.08, 0.1 + 0.02 * sin(s * 4 + n), 0.24); });
      stars.forEach(function (q, n) { q.position.set(JOUT[0] + (n ? 0.2 : -0.2), 0.32 + n * 0.12, JOUT[2] + 0.12); var v = K.pop(s, c.open + 0.45 + n * 0.2, 0.35) * (1 - ease(s, c.why + 0.6, c.why + 1)); q.scale.setScalar(Math.max(1e-3, v * (0.85 + 0.15 * sin(s * 9 + n)))); });
      yes.position.set(0.24, 0.5, 0.32); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.45, 0.4)));
      no.position.set(-0.5, 0.5, 0.3); no.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.2, 0.4)));
    } };
  };
})();
