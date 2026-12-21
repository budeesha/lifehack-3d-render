(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var V = K.V, lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many, drop = K.drop;

  H.hacks['soda-rug'] = function () {
    var g = new THREE.Group(), r = K.rng(64), i, ND = 40, NS = 18, W = 0.9, D = 0.56;
    // small rug with stripes and a fringe
    var rugM = mat(0x6A4A7A).clone(), dullC = rugM.color.clone(), brightC = new THREE.Color(0x8A3FB8).convertSRGBToLinear();
    g.add(mesh(K.roundBox(W, 0.04, D, 0.018), rugM, 0, 0.02, 0));
    [-0.24, 0.24].forEach(function (x) { g.add(mesh(K.roundBox(0.07, 0.044, D - 0.06, 0.016), mat(0xF2B705), x, 0.02, 0)); });
    g.add(mesh(K.roundBox(0.2, 0.044, 0.2, 0.03), mat(0xF2B705), 0, 0.02, 0));
    var fringe = many(new THREE.CylinderGeometry(0.012, 0.012, 0.06, 6), mat(0xFFF1D6), 24); fringe.castShadow = false; g.add(fringe);
    for (i = 0; i < 24; i++) { var fz = -D / 2 + 0.04 + (i % 12) / 11 * (D - 0.08); fringe.set(i, (i < 12 ? -1 : 1) * (W / 2 + 0.02), 0.012, fz, 1); }
    fringe.geometry.rotateZ(Math.PI / 2);
    // white powder dots, sprinkled from left to right
    var dg = new THREE.SphereGeometry(1, 10, 8); dg.scale(1, 0.45, 1);
    var dots = many(dg, mat(0xFFFFFF), ND), dp = []; dots.castShadow = false; g.add(dots);
    for (i = 0; i < ND; i++) { var u = (i + r() * 0.8) / ND; dp.push([-0.38 + u * 0.76, 0.043, -0.2 + r() * 0.4, 0.022 + r() * 0.014, u]); }
    // green smell wisps rising from the rug
    var stink = many(new THREE.SphereGeometry(1, 10, 8), mat(0x7DBA2E, 'gloss'), NS); stink.castShadow = false; g.add(stink);
    var box = O.sodaBox(); g.add(box);
    // handheld vacuum, nozzle down at the rug
    var vac = new THREE.Group(); g.add(vac);
    vac.add(mesh(K.roundBox(0.3, 0.13, 0.14, 0.055), mat(0x1FA6A0, 'gloss'), 0.08, 0.12, 0));
    vac.add(mesh(K.roundBox(0.12, 0.07, 0.22, 0.03), mat(0x2E333B, 'gloss'), -0.1, 0.04, 0));
    vac.add(mesh(K.roundBox(0.09, 0.09, 0.1, 0.035), mat(0x2E333B, 'gloss'), -0.04, 0.08, 0));
    var hd = mesh(new THREE.TorusGeometry(0.07, 0.022, 8, 20, Math.PI), mat(0xF2B705, 'gloss'), 0.12, 0.19, 0); vac.add(hd);
    var stars = [0, 1].map(function () { var q = new THREE.Group(); [[0.035, 0.14], [0.14, 0.035]].forEach(function (d) { var b = mesh(new THREE.OctahedronGeometry(1, 0), mat(0xFFF6B0, 'gloss')); b.scale.set(d[0], d[1], 0.022); q.add(b); }); K.shadows(q, false); g.add(q); return q; });
    var yes = O.badge(true); g.add(yes);
    return { group: g, zoom: 1.1, update: function (s, c) {
      var L = c.act1 - c.act0, wait1 = c.act0 + L * 0.35, sp0 = c.tip + 0.5, sp1 = c.go - 0.05;
      // the box shakes powder over the rug during the tip
      var bin = ease(s, c.tip + 0.1, sp0), bout = ease(s, sp1, sp1 + 0.4), bu = K.clamp01((s - sp0) / (sp1 - sp0));
      box.visible = bin > 0 && bout < 1;
      box.position.set(lerp(-0.75, lerp(-0.38, 0.38, bu), bin) + bout * 0.6, lerp(0.15, 0.3, bin) + bout * 0.35 + (bu > 0 && bu < 1 ? Math.abs(sin(s * 18)) * 0.03 : 0), 0.05);
      box.rotation.set(0, 0, lerp(0, 2.2, bin) * (1 - bout)); shadows(box, false);
      // the vacuum sweeps across after the wait
      var vu = ease(s, wait1, c.act1), vin = ease(s, wait1 - 0.35, wait1), vout = ease(s, c.act1, c.open + 0.4), on = vin * (1 - vout);
      var vx = lerp(-0.4, 0.42, vu), vz = sin(vu * Math.PI * 3) * 0.12;
      vac.visible = vin > 0 && vout < 1;
      vac.position.set(lerp(-0.85, vx, on) + vout * 0.5, lerp(0.35, 0.03, on) + vout * 0.3, lerp(0.2, vz, on)); vac.rotation.set(0, 0, -0.15 * on); shadows(vac, false);
      for (i = 0; i < ND; i++) { var q = dp[i], t = sp0 + q[4] * (sp1 - sp0), gone = s > wait1 && q[0] < vx + 0.02; dots.set(i, q[0], q[1], q[2], gone ? 1e-4 : q[3] * K.pop(s, t, 0.25)); }
      // smell fades while the soda sits
      var smell = 1 - ease(s, c.act0, wait1);
      for (i = 0; i < NS; i++) { var col = i % 3, k = Math.floor(i / 3), ph = ((s * 0.5 + k / 6) % 1); stink.set(i, -0.25 + col * 0.25 + sin(ph * 9 + col) * 0.05, 0.08 + ph * 0.45, -0.05 + col * 0.02, smell * 0.035 * sin(ph * Math.PI)); }
      rugM.color.copy(dullC).lerp(brightC, ease(s, wait1, c.act1));
      stars.forEach(function (q, k) { q.position.set(k ? 0.3 : -0.3, k ? 0.3 : 0.24, 0.15); var v = K.pop(s, c.open + 0.15 + k * 0.2, 0.35) * (1 - ease(s, c.why + 0.6, c.why + 1)); q.scale.setScalar(Math.max(1e-3, v * (0.8 + 0.2 * sin(s * 9 + k)))); });
      yes.position.set(0.5, 0.3, 0.25); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.45, 0.4)));
    } };
  };
})();
