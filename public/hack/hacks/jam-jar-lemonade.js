(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, shadows = K.shadows, clear = K.clear, many = K.many, drop = K.drop;

  H.hacks['jam-jar-lemonade'] = function () {
    var g = new THREE.Group(), i, r = K.rng(17), JX = -0.05;
    var jar = new THREE.Group(); jar.position.x = JX; g.add(jar);
    // jam left at the bottom and smeared on the walls
    var jam = mesh(K.lathe([[0, 0.02], [0.17, 0.02], [0.18, 0.06], [0.1, 0.075], [0, 0.07]], 32), mat(0xB0102E, 'gloss')); jar.add(jam);
    var smear = many(new THREE.SphereGeometry(0.04, 10, 8).scale(1, 1.4, 0.35), mat(0xB0102E, 'gloss'), 7), sm = [];
    for (i = 0; i < 7; i++) sm.push([(r() - 0.5) * 2.2, 0.1 + r() * 0.25]);
    jar.add(smear);
    // the drink: rises pale yellow, turns pink when shaken
    var drinkMat = clear(0xF7E27A, 0.88), drink = mesh(new THREE.CylinderGeometry(0.18, 0.18, 1, 32), drinkMat); jar.add(drink);
    var yellow = new THREE.Color(0xF7E27A).convertSRGBToLinear(), pink = new THREE.Color(0xFF5C8D).convertSRGBToLinear();
    jar.add(mesh(K.lathe([[0, 0], [0.18, 0], [0.205, 0.04], [0.205, 0.4], [0.17, 0.46], [0.17, 0.5]], 36), clear(0xDFF3FF, 0.18)));
    var lid = mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.07, 36), mat(0x2E9B5A, 'gloss')); g.add(lid);
    // lemon half squeezed over the jar, then a jug of water
    var lemon = new THREE.Group(); var lh = mesh(new THREE.SphereGeometry(0.13, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xFFC400, 'gloss')); lh.rotation.x = Math.PI; lemon.add(lh);
    lemon.add(mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.015, 22), mat(0xFFF0A0, 'gloss'))); g.add(lemon);
    var drops = many(new THREE.SphereGeometry(0.025, 10, 8), mat(0xFFE04A, 'gloss'), 5); g.add(drops); drops.castShadow = false;
    var jug = new THREE.Group(); jug.add(mesh(K.lathe([[0, 0], [0.11, 0], [0.12, 0.2], [0.1, 0.27]], 28), clear(0xCFEFFF, 0.35)));
    jug.add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.18, 24), clear(0x5EC8F2, 0.85), 0, 0.1, 0)); g.add(jug);
    var stream = mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 12), clear(0x5EC8F2, 0.85)); g.add(stream);
    var yes = O.badge(true); g.add(yes);
    return { group: g, zoom: 1.0, update: function (s, c) {
      // lemon squeeze
      var lIn = ease(s, c.tip + 0.3, c.tip + 0.7), lOut = ease(s, c.tip + 1.5, c.tip + 1.8), sq = ease(s, c.tip + 0.8, c.tip + 1.0) * (1 - ease(s, c.tip + 1.3, c.tip + 1.45));
      lemon.visible = lIn > 0 && lOut < 1; lemon.position.set(JX + lOut * 0.6, lerp(0.95, 0.68, lIn) + lOut * 0.2, 0); lemon.scale.set(1 + sq * 0.15, 1 - sq * 0.3, 1 + sq * 0.15); shadows(lemon, false);
      for (i = 0; i < 5; i++) { var q = (s - (c.tip + 0.85 + i * 0.12)) / 0.35; drops.set(i, JX + (i - 2) * 0.03, 0.6 - q * 0.45, 0, q > 0 && q < 1 ? 1 : 0); }
      // water pour
      var jIn = ease(s, c.tip + 1.6, c.tip + 2.0), jOut = ease(s, c.go - 0.3, c.go), tip = ease(s, c.tip + 1.9, c.tip + 2.1) * (1 - jOut);
      jug.visible = jIn > 0 && jOut < 1; jug.position.set(JX + 0.33 + jOut * 0.4, 0.55, 0.02); jug.rotation.z = tip * 1.5; shadows(jug, false);
      var pour = ease(s, c.tip + 2.05, c.go - 0.35), flow = tip > 0.9 && pour < 1 && pour > 0;
      stream.visible = flow; stream.scale.set(1, 0.32, 1); stream.position.set(JX + 0.16, 0.42, 0.02);
      var level = 0.02 + ease(s, c.tip + 0.85, c.tip + 1.4) * 0.05 + pour * 0.33;
      drink.scale.set(1, level, 1); drink.position.y = 0.02 + level / 2;
      // lid and shake
      var lt = c.go + 0.3; lid.visible = s > lt - 0.45;
      var shake = ease(s, c.act0, c.act0 + 0.15) * (1 - ease(s, c.act1 - 0.25, c.act1)), wob = sin((s - c.act0) * 26) * shake;
      jar.rotation.set(0, 0, wob * 0.35); jar.position.set(JX + wob * 0.05, sin((s - c.act0) * 13) * 0.04 * shake + shake * 0.08, 0);
      shadows(jar, shake === 0);
      lid.position.set(jar.position.x - sin(jar.rotation.z) * 0.535, s < lt ? drop(s, lt, 0.535, 0.4) : jar.position.y + 0.535 * cos(jar.rotation.z), 0); lid.rotation.z = jar.rotation.z; shadows(lid, s > lt && shake === 0);
      var mix = ease(s, c.act0 + 0.2, c.act1 - 0.1);
      drinkMat.color.copy(yellow).lerp(pink, mix);
      jam.scale.set(1, Math.max(1e-3, 1 - mix), 1); jam.visible = mix < 1;
      for (i = 0; i < 7; i++) { var a = sm[i][0] + Math.PI / 2; smear.set(i, cos(a) * 0.192, sm[i][1] + 0.05, sin(a) * 0.192, Math.max(1e-4, 1 - mix)); }
      yes.position.set(JX + 0.42, 0.42, 0.28); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.5, 0.4)));
    } };
  };
})();
