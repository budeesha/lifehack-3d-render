(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var V = K.V, lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many, drop = K.drop;

  H.hacks['candle-freezer'] = function () {
    var g = new THREE.Group(), FX = 0.34, W = 0.78, HT = 0.55, D = 0.56, i;
    // small open freezer with a door hinged on the right
    var box = new THREE.Group(), shell = mat(0xF4F8FC, 'gloss'), inner = mat(0xA9DCF5); box.position.set(FX, 0, -0.12); g.add(box);
    [[W, 0.06, D, 0, 0.03, 0], [W, 0.06, D, 0, HT - 0.03, 0], [0.06, HT, D, -W / 2 + 0.03, HT / 2, 0], [0.06, HT, D, W / 2 - 0.03, HT / 2, 0]].forEach(function (p) { box.add(mesh(K.roundBox(p[0], p[1], p[2], 0.025), shell, p[3], p[4], p[5])); });
    box.add(mesh(K.roundBox(W - 0.08, HT - 0.08, 0.04, 0.01), inner, 0, HT / 2, -D / 2 + 0.03));
    for (i = 0; i < 7; i++) box.add(ball(0.05 + (i % 3) * 0.016, mat(0xFFFFFF), -0.3 + i * 0.1, 0.075, -0.14 + (i % 2) * 0.05)); // frost
    var door = new THREE.Group(); door.position.set(W / 2, 0, D / 2 + 0.03); box.add(door);
    door.add(mesh(K.roundBox(W, HT, 0.07, 0.03), shell, -W / 2, HT / 2, 0)); door.add(mesh(K.roundBox(0.045, 0.28, 0.05, 0.02), mat(0x8FA3B5, 'metal'), -W + 0.1, HT / 2, 0.06));
    var flake = new THREE.Group(); flake.position.set(-W / 2 + 0.06, HT / 2, 0.045); door.add(flake);
    for (i = 0; i < 3; i++) { var bar = mesh(K.roundBox(0.3, 0.04, 0.03, 0.014), mat(0x38A8E8, 'gloss')); bar.rotation.z = i * Math.PI / 3; flake.add(bar); }
    for (i = 0; i < 6; i++) flake.add(ball(0.036, mat(0x38A8E8, 'gloss'), cos(i * Math.PI / 3) * 0.15, sin(i * Math.PI / 3) * 0.15, 0));
    var glass = new THREE.Group(), pane = O.candleGlass(); pane.position.y = -0.2; glass.add(pane); g.add(glass); // turns about its middle
    var wax = O.waxPuck(); g.add(wax);
    var yes = O.badge(true); g.add(yes); g.scale.setScalar(1.08);
    return { group: g, zoom: 0.85, update: function (s, c) {
      var go = ease(s, c.tip + 1.0, c.tip + 1.9), shut = ease(s, c.act0 - 0.15, c.act0 + 0.35), op = ease(s, c.act1 - 0.45, c.act1), out = ease(s, c.act1 - 0.1, c.open + 0.35), flip = ease(s, c.open + 0.15, c.open + 0.55), fall = ease(s, c.open + 0.5, c.open + 0.75), away = ease(s, c.open + 0.85, c.open + 1.35);
      var X0 = -0.42, x = lerp(X0, FX, go), y = 0.2 + go * 0.06 + sin(go * Math.PI) * 0.1, z = lerp(0.2, -0.1, go);
      if (out > 0) { x = lerp(FX, X0, out); y = lerp(0.26, 0.56, out); z = lerp(-0.1, 0.16, out); }
      if (away > 0) { x = lerp(X0, -0.8, away); y = lerp(0.56, 0.2, away); z = lerp(0.16, 0.1, away); }
      var turn = flip * Math.PI * (1 + away); glass.position.set(x, y, z); glass.rotation.z = turn;
      var rattle = out > 0 && out < 1 ? sin(s * 40) * 0.02 : 0; glass.rotation.z += rattle;
      door.rotation.y = lerp(1.95, 0, shut) + op * 1.95; shadows(door, shut > 0.98 && op === 0);
      var chill = shut * (1 - op); box.position.x = FX + chill * sin(s * 42) * 0.004; flake.rotation.z = (s - c.act0) * 0.9 * (shut > 0 ? 1 : 0); flake.scale.setScalar(1 + 0.08 * sin(s * 6));
      // wax rides in the glass, then drops out of the upturned glass in one piece
      var off = -0.17, wx = x - sin(glass.rotation.z) * off, wy = y + cos(glass.rotation.z) * off;
      if (fall > 0) { wx = X0; var hop = s - (c.open + 0.75); wy = lerp(0.73, 0.155, fall * fall) + (hop > 0 && hop < 0.3 ? sin(hop / 0.3 * Math.PI) * 0.07 : 0); }
      wax.position.set(wx, wy, fall > 0 ? 0.16 : z); wax.rotation.z = fall > 0 ? Math.PI : glass.rotation.z;
      var show = ease(s, c.open + 1.0, c.open + 1.4); if (show > 0) { wax.rotation.z = Math.PI * (1 + show); wax.position.y = lerp(0.155, 0.0, show) + sin(show * Math.PI) * 0.22; wax.position.x = lerp(X0, -0.34, show); wax.position.z = lerp(0.16, 0.1, show); } wax.scale.setScalar(1 + show * 0.12);
      shadows(wax, out === 0 || fall === 1);
      yes.position.set(-0.34, 0.42, 0.2); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.75, 0.4)));
    } };
  };
})();
