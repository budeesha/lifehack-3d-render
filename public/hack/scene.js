/**
 * Life-hack sample. Every frame is drawn from the time alone (HACK.frame(t)), so frames can be
 * rendered in any order and split across several computers.
 * URL options: w, h (size), aa=0 (faster edges), play=1 (preview), object=<name> (inspect one object)
 */
(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, ease = K.ease, pop = K.pop, sin = Math.sin;
  var q = new URLSearchParams(location.search);
  var W = +(q.get('w') || 720), HT = +(q.get('h') || 1280), DUR = 0;
  var out = document.getElementById('out'), ctx = out.getContext('2d');
  out.width = W; out.height = HT;

  var gl = document.createElement('canvas');
  var renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: q.get('aa') !== '0', preserveDrawingBuffer: true });
  renderer.setSize(W, HT, false);
  var scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, W / HT, 0.3, 260);

  // Borrow the game's colour handling and baked sky reflections, but use a small indoor light set
  var skyScene = new THREE.Scene();
  window.GAME.VfxPost.init(renderer, skyScene, camera);
  scene.environment = skyScene.environment;
  scene.background = new THREE.Color(0xF3D9A4).convertSRGBToLinear();
  var sun = new THREE.DirectionalLight(0xFFECC8, 2.1);
  sun.position.set(-3.4, 5.6, 5.2); sun.target.position.set(0, 0.8, 0); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  var sc = sun.shadow.camera; sc.left = -2.6; sc.right = 2.6; sc.top = 2.9; sc.bottom = -2.6; sc.near = 1; sc.far = 14;
  scene.add(sun, sun.target, new THREE.HemisphereLight(0xCFE8FF, 0xA8743C, 0.55));

  // Times and mouth shapes measured from the recorded voices (sound/make_sound.py)
  var SOUND = window.HACK_SOUND, C = SOUND.cues;
  function mouth(who, s) { var m = SOUND.mouth[who], i = s * 30, k = Math.floor(i), v = m[k] || 0; return v + ((m[k + 1] || 0) - v) * (i - k); }
  function talking(s, line) { return ease(s, C[line] - 0.1, C[line] + 0.2) * (1 - ease(s, C[line + 'End'] - 0.1, C[line + 'End'] + 0.2)); }
  /** Real seconds to action time, so each action waits for its words. */
  function actionTime(s) {
    var k = [[H.INTRO, 0.9], [C.put + 0.2, 1.7], [C.put + 1.8, 3.3], [C.rattleStart, 4.2], [C.rattleStart + 0.3, 4.5], [C.rattleEnd - 0.4, 6.5], [C.rattleEnd, 6.9], [C.open, 7]], i;
    for (i = 1; i < k.length; i++) if (s < k[i][0]) return k[i - 1][1] + (s - k[i - 1][0]) / (k[i][0] - k[i - 1][0]) * (k[i][1] - k[i - 1][1]);
    return 7 + s - C.open;
  }

  function contents() {
    scene.add(H.rooms.kitchen());
    var T = H.TABLE_Y, TZ = 0.98;
    function host(type, x) {
      var rig = H.createHost(type);
      rig.group.position.set(x, 0.3, 0.02);
      rig.group.rotation.y = x < 0 ? 0.22 : -0.22;
      scene.add(rig.group); rig.side = x < 0 ? 1 : -1;
      return rig;
    }
    var a = host('leo', -0.64), b = host('mia', 0.64);
    function pose(r, t, talk, open, cheer, seed) {
      var p = t * 2.1 + seed;
      r.waist.rotation.set(0.05 + sin(p) * 0.02, 0, sin(p * 0.7) * 0.025);
      r.head.rotation.set(talk * sin(t * 9 + seed) * 0.06 - cheer * 0.1, r.side * 0.16 * (1 - cheer) + sin(p * 0.5) * 0.05, sin(p * 0.6) * 0.05 + talk * sin(t * 5) * 0.05);
      r.shoulderL.rotation.set(-0.45 - talk * (0.5 + 0.3 * sin(t * 6.5)) - cheer * 2.1, 0, cheer * 0.35);
      r.shoulderR.rotation.set(-0.45 - talk * (0.35 + 0.3 * sin(t * 5.2 + 1)) - cheer * 2.1, 0, -cheer * 0.35);
      r.setFace(Math.max(open, cheer * 0.55), t, seed);
      r.group.position.y = 0.3 + cheer * Math.abs(sin(t * 7 + seed)) * 0.09;
    }

    var low = O.bowl({ color: 0x3E9BD6 }), top = O.bowl({ color: 0xE8793C }), pair = new THREE.Group();
    top.rotation.x = Math.PI; pair.add(low, top); scene.add(pair);
    var r = K.rng(2026), cloves = [], skins = [], i;
    for (i = 0; i < 8; i++) {
      var c = { raw: O.clove(), done: O.clove({ peeled: true }), x: (i % 3 - 1) * 0.12 + r() * 0.03, z: (Math.floor(i / 3) - 1) * 0.11, y: 0.1 + (i % 2) * 0.05, rz: 1.1 + r() * 0.9, ry: r() * 6 };
      pair.add(c.raw, c.done); cloves.push(c);
    }
    for (i = 0; i < 16; i++) { var s = O.skin(); scene.add(s); skins.push({ o: s, a: r() * 6.28, v: 0.35 + r() * 0.5, u: 1.5 + r() * 0.9, w: r() * 8 }); }
    var bulb = O.garlic(); scene.add(bulb); bulb.position.set(-0.85, T, TZ + 0.05);

    // t = place in the action (stretched to fit the words), s = real seconds (for steady wobbles)
    return function (t, s) {
      var cheer = ease(s, C.peeled - 0.1, C.peeled + 0.3) * (1 - ease(s, C.why - 0.35, C.why + 0.05));
      pose(a, s, talking(s, 'hook') + talking(s, 'put'), mouth('leo', s), cheer, 0);
      pose(b, s, talking(s, 'shake') + talking(s, 'why'), mouth('mia', s), cheer, 2);
      var shut = ease(t, 3.6, 4.2), open = ease(t, 7.0, 7.5), shake = ease(t, 4.2, 4.5) - ease(t, 6.5, 6.9);
      pair.position.set(sin(s * 31) * 0.07 * shake, T + shake * (0.05 + Math.abs(sin(s * 24)) * 0.12), TZ + shake * 0.12);
      pair.rotation.z = sin(s * 27) * 0.2 * shake;
      pair.scale.setScalar(1.12);
      top.visible = t > 3.3;
      top.traverse(function (o) { if (o.isMesh) o.castShadow = shut > 0.97; }); // a lowering bowl would black out a face
      top.position.set(open * 0.72, 0.68 + (1 - shut) * 1.1 + sin(open * Math.PI) * 0.35 - open * 0.68 + open * 0.34, open * 0.02);
      top.position.y = Math.max(top.position.y, 0.34);
      var peeled = t > 5.6;
      cloves.forEach(function (c, k) {
        var fall = ease(t, 1.7 + k * 0.16, 2.1 + k * 0.16), o = peeled ? c.done : c.raw;
        c.raw.visible = !peeled && fall > 0; c.done.visible = peeled;
        o.position.set(c.x + shake * sin(s * 40 + k) * 0.05, c.y + (1 - fall) * 1.2 + shake * Math.abs(sin(s * 29 + k * 2)) * 0.12, c.z);
        o.rotation.set(0, c.ry, c.rz + shake * s * 9);
        // Reveal: the peeled cloves hop out and line up in front of the bowl
        var hop = ease(t, 7.5 + k * 0.07, 7.95 + k * 0.07);
        if (hop > 0) {
          o.position.lerp(new THREE.Vector3((k - 3.5) * 0.15, 0.005, 0.36), hop); o.position.y += sin(hop * Math.PI) * 0.45;
          o.rotation.set(0, c.ry * (1 - hop), c.rz * (1 - hop)); o.scale.setScalar(1 + hop * 0.35);
        } else o.scale.setScalar(1);
      });
      var f = t - 7.15;
      skins.forEach(function (s) {
        s.o.visible = f > 0; if (f <= 0) return;
        var y = T + 0.45 + s.u * f - 2.3 * f * f, g = Math.min(f, 1.15);
        s.o.position.set(Math.cos(s.a) * s.v * g, Math.max(T + 0.03, y), TZ + Math.sin(s.a) * s.v * g * 0.5);
        s.o.rotation.set(s.w + g * 5, s.w * 2 + g * 4, g * 3);
      });
      var push = ease(t, 0, 4) * 0.45 - ease(t, 7, 8) * 0.3;
      camera.position.set(sin(s * 0.35) * 0.18, 3.0, 9.0 - push); camera.lookAt(0, 1.46, 0);
    };
  }

  // ---------- captions ----------
  var FONT = '"Poppins","Trebuchet MS","DejaVu Sans",sans-serif';
  function rr(x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function label(lines, cy, size, s, fill, ink) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(360, cy); ctx.scale(s, s);
    ctx.font = '800 ' + size + 'px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var w = Math.max.apply(null, lines.map(function (l) { return ctx.measureText(l).width; }));
    var k = Math.min(1, 610 / w), lh = size * 1.22, bw = w * k + 64, bh = lines.length * lh + 36;
    if (fill) { ctx.shadowColor = 'rgba(40,20,5,.35)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 7; rr(-bw / 2, -bh / 2, bw, bh, 30); ctx.fillStyle = fill; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 5; ctx.strokeStyle = '#4A2B12'; ctx.stroke(); }
    ctx.scale(k, k);
    lines.forEach(function (l, i) {
      var y = (i - (lines.length - 1) / 2) * lh;
      if (!fill) { ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.24; ctx.strokeStyle = '#4A2B12'; ctx.strokeText(l, 0, y); }
      ctx.fillStyle = ink; ctx.fillText(l, 0, y);
    });
    ctx.restore();
  }
  function between(t, a, b) { return pop(t, a, 0.4) * (1 - ease(t, b - 0.2, b)); }
  function captions(t) {
    ctx.save(); ctx.scale(W / 720, HT / 1280);
    label(['THE GARLIC', 'BOWL TRICK'], 205, 78, between(t, -1, Math.max(C.hookEnd + 0.1, H.INTRO + 0.4)), null, '#FFD93B');
    label(['Put the cloves', 'between two bowls'], 200, 50, between(t, C.put, C.shake - 0.05), '#FFFDF6', '#3B2413');
    label(['SHAKE IT!'], 200, 92, between(t, C.shake, C.open), null, '#FFD93B');
    label(['Peeled!'], 170, 92, between(t, C.peeled, 99), null, '#8FE36B');
    label(['Why: shaking rubs', 'the skins loose'], 1120, 42, between(t, C.why, 99), '#FFFDF6', '#3B2413');
    ctx.restore();
  }

  var update;
  if (q.get('object')) {
    var obj = O[q.get('object')](); scene.add(obj); DUR = 4;
    var g = K.mesh(new THREE.CircleGeometry(3, 40), K.mat(0xF3D9A4)); g.rotation.x = -Math.PI / 2; scene.add(g);
    update = function (t) { obj.rotation.y = t * Math.PI / 2; camera.position.set(0, 0.95, 2.6); camera.lookAt(0, 0.28, 0); };
    captions = function () {};
  } else {
    var flash = 0, showRoom = contents(), showIsland = null;
    DUR = SOUND.dur;
    update = function (t) {
      flash = ease(t, H.INTRO - 0.35, H.INTRO - 0.04) * (1 - ease(t, H.INTRO, H.INTRO + 0.4));
      if (t < H.INTRO) {
        if (!showIsland) showIsland = H.island(skyScene, camera);
        showIsland(t); return skyScene;
      }
      if (camera.fov !== 30) { camera.fov = 30; camera.updateProjectionMatrix(); }
      showRoom(actionTime(t), t); return scene;
    };
    var drawCaptions = captions;
    captions = function (t) {
      if (flash > 0) { ctx.globalAlpha = flash; ctx.fillStyle = '#FFE9BC'; ctx.fillRect(0, 0, W, HT); ctx.globalAlpha = 1; }
      drawCaptions(t);
    };
  }

  H.duration = DUR;
  H.frame = function (t) { renderer.render(update(t) || scene, camera); ctx.drawImage(gl, 0, 0, W, HT); captions(t); };
  H.jpeg = function (t) { H.frame(t); return out.toDataURL('image/jpeg', 0.93); };
  H.info = function () { var g = renderer.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); return { gpu: x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : '?', calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }; };
  H.frame(H.INTRO); H.ready = true;
  if (q.get('play') !== null) (function loop(ms) { H.frame(ms / 1000 % DUR); requestAnimationFrame(loop); })(0);
})();
