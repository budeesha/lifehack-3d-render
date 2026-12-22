(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, ball = K.ball, shadows = K.shadows, drop = K.drop;

  H.hacks['avocado-bag'] = function () {
    var g = new THREE.Group(), BX = 0.2, BZ = -0.08, W = 0.46, HT = 0.44, D = 0.3, AX = -0.38, AZ = 0.2, S = 1.0;
    var kraft = mat(0xC08A4E), bag = new THREE.Group(); bag.position.set(BX, 0, BZ); g.add(bag);
    [[W, 0.03, D, 0, 0.015, 0], [W, HT, 0.03, 0, HT / 2, D / 2], [W, HT, 0.03, 0, HT / 2, -D / 2], [0.03, HT, D, -W / 2, HT / 2, 0], [0.03, HT, D, W / 2, HT / 2, 0]].forEach(function (p) { bag.add(mesh(K.roundBox(p[0], p[1], p[2], 0.012), kraft, p[3], p[4], p[5])); });
    var flap = new THREE.Group(); flap.position.set(0, HT, -D / 2); bag.add(flap);
    flap.add(mesh(K.roundBox(W + 0.02, 0.03, D + 0.03, 0.012), mat(0xB07C42), 0, 0, D / 2));
    var skin = mat(0x4E8A2A, 'gloss').clone(), hard = skin.color.clone(), ripe = new THREE.Color(0x2A2A1E).convertSRGBToLinear();
    skin.side = THREE.DoubleSide;
    var pts = new THREE.CatmullRomCurve3(O.avocadoProfile.map(function (p) { return new THREE.Vector3(Math.max(0.001, p[0]), p[1], 0); }), false, 'catmullrom', 0.25).getPoints(36);
    var outline = new THREE.Shape(); outline.moveTo(0, 0);
    pts.forEach(function (v) { outline.lineTo(v.x * 0.94, v.y); }); for (var q = pts.length - 1; q >= 0; q--) outline.lineTo(-pts[q].x * 0.94, pts[q].y);
    var faceGeo = new THREE.ExtrudeGeometry(outline, { depth: 0.01, bevelEnabled: false }), lathePts = pts.map(function (v) { return new THREE.Vector2(Math.max(0.001, v.x), v.y); });
    function half(withPit) { // shell behind z = 0, cut face looking along +z
      var h = new THREE.Group(), inner = new THREE.Group(); inner.position.y = -0.17; h.add(inner);
      inner.add(mesh(new THREE.LatheGeometry(lathePts, 18, Math.PI / 2, Math.PI), skin));
      inner.add(mesh(faceGeo, mat(0xD6E27A), 0, 0, -0.005));
      var ring = mesh(faceGeo, mat(0x8DBA3A), 0, 0.01, -0.006); ring.scale.set(1.04, 0.97, 1); inner.add(ring);
      if (withPit) { var pit = ball(0.07, mat(0x7A4A26, 'gloss'), 0, 0.12, 0.0); pit.scale.z = 0.7; inner.add(pit); }
      return h;
    }
    var avo = new THREE.Group(), ha = half(true), hb = half(false); hb.rotation.y = Math.PI; avo.add(ha); avo.add(hb); g.add(avo);
    var banana = O.banana(); banana.scale.setScalar(0.75); g.add(banana);
    var yes = O.badge(true); g.add(yes);
    return { group: g, zoom: 0.9, update: function (s, c) {
      // hard avocado knocks on the table like a rock
      var knock = s > c.tip + 0.2 && s < c.tip + 0.65 ? sin((s - c.tip - 0.2) / 0.45 * Math.PI) * 0.12 : 0;
      var aIn = ease(s, c.tip + 0.9, c.tip + 1.4), bIn = ease(s, c.tip + 1.3, c.tip + 1.8), out = ease(s, c.act1 - 0.2, c.open + 0.25), split = ease(s, c.open + 0.35, c.open + 0.85);
      var ax = lerp(AX, BX - 0.08, aIn), ay = 0.17 + knock + sin(aIn * Math.PI) * 0.4, az = lerp(AZ, BZ, aIn);
      if (out > 0) { ax = lerp(BX - 0.08, AX + 0.08, out); ay = 0.17 + sin(out * Math.PI) * 0.45; az = lerp(BZ, AZ, out); }
      var hide = aIn === 1 && out === 0 && s > c.go;
      avo.visible = !hide; avo.position.set(ax, ay, az); avo.scale.setScalar(1 + 0.3 * split); avo.rotation.set(0, 0, 0);
      skin.color.copy(hard).lerp(ripe, ease(s, c.act0 + 0.4, c.act1 - 0.3));
      // the two halves fall open with the cut faces up
      ha.position.set(-split * 0.14, -split * 0.03, 0); ha.rotation.set(-split * 1.2, 0, 0);
      hb.position.set(split * 0.14, -split * 0.03, 0); hb.rotation.set(-split * 1.2, Math.PI * (1 - split), 0);
      shadows(avo, (aIn === 0 && knock === 0) || out === 1);
      var bx = lerp(-0.1, BX + 0.06, bIn), by = lerp(0.0, 0.05, bIn) + sin(bIn * Math.PI) * 0.45;
      banana.visible = !(bIn === 1 && s > c.go); banana.position.set(bx, by, lerp(0.32, BZ, bIn)); banana.rotation.set(0, bIn * 0.6, 0); shadows(banana, bIn === 0);
      banana.visible = banana.visible && s > c.tip - 0.2;
      var fold = ease(s, c.act0, c.act0 + 0.35), unf = ease(s, c.act1 - 0.45, c.act1 - 0.15);
      flap.rotation.x = -Math.PI / 2 * (1 - fold) - Math.PI / 2 * unf * 1.0;
      bag.scale.set(1 + 0.015 * sin(s * 5) * fold * (1 - unf), 1, 1);
      yes.position.set(-0.62, 0.32, 0.3); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.5, 0.4)));
    } };
  };
})();
