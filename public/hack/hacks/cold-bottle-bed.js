(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var V = K.V, lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many, drop = K.drop;

  H.hacks['cold-bottle-bed'] = function () {
    var g = new THREE.Group(), i, r = K.rng(5), BX = 0.14;
    // toy bed: wooden base, mattress, pillow and a blanket that turns from hot orange to cool blue
    var bed = new THREE.Group(); bed.position.x = BX; g.add(bed);
    bed.add(mesh(K.roundBox(0.86, 0.08, 0.56, 0.03), mat(0x9A5B2E, 'wood'), 0, 0.04, 0));
    bed.add(mesh(K.roundBox(0.82, 0.08, 0.52, 0.035), mat(0xFFFFFF), 0, 0.12, 0));
    bed.add(mesh(K.roundBox(0.07, 0.36, 0.58, 0.03), mat(0x9A5B2E, 'wood'), -0.43, 0.18, 0)); bed.add(mesh(K.roundBox(0.06, 0.2, 0.58, 0.03), mat(0x9A5B2E, 'wood'), 0.43, 0.1, 0));
    var pillow = mesh(K.roundBox(0.2, 0.08, 0.4, 0.04), mat(0xFFF3DC, 'gloss'), -0.29, 0.2, 0); bed.add(pillow);
    var warm = new THREE.Color(0xE8552A).convertSRGBToLinear(), cool = new THREE.Color(0x3FA7E8).convertSRGBToLinear();
    var bmat = mat(0xE8552A).clone(), blanket = mesh(K.roundBox(0.56, 0.05, 0.56, 0.024), bmat, 0.14, 0.185, 0); bed.add(blanket);
    var bottle = O.rubberBottle({ color: 0x6B4FC8 }); g.add(bottle);
    var frost = many(new THREE.SphereGeometry(0.022, 8, 6), mat(0xFFFFFF), 12), fp = [];
    for (i = 0; i < 12; i++) fp.push([(r() - 0.5) * 0.3, (r() - 0.5) * 0.2]);
    bottle.add(frost);
    var heat = many(new THREE.SphereGeometry(0.03, 10, 8), mat(0xFF7A3A, 'gloss'), 8), snow = many(new THREE.SphereGeometry(0.03, 10, 8), mat(0xCFEFFF, 'gloss'), 8);
    g.add(heat, snow);
    var yes = O.badge(true); g.add(yes);
    return { group: g, zoom: 0.95, update: function (s, c) {
      var chill = ease(s, c.tip + 0.6, c.tip + 1.6), lift = ease(s, c.act0 - 0.1, c.act0 + 0.6), under = ease(s, c.act0 + 0.35, c.act0 + 0.75), cold = ease(s, c.act0 + 0.9, c.act1);
      for (i = 0; i < 12; i++) frost.set(i, fp[i][0], 0.085, fp[i][1], Math.max(1e-3, K.pop(s, c.tip + 0.6 + i * 0.06, 0.3)));
      frost.visible = chill > 0;
      // bottle: waits on the table, then slides under the blanket
      var x = lerp(-0.5, BX + 0.16, lift), y = sin(lift * Math.PI) * 0.35 + lift * 0.165, z = lerp(0.34, 0, lift);
      bottle.position.set(x, y, z); bottle.rotation.set(0, lerp(0.5, 0, lift), sin(s * 40) * 0.02 * chill * (1 - lift)); bottle.visible = under < 1;
      shadows(bottle, lift === 0);
      var bump = under * 0.05 + sin(ease(s, c.act0 + 0.25, c.act0 + 0.8) * Math.PI) * 0.12; blanket.position.y = 0.185 + bump; blanket.scale.y = 1 + under * 0.6;
      bmat.color.copy(warm).lerp(cool, cold);
      for (i = 0; i < 8; i++) {
        var ph = ((s * 0.6 + i / 8) % 1), hx = BX + (i % 4 - 1.5) * 0.15, hz = (i < 4 ? 0.1 : -0.1);
        heat.set(i, hx, 0.25 + ph * 0.35, hz, Math.max(1e-3, (1 - cold) * sin(ph * Math.PI)));
        snow.set(i, hx + 0.03, 0.25 + ph * 0.3, hz, Math.max(1e-3, cold * sin(ph * Math.PI) * (1 - ease(s, c.why + 1.2, c.why + 1.6))));
      }
      shadows(heat, false); shadows(snow, false);
      yes.position.set(-0.5, 0.42, 0.25); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.6, 0.4)));
    } };
  };
})();
