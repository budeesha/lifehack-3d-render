(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, shadows = K.shadows, many = K.many;

  H.hacks['ricer-spinach'] = function () {
    var g = new THREE.Group(), i, r = K.rng(19), ND = 16;
    var bowl = O.bowl({ color: 0xF2F2F2, rim: 0x2E8B3A }); bowl.scale.setScalar(0.95); g.add(bowl);
    var juice = mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.08, 32), K.clear(0x6E9E2A, 0.9), 0, 0.1, 0); juice.castShadow = false; g.add(juice);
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
    var puck = new THREE.Group(); puck.add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.09, 24), mat(0x2D7A2F))); puck.add(mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.092, 20), mat(0x3B9440))); g.add(puck);
    var yes = O.badge(true); g.add(yes);
    var RY = 0.22, RA = 0.7;
    return { group: g, zoom: 0.95, update: function (s, c) {
      ric.position.set(0, RY, 0); ric.rotation.y = RA;
      // ricer arrives with the tip
      var come = ease(s, c.tip + 0.1, c.tip + 0.6), leave = ease(s, c.open - 0.2, c.open + 0.3);
      ric.position.y = RY + (1 - come) * 0.6 + leave * 0.5; ric.position.x = leave * -0.05;
      ric.visible = come > 0 && leave < 1; shadows(ric, false);
      // handles open, then squeeze shut
      var press = ease(s, c.act0, c.act1 - 0.3);
      top.rotation.z = lerp(0.35, 0.02, press);
      plunger.position.set(0, lerp(0.44, 0.27, press), 0);
      // heap gets flatter and loses its water
      spin.position.y = 0.14; spin.scale.set(1, Math.max(0.25, 1 - press * 0.75), 1);
      beads.visible = press < 0.6;
      spin.visible = ric.visible;
      // drips: from the basket bottom down into the bowl while pressing
      var on = s > c.act0 + 0.15 && s < c.act1;
      for (i = 0; i < ND; i++) { var q = ((s - c.act0) * 2.2 + dp[i][2]) % 1; drips.set(i, dp[i][0], RY + 0.12 - q * 0.24, dp[i][1], on ? 1 : 1e-4); }
      juice.scale.set(1, Math.max(0.02, ease(s, c.act0 + 0.3, c.act1)), 1); juice.position.y = 0.07 + 0.04 * ease(s, c.act0 + 0.3, c.act1);
      juice.visible = s > c.act0 + 0.3;
      // puck drops onto the table, right side
      var pt = c.open + 0.15; puck.visible = s > pt - 0.45;
      puck.position.set(0.42, K.drop(s, pt, 0.045, 0.5), 0.28); shadows(puck, s > pt);
      yes.position.set(0.42, 0.38, 0.32); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.4, 0.4)));
    } };
  };
})();
