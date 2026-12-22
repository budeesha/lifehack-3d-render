(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin;
  var lerp = K.lerp, shadows = K.shadows, clear = K.clear;

  H.hacks['magazine-gift-wrap'] = function () {
    var g = new THREE.Group(), BW = 0.5, BH = 0.34, BD = 0.36, T = 0.022, HP = Math.PI / 2;
    var COLS = [0xB0124E, 0x0A6FB8, 0xE0A100, 0x3E9A1E, 0xD9580A, 0x5A2A9A];
    // plain cardboard box
    var box = new THREE.Group(); g.add(box);
    box.add(mesh(K.roundBox(BW, BH, BD, 0.03), mat(0xB98550), 0, BH / 2, 0));
    box.add(mesh(K.roundBox(BW + 0.006, 0.05, 0.07, 0.012), mat(0xD9B07A), 0, BH - 0.02, 0));
    // a slab of glossy page made of bright bands (like magazine photos), lying flat from its hinge
    function page(w, len, dir, c0) { // dir: +z, -z, -x, +x
      var q = new THREE.Group(), n = 3, j;
      for (j = 0; j < n; j++) {
        var seg = len / n, mid = (j + 0.5) * seg, m = mat(COLS[(c0 + j) % COLS.length], 'gloss');
        var sx = dir === 'z+' || dir === 'z-' ? w : seg - 0.004, sz = dir === 'z+' || dir === 'z-' ? seg - 0.004 : w;
        var px = dir === 'x+' ? mid : dir === 'x-' ? -mid : 0, pz = dir === 'z+' ? mid : dir === 'z-' ? -mid : 0;
        q.add(mesh(K.roundBox(sx, T, sz, 0.008), m, px, T / 2, pz));
      }
      return q;
    }
    var sheet = new THREE.Group(); g.add(sheet);
    sheet.add(page(BW + 2 * T, BD + 2 * T, 'z+', 4).translateZ(-(BD / 2 + T)));
    function hinge(x, z) { var h = new THREE.Group(); h.position.set(x, 0, z); sheet.add(h); return h; }
    var front = hinge(0, BD / 2 + T); front.add(page(BW + 2 * T, BH + T, 'z+', 0));
    var backH = hinge(0, -(BD / 2 + T)); backH.add(page(BW + 2 * T, BH + 2 * T, 'z-', 3));
    var top = new THREE.Group(); top.position.z = -(BH + 2 * T); backH.add(top); top.add(page(BW + 2 * T, BD + 2 * T, 'z-', 1));
    var left = hinge(-(BW / 2 + T), 0); left.add(page(BD + 2 * T, BH + T, 'x-', 2));
    var right = hinge(BW / 2 + T, 0); right.add(page(BD + 2 * T, BH + T, 'x+', 5));
    var tape = [[-0.12, 0], [0.12, 0]].map(function (p) { var m = mesh(K.roundBox(0.09, 0.05, 0.02, 0.008), clear(0xF4FBFF, 0.75), p[0], BH + 2 * T - 0.02, BD / 2 + T + 0.011); g.add(m); return m; });
    var yes = O.badge(true); g.add(yes);
    return { group: g, zoom: 1.15, update: function (s, c) {
      // the page slides in under the box while the box hops up
      var slide = ease(s, c.tip + 0.5, c.tip + 1.4), hop = ease(s, c.tip + 0.4, c.tip + 1.5);
      sheet.position.x = lerp(-1.5, 0, slide); sheet.visible = slide > 0;
      box.position.y = T * hop + sin(hop * Math.PI) * 0.4; shadows(box, hop === 0 || hop === 1);
      // fold the flaps up around the box, one after another
      var a0 = c.act0, L = c.act1 - c.act0;
      function f(u0, u1) { return ease(s, a0 + L * u0, a0 + L * u1); }
      left.rotation.z = -HP * f(0, 0.22); right.rotation.z = HP * f(0.14, 0.36);
      front.rotation.x = -HP * f(0.32, 0.56); backH.rotation.x = HP * f(0.5, 0.7); top.rotation.x = HP * f(0.66, 0.88);
      tape.forEach(function (m, n) { m.scale.setScalar(Math.max(1e-3, K.pop(s, a0 + L * (0.9 + n * 0.06), 0.25))); });
      yes.position.set(0.48, 0.5, 0.25); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.45, 0.4)));
    } };
  };
})();
