/**
 * The hacks. Each entry builds its props once and returns { group, view, update(s, c) }.
 * s = seconds in the video. c = this hack's times: start, tip, go, act0, act1, open, win, why, end.
 * The group sits on the table (y = 0 is the table top) in front of the hosts. Draw everything from s alone.
 */
(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  function V(x, y, z) { return new THREE.Vector3(x, y, z); }
  function ball(r, m, x, y, z) { return mesh(new THREE.SphereGeometry(r, 18, 14), m, x, y, z); }
  function shadows(o, on) { o.traverse(function (m) { if (m.isMesh && !m.material.transparent) m.castShadow = on; }); }
  function clear(hex, opacity) { var m = mat(hex, 'glass').clone(); m.opacity = opacity; m.side = THREE.DoubleSide; return m; }
  /** Many copies of one shape; set(i, x, y, z, size) places each one. */
  function many(geo, m, n) {
    var inst = new THREE.InstancedMesh(geo, m, n), o = new THREE.Object3D(); inst.frustumCulled = false; inst.castShadow = !m.transparent; inst.receiveShadow = true;
    inst.set = function (i, x, y, z, k) { o.position.set(x, y, z); o.scale.setScalar(Math.max(k, 1e-4)); o.updateMatrix(); inst.setMatrixAt(i, o.matrix); inst.instanceMatrix.needsUpdate = true; };
    return inst;
  }
  /** Drops from above, lands at y with a tiny bounce. a = time it lands. */
  function drop(s, a, y, height) { var u = K.clamp01((s - a + 0.45) / 0.45), b = s - a; return y + (1 - u * u) * height + (b > 0 && b < 0.3 ? sin(b / 0.3 * Math.PI) * 0.05 : 0); }

  H.hacks = {
    garlic: function () {
      var g = new THREE.Group(), low = O.bowl({ color: 0x3E9BD6 }), top = O.bowl({ color: 0xE8793C }), pair = new THREE.Group();
      top.rotation.x = Math.PI; pair.add(low, top); g.add(pair);
      var r = K.rng(2026), cloves = [], skins = [], i;
      for (i = 0; i < 8; i++) {
        var c = { raw: O.clove(), done: O.clove({ peeled: true }), x: (i % 3 - 1) * 0.12 + r() * 0.03, z: (Math.floor(i / 3) - 1) * 0.11, y: 0.1 + (i % 2) * 0.05, rz: 1.1 + r() * 0.9, ry: r() * 6 };
        pair.add(c.raw, c.done); cloves.push(c);
      }
      for (i = 0; i < 16; i++) { var k = O.skin(); g.add(k); skins.push({ o: k, a: r() * 6.28, v: 0.35 + r() * 0.5, u: 1.5 + r() * 0.9, w: r() * 8 }); }
      var bulb = O.garlic(); bulb.position.set(-0.85, 0, 0.05); g.add(bulb);
      /** Real seconds to action time, so each action waits for its words. */
      function actionTime(s, c) {
        var k = [[c.start, 0.9], [c.tip + 0.2, 1.7], [c.tip + 1.8, 3.3], [c.act0, 4.2], [c.act0 + 0.3, 4.5], [c.act1 - 0.4, 6.5], [c.act1, 6.9], [c.open, 7]], i;
        for (i = 1; i < k.length; i++) if (s < k[i][0]) return k[i - 1][1] + (s - k[i - 1][0]) / (k[i][0] - k[i - 1][0]) * (k[i][1] - k[i - 1][1]);
        return 7 + s - c.open;
      }
      return { group: g, zoom: 0.5, update: function (s, c) {
        var t = actionTime(s, c), shut = ease(t, 3.6, 4.2), open = ease(t, 7.0, 7.5), shake = ease(t, 4.2, 4.5) - ease(t, 6.5, 6.9);
        pair.position.set(sin(s * 31) * 0.07 * shake, shake * (0.05 + Math.abs(sin(s * 24)) * 0.12), shake * 0.12);
        pair.rotation.z = sin(s * 27) * 0.2 * shake; pair.scale.setScalar(1.12);
        top.visible = t > 3.3; shadows(top, shut > 0.97); // a lowering bowl would black out a face
        top.position.set(open * 0.72, Math.max(0.34, 0.68 + (1 - shut) * 1.1 + sin(open * Math.PI) * 0.35 - open * 0.34), open * 0.02);
        var peeled = t > 5.6;
        cloves.forEach(function (c, k) {
          var fall = ease(t, 1.7 + k * 0.16, 2.1 + k * 0.16), o = peeled ? c.done : c.raw;
          c.raw.visible = !peeled && fall > 0; c.done.visible = peeled;
          o.position.set(c.x + shake * sin(s * 40 + k) * 0.05, c.y + (1 - fall) * 1.2 + shake * 0.12 + shake * Math.abs(sin(s * 29 + k * 2)) * 0.12, c.z);
          o.rotation.set(0, c.ry, c.rz + shake * s * 9);
          var hop = ease(t, 7.5 + k * 0.07, 7.95 + k * 0.07); // peeled cloves hop out and line up
          if (hop > 0) { o.position.lerp(V((k - 3.5) * 0.15, 0.005, 0.36), hop); o.position.y += sin(hop * Math.PI) * 0.45; o.rotation.set(0, c.ry * (1 - hop), c.rz * (1 - hop)); }
          o.scale.setScalar(1 + hop * 0.35 - shake * 0.25);
        });
        var f = t - 7.15;
        skins.forEach(function (k) {
          k.o.visible = f > 0; if (f <= 0) return;
          var g = Math.min(f, 1.15); k.o.position.set(cos(k.a) * k.v * g, Math.max(0.03, 0.45 + k.u * f - 2.3 * f * f), sin(k.a) * k.v * g * 0.5); k.o.rotation.set(k.w + g * 5, k.w * 2 + g * 4, g * 3);
        });
      } };
    },

    spoon: function () {
      var g = new THREE.Group(), red = mat(0xD4513A, 'gloss').clone(), brass = mat(0xE5A832, 'metal'), i; red.side = THREE.DoubleSide;
      g.add(mesh(K.roundBox(0.98, 0.09, 0.72, 0.04), mat(0x3B4250, 'gloss'), 0, 0.045, 0));
      var ring = mesh(new THREE.TorusGeometry(0.31, 0.025, 10, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xFF6A2A).convertSRGBToLinear() }), 0, 0.095, 0); ring.rotation.x = Math.PI / 2; ring.castShadow = false; g.add(ring);
      var knob = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 20), mat(0xFFF3DC), 0.36, 0.045, 0.375); knob.rotation.x = Math.PI / 2; g.add(knob);
      var pot = new THREE.Group(); pot.position.y = 0.11; g.add(pot);
      pot.add(mesh(K.lathe([[0, 0.01], [0.33, 0.01], [0.39, 0.06], [0.4, 0.2], [0.4, 0.42], [0.375, 0.42], [0.37, 0.2], [0.35, 0.07], [0, 0.04]], 48), red));
      var rim = mesh(new THREE.TorusGeometry(0.39, 0.022, 10, 48), mat(0xFFF3DC, 'gloss'), 0, 0.425, 0); rim.rotation.x = Math.PI / 2; pot.add(rim);
      [-1, 1].forEach(function (k) { var h = mesh(new THREE.TorusGeometry(0.075, 0.024, 10, 22), brass, k * 0.43, 0.3, 0); h.rotation.x = Math.PI / 2; pot.add(h); });
      var water = mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.02, 40), mat(0xBFE6F2, 'gloss'), 0, 0.33, 0); pot.add(water);
      var N = 130, foam = many(new THREE.SphereGeometry(1, 14, 10), mat(0xFFFBEE, 'gloss'), N), drips = many(new THREE.SphereGeometry(1, 14, 10), mat(0xFFFBEE, 'gloss'), 40); pot.add(foam, drips);
      var spoon = new THREE.Group(), wood = mat(0xE0A867, 'wood');
      var stick = mesh(new THREE.CylinderGeometry(0.028, 0.034, 1.05, 14), wood, 0.1, 0, 0); stick.rotation.z = Math.PI / 2;
      var head = ball(1, wood, -0.5, 0, 0); head.scale.set(0.17, 0.035, 0.11); spoon.add(stick, head); g.add(spoon);
      return { group: g, zoom: 1.2, update: function (s, c) {
        var level = 0.3 + 0.7 * ease(s, c.start - 0.3, c.act0 - 0.2) - 0.97 * ease(s, c.act0 + 0.1, c.act1), i;
        for (i = 0; i < N; i++) {
          var a = i * 2.39996, q = Math.sqrt((i + 0.5) / N), life = (s * (0.9 + (i % 7) * 0.13) + i * 0.37) % 1, size = (0.045 + (i % 5) * 0.011) * (0.55 + 0.45 * sin(life * Math.PI)) * (0.35 + 0.65 * level);
          foam.set(i, cos(a) * q * 0.34, 0.335 + level * (0.1 + 0.19 * (1 - q * q)) + sin(life * 6.28) * 0.012, sin(a) * q * 0.34, level < 0.06 && i % 4 ? 0 : size);
        }
        // Foam running down the outside while it boils over, wiped away as it calms
        var over = ease(level, 0.72, 1), wiped = ease(s, c.act0 + 0.1, c.act0 + 0.7);
        for (i = 0; i < 40; i++) {
          var b = (i % 8) / 8 * 6.28 + 0.3, along = Math.floor(i / 8) / 5, reach = ease(s, c.tip + 0.2 + (i % 3) * 0.3, c.act0) * (0.55 + (i % 8 % 3) * 0.2);
          drips.set(i, cos(b) * 0.415, 0.43 - along * reach * 0.36, sin(b) * 0.415, along <= reach ? (0.055 - along * 0.018) * (1 - wiped) * Math.max(over, reach > 0.1 ? 0.8 : 0) : 0);
        }
        ring.material.color.setRGB(1, 0.15 + 0.03 * sin(s * 9), 0.03).multiplyScalar(1 - 0.75 * ease(s, c.why + 1.4, c.why + 2)); // the heat goes down
        knob.rotation.y = -2 * ease(s, c.why + 1.2, c.why + 1.9);
        var inn = ease(s, c.act0 - 0.95, c.act0 - 0.35); spoon.visible = inn > 0;
        spoon.position.set((1 - inn) * 1.9, drop(s, c.act0, 0.585, 0.55), 0.06); spoon.rotation.set(0, 0.22, (1 - ease(s, c.act0 - 0.4, c.act0)) * 0.5); shadows(spoon, s > c.act0 - 0.1);
      } };
    },

    jar: function () {
      var g = new THREE.Group(), jar = new THREE.Group(), i; g.add(jar);
      jar.add(mesh(K.lathe([[0, 0.02], [0.27, 0.02], [0.31, 0.08], [0.31, 0.46], [0, 0.48]], 40), clear(0xB9D36A, 0.28)));
      var r = K.rng(31);
      for (i = 0; i < 11; i++) { var p = mesh(K.lathe([[0, 0], [0.05, 0.02], [0.062, 0.14], [0.05, 0.28], [0, 0.3]], 14), mat(i % 2 ? 0x6E9A2B : 0x86B03A, 'gloss')), a = i * 2.4, q = 0.22 * Math.sqrt((i + 0.4) / 11); p.position.set(cos(a) * q, 0.06 + r() * 0.06, sin(a) * q); p.rotation.set((r() - 0.5) * 0.3, r() * 6, (r() - 0.5) * 0.3); jar.add(p); }
      jar.add(mesh(K.lathe([[0, 0], [0.29, 0], [0.335, 0.06], [0.335, 0.5], [0.27, 0.6], [0.27, 0.68]], 44), clear(0xDFF3FF, 0.26)));
      var tag = mesh(new THREE.CylinderGeometry(0.341, 0.341, 0.2, 30, 1, true, -0.65, 1.3), (function () { var m = mat(0xFFF3DC).clone(); m.side = THREE.DoubleSide; return m; })(), 0, 0.26, 0); jar.add(tag);
      var pic = ball(1, mat(0x6E9A2B), 0, 0.26, 0.345); pic.scale.set(0.05, 0.075, 0.012); pic.rotation.z = 0.5; jar.add(pic);
      var lid = new THREE.Group(); g.add(lid);
      lid.add(mesh(K.lathe([[0.285, 0], [0.295, 0.02], [0.295, 0.11], [0.27, 0.135], [0, 0.14]], 44), mat(0xE5A832, 'metal')));
      for (i = 0; i < 24; i++) { var b = i / 24 * 6.283; lid.add(mesh(K.roundBox(0.022, 0.09, 0.022, 0.009), mat(0xC98B1F, 'metal'), cos(b) * 0.297, 0.06, sin(b) * 0.297)); }
      var mark = mesh(K.roundBox(0.34, 0.02, 0.07, 0.01), mat(0xFFF3DC), 0, 0.145, 0); lid.add(mark);
      var band = new THREE.Group(), rubber = mat(0x2F7FE0, 'gloss'); g.add(band);
      [-0.028, 0, 0.028].forEach(function (y, k) { var t = mesh(new THREE.TorusGeometry(0.312 + k * 0.003, 0.02, 10, 50), rubber, 0, y, 0); t.rotation.x = Math.PI / 2 + (k - 1) * 0.03; band.add(t); });
      var dot = ball(0.03, mat(0xFFF3DC), 0, 0, 0.33); band.add(dot);
      return { group: g, zoom: 1.3, update: function (s, c) {
        var on = c.tip + 1.7, fly = ease(s, on - 0.95, on - 0.2), snap = ease(s, on - 0.12, on), twist = ease(s, c.act0, c.act1), off = ease(s, c.open, c.open + 0.45), wob = (ease(s, c.act0, c.act0 + 0.2) - ease(s, c.act1 - 0.2, c.act1));
        var stuck = (ease(s, c.start + 0.3, c.start + 0.5) - ease(s, c.tip + 0.8, c.tip + 1)); // it will not budge at first
        jar.rotation.y = sin(s * 33) * 0.03 * stuck + sin(s * 20) * 0.04 * wob; g.rotation.z = sin(s * 37) * 0.025 * (stuck + wob);
        var steps = 4, u = twist * steps, turn = (Math.floor(u) + ease(u % 1, 0, 0.75)) / steps; if (twist >= 1) turn = 1;
        lid.position.set(off * 0.74, 0.62 + turn * 0.05 + sin(off * Math.PI) * 0.14 - off * 0.665, off * 0.12); lid.rotation.set(0, -turn * 5.2 + jar.rotation.y, -sin(off * Math.PI) * 0.6);
        band.visible = fly > 0; band.scale.setScalar(1 + (1 - snap) * 0.45 + (s > on && s < on + 0.25 ? sin((s - on) / 0.25 * Math.PI) * 0.06 : 0));
        if (snap < 1) { band.position.set((1 - fly) * -1.6, 0.68 + (1 - fly) * 0.6 + (1 - snap) * 0.25, 0); band.rotation.set((1 - fly) * 1.2, 0, 0); }
        else { band.position.copy(lid.position); band.rotation.copy(lid.rotation); band.position.y += 0.06; }
        shadows(band, snap >= 1); shadows(lid, off === 0 || off === 1);
      } };
    },

    cookies: function () {
      var g = new THREE.Group(), jar = new THREE.Group(), dough = mat(0xD9964E), chip = mat(0x5A3018, 'gloss'), i, j, cookies = []; g.add(jar);
      function cookie(seed) {
        var k = new THREE.Group(), r = K.rng(seed), n; k.add(mesh(K.lathe([[0, 0], [0.15, 0], [0.175, 0.025], [0.15, 0.055], [0, 0.068]], 28), dough));
        for (n = 0; n < 8; n++) { var a = n * 2.4, q = 0.13 * Math.sqrt((n + 0.4) / 8); k.add(ball(0.02 + r() * 0.008, chip, cos(a) * q, 0.057, sin(a) * q)); }
        return k;
      }
      [[-0.14, 0.03, 0.1, 0.1], [0.15, 0.03, 0.08, -0.1], [0, 0.04, -0.15, 0], [-0.1, 0.12, -0.02, 0.3], [0.12, 0.13, -0.04, -0.25], [0.0, 0.14, 0.15, 0.35], [-0.12, 0.22, 0.06, -0.2], [0.1, 0.23, 0.08, 0.25]].forEach(function (p, n) { var k = cookie(n + 5); k.position.set(p[0], p[1], p[2]); k.rotation.set(p[3], n, p[3] * 0.7); jar.add(k); cookies.push(k); });
      jar.add(mesh(K.lathe([[0, 0], [0.34, 0], [0.4, 0.07], [0.4, 0.56], [0.36, 0.66], [0.36, 0.7]], 48), clear(0xDFF3FF, 0.26)));
      var rim = mesh(new THREE.TorusGeometry(0.362, 0.016, 10, 46), clear(0xFFFFFF, 0.6), 0, 0.7, 0); rim.rotation.x = Math.PI / 2; jar.add(rim);
      var bread = new THREE.Group(), sh = new THREE.Shape(); sh.moveTo(-0.17, -0.19); sh.lineTo(0.17, -0.19); sh.lineTo(0.17, 0.05); sh.bezierCurveTo(0.27, 0.1, 0.22, 0.23, 0.1, 0.22); sh.lineTo(-0.1, 0.22); sh.bezierCurveTo(-0.22, 0.23, -0.27, 0.1, -0.17, 0.05); sh.lineTo(-0.17, -0.19);
      var crust = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.014, bevelSegments: 3 }), crumb = new THREE.ExtrudeGeometry(sh, { depth: 0.084, bevelEnabled: false }); crumb.scale(0.86, 0.86, 1);
      bread.add(mesh(crust, mat(0xB9713A), 0, 0, -0.025), mesh(crumb, mat(0xFFEFCB), 0, 0, -0.042)); g.add(bread);
      var lid = new THREE.Group(); lid.add(mesh(K.lathe([[0.385, 0], [0.4, 0.03], [0.38, 0.08], [0.2, 0.14], [0, 0.15]], 44), mat(0x1FA6A0, 'gloss')), ball(0.065, mat(0xFFC93C, 'gloss'), 0, 0.2, 0)); g.add(lid);
      var treat = cookie(99); g.add(treat);
      return { group: g, zoom: 1.0, update: function (s, c) {
        var inn = ease(s, c.tip + 0.75, c.tip + 1.2), land = c.tip + 1.55, close = c.act0 + 0.32, off = ease(s, c.open, c.open + 0.5);
        bread.visible = inn > 0; bread.position.set((1 - inn) * 1.5, drop(s, land, 0.43, 0.75), -0.03); bread.rotation.set(-0.12, (1 - inn) * 2.5 + 0.12, 0.1); bread.scale.setScalar(1.15); shadows(bread, s > land - 0.1);
        var lin = ease(s, c.go - 0.1, c.act0);
        lid.position.set(lerp(lerp(0.95, 0, lin), 0.86, off), lerp(lin < 1 ? lerp(0, 1.1, ease(lin, 0, 0.6)) : drop(s, close, 0.7, 0.4), 0, off) + sin(off * Math.PI) * 0.6, off * 0.1); lid.rotation.z = -sin(off * Math.PI) * 0.4; shadows(lid, lin === 0 || (s > close && off === 0) || off === 1);
        // One cookie hops out, and squashes to show it is soft
        var hop = ease(s, c.open + 0.2, c.open + 0.8), sq = s > c.open + 0.8 ? Math.exp(-(s - c.open - 0.8) * 1.6) * sin((s - c.open - 0.8) * 13) : 0; treat.visible = hop > 0;
        treat.position.set(-hop * 0.62, 0.5 - hop * 0.28 + sin(hop * Math.PI) * 0.75, 0.1 + hop * 0.2); treat.rotation.set(hop * 1.25, 0, hop * 6.283); treat.scale.set(1.25 * (1 + sq * 0.22), 1.25, 1.25 * (1 - sq * 0.28)); shadows(treat, hop === 1);
      } };
    },

    grapes: function () {
      var g = new THREE.Group(), sides = [], fresh = new THREE.Color(0xE0406A).convertSRGBToLinear(), pale = new THREE.Color(0xF3A9B8).convertSRGBToLinear();
      [-1, 1].forEach(function (k) {
        var q = new THREE.Group(); q.position.x = k * 0.42; g.add(q);
        var drink = clear(0xE0406A, 0.72); drink.side = THREE.FrontSide;
        var liquid = mesh(new THREE.CylinderGeometry(0.262, 0.215, 1, 40), drink); q.add(liquid);
        q.add(mesh(K.lathe([[0, 0], [0.21, 0], [0.235, 0.03], [0.265, 0.4], [0.285, 0.74]], 44), clear(0xDFF3FF, 0.28)));
        var rim = mesh(new THREE.TorusGeometry(0.285, 0.012, 10, 44), clear(0xFFFFFF, 0.65), 0, 0.74, 0); rim.rotation.x = Math.PI / 2; q.add(rim);
        sides.push({ q: q, liquid: liquid, drink: drink });
      });
      var ice = [], grapes = [], i;
      for (i = 0; i < 3; i++) { var c = O.iceCube(); sides[0].q.add(c); ice.push(c); }
      for (i = 0; i < 6; i++) { var b = new THREE.Group(), m = ball(0.09, mat(i % 2 ? 0x8FBF3A : 0x6C3F9E, 'gloss')); m.scale.y = 1.15; b.add(m, mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.05, 8), mat(0x7A5A30), 0, 0.12, 0), ball(0.022, mat(0xFFFFFF), 0.04, 0.05, 0.066)); sides[1].q.add(b); grapes.push(b); }
      function badge(ok) { // round tick or cross
        var q = new THREE.Group(), bar = mat(0xFFFFFF); var disc = mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.05, 32), mat(ok ? 0x46B04A : 0xE0483C, 'gloss')); disc.rotation.x = Math.PI / 2; q.add(disc);
        (ok ? [[-0.045, -0.015, 0.08, -0.8], [0.025, 0.005, 0.15, 0.75]] : [[0, 0, 0.17, 0.785], [0, 0, 0.17, -0.785]]).forEach(function (p) { var x = mesh(K.roundBox(p[2], 0.034, 0.03, 0.012), bar, p[0], p[1], 0.035); x.rotation.z = p[3]; q.add(x); });
        g.add(q); return q;
      }
      var no = badge(false), yes = badge(true);
      return { group: g, zoom: 1.2, update: function (s, c) {
        var melt = ease(s, c.act0 + 0.5, c.open + 0.2), clink = ease(s, c.win - 0.15, c.win + 0.12) - ease(s, c.win + 0.35, c.win + 0.8);
        sides.forEach(function (d, k) { var h = 0.5 + (k === 0 ? 0.13 * melt : 0); d.liquid.scale.set(1, h, 1); d.liquid.position.y = h / 2 + 0.02; });
        sides[0].drink.color.copy(fresh).lerp(pale, melt); sides[0].drink.opacity = 0.72 - melt * 0.1;
        sides[0].q.position.x = -0.42 + clink * 0.12; sides[1].q.position.x = 0.42 - clink * 0.12; sides[0].q.rotation.z = -clink * 0.1; sides[1].q.rotation.z = clink * 0.1;
        ice.forEach(function (o, k) { var a = c.tip + 0.6 + k * 0.17, bob = sin(s * 2.2 + k * 2) * 0.012; o.visible = s > a - 0.45; o.position.set([-0.09, 0.1, 0][k], drop(s, a, 0.33 + [0, 0.02, 0.14][k] + melt * 0.16, 0.9) + bob, [0.05, 0.02, -0.06][k]); o.rotation.set(0.2 * k, k * 1.1, 0.15 - 0.2 * k); o.scale.setScalar(0.85 * (1 - melt * 0.82)); });
        grapes.forEach(function (o, k) { var a = c.act0 + 0.3 + k * 0.14; o.visible = s > a - 0.45; o.position.set(cos(k * 2.4) * 0.12, drop(s, a, 0.16 + Math.floor(k / 2) * 0.14, 1.1) + sin(s * 2 + k) * 0.008, sin(k * 2.4) * 0.12); o.rotation.set(0.4 * sin(k), k, 0.5 * cos(k)); shadows(o, s > a); });
        no.position.set(-0.42, 0.36, 0.33); yes.position.set(0.42, 0.36, 0.33); no.scale.setScalar(Math.max(1e-3, K.pop(s, c.why - 0.05, 0.4))); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.why + 0.2, 0.4)));
      } };
    },

    /** Closing shot: one small thing from each hack on the table. */
    outro: function () {
      var g = new THREE.Group(), items = [[O.bowl(), -0.92, 0.75], [O.pot(), -0.46, 0.8], [O.jar({ fill: 0x7FA332, lid: 0x2F7FE0 }), 0, 0.95], [O.jar({ fill: 0xD9964E, lid: 0x1FA6A0 }), 0.42, 0.95], [O.garlic(), 0.86, 1.1]];
      items.forEach(function (p) { p[0].position.x = p[1]; g.add(p[0]); });
      return { group: g, zoom: 0, update: function (s, c) { items.forEach(function (p, i) { var u = K.pop(s, c.start + 0.1 + i * 0.09, 0.4); p[0].scale.setScalar(Math.max(1e-3, p[2] * u)); p[0].position.y = Math.abs(sin(s * 5 + i * 0.8)) * 0.05; }); } };
    }
  };
  function lerp(a, b, u) { return a + (b - a) * u; }
})();
