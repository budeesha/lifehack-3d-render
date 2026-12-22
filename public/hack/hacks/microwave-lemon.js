(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many;

  H.hacks['microwave-lemon'] = function () {
    var g = new THREE.Group(), MX = 0.2, MZ = -0.14, CX = MX - 0.075, CZ = MZ - 0.02, BX = -0.5, BZ = 0.24, i;
    var mw = O.microwave(); mw.position.set(MX, 0, MZ); g.add(mw);
    var door = mw.getObjectByName('door'), glow = mw.getObjectByName('glow').material, warm = new THREE.Color(0xFFC83A).convertSRGBToLinear();
    var bowl = O.bowl({ color: 0x2F8FE0, rim: 0xFFF3DC }); bowl.scale.setScalar(0.62); bowl.position.set(BX, 0, BZ); g.add(bowl);
    var juiceM = clear(0xF5B800, 0.95), juice = mesh(new THREE.CylinderGeometry(1, 1, 0.02, 36), juiceM, BX, 0.05, BZ); g.add(juice);
    var lemon = new THREE.Group(), lem = O.lemon({ centred: true }); lemon.add(lem); g.add(lemon);
    var drops = many(new THREE.SphereGeometry(0.024, 10, 8), mat(0xFFD21F, 'gloss'), 10); g.add(drops);
    var heat = many(new THREE.TorusGeometry(0.05, 0.01, 6, 20), mat(0xFF8A2A, 'gloss'), 4); g.add(heat);
    var yes = O.badge(true); g.add(yes);
    // inner radius of the scaled bowl at height y
    function rAt(y) { var p = [[0.04, 0.07], [0.08, 0.15], [0.155, 0.198], [0.2, 0.214]], k; if (y <= p[0][0]) return p[0][1]; for (k = 1; k < p.length; k++) if (y <= p[k][0]) return lerp(p[k - 1][1], p[k][1], (y - p[k - 1][0]) / (p[k][0] - p[k - 1][0])); return 0.214; }
    return { group: g, zoom: 0.8, update: function (s, c) {
      var shut = ease(s, c.act0, c.act0 + 0.35), op = ease(s, c.act1 - 0.6, c.act1 - 0.25), on = ease(s, c.act0 + 0.35, c.act0 + 0.5) * (1 - ease(s, c.act1 - 0.7, c.act1 - 0.6));
      door.rotation.y = -1.9 * (1 - shut) - 1.9 * op * (1 - ease(s, c.open + 0.1, c.open + 0.5)); shadows(door, false);
      glow.emissive.copy(warm).multiplyScalar(on * 0.9);
      // lemon: waits in front, hops onto the turntable, spins while heating, then flies over the bowl and gets squeezed
      var hopIn = ease(s, c.tip + 0.8, c.tip + 1.5), out = ease(s, c.act1 - 0.3, c.open + 0.25), sq = ease(s, c.open + 0.25, c.open + 0.9);
      var spin = 2.6 * Math.max(0, Math.min(s, c.act1 - 0.6) - (c.act0 + 0.35));
      var x = lerp(CX, CX, hopIn), y = lerp(0.11, 0.17, hopIn) + sin(hopIn * Math.PI) * 0.3, z = lerp(0.42, CZ, hopIn);
      if (out > 0) { x = lerp(CX, BX, out); y = lerp(0.17, 0.45, out) + sin(out * Math.PI) * 0.25; z = lerp(CZ, BZ, out); }
      lemon.position.set(x, y, z); lemon.rotation.set(0, spin, out * 0.3 * sin(out * Math.PI));
      var k = 0.55, puff = on * 0.04 * sin(s * 9);
      lemon.scale.set(k * (1 + puff - sq * 0.08), k * (1 + puff - sq * 0.38), k * (1 + puff + sq * 0.22));
      shadows(lemon, hopIn === 0 || (hopIn === 1 && out === 0));
      for (i = 0; i < 4; i++) { var ph = (s * 0.9 + i / 4) % 1; heat.set(i, CX + sin(i * 2.3) * 0.08, 0.3 + ph * 0.12, CZ + 0.05, Math.max(1e-4, on * sin(ph * Math.PI) * 1.2)); }
      heat.rotation.set(0, 0, 0); shadows(heat, false);
      // juice streams down and the level rises high in the bowl
      var flow = ease(s, c.open + 0.35, c.open + 0.5) * (1 - ease(s, c.why + 0.2, c.why + 0.5)), lvl = 0.05 + 0.13 * ease(s, c.open + 0.4, c.win + 1.4);
      for (i = 0; i < 10; i++) { var f = (s * 2.4 + i / 10) % 1; drops.set(i, BX + sin(i * 1.7) * 0.05, lerp(0.36, lvl, f), BZ + cos(i * 1.7) * 0.04, Math.max(1e-4, flow)); }
      shadows(drops, false);
      var r = rAt(lvl); juice.position.y = lvl; juice.scale.set(r, 1, r); juice.visible = s > c.open + 0.35;
      yes.position.set(-0.13, 0.42, 0.38); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.5, 0.4)));
    } };
  };
})();
