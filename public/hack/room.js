/** Rooms built from the kit. Each returns a THREE.Group; the floor is y = 0 and the worktop is HACK.TABLE_Y. */
(function () {
  'use strict';
  var H = window.HACK, K = H.kit, mat = K.mat, mesh = K.mesh, O = H.objects;
  H.TABLE_Y = 0.78;
  function put(g, o, x, y, z, s, ry) { o.position.set(x, y, z); if (s) o.scale.setScalar(s); if (ry) o.rotation.y = ry; g.add(o); return o; }

  H.rooms = {
    kitchen: function () {
      var g = new THREE.Group(), i, j, look = (window.HACK_SOUND && window.HACK_SOUND.look) || {};
      function tint(name, usual) { return look[name] ? parseInt(look[name].slice(1), 16) : usual; }
      var wall = mesh(new THREE.PlaneGeometry(9, 7), mat(tint('wall', 0xF3D9A4)), 0, 3.2, -1.55); wall.castShadow = false; g.add(wall);
      // Sandstone floor slabs, as on the game board
      var slab = K.roundBox(0.96, 0.1, 0.96, 0.03), stone = mat(0xE2AA5A).clone(); stone.map = K.tex.sandstone; stone.color.set(0xffffff);
      var floor = new THREE.InstancedMesh(slab, stone, 40), m4 = new THREE.Matrix4(), n = 0;
      for (i = -2; i <= 2; i++) for (j = 0; j < 6; j++) { m4.makeTranslation(i, -0.05, j - 1.2); floor.setMatrixAt(n++, m4); }
      floor.count = n; floor.receiveShadow = true; floor.frustumCulled = false; g.add(floor);
      // Tiled splashback
      var tile = K.roundBox(0.29, 0.29, 0.05, 0.02), tiles = new THREE.InstancedMesh(tile, mat(tint('tiles', 0x8CCBD6), 'gloss'), 80); n = 0;
      for (i = -5; i <= 5; i++) for (j = 0; j < 4; j++) { m4.makeTranslation(i * 0.31, 1.08 + j * 0.31, -1.52); tiles.setMatrixAt(n++, m4); }
      tiles.count = n; tiles.receiveShadow = true; tiles.frustumCulled = false; g.add(tiles);
      // Back cabinets and worktop
      for (i = -2; i <= 2; i++) {
        g.add(mesh(K.roundBox(0.74, 0.78, 0.6, 0.04), mat(tint('cabinets', 0x3F7F8C)), i * 0.76, 0.42, -1.22));
        g.add(mesh(new THREE.SphereGeometry(0.035, 14, 10), mat(0xE5A832, 'metal'), i * 0.76 + 0.24, 0.66, -0.9));
      }
      g.add(mesh(K.roundBox(4.2, 0.1, 0.72, 0.035), mat(0xC58A4E, 'wood'), 0, 0.87, -1.2));
      // Shelf with jars and a plant
      g.add(mesh(K.roundBox(2.5, 0.08, 0.34, 0.03), mat(0xC58A4E, 'wood'), 0, 2.5, -1.36));
      put(g, O.jar({ fill: 0xE8A33C, lid: 0xC8503C }), -0.82, 2.54, -1.34);
      put(g, O.jar({ fill: 0x8A5A34, lid: 0x3F7F8C }), -0.4, 2.54, -1.34, 0.82);
      put(g, O.jar({ fill: 0xF3E7CC, lid: 0xE5A832 }), 0.02, 2.54, -1.34);
      put(g, O.plant(), 0.82, 2.54, -1.34, 1.05);
      put(g, O.pot(), 1.02, 0.92, -1.12, 0.95);
      // Front table
      g.add(mesh(K.roundBox(2.5, 0.12, 0.95, 0.05), mat(0xD89E5C, 'wood'), 0, H.TABLE_Y - 0.06, 0.95));
      g.add(mesh(K.roundBox(2.3, 0.66, 0.78, 0.05), mat(0xF2E3C4), 0, 0.33, 0.95));
      for (i = -1; i <= 1; i++) g.add(mesh(K.roundBox(0.68, 0.5, 0.05, 0.03), mat(0xE4CB9C), i * 0.75, 0.33, 1.33));
      return g;
    }
  };
})();
