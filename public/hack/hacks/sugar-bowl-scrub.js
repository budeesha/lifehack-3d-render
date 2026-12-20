(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var V = K.V, lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many, drop = K.drop;

  H.hacks['sugar-bowl-scrub'] = function () {
    var g = new THREE.Group(), i, r = K.rng(41);
    var bowl = O.bowl({ color: 0xF2F2EC, rim: 0xFFFFFF }); bowl.scale.set(1.25, 1.25, 1.25); g.add(bowl);
    // red tomato stain inside, fades away
    var stainMat = mat(0xD8452A).clone(); stainMat.transparent = true; stainMat.side = THREE.DoubleSide;
    var stain = mesh(K.lathe([[0, 0.068], [0.12, 0.072], [0.235, 0.137], [0.312, 0.25], [0.33, 0.31]], 44), stainMat); stain.scale.setScalar(1.25); stain.castShadow = false; g.add(stain);
    var water = mesh(new THREE.CylinderGeometry(1, 1, 0.02, 44), clear(0x8FD3F5, 0.55)); g.add(water);
    var sugar = many(K.roundBox(0.04, 0.04, 0.04, 0.012), mat(0xFFFFFF, 'gloss'), 26), sp = [];
    for (i = 0; i < 26; i++) sp.push([(r() - 0.5) * 0.36, (r() - 0.5) * 0.3, r() * 0.25]);
    g.add(sugar);
    var ice = [], icePos = [[-0.12, 0.05, 0.4], [0.13, -0.03, 1.2], [0.0, -0.13, 2.0]];
    for (i = 0; i < 3; i++) { var c = O.iceCube(); c.scale.setScalar(0.55); g.add(c); ice.push(c); }
    var suds = many(new THREE.SphereGeometry(0.035, 12, 10), mat(0xFFFFFF, 'gloss'), 14), bp = [];
    for (i = 0; i < 14; i++) bp.push([cos(i * 2.4) * (0.08 + r() * 0.25), sin(i * 2.4) * (0.08 + r() * 0.22), 0.6 + r() * 0.8]);
    g.add(suds);
    var sponge = O.sponge(); sponge.scale.setScalar(0.75); g.add(sponge);
    var yes = O.badge(true); g.add(yes);
    return { group: g, zoom: 1.0, update: function (s, c) {
      var pour = c.tip + 0.5, soak = ease(s, c.act0 + 0.2, c.act1 - 0.6), scrub = ease(s, c.act1 - 0.7, c.open + 0.1), clean = Math.max(ease(s, c.act0 + 0.3, c.act1) * 0.55, ease(s, c.act1 - 0.6, c.open + 0.15));
      stainMat.opacity = 0.92 * (1 - clean); stain.visible = clean < 0.99;
      var wl = ease(s, c.go - 0.6, c.go + 0.4) * (1 - ease(s, c.open + 0.2, c.open + 0.6)); water.visible = wl > 0.01;
      var wy = 0.09 + wl * 0.24; water.position.y = wy * 1.25; var wr = lerp(0.17, 0.4, Math.min(1, wl * 1.3)); water.scale.set(wr, 1, wr);
      for (i = 0; i < 26; i++) { var a = pour + i * 0.035, p = sp[i], on = s > a - 0.45, mel = soak; var y = on ? drop(s, a, 0.12 + p[2] * 0.08, 0.9) : 0; sugar.set(i, p[0], y, p[1], on ? (1 - mel * 0.7) * (1 - ease(s, c.open + 0.2, c.open + 0.5)) : 0); }
      sugar.visible = s > pour - 0.45; shadows(sugar, s > pour + 1);
      ice.forEach(function (o, k) { var a = c.tip + 1.1 + k * 0.18, p = icePos[k]; o.visible = s > a - 0.45 && s < c.open + 0.5; o.position.set(p[0], drop(s, a, 0.13 + wl * 0.16 + sin(s * 2 + k) * 0.01, 0.9), p[1]); o.rotation.y = p[2]; o.scale.setScalar(0.55 * (1 - soak * 0.5)); shadows(o, s > a); });
      for (i = 0; i < 14; i++) { var b = bp[i], t = c.go - 0.3 + i * 0.03, k = K.pop(s, t, 0.35) * (1 - ease(s, c.open + 0.1, c.open + 0.5)); suds.set(i, b[0], (0.15 + wl * 0.18) * 1.25 + 0.02, b[1], Math.max(1e-3, k * (1 + 0.15 * sin(s * 5 + i)))); }
      // sponge scrubs at the end of the soak
      var sIn = ease(s, c.act1 - 1.0, c.act1 - 0.7), sOut = ease(s, c.open + 0.1, c.open + 0.5); sponge.visible = sIn > 0 && sOut < 1;
      sponge.position.set(lerp(1.2, 0, sIn) + sOut * 1.2 + sin(s * 18) * 0.12 * scrub * (1 - sOut), 0.36 + (1 - sIn) * 0.4 + sOut * 0.4, cos(s * 18) * 0.08 * scrub); sponge.rotation.set(0.3, sin(s * 9) * 0.3, -0.25);
      shadows(sponge, false);
      yes.position.set(0.56, 0.42, 0.25); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.6, 0.4)));
    } };
  };
})();
