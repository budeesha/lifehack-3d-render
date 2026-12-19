/** The two original hosts, Leo and Mia. Faces look along +Z; feet rest on y = 0. */
(function () {
  'use strict';
  var H = window.HACK, K = H.kit, mat = K.mat, mesh = K.mesh;
  var HX = 0.36, HY = 0.325, HZ = 0.33, CY = 0.27; // head size and centre

  /** Point on the face at (x, y), pushed out a little. */
  function face(x, y, out) { return new THREE.Vector3(x, y, HZ * Math.sqrt(Math.max(0, 1 - x * x / (HX * HX) - Math.pow((y - CY) / HY, 2))) + (out || 0)); }
  function ball(rx, ry, rz, m, x, y, z) { var b = mesh(new THREE.SphereGeometry(1, 28, 20), m, x, y, z); b.scale.set(rx, ry, rz); return b; }
  function arc(r, tube, len, m, up) { var a = mesh(new THREE.TorusGeometry(r, tube, 8, 24, len), m); a.rotation.z = (up ? Math.PI / 2 : -Math.PI / 2) - len / 2; a.castShadow = false; var g = new THREE.Group(); g.add(a); return g; }

  /** Curly hair: many small balls over the top and back of the head, leaving the face clear. */
  function curls(m, size, count, seed, topLimit) {
    var inst = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), m, count), r = K.rng(seed), o = new THREE.Object3D(), n = 0, i;
    for (i = 0; i < count * 3 && n < count; i++) {
      var y = 1 - 2 * (i + 0.5) / (count * 3), a = i * 2.39996, s = Math.sqrt(1 - y * y), x = Math.cos(a) * s, z = Math.sin(a) * s;
      if (y > topLimit || (z > 0.12 && y < 0.62 - Math.abs(x) * 0.25) || y < -0.5) continue;
      var k = size * (0.85 + r() * 0.4);
      o.position.set(x * HX * 1.06, CY + y * HY * 1.1, z * HZ * 1.08 - 0.015); o.scale.setScalar(k); o.updateMatrix(); inst.setMatrixAt(n++, o.matrix);
    }
    inst.count = n; inst.castShadow = inst.receiveShadow = true; inst.frustumCulled = false;
    return inst;
  }

  function makeHead(d) {
    var g = new THREE.Group(), skin = mat(d.skin), hair = mat(d.hair), eyes = [];
    g.add(ball(HX, HY, HZ, skin, 0, CY, 0));
    [-1, 1].forEach(function (s) {
      g.add(ball(0.05, 0.065, 0.04, skin, s * 0.355, CY - 0.01, 0));
      var e = new THREE.Group(); e.position.copy(face(s * 0.128, 0.275, -0.004)); e.rotation.y = s * 0.36;
      e.add(ball(0.047, 0.064, 0.022, mat(0x2A1A14, 'gloss'), 0, 0, 0));
      var white = new THREE.MeshBasicMaterial({ color: 0xffffff });
      e.add(ball(0.017, 0.02, 0.008, white, 0.014, 0.024, 0.02), ball(0.008, 0.009, 0.006, white, -0.014, -0.022, 0.021));
      g.add(e); eyes.push(e);
      var brow = arc(0.062, 0.0125, 1.5, hair, true); brow.position.copy(face(s * 0.132, 0.345, 0.004)); brow.rotation.y = s * 0.38; brow.rotation.z = -s * 0.08; g.add(brow);
      var cheek = ball(0.052, 0.034, 0.012, mat(d.cheek), 0, 0, 0); cheek.position.copy(face(s * 0.205, 0.185, -0.003)); cheek.rotation.y = s * 0.66; cheek.castShadow = false; g.add(cheek);
    });
    var nose = ball(0.03, 0.025, 0.026, mat(d.nose), 0, 0, 0); nose.position.copy(face(0, 0.222, 0.006)); g.add(nose);
    var smile = arc(0.07, 0.011, 1.9, mat(0x7A332B), false); smile.position.copy(face(0, 0.185, 0.004)); g.add(smile);
    var mouth = new THREE.Group(); mouth.position.copy(face(0, 0.145, -0.004)); mouth.rotation.x = 0.28;
    mouth.add(ball(0.062, 0.05, 0.016, mat(0x6A211E), 0, 0, 0), ball(0.036, 0.02, 0.012, mat(0xF08A84), 0, -0.022, 0.009), ball(0.042, 0.011, 0.01, mat(0xFFFDF6), 0, 0.033, 0.009));
    mouth.children.forEach(function (c) { c.castShadow = false; }); g.add(mouth);

    if (d.look === 'beanie') {
      g.add(curls(hair, 0.072, 60, 11, 0.62));
      var hat = new THREE.Group(); hat.position.set(0, CY + 0.1, -0.02); hat.rotation.x = -0.16;
      hat.add(mesh(K.lathe([[0.385, 0], [0.39, 0.09], [0.345, 0.22], [0.2, 0.33], [0, 0.365]], 40), mat(d.accent)));
      var fold = mesh(new THREE.TorusGeometry(0.375, 0.055, 14, 48), mat(d.accent2), 0, 0.03, 0); fold.rotation.x = Math.PI / 2; fold.scale.z = 1.35; hat.add(fold);
      hat.add(ball(0.085, 0.085, 0.085, mat(0xFFF3DC), 0, 0.4, 0)); g.add(hat);
    } else {
      g.add(curls(hair, 0.085, 95, 23, 2));
      var bun = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), hair, 34), o = new THREE.Object3D(), i;
      for (i = 0; i < 34; i++) { var y = 1 - 2 * (i + 0.5) / 34, a = i * 2.4, s = Math.sqrt(1 - y * y); o.position.set(Math.cos(a) * s * 0.145, 0.71 + y * 0.13, Math.sin(a) * s * 0.145 - 0.05); o.scale.setScalar(0.062); o.updateMatrix(); bun.setMatrixAt(i, o.matrix); }
      bun.castShadow = true; bun.frustumCulled = false; g.add(bun, ball(0.14, 0.13, 0.14, hair, 0, 0.71, -0.05));
      var tie = mesh(new THREE.TorusGeometry(0.115, 0.035, 10, 30), mat(d.accent), 0, 0.605, -0.04); tie.rotation.x = Math.PI / 2; g.add(tie);
      [-1, 1].forEach(function (s) { // round glasses
        var ring = mesh(new THREE.TorusGeometry(0.098, 0.0115, 10, 36), mat(d.accent, 'gloss')); ring.position.copy(face(s * 0.132, 0.27, 0.03)); ring.rotation.y = s * 0.3; ring.castShadow = false; g.add(ring);
      });
      g.add(ball(0.04, 0.011, 0.011, mat(d.accent, 'gloss'), 0, 0.285, 0.365));
    }
    return { group: g, eyes: eyes, mouth: mouth, smile: smile };
  }

  function makeArm(d) {
    var g = new THREE.Group(), top = mat(d.top), skin = mat(d.skin);
    var path = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.065, -0.12, 0.045), new THREE.Vector3(0.075, -0.22, 0.14)]);
    g.add(ball(0.088, 0.088, 0.088, top, 0, 0, 0), mesh(new THREE.TubeGeometry(path, 14, 0.078, 16), top));
    var cuff = ball(0.084, 0.084, 0.05, mat(d.accent2), 0.076, -0.225, 0.15); cuff.rotation.x = 0.75; g.add(cuff);
    g.add(ball(0.07, 0.066, 0.076, skin, 0.08, -0.262, 0.2), ball(0.026, 0.045, 0.028, skin, 0.03, -0.235, 0.222));
    return g;
  }

  function makeBody(d) {
    var g = new THREE.Group();
    var shape = [[0.25, -0.2], [0.272, -0.06], [0.26, 0.14], [0.2, 0.31], [0.11, 0.4], [0, 0.42]];
    g.add(mesh(K.lathe(shape, 40), mat(d.top)));
    if (d.look === 'beanie') { // hoodie: hood, pocket, strings
      var hood = mesh(new THREE.TorusGeometry(0.165, 0.07, 14, 36), mat(d.top), 0, 0.37, -0.02); hood.rotation.x = Math.PI / 2 - 0.15; g.add(hood);
      var pocket = mesh(K.roundBox(0.27, 0.14, 0.07, 0.03), mat(d.topDark), 0, -0.03, 0.252); g.add(pocket);
      [-1, 1].forEach(function (s) { var c = mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.15, 8), mat(0xFFF3DC), s * 0.06, 0.24, 0.242); c.rotation.x = -0.35; g.add(c, ball(0.018, 0.018, 0.018, mat(0xFFF3DC), s * 0.06, 0.165, 0.268)); });
    } else { // apron: bib, straps, heart
      var pts = [[0.268, -0.2], [0.29, -0.06], [0.278, 0.12], [0.232, 0.26]].map(function (p) { return new THREE.Vector2(p[0], p[1]); });
      var m = mat(d.accent).clone(); m.side = THREE.DoubleSide; g.add(mesh(new THREE.LatheGeometry(pts, 24, -0.72, 1.44), m));
      [-1, 1].forEach(function (s) { var p = new THREE.CatmullRomCurve3([new THREE.Vector3(s * 0.13, 0.25, 0.2), new THREE.Vector3(s * 0.14, 0.36, 0.11), new THREE.Vector3(s * 0.11, 0.39, -0.03)]); g.add(mesh(new THREE.TubeGeometry(p, 12, 0.02, 8), m)); });
      g.add(ball(0.032, 0.032, 0.014, mat(0xE8504C), -0.022, 0.1, 0.286), ball(0.032, 0.032, 0.014, mat(0xE8504C), 0.022, 0.1, 0.286));
      var tip = mesh(new THREE.ConeGeometry(0.047, 0.07, 18), mat(0xE8504C), 0, 0.058, 0.288); tip.rotation.x = Math.PI; tip.scale.z = 0.32; g.add(tip);
    }
    return g;
  }

  var DESIGNS = {
    leo: { look: 'beanie', skin: 0xE8A376, cheek: 0xE8725E, nose: 0xDC8E62, hair: 0x4A2A1A, top: 0x1FA6A0, topDark: 0x178580, accent: 0xF58A2E, accent2: 0xFFB04A, legs: 0x3E4C7A },
    mia: { look: 'bun', skin: 0xA9683F, cheek: 0xCF6F55, nose: 0x98592F, hair: 0x2B1712, top: 0xF2705E, topDark: 0xD85847, accent: 0xFFC93C, accent2: 0xFFE3D2, legs: 0x3E4C7A }
  };

  // An episode can dress the hosts in other colours
  var look = (window.HACK_SOUND && window.HACK_SOUND.look) || {};
  [['leo', 'top', 'leo_top'], ['leo', 'topDark', 'leo_top'], ['leo', 'accent', 'leo_hat'], ['leo', 'accent2', 'leo_hat'], ['mia', 'top', 'mia_top'], ['mia', 'accent', 'mia_apron']].forEach(function (x) {
    if (!look[x[2]]) return;
    var c = new THREE.Color(look[x[2]]); if (x[1] === 'topDark') c.multiplyScalar(0.82); if (x[1] === 'accent2') c.lerp(new THREE.Color(0xffffff), 0.22); DESIGNS[x[0]][x[1]] = c.getHex();
  });

  H.createHost = function (name) {
    var d = DESIGNS[name], root = new THREE.Group(), waist = new THREE.Group(), headPivot = new THREE.Group(), head = makeHead(d);
    root.scale.set(1.24, 1.16, 1.24);
    [-1, 1].forEach(function (s) { root.add(mesh(new THREE.CylinderGeometry(0.095, 0.09, 0.3, 18), mat(d.legs), s * 0.12, 0.2, 0), ball(0.1, 0.065, 0.15, mat(0xFFF3DC), s * 0.12, 0.06, 0.045)); });
    waist.position.y = 0.46; headPivot.position.y = 0.42; headPivot.scale.setScalar(1.04); headPivot.add(head.group);
    waist.add(makeBody(d), headPivot); root.add(waist);
    function shoulder(s) { var g = new THREE.Group(), arm = makeArm(d); g.position.set(s * 0.235, 0.27, 0.02); arm.scale.x = s; g.add(arm); waist.add(g); return g; }
    return {
      group: root, waist: waist, head: headPivot, shoulderL: shoulder(1), shoulderR: shoulder(-1),
      /** open: 0 closed smile .. 1 wide; t drives the blinking */
      setFace: function (open, t, seed) {
        head.mouth.visible = open > 0.12; head.smile.visible = !head.mouth.visible;
        head.mouth.scale.set(0.75 + open * 0.35, 0.3 + open * 0.8, 1);
        var b = (t + seed * 1.3) % 2.9, shut = b < 0.16 ? Math.sin(b / 0.16 * Math.PI) : 0;
        head.eyes.forEach(function (e) { e.scale.y = 1 - shut * 0.9; });
      }
    };
  };
})();
