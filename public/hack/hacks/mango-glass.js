(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var V = K.V, lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many, drop = K.drop;

  H.hacks['mango-glass'] = function () {
    var g = new THREE.Group(), R = 0.245, GH = 0.5, A = -0.75;
    g.add(mesh(K.lathe([[0, 0], [0.2, 0], [0.225, 0.035], [R, GH]], 44), clear(0xDFF3FF, 0.3)));
    g.add(mesh(new THREE.CylinderGeometry(0.215, 0.2, 0.05, 36), clear(0xBFE6FA, 0.5), 0, 0.028, 0)); // sturdy base
    var rim = mesh(new THREE.TorusGeometry(R, 0.015, 10, 44), clear(0xFFFFFF, 0.75), 0, GH, 0); rim.rotation.x = Math.PI / 2; g.add(rim);
    var half = O.mangoHalf(), skin = half.children[0], flesh = half.children[1]; g.add(half);
    var spare = O.mango(); spare.scale.setScalar(1.05); spare.position.set(-0.66, 0, 0.22); spare.rotation.y = 0.5; g.add(spare);
    var yes = O.badge(true); g.add(yes); g.scale.setScalar(1.1);
    return { group: g, zoom: 1.1, update: function (s, c) {
      var come = ease(s, c.tip + 0.3, c.tip + 1.0), turn = ease(s, c.tip + 1.4, c.tip + 2.0), push = ease(s, c.act0, c.act1 - 0.1), off = ease(s, c.open, c.open + 0.6);
      // shown cut side to the camera -> turned so the rim sits between fruit and skin -> slides down: fruit inside, skin outside
      var ang = lerp(1.35, A, turn), dx = cos(A), dz = -sin(A), wob = push > 0 && push < 1 ? sin(s * 26) * 0.012 : 0;
      half.position.set(lerp(1.5, 0, come) , 0, 0); half.rotation.set(0, 0, 0);
      var y = lerp(GH + 0.36, 0.33, push) + wob, sit = lerp(0, 0.04, turn);
      flesh.rotation.set(0, ang, 0); flesh.position.set(dx * sit, y, dz * sit); flesh.scale.set(1, 1, 1);
      var peel = Math.max(0, push - 0.12) / 0.88, out = sit + peel * 0.17;
      skin.rotation.set(0, ang, 0); skin.position.set(dx * out, y - peel * 0.02, dz * out);
      if (off > 0) { // the empty skin drops off and lies beside the glass like a little bowl
        skin.position.set(lerp(dx * out, 0.62, off), lerp(y - 0.02, 0.2, off) + sin(off * Math.PI) * 0.15, lerp(dz * out, 0.2, off)); skin.rotation.set(0, lerp(ang, 0, off), -Math.PI / 2 * off); flesh.position.y = y + sin(off * Math.PI) * 0.05;
      }
      skin.children[1].scale.set(0.1, 0.12, 0.12).multiplyScalar(Math.max(1e-3, 1 - off * 2)); half.visible = come > 0; shadows(half, push === 1 && off === 1);
      yes.position.set(0.62, 0.42, 0.22); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win - 0.05, 0.4)));
    } };
  };
})();
