(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, shadows = K.shadows, clear = K.clear, many = K.many;

  H.hacks['honey-oil-cup'] = function () {
    var g = new THREE.Group(), i, CX = -0.06, BX = 0.42, JX = 0.36, JZ = -0.3, HC = 0xE38A0A;
    var bowl = O.bowl({ color: 0x2F7FD0 }); bowl.scale.setScalar(0.6); bowl.position.set(BX, 0, 0.06); g.add(bowl);
    var jar = O.jar({ fill: HC, lid: 0xF2B705 }); jar.scale.setScalar(0.8); g.add(jar);
    var lid = jar.children[2];
    var bottle = O.oilBottle(); g.add(bottle);
    var nozzle = mesh(K.roundBox(0.07, 0.05, 0.05, 0.015), mat(0xF4F4F0, 'gloss'), 0, 0.45, 0); bottle.add(nozzle);
    // the cup turns around a pivot at its right rim so it can tip into the bowl
    var piv = new THREE.Group(); g.add(piv);
    var cup = O.measuringCup(); cup.position.set(-0.16, -0.31, 0); piv.add(cup);
    var hm = clear(HC, 0.92); hm.side = THREE.FrontSide;
    var honey = mesh(new THREE.CylinderGeometry(0.15, 0.135, 1, 32), hm); cup.add(honey);
    var top = mesh(new THREE.CylinderGeometry(0.148, 0.148, 0.012, 32), mat(0xF2A21C, 'gloss')); cup.add(top);
    var smear = mesh(K.lathe([[0.12, 0.03], [0.142, 0.05], [0.15, 0.12], [0.154, 0.24]], 32), clear(HC, 0.88)); cup.add(smear);
    var glob = mesh(new THREE.SphereGeometry(0.11, 20, 14), mat(HC, 'gloss')); glob.scale.set(1.2, 0.45, 1.2); glob.position.set(0, 0.05, 0); cup.add(glob);
    var drips = many(new THREE.SphereGeometry(0.03, 10, 8), mat(HC, 'gloss'), 4); cup.add(drips);
    var sheen = mesh(K.lathe([[0.13, 0.03], [0.148, 0.06], [0.156, 0.28]], 32), clear(0xFFF3A0, 0.35)); cup.add(sheen);
    var mist = many(new THREE.SphereGeometry(0.028, 10, 8), clear(0xF5E7A2, 0.85), 12); g.add(mist); mist.castShadow = false;
    var stream = mesh(new THREE.CylinderGeometry(0.026, 0.032, 1, 14), mat(HC, 'gloss')); g.add(stream); shadows(stream, false);
    var blob = mesh(new THREE.SphereGeometry(0.11, 22, 16), mat(HC, 'gloss')); g.add(blob);
    var no = O.badge(false), yes = O.badge(true); g.add(no, yes);
    return { group: g, zoom: 1.0, update: function (s, c) {
      var a = c.act0, L = c.act1 - c.act0;
      // before: honey stuck all over the walls of a plain cup
      var stuck = 1 - ease(s, c.go - 0.6, c.go - 0.1), spin = ease(s, c.go - 0.6, c.go - 0.1);
      smear.visible = drips.visible = glob.visible = stuck > 0.01;
      smear.scale.set(1, Math.max(1e-3, stuck), 1); glob.scale.set(1.2 * stuck + 1e-3, 0.45 * stuck + 1e-3, 1.2 * stuck + 1e-3);
      for (i = 0; i < 4; i++) drips.set(i, cos(i * 1.7 + 0.5) * 0.15, 0.24 - i * 0.045 - stuck * 0.0, sin(i * 1.7 + 0.5) * 0.15 + 0.01, stuck);
      // 1. the oil bottle leans over the cup and sprays
      var b = ease(s, a, a + 0.18 * L) * (1 - ease(s, a + 0.33 * L, a + 0.42 * L));
      bottle.position.set(lerp(-0.5, CX - 0.2, b), b * 0.38, lerp(-0.12, 0, b)); bottle.rotation.z = -b * 1.1; shadows(bottle, b < 0.02);
      for (i = 0; i < 12; i++) {
        var p = ((s - a) * 2.2 + i / 12) % 1, on = s > a + 0.15 * L && s < a + 0.36 * L;
        mist.set(i, CX - 0.03 + p * 0.06 + sin(i * 2.3) * 0.05 * p, 0.62 - p * 0.42, sin(i * 1.3) * 0.06 * p, on ? 0.6 + p * 0.9 : 0);
      }
      mist.visible = s > a + 0.15 * L && s < a + 0.36 * L;
      sheen.visible = s > a + 0.25 * L && s < c.open + 0.2;
      // 2. the honey jar comes over and pours
      var j = ease(s, a + 0.36 * L, a + 0.46 * L) * (1 - ease(s, a + 0.68 * L, a + 0.76 * L)), tilt = ease(s, a + 0.44 * L, a + 0.5 * L) * (1 - ease(s, a + 0.64 * L, a + 0.7 * L));
      jar.position.set(lerp(JX, CX + 0.36, j), j * 0.48, lerp(JZ, 0, j)); jar.rotation.z = tilt * 1.9; shadows(jar, j < 0.02);
      lid.visible = j < 0.3;
      var fill = ease(s, a + 0.48 * L, a + 0.68 * L), pour = s > a + 0.48 * L && s < a + 0.68 * L;
      // 3. the cup tips into the bowl and the honey slides out in one piece
      var t = ease(s, a + 0.74 * L, a + 0.86 * L) * (1 - ease(s, c.open + 0.15, c.open + 0.6)), out = ease(s, a + 0.84 * L, a + 0.98 * L);
      piv.position.set(lerp(CX + 0.16, BX - 0.06, t), lerp(0.31, 0.34, t), lerp(0, 0.06, t)); piv.rotation.z = -t * 1.75; shadows(cup, t < 0.02);
      var h = 0.004 + fill * 0.2 * (out > 0 ? 0 : 1); honey.visible = top.visible = fill > 0.01 && out === 0;
      honey.scale.set(1, h, 1); honey.position.y = 0.022 + h / 2; top.position.y = 0.022 + h;
      stream.visible = pour; var st = 0.37, lo = 0.022 + h; stream.position.set(CX, (st + lo) / 2, 0); stream.scale.set(1, Math.max(0.01, st - lo), 1);
      blob.visible = out > 0;
      var bx = lerp(BX - 0.08, BX, out), by = lerp(0.3, 0.1, out * out); blob.position.set(bx, by, 0.06); blob.scale.set(1.2 + out * 0.4, 1.1 - out * 0.45, 1.2 + out * 0.4); shadows(blob, out > 0.9);
      no.position.set(0.17, 0.42, 0.2); no.scale.setScalar(Math.max(1e-3, K.pop(s, c.tip + 0.8, 0.35) * stuck));
      yes.position.set(-0.27, 0.5, 0.25); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win - 0.05, 0.4)));
    } };
  };
})();
