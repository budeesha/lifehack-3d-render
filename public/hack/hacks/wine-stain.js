(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, shadows = K.shadows, many = K.many, drop = K.drop;

  H.hacks['wine-stain'] = function () {
    var g = new THREE.Group(), i, SX = -0.06, RED = new THREE.Color(0x7A1238), PALE = new THREE.Color(0xF4D6DE);
    // white cotton napkin with a blue border
    g.add(mesh(K.roundBox(0.86, 0.03, 0.56, 0.012), mat(0x3F7FD0), -0.02, 0.015, 0));
    g.add(mesh(K.roundBox(0.76, 0.035, 0.46, 0.012), mat(0xFBF8F2), -0.02, 0.018, 0));
    var sm = mat(0x7A1238).clone(), stain = mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.008, 28), sm, SX, 0.038, 0); g.add(stain);
    var blobs = many(new THREE.CylinderGeometry(0.06, 0.06, 0.008, 16), sm, 4); g.add(blobs);
    var redDrop = K.ball(0.05, mat(0x7A1238, 'gloss')); g.add(redDrop);
    var glass = O.wineGlass({ wine: 0xF2D04A }); g.add(glass);
    var wine = glass.getObjectByName('wine');
    var stream = mesh(new THREE.CylinderGeometry(0.018, 0.024, 1, 12), mat(0xF2D04A, 'gloss')); g.add(stream); shadows(stream, false);
    // folded paper towel that blots
    var towel = new THREE.Group(); g.add(towel);
    towel.add(mesh(K.roundBox(0.3, 0.06, 0.24, 0.025), mat(0xF4FAFF), 0, 0.03, 0));
    towel.add(mesh(K.roundBox(0.26, 0.01, 0.2, 0.005), mat(0xD4E9F7), 0, 0.062, 0));
    var tint = mesh(K.roundBox(0.2, 0.012, 0.14, 0.005), mat(0xD889A4), 0, 0.002, 0); towel.add(tint);
    var yes = O.badge(true); g.add(yes);
    return { group: g, zoom: 1.05, update: function (s, c) {
      var a = c.act0, L = c.act1 - c.act0;
      // the spill: a red drop lands and spreads
      var land = c.tip + 0.5, spread = ease(s, land, land + 0.6);
      redDrop.visible = s > land - 0.45 && s < land + 0.05; redDrop.position.set(SX, drop(s, land, 0.06, 0.6), 0); shadows(redDrop, false);
      // white wine pours on, then the towel blots three times and the stain fades
      var gl = ease(s, a, a + 0.15 * L) * (1 - ease(s, a + 0.45 * L, a + 0.55 * L)), tilt = ease(s, a + 0.12 * L, a + 0.2 * L) * (1 - ease(s, a + 0.4 * L, a + 0.48 * L));
      glass.position.set(lerp(0.44, SX + 0.4, gl), gl * 0.15, 0.02); glass.rotation.z = tilt * 1.25; shadows(glass, gl < 0.02);
      var poured = ease(s, a + 0.18 * L, a + 0.42 * L); wine.scale.set(1, Math.max(0.05, 1 - poured * 0.6), 1);
      var pour = s > a + 0.18 * L && s < a + 0.42 * L; stream.visible = pour;
      stream.position.set(SX - 0.03, (0.29 + 0.045) / 2, 0); stream.scale.set(1, 0.29 - 0.045, 1);
      var blot = 0, k; for (k = 0; k < 3; k++) blot += ease(s, a + (0.5 + k * 0.15) * L, a + (0.56 + k * 0.15) * L);
      var press = 0; for (k = 0; k < 3; k++) { var t0 = a + (0.5 + k * 0.15) * L; press = Math.max(press, sin(Math.PI * ease(s, t0, t0 + 0.12 * L))); }
      var tin = ease(s, a + 0.45 * L, a + 0.52 * L) * (1 - ease(s, c.open + 0.1, c.open + 0.5));
      towel.visible = tin > 0; towel.position.set(lerp(-0.6, SX, tin), 0.05 + (1 - press) * 0.18 + (1 - tin) * 0.15, 0); shadows(towel, press > 0.9);
      tint.visible = blot > 0.5;
      var fade = Math.min(1, poured * 0.25 + blot / 3 * 0.75);
      sm.color.copy(RED).lerp(PALE, fade);
      var sz = Math.max(1e-3, spread * (1 - fade * 0.45)); stain.scale.set(sz * (1 + poured * 0.15), 1, sz * 0.8);
      stain.visible = blobs.visible = spread > 0;
      for (i = 0; i < 4; i++) blobs.set(i, SX + cos(i * 1.6 + 0.4) * 0.15 * sz, 0.0385, sin(i * 1.6 + 0.4) * 0.11 * sz, sz * (0.8 + (i % 2) * 0.3));
      yes.position.set(-0.46, 0.36, 0.2); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win - 0.05, 0.4)));
    } };
  };
})();
