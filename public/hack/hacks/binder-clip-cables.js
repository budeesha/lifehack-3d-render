(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var V = K.V, lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many, drop = K.drop;

  H.hacks['binder-clip-cables'] = function () {
    var g = new THREE.Group(), XS = [-0.28, 0, 0.28], COL = [0xF4F4F0, 0x2F7FE0, 0xF08A24], EDGE = 0.11, TOP = 0.12;
    g.add(mesh(K.roundBox(0.84, TOP, 0.34, 0.03), mat(0xE6B47C, 'wood'), 0, TOP / 2, -0.06));
    var clips = XS.map(function (x) { var q = O.binderClip(); q.scale.setScalar(1.3); q.position.set(x, TOP - 0.06, EDGE - 0.02); g.add(q); return q; });
    // tangled resting points of each cable, and where its plug lies
    var mess = [
      [V(-0.1, TOP + 0.01, 0.06), V(0.18, 0.03, 0.22), V(-0.2, 0.03, 0.36), V(0.05, 0.03, 0.3)],
      [V(0.12, TOP + 0.01, 0.06), V(-0.25, 0.03, 0.2), V(0.15, 0.03, 0.38), V(-0.12, 0.035, 0.27)],
      [V(0.3, TOP + 0.01, 0.06), V(0.02, 0.03, 0.34), V(0.32, 0.03, 0.22), V(0.24, 0.035, 0.36)]];
    var cables = COL.map(function (c) { var m = mesh(new THREE.BufferGeometry(), mat(c, 'gloss')); g.add(m); return m; });
    var plugs = COL.map(function (c) {
      var q = new THREE.Group(); q.add(mesh(K.roundBox(0.09, 0.065, 0.13, 0.026), mat(c === 0xF4F4F0 ? 0xDADAD4 : c, 'gloss'), 0, 0, 0));
      [-1, 1].forEach(function (k) { q.add(mesh(K.roundBox(0.012, 0.012, 0.05, 0.004), mat(0xE5A832, 'metal'), k * 0.018, 0, 0.07)); }); g.add(q); return q;
    });
    var no = O.badge(false), yes = O.badge(true); g.add(no, yes); g.scale.setScalar(1.18); var up = V(0, 0, 1);
    return { group: g, zoom: 0.95, update: function (s, c) {
      var L = c.act1 - c.act0;
      clips.forEach(function (q, k) { var t = c.tip + 0.7 + k * 0.3; q.visible = s > t - 0.45; q.position.y = drop(s, t, TOP - 0.06, 0.25); shadows(q, s > t); });
      XS.forEach(function (x, k) {
        var u = ease(s, c.act0 + k * L * 0.28, c.act0 + k * L * 0.28 + L * 0.36), m = mess[k];
        var end = V(lerp(m[3].x, x, u), lerp(m[3].y, TOP + 0.15, u) + sin(u * Math.PI) * 0.22, lerp(m[3].z, EDGE + 0.02, u));
        var pts = [V(x, TOP + 0.015, -0.3), V(x, TOP + 0.015, -0.12)];
        for (var j = 0; j < 3; j++) { var n = V(x, TOP + 0.02 + (j === 2 ? 0.05 : 0), -0.04 + j * 0.06); pts.push(m[j].clone().lerp(n, u)); }
        pts.push(end);
        var curve = new THREE.CatmullRomCurve3(pts), old = cables[k].geometry;
        cables[k].geometry = new THREE.TubeGeometry(curve, 48, 0.026, 8, false); old.dispose();
        var tan = curve.getTangent(1); plugs[k].position.copy(end); plugs[k].quaternion.setFromUnitVectors(up, tan);
        shadows(cables[k], u === 0 || u === 1); shadows(plugs[k], u === 0 || u === 1);
      });
      no.position.set(0.47, 0.36, 0.25); no.scale.setScalar(Math.max(1e-3, K.pop(s, c.tip + 0.1, 0.35) * (1 - ease(s, c.tip + 1.4, c.tip + 1.7))));
      yes.position.set(0.47, 0.38, 0.25); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.4, 0.4)));
    } };
  };
})();
