(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, shadows = K.shadows, many = K.many;

  H.hacks['inside-out-darks'] = function () {
    var g = new THREE.Group(), i, XL = -0.33, XR = 0.33, NAVY = 0x16245E, FADED = 0x8A97B8, INSIDE = 0x2B3B78;
    // a flat T-shirt lying on the table; front has a pocket and collar, back has a white tag and light seams
    function shirt() {
      var q = new THREE.Group(), cloth = mat(NAVY).clone(), m = { cloth: cloth };
      var body = mesh(K.roundBox(0.32, 0.05, 0.38, 0.022), cloth, 0, 0, 0.02); q.add(body);
      [-1, 1].forEach(function (k) { var sl = mesh(K.roundBox(0.15, 0.045, 0.13, 0.02), cloth, k * 0.19, 0, -0.1); sl.rotation.y = k * 0.5; q.add(sl); });
      var col = mesh(new THREE.TorusGeometry(0.06, 0.016, 8, 24, Math.PI), cloth, 0, 0.026, -0.165); col.rotation.x = -Math.PI / 2; col.rotation.z = Math.PI; q.add(col);
      var pocket = mesh(K.roundBox(0.08, 0.014, 0.08, 0.008), cloth, 0.07, 0.027, -0.03); q.add(pocket);
      // inside-out details live on the underside (y < 0)
      var tag = mesh(K.roundBox(0.06, 0.01, 0.04, 0.004), mat(0xFFFFFF), 0, -0.027, -0.13); q.add(tag);
      var seamM = mat(0x9FB0E0);
      [-1, 1].forEach(function (k) { q.add(mesh(K.roundBox(0.014, 0.008, 0.34, 0.004), seamM, k * 0.145, -0.026, 0.03)); });
      q.add(mesh(K.roundBox(0.28, 0.008, 0.014, 0.004), seamM, 0, -0.026, 0.19));
      q.scale.setScalar(1.08); g.add(q); m.q = q; return m;
    }
    var L = shirt(), R = shirt();
    var PALE = new THREE.Color(FADED).convertSRGBToLinear(), DARK = new THREE.Color(NAVY).convertSRGBToLinear();
    // fuzz pills on the faded shirt
    var fuzz = many(new THREE.SphereGeometry(0.014, 8, 6), mat(0xA9B4CF), 14); L.q.add(fuzz); var rr = K.rng(91), fz = [];
    for (i = 0; i < 14; i++) fz.push([(rr() - 0.5) * 0.26, (rr() - 0.5) * 0.3 + 0.02]);
    // soap suds swirling over both shirts during the washes
    var suds = many(new THREE.SphereGeometry(0.05, 14, 10), mat(0xF4FBFF, 'gloss'), 22); g.add(suds); suds.castShadow = false;
    var no = O.badge(false), yes = O.badge(true); g.add(no); g.add(yes);
    return { group: g, zoom: 1.3, update: function (s, c) {
      var a = c.act0, D = c.act1 - c.act0;
      // right shirt flips over (inside out) at the start, flips back at the end
      var f1 = ease(s, a, a + 0.6), f2 = ease(s, c.open - 0.15, c.open + 0.35), flip = f1 - f2;
      var lift = sin(Math.PI * f1) * 0.22 + sin(Math.PI * f2) * 0.22;
      L.q.position.set(XL, 0.026, 0.02); L.q.rotation.set(0, 0, 0);
      R.q.position.set(XR, 0.026 + lift, 0.02); R.q.rotation.set(0, 0, flip * Math.PI); shadows(R.q, lift < 0.02);
      // washing: bubbles swirl over both, the right-side-out shirt fades
      var w0 = a + 0.8, w1 = c.act1, wash = ease(s, w0, w1), on = ease(s, w0 - 0.2, w0 + 0.2) * (1 - ease(s, w1 - 0.1, w1 + 0.35));
      for (i = 0; i < 22; i++) {
        var side = i % 2 ? XR : XL, ang = i * 2.39 + (s - w0) * (2.2 + (i % 3) * 0.6), rad = 0.07 + (i % 4) * 0.035;
        suds.set(i, side + cos(ang) * rad, 0.09 + (i % 5) * 0.025 + sin(ang * 1.3) * 0.015, 0.04 + sin(ang) * rad * 0.9, on * (0.6 + (i % 3) * 0.25));
      }
      suds.visible = on > 0.001;
      L.cloth.color.copy(DARK).lerp(PALE, wash);
      for (i = 0; i < 14; i++) fuzz.set(i, fz[i][0], 0.03, fz[i][1], ease(s, w0 + 0.3 * D, w1) * 1.0);
      fuzz.visible = wash > 0.3;
      R.cloth.color.copy(DARK).lerp(new THREE.Color(INSIDE).convertSRGBToLinear(), wash * 0.25);
      no.position.set(XL - 0.12, 0.38, 0.3); no.scale.setScalar(Math.max(1e-3, K.pop(s, c.open + 0.1, 0.4)));
      yes.position.set(XR + 0.12, 0.38, 0.3); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win - 0.05, 0.4)));
    } };
  };
})();
