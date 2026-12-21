(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var V = K.V, lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many, drop = K.drop;

  H.hacks['rolled-shirts'] = function () {
    var g = new THREE.Group(), i, shell = mat(0x1F7F86, 'gloss'), lining = mat(0x16525C), Z = -0.02;
    var cs = new THREE.Group(); cs.position.z = Z; g.add(cs);
    cs.add(mesh(K.roundBox(0.82, 0.05, 0.54, 0.02), shell, 0, 0.025, 0));
    cs.add(mesh(K.roundBox(0.74, 0.02, 0.46, 0.008), lining, 0, 0.055, 0));
    [[0, 0.255, 0.82, 0.04], [0, -0.255, 0.82, 0.04]].forEach(function (p) { cs.add(mesh(K.roundBox(p[2], p[0] === 0 && p[1] > 0 ? 0.12 : 0.15, 0.04, 0.018), shell, 0, p[1] > 0 ? 0.075 : 0.09, p[1])); });
    [-1, 1].forEach(function (k) { cs.add(mesh(K.roundBox(0.04, 0.15, 0.54, 0.018), shell, k * 0.39, 0.09, 0)); });
    var handle = mesh(new THREE.TorusGeometry(0.07, 0.018, 8, 20, Math.PI), mat(0x23262E, 'gloss'), 0, 0.03, 0.29); handle.rotation.x = Math.PI / 2 + 0.6; cs.add(handle);
    var lid = new THREE.Group(); lid.position.set(0, 0.15, -0.27); lid.rotation.x = 1.38; cs.add(lid);
    lid.add(mesh(K.roundBox(0.82, 0.05, 0.54, 0.02), shell, 0, 0, -0.27));
    lid.add(mesh(K.roundBox(0.72, 0.02, 0.44, 0.008), lining, 0, 0.03, -0.27));
    var cols = [0xD8322E, 0xF2B705, 0x7A4FB5, 0x3FA34D, 0x2F6FD6, 0xE8662E, 0xD9487D, 0xF4E6C8];
    // three flat folded shirts stacked too high, then rolled
    var slabs = [0, 1, 2].map(function (k) { var q = mesh(K.roundBox(0.66, 0.075, 0.42, 0.03), mat(cols[k])); cs.add(q); return q; });
    var rg = new THREE.CylinderGeometry(0.068, 0.068, 0.34, 22); rg.rotateZ(Math.PI / 2);
    var eg = new THREE.TorusGeometry(0.035, 0.012, 6, 16); eg.rotateY(Math.PI / 2);
    var slots = [], rolls = cols.map(function (cl, k) {
      var q = new THREE.Group(), m = mat(cl); q.add(mesh(rg, m)); [-1, 1].forEach(function (e) { q.add(mesh(eg, mat(new THREE.Color(cl).multiplyScalar(0.72).getHex()), e * 0.171, 0, 0)); });
      slots.push([(k % 2 ? 0.18 : -0.18), 0.135, -0.165 + Math.floor(k / 2) * 0.11]); cs.add(q); return q;
    });
    var no = O.badge(false), yes = O.badge(true); g.add(no); g.add(yes);
    return { group: g, zoom: 1.15, update: function (s, c) {
      var L = c.act1 - c.act0;
      slabs.forEach(function (q, k) {
        var t = c.act0 + k * L * 0.13, u = ease(s, t, t + L * 0.22);
        q.visible = u < 1; q.position.set(0, 0.1 + k * 0.078 + u * 0.12, 0.21 * u); q.scale.set(1, 1, Math.max(1e-3, 1 - u));
      });
      rolls.forEach(function (q, k) {
        var p = slots[k], t, y, x = p[0], z = p[2], vis, gro = 1;
        if (k < 3) { // grows out of a slab, then drops into its slot
          var t0 = c.act0 + k * L * 0.13, u = ease(s, t0, t0 + L * 0.22), m = ease(s, t0 + L * 0.24, t0 + L * 0.44);
          vis = u > 0; gro = Math.max(1e-3, u); x = lerp(0, p[0], m); y = lerp(0.1 + k * 0.078 + 0.12, p[1], m) + sin(m * Math.PI) * 0.15; z = lerp(0.21, p[2], m);
          q.rotation.x = -u * 6 - m * 3; q.scale.set(lerp(1.94, 1, ease(u, 0.2, 1)), gro, gro);
        } else { t = c.act0 + L * (0.5 + (k - 3) * 0.1); vis = s > t - 0.45; y = drop(s, t, p[1], 0.7); q.rotation.x = 0; q.scale.setScalar(1); }
        q.visible = vis; q.position.set(x, y, z); shadows(q, k < 3 ? true : s > t);
      });
      no.position.set(0.55, 0.36, 0.25); no.scale.setScalar(Math.max(1e-3, K.pop(s, c.tip + 0.9, 0.4) * (1 - ease(s, c.go - 0.2, c.go + 0.1))));
      yes.position.set(0.55, 0.36, 0.25); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.45, 0.4)));
    } };
  };
})();
