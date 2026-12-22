(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, shadows = K.shadows, many = K.many;

  H.hacks['microwave-banana'] = function () {
    var g = new THREE.Group(), MX = -0.2, MZ = -0.14, CX = MX - 0.075, CZ = MZ - 0.02, PX = 0.42, PZ = 0.24, i;
    var mw = O.microwave({ color: 0xFFF1E0, dial: 0x2F8FE0 }); mw.position.set(MX, 0, MZ); g.add(mw);
    var door = mw.getObjectByName('door'), glow = mw.getObjectByName('glow').material, warm = new THREE.Color(0xFFC83A).convertSRGBToLinear();
    var plate = O.plate({ r: 0.3, rim: 0xE0483C }); plate.position.set(PX, 0, PZ); g.add(plate);
    var banana = new THREE.Group(), b = O.banana(); b.position.y = -0.06; banana.add(b); g.add(banana);
    var peel = b.getObjectByName('peel').material, green = new THREE.Color(0x4E9A1E).convertSRGBToLinear(), brown = new THREE.Color(0x5A3A1A).convertSRGBToLinear();
    var spoon = O.spoon(); g.add(spoon);
    var mash = many(new THREE.SphereGeometry(0.05, 12, 10), mat(0xF6E7A8), 7), mp = []; g.add(mash);
    for (i = 0; i < 7; i++) mp.push([(i - 3) * 0.06, sin(i * 2.1) * 0.05]);
    var heat = many(new THREE.TorusGeometry(0.05, 0.01, 6, 20), mat(0xFF8A2A, 'gloss'), 4); g.add(heat);
    var yes = O.badge(true); g.add(yes);
    return { group: g, zoom: 0.8, update: function (s, c) {
      var shut = ease(s, c.act0, c.act0 + 0.35), op = ease(s, c.act1 - 0.6, c.act1 - 0.25), on = ease(s, c.act0 + 0.35, c.act0 + 0.5) * (1 - ease(s, c.act1 - 0.7, c.act1 - 0.6));
      door.rotation.y = -1.9 * (1 - shut) - 1.9 * op * (1 - ease(s, c.open + 0.1, c.open + 0.5)); shadows(door, false);
      glow.emissive.copy(warm).multiplyScalar(on * 0.9);
      var hopIn = ease(s, c.tip + 0.8, c.tip + 1.5), out = ease(s, c.act1 - 0.3, c.open + 0.25);
      var spin = 2.4 * Math.max(0, Math.min(s, c.act1 - 0.6) - (c.act0 + 0.35));
      var x = lerp(CX, CX, hopIn), y = lerp(0.045, 0.125, hopIn) + sin(hopIn * Math.PI) * 0.3, z = lerp(0.45, CZ, hopIn);
      if (out > 0) { x = lerp(CX, PX, out); y = lerp(0.125, 0.105, out) + sin(out * Math.PI) * 0.3; z = lerp(CZ, PZ, out); }
      var press = ease(s, c.open + 0.3, c.open + 0.75), flat = ease(s, c.open + 0.6, c.open + 0.85);
      banana.position.set(x, y - flat * 0.03, z); banana.rotation.set(0, out > 0 ? spin * (1 - out) : spin, 0);
      banana.scale.set(0.62 * (1 + flat * 0.12), 0.62 * (1 - flat * 0.55), 0.62 * (1 + flat * 0.5));
      peel.color.copy(green).lerp(brown, ease(s, c.act0 + 0.5, c.act1 - 0.7));
      shadows(banana, hopIn === 0 || (hopIn === 1 && out === 0) || out === 1);
      // spoon presses down and the soft banana squashes into mash
      var sIn = ease(s, c.open + 0.15, c.open + 0.45), sOut = ease(s, c.win + 0.6, c.win + 1.0);
      spoon.visible = sIn > 0 && sOut < 1;
      spoon.position.set(PX + 0.15 + sOut * 0.5, lerp(0.75, 0.2, sIn) - press * 0.04 + sOut * 0.3, PZ + 0.02); spoon.rotation.set(0, 0, 0.5 - press * 0.3); spoon.scale.setScalar(1.1); shadows(spoon, false);
      for (i = 0; i < 7; i++) mash.set(i, PX + mp[i][0], 0.06, PZ + mp[i][1], Math.max(1e-4, flat * (0.8 + 0.3 * sin(i * 3.1))));
      for (i = 0; i < 4; i++) { var ph = (s * 0.9 + i / 4) % 1; heat.set(i, CX + sin(i * 2.3) * 0.08, 0.3 + ph * 0.12, CZ + 0.05, Math.max(1e-4, on * sin(ph * Math.PI) * 1.2)); }
      shadows(heat, false);
      yes.position.set(0.12, 0.45, 0.38); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.5, 0.4)));
    } };
  };
})();
