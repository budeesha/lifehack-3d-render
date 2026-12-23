(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin;
  var lerp = K.lerp, shadows = K.shadows, many = K.many;

  H.hacks['lettuce-puff'] = function () {
    var g = new THREE.Group(), i;
    function bag(stripe) {
      var b = new THREE.Group();
      var skin = mesh(K.roundBox(0.36, 0.42, 0.22, 0.07), K.clear(0xCFE9FF, 0.42), 0, 0.21, 0); skin.castShadow = false; b.add(skin);
      var zip = mesh(K.roundBox(0.37, 0.035, 0.05, 0.015), mat(stripe, 'gloss'), 0, 0.41, 0); b.add(zip);
      var slider = mesh(K.roundBox(0.05, 0.06, 0.07, 0.02), mat(0xFFFFFF, 'gloss'), -0.17, 0.42, 0); b.add(slider);
      b.userData = { skin: skin, zip: zip, slider: slider };
      return b;
    }
    var flat = bag(0xE0483C), puff = bag(0x2F6FD0); g.add(flat, puff);
    var limp = O.lettuce(), crisp = O.lettuce(); flat.add(limp); puff.add(crisp);
    limp.traverse(function (m) { if (m.isMesh) m.material = m.material.clone(); });
    var limpMats = []; limp.traverse(function (m) { if (m.isMesh) limpMats.push([m.material, m.material.color.clone()]); });
    var brown = new THREE.Color(0xA08A2A).convertSRGBToLinear();
    // puff of air: soft white balls flowing down into the open bag
    var air = many(new THREE.SphereGeometry(0.035, 10, 8), K.clear(0xFFFFFF, 0.85), 7); g.add(air); air.castShadow = false;
    var no = O.badge(false), yes = O.badge(true); g.add(no, yes);
    var LX = -0.27, RX = 0.27;
    return { group: g, zoom: 1.0, update: function (s, c) {
      var k = K.pop(s, c.tip + 0.3, 0.4);
      flat.position.set(LX, 0, 0); puff.position.set(RX, 0, 0);
      flat.scale.set(Math.max(1e-3, k), Math.max(1e-3, k), Math.max(1e-3, k * 0.4)); flat.visible = k > 0;
      var k2 = K.pop(s, c.tip + 0.5, 0.4), blow = ease(s, c.act0 + 0.05, c.act0 + 0.6);
      puff.scale.set(Math.max(1e-3, k2 * lerp(1, 1.15, blow)), Math.max(1e-3, k2 * lerp(1, 1.12, blow)), Math.max(1e-3, k2 * lerp(0.4, 1.05, blow))); puff.visible = k2 > 0;
      // lettuce: squashed in the flat bag, full in the puffed one
      limp.position.set(0, 0.05, 0); crisp.position.set(0, 0.05, 0); crisp.scale.set(0.75, 0.75, lerp(0.6, 0.75, blow));
      // flat bag: sealed from the start; puffed bag: slider zips across after the puff
      flat.userData.slider.position.x = 0.17;
      puff.userData.slider.position.x = lerp(-0.17, 0.17, ease(s, c.act0 + 0.65, c.act0 + 0.95));
      for (i = 0; i < 7; i++) { var q = K.clamp01((s - c.act0 - i * 0.07) / 0.4); air.set(i, RX + sin(i * 2) * 0.05, 0.72 - q * 0.36, 0.02, q > 0 && q < 1 ? 1.4 - q * 0.6 : 1e-4); }
      // days pass: the flat-bag lettuce wilts and browns, the puffed one stays crisp
      var wilt = ease(s, c.act0 + 1.1, c.act1);
      limp.scale.set(0.75 + wilt * 0.12, 0.75 * (1 - wilt * 0.45), 0.6);
      limpMats.forEach(function (p) { p[0].color.copy(p[1]).lerp(brown, wilt * 0.75); });
      no.position.set(LX, 0.58, 0.15); no.scale.setScalar(Math.max(1e-3, K.pop(s, c.open + 0.05, 0.4)));
      yes.position.set(RX, 0.62, 0.15); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.35, 0.4)));
    } };
  };
})();
