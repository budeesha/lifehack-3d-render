(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var V = K.V, lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many, drop = K.drop;

  H.hacks['string-plant'] = function () {
    var g = new THREE.Group(), JX = -0.3, PX = 0.2, i, NL = 8, ND = 7;
    // glass jar of water
    g.add(mesh(K.lathe([[0, 0], [0.13, 0], [0.15, 0.04], [0.15, 0.38], [0.14, 0.41]], 36), clear(0xDFF3FF, 0.3), JX, 0, 0));
    var rim = mesh(new THREE.TorusGeometry(0.143, 0.014, 8, 36), clear(0xFFFFFF, 0.6), JX, 0.41, 0); rim.rotation.x = Math.PI / 2; g.add(rim);
    var water = mesh(new THREE.CylinderGeometry(0.13, 0.13, 1, 32), clear(0x2F7FD6, 0.86), JX, 0, 0); g.add(water);
    // pot, soil and leaves
    g.add(mesh(K.lathe([[0, 0], [0.12, 0], [0.16, 0.22], [0.18, 0.25], [0.18, 0.28], [0, 0.27]], 32), mat(0xB8642E), PX, 0, 0));
    g.add(mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.02, 28), mat(0x4A2E1C), PX, 0.265, 0));
    var leafM = mat(0xA8A04A).clone(), dryC = leafM.color.clone(), greenC = new THREE.Color(0x3E9E1E).convertSRGBToLinear(), leaves = [];
    for (i = 0; i < NL; i++) {
      var st = new THREE.Group(), a = i / NL * Math.PI * 2 + 0.3; st.position.set(PX + cos(a) * 0.04, 0.27, sin(a) * 0.04); st.rotation.y = -a;
      st.add(mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.16, 6), mat(0x4E7A22), 0, 0.08, 0));
      var lf = ball(1, leafM, 0.06, 0.18, 0); lf.scale.set(0.09, 0.035, 0.06); lf.rotation.z = 0.5; st.add(lf);
      g.add(st); leaves.push(st);
    }
    // cotton string from the bottom of the jar, over the rim, into the soil
    var path = new THREE.CatmullRomCurve3([V(JX, 0.04, 0), V(JX + 0.03, 0.3, 0), V(JX + 0.06, 0.45, 0), V(-0.05, 0.47, 0), V(0.08, 0.36, 0), V(PX - 0.05, 0.26, 0), V(PX - 0.02, 0.2, 0)]);
    var sGeo = new THREE.TubeGeometry(path, 120, 0.013, 6, false), str = mesh(sGeo, mat(0xFFF6E0)); g.add(str);
    var drips = many(new THREE.SphereGeometry(1, 10, 8), mat(0x3E8FE8, 'gloss'), ND); drips.castShadow = false; g.add(drips);
    var stars = [0, 1].map(function () { var q = new THREE.Group(); [[0.035, 0.14], [0.14, 0.035]].forEach(function (d) { var b = mesh(new THREE.OctahedronGeometry(1, 0), mat(0xFFF6B0, 'gloss')); b.scale.set(d[0], d[1], 0.022); q.add(b); }); K.shadows(q, false); g.add(q); return q; });
    var yes = O.badge(true); g.add(yes);
    var tmp = new THREE.Vector3();
    return { group: g, zoom: 1.0, update: function (s, c) {
      var lay = ease(s, c.tip + 0.3, c.act0 - 0.2), n = Math.floor(lay * 120), w = ease(s, c.act0, c.act1);
      sGeo.setDrawRange(0, n * 6 * 6); str.visible = n > 0;
      var lvl = lerp(0.33, 0.2, w); water.scale.y = lvl; water.position.y = 0.02 + lvl / 2;
      // water beads travel along the string while the days pass
      var flow = s > c.act0 - 0.1 && s < c.act1 + 0.6;
      for (i = 0; i < ND; i++) { var ph = ((s - c.act0) * 0.55 + i / ND) % 1; if (ph < 0) ph += 1; if (flow) { path.getPointAt(0.15 + ph * 0.85, tmp); drips.set(i, tmp.x, tmp.y + 0.012, tmp.z + 0.01, 0.022 * sin(ph * Math.PI)); } else drips.set(i, 0, 0, 0, 1e-4); }
      // droopy dull leaves perk up and turn green
      var perk = ease(s, c.act0 + 0.2, c.act1);
      leafM.color.copy(dryC).lerp(greenC, perk);
      leaves.forEach(function (st, k) { st.rotation.z = lerp(-1.05, -0.35, perk) + sin(s * 3 + k) * 0.03; });
      stars.forEach(function (q, k) { q.position.set(k ? 0.45 : 0.0, k ? 0.4 : 0.56, 0.15); var v = K.pop(s, c.open + 0.15 + k * 0.2, 0.35) * (1 - ease(s, c.why + 0.6, c.why + 1)); q.scale.setScalar(Math.max(1e-3, v * (0.8 + 0.2 * sin(s * 9 + k)))); });
      yes.position.set(0.52, 0.2, 0.25); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.45, 0.4)));
    } };
  };
})();
