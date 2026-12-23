(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, shadows = K.shadows, clear = K.clear, many = K.many;

  function sock(hex) {
    var q = new THREE.Group(), m = mat(hex, 'gloss');
    q.add(mesh(K.roundBox(0.1, 0.24, 0.06, 0.03), m, 0, 0.17, 0));
    q.add(mesh(K.roundBox(0.19, 0.09, 0.06, 0.04), m, 0.045, 0.045, 0));
    q.add(mesh(K.roundBox(0.112, 0.05, 0.07, 0.02), mat(0xFFFFFF), 0, 0.27, 0));
    q.add(mesh(K.roundBox(0.06, 0.08, 0.065, 0.025), mat(0xFFFFFF), 0.1, 0.045, 0));
    return q;
  }

  H.hacks['sock-mesh-bag'] = function () {
    var g = new THREE.Group(), i, BZ = -0.12;
    var cols = [0xD62839, 0x1E6FC4, 0xF2B705];
    var socks = [], home = [];
    for (i = 0; i < 6; i++) { var sk = sock(cols[i >> 1]); socks.push(sk); g.add(sk); }
    // mesh laundry bag: soft see-through sack with ribs and a zip along the top
    var bag = new THREE.Group(); bag.position.set(0, 0, BZ); g.add(bag);
    var inner = new THREE.Group(); inner.position.y = 0.26; bag.add(inner);
    var sack = mesh(new THREE.SphereGeometry(1, 30, 20), clear(0xF4F8FF, 0.3)); sack.scale.set(0.3, 0.25, 0.2); inner.add(sack);
    var rib = mat(0xE8EEF5, 'gloss');
    [-0.15, -0.05, 0.05, 0.15].forEach(function (y) { var rr = Math.sqrt(1 - Math.pow(y / 0.25, 2)); var t = mesh(new THREE.TorusGeometry(1, 0.012 / 0.25, 6, 30), rib, 0, y, 0); t.rotation.x = Math.PI / 2; t.scale.set(0.3 * rr, 0.2 * rr, 0.25); inner.add(t); });
    var zip = mesh(K.roundBox(0.36, 0.045, 0.06, 0.02), mat(0x23B5A6, 'gloss'), 0, 0.24, 0); inner.add(zip);
    var pull = mesh(K.roundBox(0.05, 0.08, 0.03, 0.012), mat(0x23B5A6, 'gloss'), 0, 0.2, 0.04); inner.add(pull);
    var foam = many(new THREE.SphereGeometry(0.05, 12, 10), mat(0xFFFFFF, 'gloss'), 12); g.add(foam); foam.castShadow = false;
    var yes = O.badge(true); g.add(yes);
    var tmp = new THREE.Vector3();
    return { group: g, zoom: 0.95, update: function (s, c) {
      var bagIn = K.pop(s, c.tip + 0.2, 0.4), bagOut = ease(s, c.act1 - 0.1, c.open);
      bag.visible = s > c.tip + 0.2 && bagOut < 1; bag.scale.setScalar(Math.max(1e-3, bagIn * (1 - bagOut)));
      var tumble = ease(s, c.act0, c.act1 - 0.2);
      inner.rotation.set(0, 0, tumble * Math.PI * 4); inner.position.set(sin(tumble * Math.PI * 4) * 0.05, 0.26 + sin(tumble * Math.PI) * 0.08, 0);
      shadows(bag, tumble === 0);
      var zp = ease(s, c.go + 0.1, c.go + 0.5); pull.position.x = lerp(-0.15, 0.15, zp);
      for (i = 0; i < 6; i++) {
        var sk = socks[i], pair = i >> 1, side = i & 1;
        // start: scattered in a jumble across the front; end: neat pairs side by side
        var sx = [-0.5, 0.38, -0.12, 0.52, 0.18, -0.34][i], sz = 0.3 + (i % 3) * 0.04;
        var ex = (pair - 1) * 0.36 + side * 0.07 - 0.05, ez = 0.28 - side * 0.05;
        var t = c.tip + 0.9 + i * 0.2, hop = ease(s, t - 0.35, t), back = ease(s, c.open - 0.2 + pair * 0.2, c.open + 0.25 + pair * 0.2);
        if (back > 0) {
          sk.position.set(ex * back, lerp(0.26, 0, back) + sin(back * Math.PI) * 0.25, lerp(BZ, ez, back)); sk.scale.setScalar(lerp(0.5, 0.85, back)); sk.rotation.set(0, 0, 0);
          shadows(sk, back >= 1); g.add(sk);
        } else if (hop > 0) {
          // into the bag: rides along with the tumbling sack
          tmp.set((side ? 0.06 : -0.06) + (pair - 1) * 0.07, -0.08 + pair * 0.02, 0.0);
          var inside = hop >= 1;
          if (inside) { if (sk.parent !== inner) inner.add(sk); sk.position.copy(tmp); sk.rotation.set(0, 0, (i - 2.5) * 0.4); sk.scale.setScalar(0.5); }
          else { if (sk.parent !== g) g.add(sk); sk.position.set(lerp(sx, tmp.x, hop), lerp(0, 0.18, hop) + sin(hop * Math.PI) * 0.35, lerp(sz, BZ, hop)); sk.scale.setScalar(lerp(0.85, 0.5, hop)); sk.rotation.set(0, 0, hop * 2); }
          shadows(sk, false);
        } else {
          if (sk.parent !== g) g.add(sk);
          sk.position.set(sx, 0, sz); sk.scale.setScalar(0.85); sk.rotation.set(0, [0.5, -0.4, 0.2, -0.7, 0.9, -0.2][i], i % 2 ? 0 : 0); shadows(sk, true);
        }
      }
      var fm = ease(s, c.act0, c.act0 + 0.2) * (1 - ease(s, c.act1 - 0.4, c.act1 - 0.1));
      for (i = 0; i < 12; i++) { var a = i / 12 * Math.PI * 2 + s * 1.5; foam.set(i, cos(a) * 0.38, 0.28 + sin(a) * 0.26, BZ + 0.05, Math.max(1e-4, fm * (0.7 + 0.4 * sin(i * 3 + s * 4)))); }
      yes.position.set(0.0, 0.52, 0.3); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.5, 0.4)));
    } };
  };
})();
