/** Shared shapes and materials, so every new object matches the game's rounded toy look. */
(function () {
  'use strict';
  var HACK = window.HACK = window.HACK || {};
  var tex = window.GAME.Textures.init();
  var cache = {};

  /** Coloured material. kind: matte | gloss | metal | glass | wood */
  function mat(hex, kind) {
    kind = kind || 'matte';
    var key = hex + kind;
    if (cache[key]) return cache[key];
    var o = { color: new THREE.Color(hex).convertSRGBToLinear(), roughness: 0.66, metalness: 0.03, envMapIntensity: 0.35 };
    if (kind === 'gloss') { o.roughness = 0.28; o.envMapIntensity = 0.6; }
    if (kind === 'metal') { o.roughness = 0.3; o.metalness = 0.55; o.envMapIntensity = 1.1; }
    if (kind === 'glass') { o.roughness = 0.1; o.transparent = true; o.opacity = 0.42; o.envMapIntensity = 1.2; o.depthWrite = false; }
    if (kind === 'wood') { o.map = tex.oakWood; o.roughness = 0.7; }
    return (cache[key] = new THREE.MeshStandardMaterial(o));
  }

  function mesh(geo, material, x, y, z) {
    var m = new THREE.Mesh(geo, material);
    m.position.set(x || 0, y || 0, z || 0);
    m.castShadow = !material.transparent;
    m.receiveShadow = true;
    return m;
  }

  /** Box with soft bevelled edges, centred on its middle. */
  function roundBox(w, h, d, r) {
    r = Math.min(r === undefined ? 0.04 : r, w / 2.01, h / 2.01, d / 2.01);
    var x = w / 2 - r, y = h / 2 - r, s = new THREE.Shape();
    s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y); s.lineTo(-x, -y);
    var g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 4, curveSegments: 4 });
    g.translate(0, 0, -(d - 2 * r) / 2);
    // UVs in world units, so wood grain keeps the same size on every box
    var p = g.attributes.position, uv = g.attributes.uv;
    for (var i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + p.getZ(i)) * 0.5, (p.getY(i) + p.getZ(i)) * 0.5);
    return g;
  }

  /** Turned shape (bowls, jars, bottles) from [radius, height] points, smoothed. */
  function lathe(points, segs) {
    var curve = new THREE.CatmullRomCurve3(points.map(function (p) { return new THREE.Vector3(p[0], p[1], 0); }), false, 'catmullrom', 0.25);
    var pts = curve.getPoints(points.length * 6).map(function (v) { return new THREE.Vector2(Math.max(0.0001, v.x), v.y); });
    return new THREE.LatheGeometry(pts, segs || 36);
  }

  /** Repeatable random numbers: the same seed always gives the same video. */
  function rng(seed) {
    return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  }

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  /** 0..1 eased progress of t between a and b. */
  function ease(t, a, b) { var u = clamp01((t - a) / (b - a)); return u * u * (3 - 2 * u); }
  /** 0..1 with a small overshoot, for things popping in. */
  function pop(t, a, d) {
    var u = clamp01((t - a) / (d || 0.4));
    if (u === 0 || u === 1) return u;
    return 1 + 2.9 * Math.pow(u - 1, 3) + 1.9 * Math.pow(u - 1, 2);
  }

  HACK.kit = { tex: tex, mat: mat, mesh: mesh, roundBox: roundBox, lathe: lathe, rng: rng, clamp01: clamp01, ease: ease, pop: pop };
})();
