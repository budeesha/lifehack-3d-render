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
  var ISLAND = /^island/.test(window.HACK_SOUND.open || 'island'), SOUND = window.HACK_SOUND, LINES = SOUND.lines, SHOTS = SOUND.hacks.concat([{ id: 'outro', start: SOUND.outroStart, end: SOUND.dur + 1, name: null, color: '#F2705E' }]);
  function mouth(who, s) { var m = SOUND.mouth[who], i = s * 30, k = Math.floor(i), v = m[k] || 0; return v + ((m[k + 1] || 0) - v) * (i - k); }
  function during(s, a, b) { return ease(s, a - 0.1, a + 0.2) * (1 - ease(s, b - 0.1, b + 0.2)); }
  function talking(s, who) { var v = 0; for (var k in LINES) if (LINES[k].who.indexOf(who) >= 0) v = Math.max(v, during(s, LINES[k].at, LINES[k].end)); return v; }
  function shotAt(s) { for (var i = SHOTS.length - 1; i > 0; i--) if (s >= SHOTS[i].start) return i; return 0; }

  function contents() {
    var kitchen = H.rooms.kitchen(); scene.add(kitchen);
    function host(type, x) {
      var rig = H.createHost(type);
      rig.group.position.set(x, 0.3, 0.02);
      rig.group.rotation.y = x < 0 ? 0.22 : -0.22;
      scene.add(rig.group); rig.side = x < 0 ? 1 : -1;
      return rig;
    }
    var a = host('leo', -0.64), b = host('mia', 0.64);
    function pose(r, t, talk, open, cheer, reach, wave, seed) {
      var p = t * 2.1 + seed;
      r.waist.rotation.set(0.05 + sin(p) * 0.02 + reach * 0.05, 0, sin(p * 0.7) * 0.025);
      r.head.rotation.set(talk * sin(t * 9 + seed) * 0.06 - cheer * 0.1 + reach * 0.07, r.side * 0.16 * (1 - cheer) * (1 - wave) + sin(p * 0.5) * 0.05, sin(p * 0.6) * 0.05 + talk * sin(t * 5) * 0.05);
      r.shoulderL.rotation.set(-0.45 - talk * (0.5 + 0.3 * sin(t * 6.5)) - cheer * 2.1 - reach * 0.4, 0, cheer * 0.35);
      r.shoulderR.rotation.set(-0.45 - talk * (0.35 + 0.3 * sin(t * 5.2 + 1)) - cheer * 2.1 - reach * 0.4, 0, -cheer * 0.35);
      // Wave with the outside arm
      var arm = r.side > 0 ? r.shoulderR : r.shoulderL; arm.rotation.x -= wave * 2.1; arm.rotation.z += -r.side * wave * (0.45 + 0.3 * sin(t * 10 + seed));
      r.setFace(Math.max(open, cheer * 0.55), t, seed);
      r.group.position.y = 0.3 + cheer * Math.abs(sin(t * 7 + seed)) * 0.09;
    }
    var props = SHOTS.map(function (c) { var p = H.hacks[c.id](); p.group.position.set(0, H.TABLE_Y, 0.98); p.group.visible = false; scene.add(p.group); return p; });

    // Opening "table": the first trick at double speed in close-up, then the hosts jump up from behind the table with the result
    var bits = K.many(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }), 90), rand = K.rng(41), bit = [], tint = new THREE.Color();
    for (var j = 0; j < 90; j++) {
      bit.push([(rand() - 0.5) * 3.4, 2.6 + rand() * 2.4, -0.5 - rand() * 0.6, 0.026 + rand() * 0.022, rand() * 0.12]);
      bits.setColorAt(j, tint.setHex([0xF2705E, 0xFFD046, 0x1FA6A0, 0x84C416, 0x7A4FB5][j % 5]).convertSRGBToLinear());
    }
    bits.visible = false; bits.castShadow = false; scene.add(bits);
    function opening(t) {
      var c = SHOTS[0], P = SOUND.reveal, up = ease(t, P, P + 0.45), s = t < P ? K.lerp(c.act0 - 0.1, c.open, t / P) : Math.min(c.open + t - P, c.why - 0.05);
      [a, b].forEach(function (r, i) {
        var at = P - 0.1 + i * 0.1, who = i ? 'mia' : 'leo', cheer = ease(t, at + 0.05, at + 0.3);
        pose(r, t, 0, mouth(who, t), cheer, 0, 0, i * 2);
        r.group.position.y += (K.pop(t, at, 0.42) - 1) * 1.5; r.group.visible = t > at;
      });
      props.forEach(function (p, i) { p.group.visible = i === 0; });
      props[0].update(s, c);
      bits.visible = t > P;
      bit.forEach(function (p, i) { var v = Math.max(0, t - P - p[4]); bits.set(i, p[0] * Math.min(1, 0.25 + v), 1.2 + p[1] * v - 2.6 * v * v, p[2], v > 0 ? p[3] : 0); });
      var x = K.lerp(0.75 - 0.5 * t / P, 0, up), y = K.lerp(2.15, 3.0, up), z = K.lerp(5.2 - 0.35 * Math.min(1, t / P), 8.8 - 0.25 * Math.max(0, t - P), up);
      camera.position.set(x, y, z); camera.lookAt(0, K.lerp(1.42, 1.46, up), K.lerp(0.98, 0, up));
    }

    var LOOKS = { magic: H.openings.magic, gift: H.openings.gift, sky: H.openings.sky };
    var stage = LOOKS[SOUND.open] && LOOKS[SOUND.open]({ scene: scene, camera: camera, kitchen: kitchen, hosts: [a, b], props: props, pose: pose, mouth: mouth, shot: SHOTS[0], reveal: SOUND.reveal, end: H.INTRO });
    return function (s) {
      if (stage) { if (s < H.INTRO) { props.forEach(function (p, i) { p.group.visible = i === 0; }); return stage.update(s); } stage.reset(); }
      if (SOUND.open === 'table') { if (s < H.INTRO) return opening(s); bits.visible = false; a.group.visible = b.group.visible = true; }
      var n = shotAt(s), c = SHOTS[n], prop = props[n], last = n === SHOTS.length - 1;
      var cheer = last ? 0 : ease(s, c.win - 0.1, c.win + 0.3) * (1 - ease(s, c.why - 0.35, c.why + 0.05)), act = last ? 0 : during(s, c.act0, c.act1), wave = last ? ease(s, LINES.follow.at - 0.1, LINES.follow.at + 0.3) : 0;
      pose(a, s, talking(s, 'leo') * (1 - cheer), mouth('leo', s), cheer, act, wave, 0);
      pose(b, s, talking(s, 'mia') * (1 - cheer), mouth('mia', s), cheer, act, wave, 2);
      props.forEach(function (p, i) { p.group.visible = i === n; });
      prop.update(s, c);
      // Drift in while they explain, go closer for the action, pull back for the result
      var near = last ? 0 : prop.zoom * ease(s, c.act0 - 0.5, c.act0 + 0.3) * (1 - ease(s, c.win - 0.1, c.win + 0.5)), push = 0.4 * ease(s, c.start, c.start + 5), side = last ? 0 : (n % 2 ? 1 : -1);
      camera.position.set(side * 0.28 * Math.cos(Math.min(1, (s - c.start) / 8) * Math.PI), 3.0 + near * 0.1, 9.0 - push - near); camera.lookAt(0, 1.46 - near * 0.13, 0);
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
    var n = shotAt(t), c = SHOTS[n], i;
    function cap(key, y, size, from, to, fill, ink) { label(LINES[key].caption, y, size, between(t, from, to), fill, ink); }
    label(SOUND.title, 215, 104, between(t, -1, !ISLAND ? H.INTRO : SHOTS[0].tip - 0.05), null, '#FFD93B');
    if (n < SHOTS.length - 1) {
      var go = LINES['go' + n].at, tip = LINES['tip' + n].at;
      if (t > c.tip - 0.1) label([(n + 1) + ' of ' + (SHOTS.length - 1)], 74, 30, 1, c.color, '#FFFFFF');
      cap('tip' + n, 222, 50, tip, go - 0.05, '#FFFDF6', '#3B2413');
      cap('go' + n, 222, 88, go, c.open, null, '#FFD93B');
      cap('win' + n, 222, 96, c.win, c.end + 1, null, '#8FE36B');
      cap('why' + n, 1010, 44, c.why, c.end + 1, '#FFFDF6', '#3B2413');
      for (i = 0; i < c.beats.length; i++) { var d = (c.act1 - c.act0 - 0.55) / c.beats.length, at = c.act0 + 0.55 + i * d; label([c.beats[i]], 1010, 58, between(t, at, i < c.beats.length - 1 ? at + d : c.win), '#1FA6A0', '#FFFFFF'); }
    } else { cap('ask', 205, 64, LINES.ask.at, LINES.follow.at - 0.05, null, '#FFD93B'); cap('follow', 205, 76, LINES.follow.at, 999, null, '#FFD93B'); }
    for (i = !ISLAND ? 0 : 1; i < SHOTS.length; i++) wipe(t - SHOTS[i].start, i);
    ctx.restore();
  }
  /** Coloured panel with the hack's number, sweeping across at each change of scene. */
  function wipe(d, i) {
    if (Math.abs(d) > 0.45) return;
    var c = SHOTS[i], u = (d + 0.45) / 0.9, l = 800 - 880 * ease(u, 0, 0.32), r = 800 - 880 * ease(u, 0.68, 1);
    ctx.save(); ctx.beginPath(); ctx.moveTo(l + 80, 0); ctx.lineTo(r + 80, 0); ctx.lineTo(r - 80, 1280); ctx.lineTo(l - 80, 1280); ctx.closePath(); ctx.fillStyle = c.color; ctx.fill(); ctx.clip();
    if (c.name) { label([String(i + 1)], 520, 300, 1, null, '#FFD93B'); label(c.name, 790, 78, 1, null, '#FFFFFF'); }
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
      if (!ISLAND) { showRoom(t); return scene; }
      flash = ease(t, H.INTRO - 0.35, H.INTRO - 0.04) * (1 - ease(t, H.INTRO, H.INTRO + 0.4));
      if (t < H.INTRO) {
        if (!showIsland) showIsland = H.island(skyScene, camera);
        showIsland(t); return skyScene;
      }
      if (camera.fov !== 30) { camera.fov = 30; camera.updateProjectionMatrix(); }
      showRoom(t); return scene;
    };
    var drawCaptions = captions;
    captions = function (t) {
      if (flash > 0) { ctx.globalAlpha = flash; ctx.fillStyle = '#FFE9BC'; ctx.fillRect(0, 0, W, HT); ctx.globalAlpha = 1; }
      if (H.openingLight && t < H.INTRO) { ctx.save(); ctx.scale(W / 720, HT / 1280); H.openingLight(ctx, t); ctx.restore(); }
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
