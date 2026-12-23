(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, shadows = K.shadows, clear = K.clear, many = K.many, drop = K.drop;

  H.hacks['lemon-kettle'] = function () {
    var g = new THREE.Group(), i, r = K.rng(53), NS = 22;
    var kettle = new THREE.Group(); g.add(kettle);
    // dark base, glass body, handle, spout
    kettle.add(mesh(new THREE.CylinderGeometry(0.25, 0.26, 0.07, 40), mat(0x263340, 'gloss'), 0, 0.035, 0));
    var water = mesh(new THREE.CylinderGeometry(0.165, 0.18, 0.33, 36), clear(0x7FD0F5, 0.45), 0, 0.245, 0); kettle.add(water);
    kettle.add(mesh(K.lathe([[0.2, 0.07], [0.215, 0.2], [0.2, 0.38], [0.17, 0.47], [0.165, 0.5]], 40), clear(0xD8F1FF, 0.2)));
    var rim = mesh(new THREE.TorusGeometry(0.168, 0.018, 10, 36), mat(0x263340, 'gloss'), 0, 0.5, 0); rim.rotation.x = Math.PI / 2; kettle.add(rim);
    var handle = mesh(new THREE.TorusGeometry(0.15, 0.035, 12, 24, Math.PI), mat(0x263340, 'gloss'), 0.2, 0.28, 0); handle.rotation.z = -Math.PI / 2; kettle.add(handle);
    var spout = mesh(new THREE.CylinderGeometry(0.03, 0.06, 0.16, 16), clear(0xD8F1FF, 0.3), -0.22, 0.43, 0); spout.rotation.z = 0.9; kettle.add(spout);
    var lid = new THREE.Group(); lid.add(mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.04, 36), mat(0x263340, 'gloss'))); lid.add(mesh(new THREE.SphereGeometry(0.04, 14, 10), mat(0xE0A800, 'gloss'), 0, 0.04, 0)); g.add(lid);
    // white chalky scale on the inside front wall and a crusty bottom
    var scale = many(new THREE.SphereGeometry(0.03, 10, 8).scale(1, 0.8, 0.35), mat(0xF4F1E6), NS), sp = [];
    for (i = 0; i < NS; i++) { var a = (r() - 0.5) * 2.3, y = 0.1 + r() * 0.3; sp.push([a, y, 0.7 + r() * 0.7]); }
    kettle.add(scale);
    var crust = mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.03, 32), mat(0xEDE8D6), 0, 0.085, 0); kettle.add(crust);
    var dummy = new THREE.Object3D();
    // lemon wedges
    var wg = new THREE.SphereGeometry(0.15, 18, 10, 0, Math.PI / 1.8, 0, Math.PI / 2);
    var wedges = [0, 1, 2, 3].map(function (k) { var w = new THREE.Group(); w.add(mesh(wg, mat(0xFFB800, 'gloss'))); w.userData.k = k; g.add(w); return w; });
    var bub = many(new THREE.SphereGeometry(0.02, 10, 8), mat(0xFFFFFF, 'gloss'), 14); kettle.add(bub); bub.castShadow = false;
    var moon = new THREE.Group(); moon.add(mesh(new THREE.SphereGeometry(0.08, 18, 14), mat(0xFFE27A, 'gloss'))); var bite = mesh(new THREE.SphereGeometry(0.075, 18, 14), mat(0x2A4E8C, 'gloss'), 0.045, 0.03, 0.03); moon.add(bite); shadows(moon, false); g.add(moon);
    var yes = O.badge(true); g.add(yes);
    g.scale.setScalar(1.15);
    return { group: g, zoom: 1.1, update: function (s, c) {
      var lidOff = ease(s, c.tip + 0.1, c.tip + 0.5), lt = c.go + 0.2;
      lid.position.set(lerp(0, 0.42, lidOff), s < lt - 0.3 ? lerp(0.52, 0.02, lidOff) : drop(s, lt, 0.52, 0.4), 0.12 * lidOff);
      if (s >= lt - 0.3) lid.position.x = lerp(0.42, 0, ease(s, lt - 0.3, lt)), lid.position.z = 0;
      shadows(lid, s > lt || lidOff >= 1);
      wedges.forEach(function (w, k) {
        var t = c.tip + 0.8 + k * 0.25, f = ease(s, t - 0.4, t + 0.25); w.visible = s > t - 0.4;
        w.position.set((k - 1.5) * 0.06, lerp(0.75, 0.16 + (k % 2) * 0.12, f), (k % 2 ? 0.03 : -0.05)); w.rotation.set(k * 1.3 + f * 2, k, 0.4); shadows(w, false);
      });
      // boiling bubbles, then night
      var boil = ease(s, c.act0, c.act0 + 0.2) * (1 - ease(s, c.act0 + 1.0, c.act0 + 1.2));
      for (i = 0; i < 14; i++) { var q = (s * 1.6 + i / 14) % 1; bub.set(i, cos(i * 2.1) * 0.12, 0.1 + q * 0.3, sin(i * 2.1) * 0.12, Math.max(1e-4, boil * (1 - q * 0.4))); }
      var night = ease(s, c.act0 + 1.1, c.act0 + 1.4) * (1 - ease(s, c.act1 - 0.2, c.act1 + 0.1));
      moon.position.set(-0.45, 0.45, 0.1); moon.scale.setScalar(Math.max(1e-3, night)); moon.rotation.z = s * 0.3;
      // scale melts away
      var melt = ease(s, c.act0 + 0.3, c.act1);
      for (i = 0; i < NS; i++) { var p = sp[i], a = p[0] + Math.PI / 2; dummy.position.set(cos(a) * 0.192, p[1] + 0.07, sin(a) * 0.192); dummy.rotation.set(0, -a + Math.PI / 2, 0); dummy.scale.setScalar(Math.max(1e-4, p[2] * (1 - ease(melt, i / NS * 0.5, i / NS * 0.5 + 0.5)))); dummy.updateMatrix(); scale.setMatrixAt(i, dummy.matrix); }
      scale.instanceMatrix.needsUpdate = true;
      crust.scale.set(1, Math.max(1e-3, 1 - melt), 1); crust.visible = melt < 1;
      // wedges are rinsed out at the reveal
      var out = ease(s, c.open - 0.3, c.open);
      wedges.forEach(function (w) { if (out > 0) w.visible = false; });
      water.material.opacity = 0.45 + melt * 0.1;
      yes.position.set(-0.4, 0.38, 0.3); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.5, 0.4)));
    } };
  };
})();
