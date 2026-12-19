(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var V = K.V, lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many, drop = K.drop;

  H.hacks['cookie-bread'] = function () {
    var g = new THREE.Group(), jar = new THREE.Group(), dough = mat(0xD9964E), chip = mat(0x5A3018, 'gloss'), i, j, cookies = []; g.add(jar);
    function cookie(seed) {
      var k = new THREE.Group(), r = K.rng(seed), n; k.add(mesh(K.lathe([[0, 0], [0.15, 0], [0.175, 0.025], [0.15, 0.055], [0, 0.068]], 28), dough));
      for (n = 0; n < 8; n++) { var a = n * 2.4, q = 0.13 * Math.sqrt((n + 0.4) / 8); k.add(ball(0.02 + r() * 0.008, chip, cos(a) * q, 0.057, sin(a) * q)); }
      return k;
    }
    [[-0.14, 0.03, 0.1, 0.1], [0.15, 0.03, 0.08, -0.1], [0, 0.04, -0.15, 0], [-0.1, 0.12, -0.02, 0.3], [0.12, 0.13, -0.04, -0.25], [0.0, 0.14, 0.15, 0.35], [-0.12, 0.22, 0.06, -0.2], [0.1, 0.23, 0.08, 0.25]].forEach(function (p, n) { var k = cookie(n + 5); k.position.set(p[0], p[1], p[2]); k.rotation.set(p[3], n, p[3] * 0.7); jar.add(k); cookies.push(k); });
    jar.add(mesh(K.lathe([[0, 0], [0.34, 0], [0.4, 0.07], [0.4, 0.56], [0.36, 0.66], [0.36, 0.7]], 48), clear(0xDFF3FF, 0.26)));
    var rim = mesh(new THREE.TorusGeometry(0.362, 0.016, 10, 46), clear(0xFFFFFF, 0.6), 0, 0.7, 0); rim.rotation.x = Math.PI / 2; jar.add(rim);
    var bread = new THREE.Group(), sh = new THREE.Shape(); sh.moveTo(-0.17, -0.19); sh.lineTo(0.17, -0.19); sh.lineTo(0.17, 0.05); sh.bezierCurveTo(0.27, 0.1, 0.22, 0.23, 0.1, 0.22); sh.lineTo(-0.1, 0.22); sh.bezierCurveTo(-0.22, 0.23, -0.27, 0.1, -0.17, 0.05); sh.lineTo(-0.17, -0.19);
    var crust = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.014, bevelSegments: 3 }), crumb = new THREE.ExtrudeGeometry(sh, { depth: 0.084, bevelEnabled: false }); crumb.scale(0.86, 0.86, 1);
    bread.add(mesh(crust, mat(0xB9713A), 0, 0, -0.025), mesh(crumb, mat(0xFFEFCB), 0, 0, -0.042)); g.add(bread);
    var lid = new THREE.Group(); lid.add(mesh(K.lathe([[0.385, 0], [0.4, 0.03], [0.38, 0.08], [0.2, 0.14], [0, 0.15]], 44), mat(0x1FA6A0, 'gloss')), ball(0.065, mat(0xFFC93C, 'gloss'), 0, 0.2, 0)); g.add(lid);
    var treat = cookie(99); g.add(treat);
    return { group: g, zoom: 1.0, update: function (s, c) {
      var inn = ease(s, c.tip + 0.75, c.tip + 1.2), land = c.tip + 1.55, close = c.act0 + 0.32, off = ease(s, c.open, c.open + 0.5);
      bread.visible = inn > 0; bread.position.set((1 - inn) * 1.5, drop(s, land, 0.43, 0.75), -0.03); bread.rotation.set(-0.12, (1 - inn) * 2.5 + 0.12, 0.1); bread.scale.setScalar(1.15); shadows(bread, s > land - 0.1);
      var lin = ease(s, c.go - 0.1, c.act0);
      lid.position.set(lerp(lerp(0.95, 0, lin), 0.86, off), lerp(lin < 1 ? lerp(0, 1.1, ease(lin, 0, 0.6)) : drop(s, close, 0.7, 0.4), 0, off) + sin(off * Math.PI) * 0.6, off * 0.1); lid.rotation.z = -sin(off * Math.PI) * 0.4; shadows(lid, lin === 0 || (s > close && off === 0) || off === 1);
      // One cookie hops out, and squashes to show it is soft
      var hop = ease(s, c.open + 0.2, c.open + 0.8), sq = s > c.open + 0.8 ? Math.exp(-(s - c.open - 0.8) * 1.6) * sin((s - c.open - 0.8) * 13) : 0; treat.visible = hop > 0;
      treat.position.set(-hop * 0.62, 0.5 - hop * 0.28 + sin(hop * Math.PI) * 0.75, 0.1 + hop * 0.2); treat.rotation.set(hop * 1.25, 0, hop * 6.283); treat.scale.set(1.25 * (1 + sq * 0.22), 1.25, 1.25 * (1 - sq * 0.28)); shadows(treat, hop === 1);
    } };
  };
})();
