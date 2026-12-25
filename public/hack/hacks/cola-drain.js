(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many;

  H.hacks['cola-drain'] = function () {
    var g = new THREE.Group(), steel = mat(0xB9C4CF, 'metal'), chrome = mat(0xC3CDD8, 'metal'), i;
    var B0 = 0.04, B1 = 0.27, R0 = 0.17, R1 = 0.34; // inner floor height, rim height, floor radius, rim radius
    function rAt(y) { return R0 + (R1 - R0) * K.clamp01((y - B0) / (B1 - B0)) - 0.012; }
    // toy sink basin on a chunky counter block
    g.add(mesh(K.roundBox(0.98, 0.06, 0.62, 0.03), mat(0x3F5C7A, 'gloss'), 0, 0.03, -0.02));
    var basin = new THREE.Group(); basin.position.y = 0.06; g.add(basin);
    var bm = steel.clone(); bm.side = THREE.DoubleSide;
    basin.add(mesh(K.lathe([[0, 0.0], [R0 + 0.03, 0.0], [R1 + 0.03, B1 - 0.02], [R1 + 0.02, B1], [R1 - 0.01, B1], [R0, B0], [0, B0]], 48), bm));
    var rim = mesh(new THREE.TorusGeometry(R1 + 0.01, 0.026, 10, 48), mat(0xE9EEF2, 'gloss'), 0, B1 + 0.06, 0); rim.rotation.x = Math.PI / 2; g.add(rim);
    var drain = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.012, 28), mat(0x2A3038, 'gloss'), 0, B0 + 0.066, 0); g.add(drain);
    var dring = mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 28), chrome, 0, B0 + 0.07, 0); dring.rotation.x = Math.PI / 2; g.add(dring);
    // faucet behind the basin, spout over the middle
    g.add(mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.05, 20), chrome, 0, 0.085, -0.42));
    g.add(mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.44, 16), chrome, 0, 0.3, -0.42));
    var arm = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 16), chrome, 0, 0.52, -0.28); arm.rotation.x = Math.PI / 2; g.add(arm);
    g.add(ball(0.04, chrome, 0, 0.52, -0.42)); g.add(mesh(new THREE.CylinderGeometry(0.036, 0.03, 0.06, 16), chrome, 0, 0.5, -0.13));
    var knob = mesh(K.roundBox(0.12, 0.035, 0.05, 0.015), mat(0xE0483C, 'gloss'), 0, 0.55, -0.42); g.add(knob);
    var tap = mesh(new THREE.CylinderGeometry(0.022, 0.022, 1, 12), clear(0x8FD3F5, 0.85), 0, 0, -0.13); tap.castShadow = false; g.add(tap);
    // standing water, a flat disc that follows the basin wall
    var wm = mat(0x7C8C8A, 'gloss').clone(), water = mesh(new THREE.CylinderGeometry(1, 1, 0.02, 40), wm, 0, 0, 0); water.castShadow = false; g.add(water);
    var gunk = many(new THREE.SphereGeometry(1, 10, 8), mat(0x5B6B4A), 12); gunk.castShadow = false; g.add(gunk);
    var swirl = many(new THREE.SphereGeometry(1, 10, 8), mat(0xFFFFFF, 'gloss'), 10); swirl.castShadow = false; g.add(swirl);
    // red cola can, no label
    var can = new THREE.Group(), canBody = new THREE.Group(); canBody.position.y = -0.12; can.add(canBody); g.add(can);
    canBody.add(mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.22, 28), mat(0xC8202A, 'gloss'), 0, 0.12, 0));
    canBody.add(mesh(new THREE.CylinderGeometry(0.062, 0.07, 0.025, 28), mat(0xD4DAE0, 'metal'), 0, 0.243, 0));
    canBody.add(mesh(new THREE.CylinderGeometry(0.07, 0.062, 0.02, 28), mat(0xD4DAE0, 'metal'), 0, 0.0, 0));
    canBody.add(mesh(K.roundBox(0.14, 0.035, 0.01, 0.01), mat(0xFFFFFF), 0, 0.15, 0.074));
    var sm = mat(0x5A2A12, 'gloss'), stream = mesh(new THREE.CylinderGeometry(0.024, 0.03, 1, 12), sm, 0, 0, 0); stream.castShadow = false; g.add(stream);
    var fizz = many(new THREE.SphereGeometry(1, 10, 8), mat(0xE9C9A0, 'gloss'), 14); fizz.castShadow = false; g.add(fizz);
    var no = O.badge(false), yes = O.badge(true); g.add(no, yes);
    var grey = new THREE.Color(0x7C8C8A), brown = new THREE.Color(0x5E3418), clean = new THREE.Color(0x8FD3F5), tmp = new THREE.Color();
    return { group: g, zoom: 1.0, update: function (s, c) {
      var L = c.act1 - c.act0;
      var inn = ease(s, c.tip + 0.2, c.tip + 0.8), tilt = ease(s, c.tip + 0.8, c.tip + 1.15), pourEnd = Math.min(c.go, c.tip + 2.5), back = ease(s, pourEnd - 0.1, pourEnd + 0.3), away = ease(s, pourEnd + 0.3, pourEnd + 0.8);
      var pouring = s > c.tip + 1.1 && s < pourEnd;
      can.visible = s > c.tip && away < 1;
      can.position.set(lerp(0.62, 0.2, inn) + away * 0.5, lerp(0.12, 0.6, inn) - away * 0.45 + sin(inn * Math.PI) * 0.06, lerp(0.22, 0.08, inn));
      can.rotation.z = (tilt * (1 - back)) * 2.1; shadows(can, false);
      var mouth = { x: can.position.x - sin(can.rotation.z) * 0.13, y: can.position.y + cos(can.rotation.z) * 0.13 };
      // levels: stuck high, a bit more with cola, then drains during the action
      var add = ease(s, c.tip + 1.1, pourEnd), drainU = ease(s, c.act0 + 0.4 * L, c.act1 + 0.1), lvl = lerp(0.2 + 0.025 * add, B0 + 0.005, drainU);
      var ly = 0.06 + lvl; water.position.set(0, ly, 0); var rr = rAt(lvl); water.scale.set(rr, 1, rr); water.visible = drainU < 0.995;
      tmp.copy(grey).lerp(brown, add * 0.75).lerp(clean, drainU * 0.8); wm.color.copy(tmp).convertSRGBToLinear();
      stream.visible = pouring; if (pouring) { var top = mouth.y - 0.01, len = Math.max(0.02, top - ly); stream.position.set(mouth.x - 0.02, ly + len / 2, can.position.z); stream.scale.set(1, len, 1); }
      for (i = 0; i < 14; i++) { var life = (s * 1.4 + i * 0.37) % 1, a = i * 2.4; fizz.set(i, mouth.x - 0.02 + cos(a) * 0.05 * life * 2, ly + 0.012 + sin(life * Math.PI) * 0.04, can.position.z + sin(a) * 0.05 * life * 2, pouring || (s > c.tip + 1.1 && s < pourEnd + 0.5) ? 0.016 * (1 - life) + 0.004 : 0); }
      for (i = 0; i < 12; i++) { var ga = i * 2.39996, gq = Math.sqrt((i + 0.5) / 12) * 0.8, gr = rr * gq; gunk.set(i, cos(ga + drainU * 6) * gr * (1 - drainU), ly + 0.01, sin(ga + drainU * 6) * gr * (1 - drainU), (0.028 + (i % 3) * 0.008) * (1 - ease(s, c.act0 + 0.3 * L, c.act0 + 0.75 * L))); }
      var flow = drainU > 0 && drainU < 1;
      for (i = 0; i < 10; i++) { var sa = i * 0.63 + s * 7, sr = 0.04 + (i % 5) * 0.035 * (1 - drainU * 0.6); swirl.set(i, cos(sa) * sr, ly + 0.012, sin(sa) * sr, flow ? 0.014 : 0); }
      var tapOn = ease(s, c.act0 + 0.38 * L, c.act0 + 0.45 * L) * (1 - ease(s, c.open - 0.1, c.open + 0.1));
      tap.visible = tapOn > 0.02; var tl = Math.max(0.02, 0.47 - ly); tap.position.y = ly + tl / 2; tap.scale.set(tapOn, tl, tapOn);
      knob.rotation.y = tapOn * 0.9;
      no.position.set(0.5, 0.46, 0.2); no.scale.setScalar(Math.max(1e-3, K.pop(s, c.start + 0.2, 0.35) * (1 - ease(s, c.tip + 0.6, c.tip + 0.9))));
      yes.position.set(0.5, 0.46, 0.2); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.3, 0.4)));
    } };
  };
})();
