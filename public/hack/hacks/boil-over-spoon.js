(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var V = K.V, lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many, drop = K.drop;

  H.hacks['boil-over-spoon'] = function () {
    var g = new THREE.Group(), red = mat(0xD4513A, 'gloss').clone(), brass = mat(0xE5A832, 'metal'), i; red.side = THREE.DoubleSide;
    g.add(mesh(K.roundBox(0.98, 0.09, 0.72, 0.04), mat(0x3B4250, 'gloss'), 0, 0.045, 0));
    var ring = mesh(new THREE.TorusGeometry(0.31, 0.025, 10, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xFF6A2A).convertSRGBToLinear() }), 0, 0.095, 0); ring.rotation.x = Math.PI / 2; ring.castShadow = false; g.add(ring);
    var knob = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 20), mat(0xFFF3DC), 0.36, 0.045, 0.375); knob.rotation.x = Math.PI / 2; g.add(knob);
    var pot = new THREE.Group(); pot.position.y = 0.11; g.add(pot);
    pot.add(mesh(K.lathe([[0, 0.01], [0.33, 0.01], [0.39, 0.06], [0.4, 0.2], [0.4, 0.42], [0.375, 0.42], [0.37, 0.2], [0.35, 0.07], [0, 0.04]], 48), red));
    var rim = mesh(new THREE.TorusGeometry(0.39, 0.022, 10, 48), mat(0xFFF3DC, 'gloss'), 0, 0.425, 0); rim.rotation.x = Math.PI / 2; pot.add(rim);
    [-1, 1].forEach(function (k) { var h = mesh(new THREE.TorusGeometry(0.075, 0.024, 10, 22), brass, k * 0.43, 0.3, 0); h.rotation.x = Math.PI / 2; pot.add(h); });
    var water = mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.02, 40), mat(0xBFE6F2, 'gloss'), 0, 0.33, 0); pot.add(water);
    var N = 130, foam = many(new THREE.SphereGeometry(1, 14, 10), mat(0xFFFBEE, 'gloss'), N), drips = many(new THREE.SphereGeometry(1, 14, 10), mat(0xFFFBEE, 'gloss'), 40); pot.add(foam, drips);
    var spoon = new THREE.Group(), wood = mat(0xE0A867, 'wood');
    var stick = mesh(new THREE.CylinderGeometry(0.028, 0.034, 1.05, 14), wood, 0.1, 0, 0); stick.rotation.z = Math.PI / 2;
    var head = ball(1, wood, -0.5, 0, 0); head.scale.set(0.17, 0.035, 0.11); spoon.add(stick, head); g.add(spoon);
    return { group: g, zoom: 1.2, update: function (s, c) {
      var level = 0.3 + 0.7 * ease(s, c.start - 0.3, c.act0 - 0.2) - 0.97 * ease(s, c.act0 + 0.1, c.act1), i;
      for (i = 0; i < N; i++) {
        var a = i * 2.39996, q = Math.sqrt((i + 0.5) / N), life = (s * (0.9 + (i % 7) * 0.13) + i * 0.37) % 1, size = (0.045 + (i % 5) * 0.011) * (0.55 + 0.45 * sin(life * Math.PI)) * (0.35 + 0.65 * level);
        foam.set(i, cos(a) * q * 0.34, 0.335 + level * (0.1 + 0.19 * (1 - q * q)) + sin(life * 6.28) * 0.012, sin(a) * q * 0.34, level < 0.06 && i % 4 ? 0 : size);
      }
      // Foam running down the outside while it boils over, wiped away as it calms
      var over = ease(level, 0.72, 1), wiped = ease(s, c.act0 + 0.1, c.act0 + 0.7);
      for (i = 0; i < 40; i++) {
        var b = (i % 8) / 8 * 6.28 + 0.3, along = Math.floor(i / 8) / 5, reach = ease(s, c.tip + 0.2 + (i % 3) * 0.3, c.act0) * (0.55 + (i % 8 % 3) * 0.2);
        drips.set(i, cos(b) * 0.415, 0.43 - along * reach * 0.36, sin(b) * 0.415, along <= reach ? (0.055 - along * 0.018) * (1 - wiped) * Math.max(over, reach > 0.1 ? 0.8 : 0) : 0);
      }
      ring.material.color.setRGB(1, 0.15 + 0.03 * sin(s * 9), 0.03).multiplyScalar(1 - 0.75 * ease(s, c.why + 1.4, c.why + 2)); // the heat goes down
      knob.rotation.y = -2 * ease(s, c.why + 1.2, c.why + 1.9);
      var inn = ease(s, c.act0 - 0.95, c.act0 - 0.35); spoon.visible = inn > 0;
      spoon.position.set((1 - inn) * 1.9, drop(s, c.act0, 0.585, 0.55), 0.06); spoon.rotation.set(0, 0.22, (1 - ease(s, c.act0 - 0.4, c.act0)) * 0.5); shadows(spoon, s > c.act0 - 0.1);
    } };
  };
})();
