(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var V = K.V, lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many, drop = K.drop;

  H.hacks['bottle-yolk'] = function () {
    var g = new THREE.Group(), DX = -0.08, CX = 0.36, B = 0.94;
    var dish = O.plate({ color: 0x3E7FC0, rim: 0xFFFFFF, r: 0.3 }); dish.position.x = DX; g.add(dish);
    var white = mesh(new THREE.SphereGeometry(1, 32, 16), mat(0xFFFDF5, 'gloss')); white.scale.set(0.2, 0.035, 0.16); white.position.set(DX + 0.01, 0.055, 0.01); g.add(white);
    var yolk = ball(0.085, mat(0xFFA514, 'gloss')); g.add(yolk);
    var cup = O.bowl({ color: 0x1FA6A0, rim: 0xFFF3DC }); cup.position.x = CX; g.add(cup);
    var shellGeo = K.lathe([[0, 0], [0.06, 0.012], [0.088, 0.05], [0.095, 0.095], [0.082, 0.098], [0.076, 0.058], [0.05, 0.024], [0, 0.014]], 24), shellMat = mat(0xF3DEC0);
    var s1 = mesh(shellGeo, shellMat, -0.46, 0, 0.3), s2 = mesh(shellGeo, shellMat, -0.36, 0.02, 0.42); s2.rotation.set(0.9, 0, 0.5); g.add(s1, s2);
    var bottle = new THREE.Group(), body = O.waterBottle(); body.position.y = -0.265; bottle.add(body); g.add(bottle); // pivot at its middle
    function badge(ok) {
      var q = new THREE.Group(), bar = mat(0xFFFFFF), disc = mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.045, 32), mat(ok ? 0x46B04A : 0xE0483C, 'gloss')); disc.rotation.x = Math.PI / 2; q.add(disc);
      [[-0.04, -0.013, 0.07, -0.8], [0.022, 0.004, 0.13, 0.75]].forEach(function (p) { var x = mesh(K.roundBox(p[2], 0.03, 0.03, 0.011), bar, p[0], p[1], 0.03); x.rotation.z = p[3]; q.add(x); });
      g.add(q); return q;
    }
    var yes = badge(true); shadows(yes, false);
    g.scale.setScalar(1.15);
    return { group: g, zoom: 1.2, update: function (s, c) {
      // bottle path: drops in upside down over the yolk -> squeeze -> release -> carry to the cup -> squeeze -> flies away up
      var come = ease(s, c.tip + 0.4, c.tip + 1.2), press = ease(s, c.tip + 1.3, c.go + 0.1), rel = ease(s, c.act0 + 0.05, c.act0 + 0.5),
        lift = ease(s, c.act0 + 0.6, c.act0 + 1.0), carry = ease(s, c.act0 + 0.8, c.act0 + 1.4), down2 = ease(s, c.act0 + 1.3, c.act0 + 1.6),
        press2 = ease(s, c.act0 + 1.6, c.act1 - 0.15), back = ease(s, c.open - 0.05, c.open + 0.2);
      var mouthY = lerp(0.22, 0.17, press); mouthY = lerp(mouthY, 0.3, lift); mouthY = lerp(mouthY, 0.2, down2);
      var x = lerp(DX, CX, carry), y = mouthY + 0.265 * B + (1 - come) * 1.4 + back * 0.2;
      bottle.visible = come > 0 && back < 1; bottle.position.set(x, y, 0.02); bottle.rotation.z = Math.PI; bottle.scale.setScalar(B * Math.max(1e-3, 1 - back));
      var sq = Math.max(press * (1 - rel), press2 * (1 - back)); body.scale.set(1 - 0.28 * sq, 1, 1 + 0.12 * sq);
      shadows(bottle, (press > 0.95 && lift === 0) || (down2 > 0.95 && back === 0));
      // yolk: on the egg white -> sucked into the bottle -> carried -> dropped into the cup
      var suck = ease(s, c.act0 + 0.1, c.act0 + 0.55), fall = ease(s, c.act0 + 1.75, c.act1 - 0.15), land = c.act1 - 0.15;
      var yx = DX + 0.02, yy = 0.14, inY = mouthY + 0.3 * B;
      if (suck > 0) { yx = x; yy = lerp(0.14, inY, suck); }
      if (fall > 0) { yx = x; yy = lerp(inY, 0.095, fall * fall); }
      if (s > land) { yx = CX; yy = 0.095 + (s - land < 0.3 ? sin((s - land) / 0.3 * Math.PI) * 0.04 : 0); }
      var neck = sin(Math.min(1, suck * 1.4) * Math.PI) * (1 - fall) + sin(fall * Math.PI);
      yolk.position.set(yx, yy, 0.01); yolk.scale.set(1 - neck * 0.35, 0.78 + neck * 0.6, 1 - neck * 0.35); shadows(yolk, suck === 0 || s > land);
      if (s > land) { var grow = 1 + 0.35 * ease(s, land, land + 0.3); yolk.scale.multiplyScalar(grow); yolk.position.y += 0.035 * (grow - 1) / 0.35; }
      var bump = 1 + (s > land && s - land < 0.3 ? sin((s - land) / 0.3 * Math.PI) * 0.05 : 0); cup.scale.set(0.6 * bump, 0.42 * bump, 0.6 * bump);
      yes.position.set(CX + 0.3, 0.3, 0.2); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win - 0.05, 0.4)));
    } };
  };
})();
