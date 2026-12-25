(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, ball = K.ball, shadows = K.shadows, many = K.many;

  H.hacks['dryer-drawer'] = function () {
    var g = new THREE.Group(), W = 0.76, HT = 0.46, D = 0.5, OUT = 0.3, i;
    var paint = mat(0x2F7F9E, 'gloss'), front = mat(0x3C9CC0, 'gloss'), knobM = mat(0xF2C14E, 'metal');
    // small dresser: shell with a bottom drawer (shut) and a top drawer that slides out
    var shell = new THREE.Group(); shell.position.z = -0.1; g.add(shell);
    [[W, 0.05, D, 0, 0.025, 0], [W, 0.05, D, 0, HT - 0.025, 0], [0.05, HT, D, -W / 2 + 0.025, HT / 2, 0], [0.05, HT, D, W / 2 - 0.025, HT / 2, 0], [W, HT, 0.04, 0, HT / 2, -D / 2 + 0.02], [W - 0.06, 0.03, D - 0.04, 0, 0.215, 0]].forEach(function (p) { shell.add(mesh(K.roundBox(p[0], p[1], p[2], 0.022), paint, p[3], p[4], p[5])); });
    shell.add(mesh(K.roundBox(W - 0.08, 0.17, 0.05, 0.03), front, 0, 0.12, D / 2));
    shell.add(K.ball(0.03, knobM, 0, 0.12, D / 2 + 0.04));
    var drawer = new THREE.Group(); shell.add(drawer);
    var DW = W - 0.1, DD = D - 0.06, DY = 0.24, DH = 0.17, wood = mat(0xE8D2A8);
    drawer.add(mesh(K.roundBox(DW, 0.025, DD, 0.01), wood, 0, DY + 0.012, 0));
    [-1, 1].forEach(function (k) { drawer.add(mesh(K.roundBox(0.025, DH - 0.02, DD, 0.01), wood, k * (DW / 2 - 0.012), DY + DH / 2, 0)); });
    drawer.add(mesh(K.roundBox(DW, DH - 0.02, 0.025, 0.01), wood, 0, DY + DH / 2, -DD / 2 + 0.012));
    drawer.add(mesh(K.roundBox(W - 0.08, DH + 0.02, 0.05, 0.03), front, 0, DY + DH / 2, DD / 2 + 0.02));
    drawer.add(K.ball(0.034, knobM, 0, DY + DH / 2, DD / 2 + 0.07));
    // folded clothes inside
    [[0xE0E4EA, -0.17], [0xF28CA0, 0.02], [0x8E6FD1, 0.2]].forEach(function (p) { drawer.add(mesh(K.roundBox(0.17, 0.07, 0.3, 0.03), mat(p[0]), p[1], DY + 0.065, -0.02)); });
    var sheet = O.dryerSheet(); g.add(sheet);
    // musty green puffs before, pink fresh puffs after
    var stink = many(new THREE.SphereGeometry(1, 12, 9), mat(0x7E9A3C), 16), fresh = many(new THREE.SphereGeometry(1, 12, 9), mat(0xF27EB8, 'gloss'), 16), spark = many(new THREE.OctahedronGeometry(1, 0), mat(0xFFF2A8, 'gloss'), 8);
    stink.castShadow = fresh.castShadow = spark.castShadow = false; g.add(stink, fresh, spark);
    var no = O.badge(false), yes = O.badge(true); g.add(no, yes);
    var r = K.rng(77), ph = []; for (i = 0; i < 16; i++) ph.push([r(), (r() - 0.5) * 0.4, (r() - 0.5) * 0.16]);
    function puffs(set, s, on, rise, size) {
      for (var j = 0; j < 16; j++) { var p = ph[j], life = (s * 0.55 + p[0]) % 1, x = p[1] * (0.6 + life * 0.6) + sin(life * 6 + j) * 0.04, z = 0.15 + p[2];
        set.set(j, x, 0.38 + life * rise, z, on * size * sin(life * Math.PI) * (0.7 + 0.3 * (j % 3) / 2)); }
    }
    return { group: g, zoom: 0.95, update: function (s, c) {
      var shut = ease(s, c.act0, c.act0 + 0.4), reopen = ease(s, c.open - 0.35, c.open + 0.1), out = OUT * (1 - shut + reopen);
      drawer.position.z = out; shadows(drawer, true);
      shell.position.x = (s > c.act0 + 0.4 && s < c.open - 0.35) ? sin(s * 30) * 0.003 : 0;
      // sheet floats in from the left and settles on top of the clothes
      var fly = ease(s, c.tip + 1.0, c.tip + 1.8), sx = lerp(-0.6, 0.0, fly), sy = lerp(0.2, 0.35, fly) + sin(fly * Math.PI) * 0.3, sz = lerp(0.3, -0.1 + OUT + 0.0, fly);
      if (fly >= 1) { sx = 0.0; sy = 0.24 + 0.1 + 0.005; sz = -0.1 + drawer.position.z - 0.02; }
      sheet.position.set(sx, sy, sz); sheet.rotation.set(0, 0, sin(fly * Math.PI) * 0.6 - (1 - fly) * 0.3); sheet.visible = s > c.tip + 0.4;
      sheet.scale.setScalar(Math.max(1e-3, 1.25 * K.pop(s, c.tip + 0.4, 0.35))); shadows(sheet, fly >= 1);
      var bad = (1 - ease(s, c.tip + 1.6, c.act0 + 0.2)) * K.pop(s, c.start + 0.1, 0.4);
      puffs(stink, s, Math.max(0, bad), 0.4, 0.06);
      var good = ease(s, c.open - 0.1, c.open + 0.3);
      puffs(fresh, s + 0.3, good, 0.45, 0.055);
      for (i = 0; i < 8; i++) { var a = i / 8 * 6.28 + s * 1.5, rr = 0.24 + 0.05 * sin(s * 3 + i); spark.set(i, cos(a) * rr, 0.5 + sin(a) * 0.1 + (i % 2) * 0.08, 0.2, good * (0.022 + 0.01 * sin(s * 8 + i))); }
      no.position.set(0.52, 0.5, 0.2); no.scale.setScalar(Math.max(1e-3, K.pop(s, c.start + 0.3, 0.35) * (1 - ease(s, c.tip + 1.0, c.tip + 1.3))));
      yes.position.set(0.52, 0.5, 0.2); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.3, 0.4)));
    } };
  };
})();
