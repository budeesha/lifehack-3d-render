(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, sin = Math.sin;
  H.hacks = H.hacks || {};
  /** Closing shot: one small thing from each hack on the table. */
  H.hacks.outro = function () {
    var g = new THREE.Group(), names = (window.HACK_SOUND.look || {}).table || ['bowl', 'pot', 'jar', 'plant', 'garlic'], items = [];
    names.slice(0, 5).forEach(function (n, i, all) {
      var o = O[n](), size = new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3()), k = Math.min(0.4 / size.y, 0.46 / size.x);
      items.push([o, (i - (all.length - 1) / 2) * 0.46, k]);
    });
    items.forEach(function (p) { p[0].position.x = p[1]; g.add(p[0]); });
    return { group: g, zoom: 0, update: function (s, c) { items.forEach(function (p, i) { var u = K.pop(s, c.start + 0.1 + i * 0.09, 0.4); p[0].scale.setScalar(Math.max(1e-3, p[2] * u)); p[0].position.y = Math.abs(sin(s * 5 + i * 0.8)) * 0.05; }); } };
  };
})();
