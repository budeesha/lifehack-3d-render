(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var V = K.V, lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many, drop = K.drop;

  H.hacks['jar-rubber-band'] = function () {
    var g = new THREE.Group(), jar = new THREE.Group(), i; g.add(jar);
    jar.add(mesh(K.lathe([[0, 0.02], [0.27, 0.02], [0.31, 0.08], [0.31, 0.46], [0, 0.48]], 40), clear(0xB9D36A, 0.28)));
    var r = K.rng(31);
    for (i = 0; i < 11; i++) { var p = mesh(K.lathe([[0, 0], [0.05, 0.02], [0.062, 0.14], [0.05, 0.28], [0, 0.3]], 14), mat(i % 2 ? 0x6E9A2B : 0x86B03A, 'gloss')), a = i * 2.4, q = 0.22 * Math.sqrt((i + 0.4) / 11); p.position.set(cos(a) * q, 0.06 + r() * 0.06, sin(a) * q); p.rotation.set((r() - 0.5) * 0.3, r() * 6, (r() - 0.5) * 0.3); jar.add(p); }
    jar.add(mesh(K.lathe([[0, 0], [0.29, 0], [0.335, 0.06], [0.335, 0.5], [0.27, 0.6], [0.27, 0.68]], 44), clear(0xDFF3FF, 0.26)));
    var tag = mesh(new THREE.CylinderGeometry(0.341, 0.341, 0.2, 30, 1, true, -0.65, 1.3), (function () { var m = mat(0xFFF3DC).clone(); m.side = THREE.DoubleSide; return m; })(), 0, 0.26, 0); jar.add(tag);
    var pic = ball(1, mat(0x6E9A2B), 0, 0.26, 0.345); pic.scale.set(0.05, 0.075, 0.012); pic.rotation.z = 0.5; jar.add(pic);
    var lid = new THREE.Group(); g.add(lid);
    lid.add(mesh(K.lathe([[0.285, 0], [0.295, 0.02], [0.295, 0.11], [0.27, 0.135], [0, 0.14]], 44), mat(0xE5A832, 'metal')));
    for (i = 0; i < 24; i++) { var b = i / 24 * 6.283; lid.add(mesh(K.roundBox(0.022, 0.09, 0.022, 0.009), mat(0xC98B1F, 'metal'), cos(b) * 0.297, 0.06, sin(b) * 0.297)); }
    var mark = mesh(K.roundBox(0.34, 0.02, 0.07, 0.01), mat(0xFFF3DC), 0, 0.145, 0); lid.add(mark);
    var band = new THREE.Group(), rubber = mat(0x2F7FE0, 'gloss'); g.add(band);
    [-0.028, 0, 0.028].forEach(function (y, k) { var t = mesh(new THREE.TorusGeometry(0.312 + k * 0.003, 0.02, 10, 50), rubber, 0, y, 0); t.rotation.x = Math.PI / 2 + (k - 1) * 0.03; band.add(t); });
    var dot = ball(0.03, mat(0xFFF3DC), 0, 0, 0.33); band.add(dot);
    return { group: g, zoom: 1.3, update: function (s, c) {
      var on = c.tip + 1.7, fly = ease(s, on - 0.95, on - 0.2), snap = ease(s, on - 0.12, on), twist = ease(s, c.act0, c.act1), off = ease(s, c.open, c.open + 0.45), wob = (ease(s, c.act0, c.act0 + 0.2) - ease(s, c.act1 - 0.2, c.act1));
      var stuck = (ease(s, c.start + 0.3, c.start + 0.5) - ease(s, c.tip + 0.8, c.tip + 1)); // it will not budge at first
      jar.rotation.y = sin(s * 33) * 0.03 * stuck + sin(s * 20) * 0.04 * wob; g.rotation.z = sin(s * 37) * 0.025 * (stuck + wob);
      var steps = 4, u = twist * steps, turn = (Math.floor(u) + ease(u % 1, 0, 0.75)) / steps; if (twist >= 1) turn = 1;
      lid.position.set(off * 0.74, 0.62 + turn * 0.05 + sin(off * Math.PI) * 0.14 - off * 0.665, off * 0.12); lid.rotation.set(0, -turn * 5.2 + jar.rotation.y, -sin(off * Math.PI) * 0.6);
      band.visible = fly > 0; band.scale.setScalar(1 + (1 - snap) * 0.45 + (s > on && s < on + 0.25 ? sin((s - on) / 0.25 * Math.PI) * 0.06 : 0));
      if (snap < 1) { band.position.set((1 - fly) * -1.6, 0.68 + (1 - fly) * 0.6 + (1 - snap) * 0.25, 0); band.rotation.set((1 - fly) * 1.2, 0, 0); }
      else { band.position.copy(lid.position); band.rotation.copy(lid.rotation); band.position.y += 0.06; }
      shadows(band, snap >= 1); shadows(lid, off === 0 || off === 1);
    } };
  };
})();
