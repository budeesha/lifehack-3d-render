(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, shadows = K.shadows, many = K.many;

  H.hacks['egg-spoon-peel'] = function () {
    var g = new THREE.Group(), S = 1.7, i;
    var prof = [[0.001, 0], [0.07, 0.01], [0.1, 0.08], [0.095, 0.16], [0.06, 0.235], [0.001, 0.265]];
    var pts = new THREE.CatmullRomCurve3(prof.map(function (p) { return new THREE.Vector3(p[0], p[1], 0); }), false, 'catmullrom', 0.25).getPoints(36).map(function (v) { return new THREE.Vector2(Math.max(0.001, v.x), v.y); });
    var white = mesh(new THREE.LatheGeometry(pts, 36), mat(0xFFFCF2, 'gloss')); white.scale.setScalar(S * 0.96); white.position.y = 0.005; g.add(white);
    var shellM = mat(0xC98A4E, 'gloss').clone(); shellM.side = THREE.DoubleSide;
    function half(a0) { var q = new THREE.Group(), m = mesh(new THREE.LatheGeometry(pts, 20, a0, Math.PI), shellM); m.scale.setScalar(S); q.add(m); return q; }
    var right = half(0), left = half(Math.PI); g.add(right); g.add(left);
    // crack marks at the top end
    var crack = many(new THREE.SphereGeometry(0.012, 8, 6), mat(0x4A2E18), 9); right.add(crack);
    for (i = 0; i < 9; i++) { var a = i * 0.7, rr = 0.05 + (i % 3) * 0.012; crack.set(i, sin(a) * rr * 0.6 + 0.02, 0.43 - (i % 3) * 0.015, cos(a) * rr, 1); }
    var pivot = new THREE.Group(); g.add(pivot);
    var spoon = O.spoon(); spoon.scale.setScalar(1.15); pivot.add(spoon);
    var yes = O.badge(true); g.add(yes);
    return { group: g, zoom: 1.0, update: function (s, c) {
      var cr = K.pop(s, c.tip + 0.9, 0.3); crack.scale.setScalar(Math.max(1e-4, cr));
      // tap: the egg knocks down once at the tip
      var tap = s > c.tip + 0.6 && s < c.tip + 1.0 ? sin((s - c.tip - 0.6) / 0.4 * Math.PI) * 0.06 : 0;
      g.children[0].position.y = 0.005 + tap; right.position.y = tap; left.position.y = tap;
      // spoon slides in at the side and goes all the way round under the shell
      var sIn = ease(s, c.go - 0.2, c.act0 + 0.2), turn = ease(s, c.act0 + 0.2, c.act1 - 0.2), sOut = ease(s, c.act1 - 0.2, c.open + 0.2);
      pivot.rotation.y = turn * Math.PI * 2;
      spoon.position.set(lerp(0.8, 0.31, sIn) + sOut * 0.5, lerp(0.2, 0.32, sIn) + sOut * 0.1, 0.02); spoon.rotation.set(0, 0, 1.05);
      spoon.visible = sIn > 0 && sOut < 1; shadows(spoon, false);
      // the shell comes off in two big pieces
      var rOff = ease(s, c.act0 + 1.0, c.act0 + 1.5), lOff = ease(s, c.act1 - 0.35, c.open + 0.2);
      right.position.set(rOff * 0.42, tap + sin(rOff * Math.PI) * 0.3 - rOff * 0.04, rOff * 0.12); right.rotation.set(0, 0, -rOff * 1.35);
      left.position.set(-lOff * 0.42, tap + sin(lOff * Math.PI) * 0.3 - lOff * 0.04, lOff * 0.12); left.rotation.set(0, 0, lOff * 1.35);
      shadows(right, rOff === 0 || rOff === 1); shadows(left, lOff === 0 || lOff === 1);
      var shine = K.pop(s, c.open + 0.1, 0.5); white.scale.set(S * 0.96 * (0.95 + 0.05 * shine), S * 0.96, S * 0.96 * (0.95 + 0.05 * shine));
      yes.position.set(0.3, 0.55, 0.25); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.5, 0.4)));
    } };
  };
})();
