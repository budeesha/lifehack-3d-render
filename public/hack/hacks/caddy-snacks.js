(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, shadows = K.shadows;

  H.hacks['caddy-snacks'] = function () {
    var g = new THREE.Group(), carry = new THREE.Group(), CZ = -0.06; g.add(carry); carry.position.z = CZ;
    var caddy = O.caddy({ color: 0x2FA7A0 }); carry.add(caddy);
    function pack(c) { var q = new THREE.Group(); q.add(mesh(K.roundBox(0.12, 0.2, 0.06, 0.03), mat(c, 'gloss'), 0, 0.1, 0)); q.add(mesh(K.roundBox(0.125, 0.03, 0.065, 0.012), mat(0xFFFFFF, 'gloss'), 0, 0.19, 0)); return q; }
    // [object, loose x, loose z, loose turn, slot x, slot z]
    var items = [
      [O.juiceBox({ color: 0xE8462E }), -0.5, 0.26, 0.4, -0.21, 0.04],
      [O.juiceBox({ color: 0x8E4FD0 }), -0.22, 0.32, -0.7, -0.08, -0.05],
      [pack(0xF2B705), 0.2, 0.3, 0.9, 0.09, 0.02],
      [pack(0x3E9BD6), 0.48, 0.24, -0.3, 0.21, -0.03]
    ];
    items.forEach(function (it) { carry.add(it[0]); });
    var no = O.badge(false), yes = O.badge(true); g.add(no); g.add(yes);
    return { group: g, zoom: 0.95, update: function (s, c) {
      var L = c.act1 - c.act0, turn0 = c.act0 + L * 0.62;
      var cin = K.pop(s, c.go - 0.3, 0.45); caddy.scale.setScalar(Math.max(1e-3, cin)); caddy.visible = s > c.go - 0.3;
      // car turn: the whole caddy rocks, the loaded snacks ride along upright
      var rock = ease(s, turn0, turn0 + 0.15) * (1 - ease(s, c.act1 - 0.15, c.act1));
      carry.rotation.z = sin((s - turn0) * 11) * 0.16 * rock; carry.position.x = sin((s - turn0) * 11) * 0.05 * rock;
      items.forEach(function (it, k) {
        var o = it[0], t0 = c.act0 + 0.1 + k * L * 0.14, u = ease(s, t0, t0 + 0.4), loose = 1 - u;
        // before: lying on their sides and rolling about
        var wob = s < c.act0 ? sin(s * 5 + k * 1.7) * 0.03 : 0;
        o.position.set(lerp(it[1] + wob, it[4], u), lerp(0.065, 0.045, u) + sin(u * Math.PI) * 0.35, lerp(it[2] - CZ, it[5], u));
        o.rotation.set(0, lerp(it[3], 0, u), lerp(Math.PI / 2 * (k % 2 ? -1 : 1), 0, u) + wob * 2);
        shadows(o, u === 0 || u === 1);
      });
      no.position.set(-0.5, 0.42, 0.25); no.scale.setScalar(Math.max(1e-3, K.pop(s, c.tip + 1.0, 0.35) * (1 - ease(s, c.go - 0.2, c.go + 0.1))));
      yes.position.set(0.5, 0.48, 0.25); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.45, 0.4)));
    } };
  };
})();
