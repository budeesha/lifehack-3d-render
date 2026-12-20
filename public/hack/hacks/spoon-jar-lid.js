(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var V = K.V, lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many, drop = K.drop;

  H.hacks['spoon-jar-lid'] = function () {
    var g = new THREE.Group(), jar = new THREE.Group(), i, r = K.rng(12); g.add(jar);
    // jar of red jam
    jar.add(mesh(K.lathe([[0, 0.02], [0.25, 0.02], [0.285, 0.08], [0.285, 0.44], [0, 0.45]], 40), mat(0xB0213A, 'gloss')));
    jar.add(mesh(K.lathe([[0, 0], [0.27, 0], [0.31, 0.06], [0.31, 0.47], [0.25, 0.55], [0.25, 0.6]], 44), clear(0xDFF3FF, 0.26)));
    var lid = new THREE.Group(); lid.position.y = 0.6; g.add(lid);
    lid.add(mesh(K.lathe([[0.265, 0], [0.275, 0.02], [0.275, 0.1], [0.25, 0.125], [0, 0.13]], 44), mat(0x2E8B57, 'gloss')));
    lid.add(mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.012, 32), mat(0xFFF3DC), 0, 0.132, 0));
    var spoon = new THREE.Group(), sp = O.spoon(); sp.scale.setScalar(1.8); sp.position.x = 0.36; spoon.add(sp); g.add(spoon); // pivot at the spoon tip
    var puff = many(new THREE.SphereGeometry(0.03, 10, 8), mat(0xFFFFFF), 8); g.add(puff);
    var yes = O.badge(true); g.add(yes);
    return { group: g, zoom: 1.2, update: function (s, c) {
      var stuck = ease(s, c.start + 0.3, c.start + 0.5) - ease(s, c.tip + 0.9, c.tip + 1.1);
      var sIn = ease(s, c.tip + 1.0, c.tip + 1.8), slide = ease(s, c.go - 0.3, c.act0), pry = ease(s, c.act0, c.act0 + 0.9), popT = c.act0 + 0.95, back = ease(s, popT + 0.1, popT + 0.5), sOut = ease(s, c.open - 0.6, c.open - 0.1);
      var twist = ease(s, c.act0 + 1.4, c.act1), off = ease(s, c.open, c.open + 0.45);
      jar.rotation.y = sin(s * 31) * 0.04 * stuck; lid.rotation.z = sin(s * 37) * 0.02 * stuck;
      // the spoon tip slides under the right edge of the lid, then the handle is pushed down to lever it
      var tipX = lerp(0.62, 0.29, slide) + sOut * 0.6, tipY = 0.6 + sOut * 0.25;
      spoon.position.set(tipX + (1 - sIn) * 0.9, tipY + (1 - sIn) * 0.3, 0.12);
      spoon.rotation.set(0, -0.35, -0.12 - pry * 0.42 * (1 - back) - 0.12 * back * (1 - sOut));
      spoon.visible = sIn > 0 && sOut < 1; shadows(spoon, false);
      var lift = pry * (1 - back) * 0.02 + (s > popT && s < popT + 0.25 ? sin((s - popT) / 0.25 * Math.PI) * 0.03 : 0);
      var steps = 3, u = twist * steps, turn = (Math.floor(u) + ease(u % 1, 0, 0.75)) / steps; if (twist >= 1) turn = 1;
      lid.position.set(off * 0.72, 0.6 + lift + turn * 0.04 + sin(off * Math.PI) * 0.15 - off * 0.6, off * 0.12);
      lid.rotation.set(0, -turn * 4.5, lid.rotation.z - pry * (1 - back) * 0.06 - sin(off * Math.PI) * 0.5);
      shadows(lid, off === 0 || off === 1);
      var pk = ease(s, popT, popT + 0.5);
      for (i = 0; i < 8; i++) { var a = i / 8 * 6.283; puff.set(i, cos(a) * (0.3 + pk * 0.2), 0.68 + pk * 0.1 + sin(a * 3) * 0.02, sin(a) * (0.3 + pk * 0.2), pk > 0 && pk < 1 ? (1 - pk) * 1.2 : 0); }
      puff.visible = pk > 0 && pk < 1;
      yes.position.set(-0.52, 0.45, 0.25); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.6, 0.4)));
    } };
  };
})();
