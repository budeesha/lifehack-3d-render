(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin;
  var lerp = K.lerp, shadows = K.shadows;

  H.hacks['lotion-cash'] = function () {
    var g = new THREE.Group(), i;
    var bottle = O.lotionBottle(); bottle.scale.setScalar(1.15); g.add(bottle);
    var body = bottle.getObjectByName('bottle_body'), band = bottle.getObjectByName('bottle_band'), cap = bottle.getObjectByName('bottle_cap');
    // see-through copies of the body materials for the "x-ray" moment
    body.material = body.material.clone(); band.material = band.material.clone();
    [body.material, band.material].forEach(function (m) { m.transparent = true; });
    // water drops rinsing out during the tip
    var drops = K.many(new THREE.SphereGeometry(0.025, 10, 8), K.clear(0x6CC6F0, 0.9), 6); g.add(drops); drops.castShadow = false;
    // cash: three bills lying on the table, then rolled up
    var bills = [0, 1, 2].map(function (k) { var b = mesh(K.roundBox(0.36, 0.014, 0.17, 0.006), mat(k === 1 ? 0x6DB165 : 0x5FA35A, 'gloss')); b.add(mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.016, 20), mat(0xE9F2D8), 0, 0.002, 0)); g.add(b); return b; });
    var roll = O.cashRoll(); g.add(roll); var RK = 1.3;
    var yes = O.badge(true), no = O.badge(false); g.add(yes, no);
    var X = 0.0, RX = 0.38;
    return { group: g, zoom: 1.05, update: function (s, c) {
      bottle.position.set(X, 0, -0.02);
      // cap flips off at the tip, back on after the cash goes in
      var off = ease(s, c.tip + 0.2, c.tip + 0.5), on = ease(s, c.act0 + 1.3, c.act0 + 1.7);
      var u = off * (1 - on);
      cap.position.set(lerp(0, -0.26, u), lerp(0.475, 0.0, u) + sin(u * Math.PI) * 0.06, lerp(0, 0.16, u)); cap.rotation.z = 0;
      // rinse: drops spill from the mouth
      for (i = 0; i < 6; i++) { var t0 = c.tip + 0.9 + i * 0.12, q = K.clamp01((s - t0) / 0.5); drops.set(i, X - 0.1 - q * 0.25, 0.58 - q * q * 0.5, 0.05, q > 0 && q < 1 ? 1 : 1e-4); }
      // see-through while the roll goes in, solid again after
      var xr = ease(s, c.act0 + 0.3, c.act0 + 0.6) * (1 - ease(s, c.act0 + 1.6, c.open));
      body.material.opacity = band.material.opacity = 1 - 0.62 * xr; body.material.depthWrite = band.material.depthWrite = xr < 0.05;
      // bills lie on the table (open cash = a problem), then roll up into one roll
      var rollUp = ease(s, c.go - 0.1, c.go + 0.5);
      bills.forEach(function (b, k) {
        b.visible = rollUp < 1 && s > c.tip - 0.2;
        b.position.set(RX + (k - 1) * 0.03, 0.01 + k * 0.016, 0.18 + (k - 1) * 0.02); b.rotation.set(0, (k - 1) * 0.25, 0);
        b.scale.set(Math.max(1e-3, 1.4 * (1 - rollUp)), 1.4, 1.4);
      });
      no.visible = s < c.go + 0.2; no.position.set(RX + 0.05, 0.3, 0.3); no.scale.setScalar(Math.max(1e-3, K.pop(s, c.tip + 1.2, 0.4) * (1 - ease(s, c.go - 0.2, c.go + 0.1))));
      // roll: appears, flies over the bottle mouth, slides down inside
      var fly = ease(s, c.act0, c.act0 + 0.5), sink = ease(s, c.act0 + 0.5, c.act0 + 1.1), k = K.pop(s, c.go + 0.2, 0.35);
      roll.visible = s > c.go + 0.2;
      var mouthY = 0.48 * 1.15;
      roll.position.set(lerp(RX, X, fly), lerp(0, mouthY + 0.12, fly) + sin(fly * Math.PI) * 0.15 - sink * 0.5, lerp(0.15, -0.02, fly));
      roll.rotation.set(0, 0, lerp(Math.PI / 2, 0, fly));
      roll.scale.setScalar(Math.max(1e-3, k * RK));
      if (fly === 0) roll.position.y = 0.065;
      shadows(roll, fly === 0);
      yes.position.set(0.4, 0.42, 0.3); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.4, 0.4)));
    } };
  };
})();
