(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, shadows = K.shadows, many = K.many;

  H.hacks['ricer-spinach'] = function () {
    var g = new THREE.Group(), i, r = K.rng(19), ND = 16;
    var cup = O.measuringCup(); cup.scale.setScalar(1.1); cup.rotation.y = Math.PI; g.add(cup);
    var juice = mesh(new THREE.CylinderGeometry(0.16, 0.15, 0.1, 32), K.clear(0x5E8F1E, 0.92), 0, 0.06, 0); juice.castShadow = false; g.add(juice);
    // ricer rests on the bowl rim: basket over the bowl, handles to the right and a little back
    var ric = O.ricer(); g.add(ric);
    var top = ric.getObjectByName('ricer_top'), plunger = ric.getObjectByName('ricer_plunger');
    ric.add(plunger);
    // wet spinach heap in the basket: dark green lumps + water beads
    var spin = new THREE.Group(); ric.add(spin);
    var lump = new THREE.SphereGeometry(0.07, 12, 10);
    for (i = 0; i < 6; i++) { var a = i * 1.1; spin.add(mesh(lump, mat(i % 2 ? 0x1F6B25 : 0x2D8A32, 'gloss'), cos(a) * 0.05, 0.03 + (i % 3) * 0.035, sin(a) * 0.05)); }
    var beads = many(new THREE.SphereGeometry(0.018, 8, 6), K.clear(0x9EE0FF, 0.95), 8); spin.add(beads); beads.castShadow = false;
    for (i = 0; i < 8; i++) beads.set(i, cos(i * 0.8) * 0.09, 0.08 + (i % 3) * 0.03, sin(i * 0.8) * 0.09, 1);
    // green drips falling from the basket bottom
    var drips = many(new THREE.SphereGeometry(0.02, 8, 6), K.clear(0x6E9E2A, 0.95), ND), dp = []; g.add(drips); drips.castShadow = false;
    for (i = 0; i < ND; i++) dp.push([(r() - 0.5) * 0.16, (r() - 0.5) * 0.12, r()]);
    // dry spinach puck that pops out at the end
    var puck = new THREE.Group(); [[0, 0.06, 0, 0.08], [0.06, 0.05, 0.02, 0.06], [-0.05, 0.05, 0.03, 0.06], [0.01, 0.1, 0.01, 0.055]].forEach(function (p, n) { puck.add(mesh(new THREE.SphereGeometry(p[3], 12, 10), mat(n % 2 ? 0x2D7A2F : 0x236B26), p[0], p[1], p[2])); }); g.add(puck);
    var plate = O.plate(); g.add(plate);
    var yes = O.badge(true); g.add(yes);
    var RY = 0.25, RA = -1.5;
    return { group: g, zoom: 0.95, update: function (s, c) {
      ric.position.set(0, RY, 0); ric.rotation.y = RA;
      // ricer arrives with the tip
      var come = ease(s, c.tip + 0.1, c.tip + 0.6), leave = ease(s, c.open - 0.2, c.open + 0.3);
      ric.position.y = RY + (1 - come) * 0.3; ric.scale.setScalar(Math.max(1e-3, 1 - leave));
      ric.visible = come > 0 && leave < 1; shadows(ric, false);
      // handles open, then squeeze shut
      var press = ease(s, c.act0, c.act1 - 0.3);
      top.rotation.z = lerp(0.3, 0.02, press);
      plunger.position.set(0, lerp(0.56, 0.3, press), 0);
      // heap gets flatter and loses its water
      spin.position.y = 0.16; spin.scale.set(1, Math.max(0.3, 1.6 * (1 - press * 0.8)), 1);
      beads.visible = press < 0.6;
      spin.visible = ric.visible;
      // drips: from the basket bottom down into the bowl while pressing
      var on = s > c.act0 + 0.15 && s < c.act1;
      for (i = 0; i < ND; i++) { var q = ((s - c.act0) * 2.2 + dp[i][2]) % 1; drips.set(i, dp[i][0], RY + 0.12 - q * 0.24, dp[i][1], on ? 1 : 1e-4); }
      var jf = ease(s, c.act0 + 0.3, c.act1); juice.scale.set(1, Math.max(0.02, jf), 1); juice.position.y = 0.015 + 0.05 * jf;
      juice.visible = s > c.act0 + 0.3;
      // puck drops onto the table, right side
      var pt = c.open + 0.15; puck.visible = s > pt - 0.45;
      plate.position.set(0.4, 0, 0.26); plate.scale.setScalar(Math.max(1e-3, 0.55 * K.pop(s, c.open - 0.3, 0.35))); plate.visible = s > c.open - 0.3;
      puck.position.set(0.4, K.drop(s, pt, 0.02, 0.5), 0.26); shadows(puck, s > pt);
      yes.position.set(0.4, 0.4, 0.3); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.4, 0.4)));
    } };
  };
})();
