(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, shadows = K.shadows, many = K.many, drop = K.drop;

  H.hacks['blot-not-rub'] = function () {
    var g = new THREE.Group(), i, CY = 0.16, XL = -0.24, XR = 0.24, STAIN = 0x5A1460;
    // plump sofa cushion with piping
    g.add(mesh(K.roundBox(1.0, CY, 0.56, 0.07), mat(0xE0A82E), 0, CY / 2, 0));
    g.add(mesh(K.roundBox(1.16, 0.4, 0.16, 0.07), mat(0xC98F1C), 0, 0.2, -0.33));
    [-0.56, 0.56].forEach(function (x) { g.add(mesh(K.roundBox(0.14, 0.28, 0.62, 0.065), mat(0xC98F1C), x, 0.14, -0.03)); });
    [-0.36, 0, 0.36].forEach(function (x) { g.add(mesh(new THREE.SphereGeometry(0.022, 12, 10), mat(0xB07A12, 'gloss'), x, 0.3, -0.245)); });
    // the two grape-juice spills
    var smL = mat(STAIN).clone(), smR = mat(STAIN).clone(), PALE = mat(0xE0A82E).color.clone(), DARK = mat(STAIN).color.clone();
    var stL = mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.008, 28), smL, XL, CY + 0.003, 0.02); g.add(stL);
    var stR = mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.008, 28), smR, XR, CY + 0.003, 0.02); g.add(stR);
    var smear = many(new THREE.CylinderGeometry(0.05, 0.05, 0.008, 16), smL, 6); g.add(smear);
    var drops = [XL, XR].map(function () { var d = K.ball(0.045, mat(STAIN, 'gloss')); g.add(d); return d; });
    var juice = O.juiceBox({ color: 0x7B2D8E }); juice.scale.setScalar(1.1); juice.position.set(0.0, CY, -0.15); g.add(juice);
    // left: a rag rubbed sideways. right: a folded cloth pressed straight down
    function cloth(col, stripe) { var q = new THREE.Group(); q.add(mesh(K.roundBox(0.2, 0.06, 0.15, 0.025), mat(col), 0, 0.03, 0)); q.add(mesh(K.roundBox(0.2, 0.012, 0.03, 0.006), mat(stripe), 0, 0.062, 0.03)); g.add(q); return q; }
    var rag = cloth(0xF6F3EC, 0xD8402E), blot = cloth(0x2F6FD0, 0xFFFFFF);
    var tint = mesh(K.roundBox(0.14, 0.012, 0.1, 0.005), mat(0xB07AB8), 0, -0.002, 0); blot.add(tint);
    var no = O.badge(false), yes = O.badge(true); g.add(no); g.add(yes);
    return { group: g, zoom: 1.25, update: function (s, c) {
      var a = c.act0, L = c.act1 - c.act0;
      // spills land at the tip
      var landL = c.tip + 0.45, landR = c.tip + 0.75;
      [landL, landR].forEach(function (t, n) { var d = drops[n]; d.visible = s > t - 0.45 && s < t + 0.03; d.position.set(n ? XR : XL, drop(s, t, CY + 0.04, 0.55), 0.02); shadows(d, false); });
      var spL = ease(s, landL, landL + 0.4), spR = ease(s, landR, landR + 0.4);
      // wrong way first: rubbing spreads the stain
      var rIn = ease(s, a - 0.3, a) * (1 - ease(s, a + 0.45 * L, a + 0.55 * L)), rub = ease(s, a, a + 0.42 * L);
      var wig = sin(Math.max(0, s - a) * 16) * 0.11 * (rub > 0 && rub < 1 ? 1 : 0);
      rag.visible = rIn > 0.001; rag.position.set(XL + wig, CY + (1 - rIn) * 0.25 + 0.004, 0.02); rag.rotation.y = wig * 1.5; shadows(rag, rIn > 0.95);
      var big = 1 + rub * 1.4; stL.visible = spL > 0; stL.scale.set(Math.max(1e-3, spL * big * 1.15), 1, Math.max(1e-3, spL * big * 0.85));
      for (i = 0; i < 6; i++) { var ang = i * 1.05 + 0.3; smear.set(i, XL + cos(ang) * 0.13 * big * spL, CY + 0.0035, 0.02 + sin(ang) * 0.08 * big * spL, rub * (0.8 + (i % 3) * 0.25)); }
      smear.visible = rub > 0;
      // right way: press and lift three times, the stain shrinks and fades
      var bIn = ease(s, a + 0.48 * L, a + 0.56 * L) * (1 - ease(s, c.act1, c.open + 0.4)), press = 0, done = 0, k;
      for (k = 0; k < 3; k++) { var t0 = a + (0.58 + k * 0.13) * L; press = Math.max(press, sin(Math.PI * ease(s, t0, t0 + 0.11 * L))); done += ease(s, t0, t0 + 0.08 * L); }
      blot.visible = bIn > 0.001; blot.position.set(XR, CY + 0.004 + (1 - press) * 0.16 + (1 - bIn) * 0.2, 0.02); blot.rotation.x = -(1 - press) * 0.5 * bIn; shadows(blot, press > 0.9);
      tint.visible = done > 0.5;
      var fade = done / 3; smR.color.copy(DARK).lerp(PALE, fade * 0.9);
      var sr = Math.max(1e-3, spR * (1 - fade * 0.7)); stR.visible = spR > 0; stR.scale.set(sr, 1, sr * 0.8);
      no.position.set(XL - 0.18, 0.4, 0.28); no.scale.setScalar(Math.max(1e-3, K.pop(s, a + 0.46 * L, 0.4)));
      yes.position.set(XR + 0.18, 0.4, 0.28); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win - 0.05, 0.4)));
    } };
  };
})();
