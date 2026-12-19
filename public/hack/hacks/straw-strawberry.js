(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var V = K.V, lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many, drop = K.drop;

  H.hacks['straw-strawberry'] = function () {
    var g = new THREE.Group(), S = 1.3, AXIS = 0.045 + 0.17 * S, TIPX = -0.26;
    var plate = O.plate({ color: 0xFFF6E8, rim: 0xF2705E, r: 0.4 }); g.add(plate);
    var berry = O.strawberry({ hulled: true }); berry.scale.setScalar(S); g.add(berry);
    var cap = O.leafCap(); cap.scale.setScalar(S); g.add(cap);
    var straw = new THREE.Group(), L = 0.8, i;
    for (i = 0; i < 5; i++) { var seg = mesh(new THREE.CylinderGeometry(0.048, 0.048, L / 5, 20), mat(i % 2 ? 0xFFFFFF : 0x2E9BE0, 'gloss'), 0, (i + 0.5) * L / 5 - L, 0); straw.add(seg); }
    straw.rotation.z = -Math.PI / 2; g.add(straw); // local +y points to +x; the straw's front end is at the group origin
    // a second berry, still with leaves, waiting its turn
    var next = O.strawberry(); next.scale.setScalar(0.85); next.position.set(-0.62, 0, 0.3); next.rotation.set(0, 0.6, 0.12); g.add(next);
    function badge() {
      var q = new THREE.Group(), bar = mat(0xFFFFFF), disc = mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.045, 32), mat(0x46B04A, 'gloss')); disc.rotation.x = Math.PI / 2; q.add(disc);
      [[-0.04, -0.013, 0.07, -0.8], [0.022, 0.004, 0.13, 0.75]].forEach(function (p) { var x = mesh(K.roundBox(p[2], 0.03, 0.03, 0.011), bar, p[0], p[1], 0.03); x.rotation.z = p[3]; q.add(x); });
      g.add(q); return q;
    }
    var yes = badge();
    g.scale.setScalar(1.12);
    return { group: g, zoom: 1.05, update: function (s, c) {
      function tipAt(t) { return lerp(-1.6, TIPX - 0.02, ease(t, c.tip + 0.5, c.tip + 1.4)) + ease(t, c.act0, c.act1 - 0.3) * 0.72 - ease(t, c.open, c.open + 0.5) * 1.5; }
      var push = ease(s, c.act0, c.act1 - 0.3), stand = ease(s, c.open + 0.3, c.open + 0.9);
      // straw tip: off screen left -> at the berry's point -> through the berry -> back out
      var tipX = tipAt(s);
      straw.position.set(tipX, AXIS, 0.02); straw.visible = tipX > -1.5; shadows(straw, false);
      // berry lies on its side, point to the left, then stands up showing the hole
      var wob = push > 0 && push < 1 ? sin(s * 30) * 0.03 * sin(push * Math.PI) : 0;
      berry.rotation.set(0, 0, lerp(-Math.PI / 2, 0, stand) + wob);
      berry.position.set(lerp(TIPX, 0, stand), lerp(AXIS, 0.045, stand) + sin(stand * Math.PI) * 0.12, 0); shadows(berry, true);
      // leaf cap: rides on the straw once the straw reaches the core, then flies off to the right
      var coreX = TIPX + 0.25 * S, freed = c.act0 + (c.act1 - 0.3 - c.act0) * 0.8;
      var fly = ease(s, freed, freed + 0.55), land = freed + 0.55;
      if (s < freed) { cap.position.set(TIPX + Math.max(0, tipX - coreX), AXIS, 0); cap.rotation.set(0, 0, -Math.PI / 2); }
      else {
        var x0 = TIPX + Math.max(0, tipAt(freed) - coreX);
        cap.position.set(lerp(x0, 0.6, fly), lerp(AXIS, 0.37 * S + 0.02, fly) + sin(fly * Math.PI) * 0.25 + (s > land && s < land + 0.3 ? sin((s - land) / 0.3 * Math.PI) * 0.04 : 0), lerp(0, 0.22, fly));
        cap.rotation.set(0, 0, lerp(-Math.PI / 2, -Math.PI, fly));
      }
      shadows(cap, s < freed || s > land);
      yes.position.set(0.36, 0.55, 0.3); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win - 0.05, 0.4)));
    } };
  };
})();
