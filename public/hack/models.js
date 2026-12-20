/**
 * Ready-made 3D models: GLB files in hack/models/, named in LIST below. Each one becomes HACK.objects.<name>(o), used
 * like the objects in objects.js. A file is only read when a video uses it.
 * o.hide: names of parts to leave out. o.colors: { part name: 0xRRGGBB }. Each part is a mesh with its name,
 * so a hack can move it: object.getObjectByName('coffee').
 * Supports plain coloured parts (no pictures, bones or compression), which is what Sculta writes.
 */
(function () {
  'use strict';
  var LIST = ['mug'];

  var O = window.HACK.objects, K = window.HACK.kit, loaded = {};
  var TYPES = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }, SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };

  function read(name) {
    // Read at once (not in the background), so the first frame already has the model
    var x = new XMLHttpRequest(), i; x.open('GET', 'hack/models/' + name + '.glb', false); x.overrideMimeType('text/plain; charset=x-user-defined'); x.send();
    if (x.status !== 200) throw Error('Model not found: ' + name + '.glb');
    var s = x.responseText, b = new Uint8Array(s.length); for (i = 0; i < b.length; i++) b[i] = s.charCodeAt(i) & 255;
    var v = new DataView(b.buffer), n = v.getUint32(12, true);
    if (v.getUint32(0, true) !== 0x46546C67) throw Error(name + '.glb is not a GLB file');
    var j = JSON.parse(new TextDecoder().decode(b.subarray(20, 20 + n))), bin = 28 + n;
    if ((j.extensionsRequired || []).length) throw Error(name + '.glb needs ' + j.extensionsRequired.join());
    function data(k) {
      var a = j.accessors[k], w = j.bufferViews[a.bufferView], T = TYPES[a.componentType], c = SIZE[a.type], at = bin + (w.byteOffset || 0) + (a.byteOffset || 0);
      if (!T || a.sparse || (w.byteStride && w.byteStride !== c * T.BYTES_PER_ELEMENT)) throw Error(name + '.glb has data this loader cannot read');
      return new THREE.BufferAttribute(new T(b.buffer.slice(at, at + a.count * c * T.BYTES_PER_ELEMENT)), c, !!a.normalized);
    }
    var mats = (j.materials || []).map(function (m) {
      var p = m.pbrMetallicRoughness || {}, c = p.baseColorFactor || [1, 1, 1, 1], metal = p.metallicFactor === undefined ? 1 : p.metallicFactor, rough = p.roughnessFactor === undefined ? 1 : p.roughnessFactor;
      // Same shine as the gloss, matte and metal materials in kit.js
      var o = new THREE.MeshStandardMaterial({ roughness: Math.max(0.28, rough), metalness: Math.min(0.55, metal), envMapIntensity: metal > 0.3 ? 1.1 : rough < 0.5 ? 0.6 : 0.35, side: m.doubleSided ? THREE.DoubleSide : THREE.FrontSide });
      o.color.setRGB(c[0], c[1], c[2]);
      if (c[3] < 1) { o.transparent = true; o.opacity = c[3]; o.depthWrite = false; }
      return o;
    });
    var meshes = j.meshes.map(function (m) {
      return m.primitives.map(function (p) {
        var g = new THREE.BufferGeometry(); g.setAttribute('position', data(p.attributes.POSITION));
        if (p.attributes.NORMAL !== undefined) g.setAttribute('normal', data(p.attributes.NORMAL));
        if (p.indices !== undefined) g.setIndex(data(p.indices));
        if (p.attributes.NORMAL === undefined) g.computeVertexNormals();
        return { geo: g, mat: p.material === undefined ? K.mat(0xDDDDDD) : mats[p.material] };
      });
    });
    return { j: j, meshes: meshes };
  }

  LIST.forEach(function (name) {
    O[name] = function (o) {
      o = o || {};
      var f = loaded[name] || (loaded[name] = read(name)), root = new THREE.Group();
      function build(i, parent) {
        var n = f.j.nodes[i], q = new THREE.Group(), color = (o.colors || {})[n.name];
        if ((o.hide || []).indexOf(n.name) >= 0) return;
        if (n.mesh !== undefined) {
          var parts = f.meshes[n.mesh].map(function (p) { var m = p.mat; if (color !== undefined) { m = m.clone(); m.color.set(color).convertSRGBToLinear(); } return K.mesh(p.geo, m); });
          if (parts.length === 1) q = parts[0]; else parts.forEach(function (p) { q.add(p); });
        }
        q.name = n.name || '';
        if (n.matrix) { q.applyMatrix4(new THREE.Matrix4().fromArray(n.matrix)); }
        if (n.translation) q.position.fromArray(n.translation);
        if (n.rotation) q.quaternion.fromArray(n.rotation);
        if (n.scale) q.scale.fromArray(n.scale);
        parent.add(q); (n.children || []).forEach(function (c) { build(c, q); });
      }
      f.j.scenes[f.j.scene || 0].nodes.forEach(function (i) { build(i, root); });
      return root;
    };
  });
})();
