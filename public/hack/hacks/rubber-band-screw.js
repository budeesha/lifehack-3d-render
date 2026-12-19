(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var V = K.V, lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many, drop = K.drop;

  H.hacks['rubber-band-screw'] = function () {
    var g = new THREE.Group(), rig = new THREE.Group(), T = 0.24, i; rig.rotation.x = 0.5; rig.position.set(0, 0.1, 0.1); g.add(rig); // tilted toward the camera, so the screw head shows
    rig.add(mesh(K.roundBox(1.15, T, 0.5, 0.05), mat(0xE9BE7C), 0, T / 2, 0));
    var prop = mesh(K.roundBox(0.8, 0.22, 0.2, 0.04), mat(0xC98F4E), 0, 0.11, -0.12); g.add(prop);
    rig.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.01, 24), mat(0x4A2B12), 0, T + 0.002, 0)); // hole left behind
    [-0.44, 0.44].forEach(function (x) { rig.add(mesh(new THREE.SphereGeometry(0.06, 18, 10, 0, 6.3, 0, 1.5), mat(0xB9C4D0, 'metal'), x, T - 0.015, 0)); });
    var screw = O.screw(); screw.scale.setScalar(1.1); rig.add(screw);
    var band = mesh(new THREE.TorusGeometry(0.25, 0.062, 12, 48), mat(0x2F7FE0, 'gloss')), loop = new THREE.Group(); band.rotation.x = Math.PI / 2; loop.add(band); rig.add(loop);
    var pad = mesh(K.roundBox(0.5, 0.035, 0.15, 0.016), mat(0x2F7FE0, 'gloss'), 0, 0, 0); loop.add(pad); // the band pulled flat across the slot
    var driver = new THREE.Group(); rig.add(driver); // tip at its origin
    driver.add(mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.3, 16), mat(0xC5CED8, 'metal'), 0, 0.15, 0), mesh(K.lathe([[0, 0.27], [0.05, 0.27], [0.085, 0.32], [0.07, 0.38], [0.095, 0.46], [0.095, 0.56], [0.06, 0.62], [0, 0.63]], 28), mat(0xF2B21C, 'gloss')));
    for (i = 0; i < 6; i++) driver.add(mesh(K.roundBox(0.026, 0.17, 0.026, 0.01), mat(0xC2352B, 'gloss'), cos(i * 1.047) * 0.09, 0.49, sin(i * 1.047) * 0.09));
    var no = O.badge(false), yes = O.badge(true); g.add(no, yes);
    return { group: g, zoom: 1.0, update: function (s, c) {
      var TOP = T + 0.02, on = c.tip + 1.75, slip = ease(s, c.start + 0.35, c.start + 0.5) - ease(s, c.tip + 0.75, c.tip + 0.95), lift = ease(s, c.tip + 0.85, c.tip + 1.2) - ease(s, c.act0 - 0.5, c.act0 - 0.1);
      var fly = ease(s, on - 0.7, on - 0.1), flat = ease(s, on - 0.25, on), twist = ease(s, c.act0, c.act1), off = ease(s, c.open, c.open + 0.35), hop = ease(s, c.open + 0.15, c.open + 0.75);
      var rise = twist * 0.3, headY = TOP + rise, spin = twist * 13;
      // driver: skids on the worn head, lifts for the band, then turns the screw out and leaves upward
      driver.position.set(sin(s * 23) * 0.022 * slip, headY + 0.025 + lift * 0.34 + flat * (1 - lift) * 0.03 + Math.abs(sin(s * 17)) * 0.035 * slip + off * 1.2, 0); driver.rotation.set(0, slip * s * 15 + spin, sin(s * 19) * 0.05 * slip); driver.visible = off < 1; shadows(driver, false);
      loop.visible = fly > 0 && off < 1; loop.position.set((1 - fly) * 1.3, headY + 0.02 + (1 - fly) * 0.35 + (1 - flat) * 0.12 + off * 0.5, 0); loop.rotation.set(0, spin, (1 - fly) * -0.5); loop.scale.set(lerp(1, 1.12, flat) * Math.max(1e-3, 1 - off), lerp(1, 0.6, flat), lerp(1, 0.15, flat)); pad.visible = flat > 0.05; pad.scale.set(flat, 1.6, flat * 5); shadows(loop, flat === 1 && off === 0);
      // screw: buried -> climbs while turning -> hops out and stands in front
      var base = headY - 0.555; screw.position.set(lerp(0, 0.1, hop), base + sin(hop * Math.PI) * 0.22 + hop * 0.24, hop * 0.2); screw.rotation.set(-0.5 * hop, spin, hop * -0.12); screw.scale.setScalar(1.1 + hop * 0.15); shadows(screw, hop === 0 || hop === 1);
      no.position.set(0.42, 0.62, 0.25); no.scale.setScalar(Math.max(1e-3, K.pop(s, c.start + 0.9, 0.35) * (1 - ease(s, c.tip + 0.75, c.tip + 0.95)))); 
      yes.position.set(0.42, 0.62, 0.25); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win - 0.05, 0.4)));
    } };
  };
})();
