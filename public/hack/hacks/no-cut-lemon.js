(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var V = K.V, lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many, drop = K.drop;

  H.hacks['no-cut-lemon'] = function () {
    var g = new THREE.Group(), lemon = O.lemon({ centred: true }); g.add(lemon);
    var hole = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.012, 14), mat(0x7A5A10), -0.296, 0, 0); hole.rotation.z = Math.PI / 2; lemon.add(hole);
    var stick = new THREE.Group(), wood = mesh(new THREE.CylinderGeometry(0.034, 0.02, 1, 16), mat(0xC98B4E), 0, 0.5, 0); stick.add(wood, mesh(new THREE.CylinderGeometry(0.036, 0.034, 0.16, 16), mat(0xD9443A, 'gloss'), 0, 0.82, 0)); stick.rotation.z = Math.PI / 2; g.add(stick); // point at the group origin, handle toward -x
    var cup = new THREE.Group(); g.add(cup);
    cup.add(mesh(K.lathe([[0, 0], [0.19, 0], [0.215, 0.03], [0.235, 0.36]], 40), clear(0xDFF3FF, 0.3)));
    var rim = mesh(new THREE.TorusGeometry(0.235, 0.012, 10, 40), clear(0xFFFFFF, 0.65), 0, 0.36, 0); rim.rotation.x = Math.PI / 2; cup.add(rim);
    var juiceMat = clear(0xFFE14A, 0.85); juiceMat.side = THREE.FrontSide;
    var juice = mesh(new THREE.CylinderGeometry(0.215, 0.195, 1, 36), juiceMat); cup.add(juice);
    var stream = mesh(new THREE.CylinderGeometry(0.016, 0.022, 1, 12), mat(0xFFE14A, 'gloss')); g.add(stream); shadows(stream, false);
    var yes = O.badge(true); g.add(yes); g.scale.setScalar(1.1);
    return { group: g, zoom: 1.15, update: function (s, c) {
      var LX = -0.2, poke = ease(s, c.tip + 1.0, c.tip + 1.6), out = ease(s, c.tip + 2.1, c.tip + 2.5), wig = poke * (1 - out);
      var aside = ease(s, c.act0 - 0.35, c.act0 + 0.2), back = ease(s, c.open + 0.1, c.open + 0.7);
      // lemon on the table -> tipped over the glass, poked end down -> squeezed -> back on the table, whole
      var up = aside * (1 - back), q = ease(s, c.act0 + 0.25, c.act0 + 0.5) * (1 - ease(s, c.act1 - 0.25, c.act1)), pump = q * (0.72 + 0.28 * sin(s * 11));
      var x = back > 0 ? lerp(0.05, -0.52, back) : lerp(LX, 0.05, aside);
      lemon.position.set(x, lerp(0.205, 0.73, up) + (back > 0 ? sin(back * Math.PI) * 0.06 : 0), back * 0.12);
      lemon.rotation.set(0, 0, up * Math.PI / 2 + wig * sin(s * 16) * 0.05); lemon.scale.set(1 + pump * 0.06, 1 - pump * 0.2, 1 + pump * 0.1); shadows(lemon, up === 0);
      hole.visible = s > c.tip + 1.5;
      var tip = LX - 0.3 - (1 - poke) * 1.0 + poke * 0.2 - out * 1.5; stick.position.set(tip, 0.205, 0); stick.rotation.set(0, wig * sin(s * 13) * 0.07, Math.PI / 2 + wig * sin(s * 16) * 0.06);
      stick.visible = s > c.tip + 0.5 && out < 1; shadows(stick, false);
      // glass waits at the right, then slides under the lemon
      var gx = lerp(0.5, 0.05, aside); cup.position.set(gx, 0, 0.0);
      var fill = ease(s, c.act0 + 0.45, c.act1), h = 0.004 + fill * 0.22; juice.visible = fill > 0.01; juice.scale.set(1, h, 1); juice.position.y = 0.025 + h / 2;
      var run = s > c.act0 + 0.35 && s < c.act1, top = 0.44, low = 0.03 + h; stream.visible = run; stream.position.set(0.05, (top + low) / 2, 0); stream.scale.set(0.8 + pump * 0.7, top - low, 0.8 + pump * 0.7);
      yes.position.set(0.45, 0.3, 0.2); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win - 0.05, 0.4)));
    } };
  };
})();
