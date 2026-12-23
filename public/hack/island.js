/** Opening shot: fly from the clouds to the game's floating island and in through a cottage door. */
(function () {
  'use strict';
  var H = window.HACK, K = H.kit, mat = K.mat, mesh = K.mesh, O = H.objects;
  var DOOR_W = 1.3, DOOR_H = 2.15, FRONT = 2.2;

  /** Glowing surface that keeps its exact colour. */
  function lit(hex) { return new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).convertSRGBToLinear(), toneMapped: false }); }

  function cottage() {
    var g = new THREE.Group(), cream = mat(0xF7E6C4), beam = mat(0x9A5F32, 'wood'), i, s;
    // Walls, leaving a real doorway
    var side = (5 - DOOR_W) / 2;
    g.add(mesh(K.roundBox(side, 2.8, 0.3, 0.06), cream, -(DOOR_W + side) / 2, 1.4, FRONT), mesh(K.roundBox(side, 2.8, 0.3, 0.06), cream, (DOOR_W + side) / 2, 1.4, FRONT));
    g.add(mesh(K.roundBox(DOOR_W + 0.1, 2.8 - DOOR_H, 0.3, 0.05), cream, 0, DOOR_H + (2.8 - DOOR_H) / 2, FRONT));
    g.add(mesh(K.roundBox(5, 2.8, 0.3, 0.06), cream, 0, 1.4, -2.2), mesh(K.roundBox(0.3, 2.8, 4.5, 0.06), cream, -2.35, 1.4, 0), mesh(K.roundBox(0.3, 2.8, 4.5, 0.06), cream, 2.35, 1.4, 0));
    var tri = new THREE.Shape(); tri.moveTo(-2.5, 0); tri.lineTo(2.5, 0); tri.lineTo(0, 2.25); tri.lineTo(-2.5, 0);
    [-2.32, FRONT - 0.13].forEach(function (z) { g.add(mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.26, bevelEnabled: false }), cream, 0, 2.75, z)); });
    // Timber corners and door frame
    [-1, 1].forEach(function (k) {
      g.add(mesh(K.roundBox(0.28, 2.9, 0.42, 0.06), beam, k * 2.42, 1.45, FRONT + 0.02), mesh(K.roundBox(0.2, DOOR_H + 0.15, 0.44, 0.05), beam, k * (DOOR_W / 2 + 0.07), DOOR_H / 2, FRONT + 0.03));
      // Window with warm light, sill and flowers
      var x = k * 1.6, glow = mesh(new THREE.PlaneGeometry(0.72, 0.78), lit(0xFFCB5E), x, 1.6, FRONT + 0.165); glow.castShadow = false; g.add(glow);
      g.add(mesh(K.roundBox(0.92, 0.12, 0.16, 0.03), beam, x, 2.02, FRONT + 0.2), mesh(K.roundBox(0.12, 0.9, 0.16, 0.03), beam, x - 0.4, 1.6, FRONT + 0.2), mesh(K.roundBox(0.12, 0.9, 0.16, 0.03), beam, x + 0.4, 1.6, FRONT + 0.2), mesh(K.roundBox(0.07, 0.8, 0.08, 0.02), beam, x, 1.6, FRONT + 0.2), mesh(K.roundBox(0.8, 0.07, 0.08, 0.02), beam, x, 1.62, FRONT + 0.2));
      g.add(mesh(K.roundBox(1.0, 0.24, 0.3, 0.05), mat(0xB8642E), x, 1.08, FRONT + 0.32));
      for (i = 0; i < 6; i++) g.add(mesh(new THREE.SphereGeometry(0.12, 12, 10), mat([0x84C416, 0xFF6F91, 0x84C416, 0xFFD046, 0x84C416, 0xFF8A5C][i]), x - 0.38 + i * 0.152, 1.26 + (i % 2) * 0.08, FRONT + 0.36));
    });
    g.add(mesh(K.roundBox(5.2, 0.24, 0.42, 0.06), beam, 0, 2.8, FRONT + 0.03), mesh(K.roundBox(DOOR_W + 0.4, 0.2, 0.46, 0.05), beam, 0, DOOR_H + 0.08, FRONT + 0.04));
    // Roof: rows of rounded shingles on two slopes
    var slope = Math.atan2(2.35, 2.5), len = 3.75, shingle = K.roundBox(0.62, 0.13, 0.62, 0.05), roofA = new THREE.InstancedMesh(shingle, mat(0xE2603C), 160), roofB = new THREE.InstancedMesh(shingle, mat(0xF07A4A), 160), o = new THREE.Object3D(), na = 0, nb = 0;
    [-1, 1].forEach(function (k) {
      for (var row = 0; row < 8; row++) for (s = 0; s < 10; s++) {
        var d = row * 0.475 + 0.1; // distance down from the ridge
        o.position.set(k * Math.cos(slope) * d, 5.15 - Math.sin(slope) * d, -2.6 + s * 0.585); o.rotation.set(0, 0, -k * (slope - 0.1)); o.updateMatrix();
        if ((row * 3 + s * 5) % 4) roofA.setMatrixAt(na++, o.matrix); else roofB.setMatrixAt(nb++, o.matrix);
      }
      var under = mesh(K.roundBox(len, 0.1, 5.7, 0.04), beam, k * Math.cos(slope) * len / 2, 5.02 - Math.sin(slope) * len / 2, 0); under.rotation.z = -k * slope; g.add(under);
    });
    roofA.count = na; roofB.count = nb; [roofA, roofB].forEach(function (r) { r.castShadow = r.receiveShadow = true; r.frustumCulled = false; g.add(r); });
    g.add(mesh(K.roundBox(0.34, 0.24, 5.9, 0.1), mat(0xC94F30), 0, 5.22, 0));
    g.add(mesh(K.roundBox(0.7, 1.7, 0.7, 0.07), mat(0xA7A29A), 1.35, 4.9, -0.9), mesh(K.roundBox(0.88, 0.2, 0.88, 0.06), mat(0x7D8491), 1.35, 5.8, -0.9));
    // Hanging sign: a light bulb
    var bulb = mesh(new THREE.SphereGeometry(0.27, 24, 18), lit(0xFFE27A), 0, 3.75, FRONT + 0.32); g.add(bulb, mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.22, 18), mat(0x7D8491, 'metal'), 0, 3.43, FRONT + 0.32));
    // Warm light seen through the doorway, and the hinged door
    var inside = mesh(new THREE.PlaneGeometry(4.4, 2.8), lit(0xFFD27A), 0, 1.4, 0.6); inside.castShadow = false; g.add(inside);
    var door = new THREE.Group(); door.position.set(-DOOR_W / 2, 0, FRONT + 0.02);
    door.add(mesh(K.roundBox(DOOR_W, DOOR_H, 0.16, 0.05), mat(0x1FA6A0), DOOR_W / 2, DOOR_H / 2, 0), mesh(new THREE.SphereGeometry(0.075, 18, 14), mat(0xE5A832, 'metal'), DOOR_W - 0.17, 1.02, 0.14));
    [0.62, 1.5].forEach(function (y) { door.add(mesh(K.roundBox(0.92, 0.66, 0.06, 0.03), mat(0x2FBDB5), DOOR_W / 2, y, 0.09)); });
    g.add(door);
    // Bushes beside the house
    [[-2.9, 1.9], [-3.0, 0.6], [2.95, 1.8], [3.05, 0.4]].forEach(function (p, n) { var b = mesh(new THREE.SphereGeometry(0.5, 20, 16), mat(n % 2 ? 0x6FB31A : 0x84C416), p[0], 0.36, p[1]); b.scale.y = 0.9; g.add(b); });
    return { group: g, door: door };
  }

  /** Returns update(t) for 0..H.INTRO seconds. */
  H.INTRO = (window.HACK_SOUND && window.HACK_SOUND.intro) || 2.7;
  H.island = function (scene, camera) {
    var World = window.GAME.World, level = window.GAME.cloneLevel ? window.GAME.cloneLevel(1) : window.GAME.LEVELS[0];
    level.gearRows = []; World.init(scene); World.buildLevel(level);
    var house = cottage(); house.group.scale.setScalar(1.25); house.group.position.set(0, 0.02, -1.6); scene.add(house.group);
    // Camera paths. All of them end by going in through the door.
    var PATHS = {
      'island': [[25, 19, 37], [17, 12, 29], [5, 4.6, 17], [0, 1.95, 8], [0, 1.75, 1.6]],
      'island-top': [[2, 46, 13], [5, 31, 21], [4, 12, 20], [0, 2.3, 9], [0, 1.75, 1.6]],       // falls from straight above
      'island-low': [[-23, 1.3, 25], [-14, 1.5, 20], [-5, 1.7, 14], [0, 1.8, 7.5], [0, 1.75, 1.6]], // skims over the ground from the left
      'island-side': [[-33, 13, 15], [-24, 9, 23], [-9, 4.4, 19], [0, 2, 8.5], [0, 1.75, 1.6]],   // from the far left
      'island-orbit': [[21, 13, -27], [33, 11, 2], [19, 7, 23], [2, 2.4, 11], [0, 1.75, 1.6]]     // around from behind
    }, look = (window.HACK_SOUND && window.HACK_SOUND.open) || 'island', k = H.INTRO / 2.7;
    var eye = new THREE.CatmullRomCurve3((PATHS[look] || PATHS.island).map(function (p) { return new THREE.Vector3().fromArray(p); }), false, 'centripetal');
    var aim = new THREE.CatmullRomCurve3([[0, 0.5, 0], [0, 1.2, 0], [0, 2.2, 0], [0, 1.8, 0], [0, 1.7, -4]].map(function (p) { return new THREE.Vector3().fromArray(p); }));
    return function (t) {
      World.update(1 / 30, t + 2);
      var u = K.clamp01(t / H.INTRO); u = u * u * (1.9 - 0.9 * u); // gentle start, confident arrival
      house.door.rotation.y = -1.9 * K.ease(t, 1.45 * k, 2.2 * k);
      camera.fov = 46 - 4 * u; camera.updateProjectionMatrix();
      camera.position.copy(eye.getPoint(u)); camera.lookAt(aim.getPoint(u));
    };
  };
})();
