(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, shadows = K.shadows, many = K.many;

  H.hacks['grout-peroxide'] = function () {
    var g = new THREE.Group(), i, T = 0.2, GAP = 0.055, NX = 3, NY = 2, BW = NX * T + (NX + 1) * GAP, BD = NY * T + (NY + 1) * GAP;
    // a piece of tiled floor, tipped toward the camera so the grout lines read
    var board = new THREE.Group(); board.position.set(-0.08, 0.06, 0.02); board.rotation.x = 0.42; g.add(board);
    var groutM = mat(0x3A2C1E).clone(), dirtyC = new THREE.Color(0x3A2C1E).convertSRGBToLinear(), cleanC = new THREE.Color(0xF6F3EC).convertSRGBToLinear();
    board.add(mesh(K.roundBox(BW, 0.06, BD, 0.02), groutM, 0, 0, 0));
    var tileM = mat(0x2F7FC0, 'gloss');
    for (var ix = 0; ix < NX; ix++) for (var iy = 0; iy < NY; iy++) board.add(mesh(K.roundBox(T, 0.05, T, 0.02), tileM, -BW / 2 + GAP + T / 2 + ix * (T + GAP), 0.025, -BD / 2 + GAP + T / 2 + iy * (T + GAP)));
    // points along every grout line (local board coords, on top surface)
    var pts = [], k;
    for (k = 0; k <= NX; k++) for (i = 0; i < 6; i++) pts.push([-BW / 2 + GAP / 2 + k * (T + GAP), -BD / 2 + 0.03 + i / 5 * (BD - 0.06)]);
    for (k = 0; k <= NY; k++) for (i = 0; i < 8; i++) pts.push([-BW / 2 + 0.03 + i / 7 * (BW - 0.06), -BD / 2 + GAP / 2 + k * (T + GAP)]);
    var N = pts.length;
    var paste = many(new THREE.SphereGeometry(1, 12, 9), mat(0xFFFFFF, 'gloss'), N), fizz = many(new THREE.SphereGeometry(1, 10, 8), mat(0xDDF4FF, 'gloss'), N);
    paste.castShadow = fizz.castShadow = false; board.add(paste, fizz);
    // bowl of white paste on the right
    var bowl = O.bowl({ color: 0xF2A03D }); bowl.scale.setScalar(0.42); bowl.position.set(0.46, 0, 0.12); g.add(bowl);
    var fill = mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.04, 24), mat(0xFFFFFF, 'gloss'), 0.46, 0.115, 0.12); g.add(fill);
    // small brush
    var brush = new THREE.Group(); g.add(brush);
    brush.add(mesh(K.roundBox(0.3, 0.04, 0.05, 0.02), mat(0x7A3FB5, 'gloss'), 0.15, 0.05, 0));
    brush.add(mesh(K.roundBox(0.09, 0.05, 0.06, 0.02), mat(0x7A3FB5, 'gloss'), -0.03, 0.03, 0));
    brush.add(mesh(K.roundBox(0.08, 0.04, 0.05, 0.015), mat(0xF4FBFF), -0.03, -0.01, 0));
    // damp cloth that wipes the paste away
    var cloth = mesh(K.roundBox(0.2, 0.05, 0.14, 0.024), mat(0x2EAD6B), 0, 0, 0); g.add(cloth);
    var no = O.badge(false), yes = O.badge(true); g.add(no, yes);
    var stars = many(new THREE.OctahedronGeometry(1, 0), mat(0xFFF6B0, 'gloss'), 6); stars.castShadow = false; g.add(stars);
    var v = new THREE.Vector3();
    function onBoard(x, z, y) { board.updateMatrix(); v.set(x, y, z).applyMatrix4(board.matrix); return v; }
    return { group: g, zoom: 1.05, update: function (s, c) {
      var L = c.act1 - c.act0, brushEnd = c.act0 + L * 0.55, wipe0 = c.act0 + L * 0.72;
      var paint = K.clamp01((s - c.act0 - 0.1) / (brushEnd - c.act0 - 0.1)), wiped = ease(s, wipe0, c.act1);
      // paste dabs appear as the brush passes each point
      for (i = 0; i < N; i++) {
        var p = pts[i], on = K.pop(s, c.act0 + 0.1 + i / N * (brushEnd - c.act0 - 0.1), 0.2), gone = K.clamp01((wiped - (p[0] + BW / 2) / BW * 0.7) / 0.3);
        paste.set(i, p[0], 0.03, p[1], Math.max(1e-4, on * (1 - gone) * 0.024));
        var fz = ease(s, brushEnd, brushEnd + 0.2) * (1 - gone), life = (s * 1.3 + i * 0.37) % 1;
        fizz.set(i, p[0] + sin(i * 2.1) * 0.012, 0.045 + life * 0.05, p[1], Math.max(1e-4, fz * sin(life * Math.PI) * 0.013));
      }
      groutM.color.copy(dirtyC).lerp(cleanC, wiped);
      var bt = Math.floor(paint * N * 0.999), bp = pts[Math.min(bt, N - 1)];
      var bin = ease(s, c.go - 0.2, c.act0), bout = ease(s, brushEnd, brushEnd + 0.4), w = onBoard(bp[0], bp[1], 0.08);
      brush.visible = bin > 0 && bout < 1;
      brush.position.set(lerp(0.46, w.x + sin(s * 26) * 0.012, bin) + bout * 0.5, lerp(0.35, w.y, bin) + bout * 0.3, lerp(0.12, w.z, bin)); brush.rotation.set(0.42, 0, 0); shadows(brush, false);
      // cloth sweeps left to right
      var cin = ease(s, wipe0 - 0.3, wipe0), cout = ease(s, c.act1, c.act1 + 0.35), cw = onBoard(lerp(-BW / 2, BW / 2, wiped), sin(s * 14) * 0.08, 0.06);
      cloth.visible = cin > 0 && cout < 1;
      cloth.position.set(lerp(-0.7, cw.x, cin) + cout * 0.6, lerp(0.3, cw.y, cin) + cout * 0.3, lerp(0.25, cw.z, cin)); cloth.rotation.set(0.42, 0, 0); shadows(cloth, false);
      var gl = ease(s, c.open, c.open + 0.3) * (1 - ease(s, c.why + 0.6, c.why + 1));
      for (i = 0; i < 6; i++) { var a = i / 6 * 6.28 + s * 1.2; stars.set(i, -0.08 + cos(a) * 0.4, 0.3 + sin(a) * 0.12, 0.25, Math.max(1e-4, gl * (0.022 + 0.008 * sin(s * 7 + i)))); }
      no.position.set(0.47, 0.42, 0.15); no.scale.setScalar(Math.max(1e-3, K.pop(s, c.start + 0.2, 0.35) * (1 - ease(s, c.tip + 1.2, c.tip + 1.5))));
      yes.position.set(0.47, 0.42, 0.15); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.4, 0.4)));
    } };
  };
})();
