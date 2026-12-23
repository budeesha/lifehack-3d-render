/** Opening looks. Each builds its things once and returns { update(t), reset() }. H.openingLight(ctx, t) paints light over the picture (720x1280). */
(function () {
  'use strict';
  var H = window.HACK, K = H.kit, mat = K.mat, mesh = K.mesh, ease = K.ease, lerp = K.lerp, pop = K.pop, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  H.openings = {};

  // ---------- painted light ----------
  function glow(ctx, x, y, r, rgb, a) {
    if (a <= 0 || r <= 0) return;
    var g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(0.35, 'rgba(' + rgb + ',' + a * 0.35 + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  /** Four-pointed sparkle with a soft halo. */
  function sparkle(ctx, x, y, r, a, rgb, turn) {
    if (a <= 0.01 || r <= 0.3) return;
    glow(ctx, x, y, r * 2.2, rgb, a * 0.55);
    ctx.save(); ctx.translate(x, y); ctx.rotate(turn || 0); ctx.fillStyle = 'rgba(255,253,240,' + a + ')'; ctx.beginPath();
    for (var i = 0; i < 4; i++) { var u = i * PI / 2; ctx.lineTo(cos(u) * r, sin(u) * r); ctx.quadraticCurveTo(0, 0, cos(u + PI / 2) * r, sin(u + PI / 2) * r); }
    ctx.fill(); ctx.restore();
  }
  function rays(ctx, x, y, len, a, rgb, turn, n) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(turn);
    var g = ctx.createRadialGradient(0, 0, 0, 0, 0, len); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); ctx.fillStyle = g;
    for (var i = 0; i < n; i++) { ctx.rotate(2 * PI / n); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len, -len * 0.09); ctx.lineTo(len, len * 0.09); ctx.fill(); }
    ctx.restore();
  }
  function trickTime(e, t, from) { var c = e.shot; return t < e.reveal ? lerp(c.act0 - 0.1, c.open, K.clamp01((t - from) / (e.reveal - from))) : Math.min(c.open + t - e.reveal, c.why - 0.05); }
  /** Hosts jump up at the reveal. */
  function jump(e, t, base) {
    e.hosts.forEach(function (r, i) {
      var at = e.reveal - 0.1 + i * 0.1; e.pose(r, t, 0, e.mouth(i ? 'mia' : 'leo', t), ease(t, at + 0.05, at + 0.3), 0, 0, i * 2);
      r.group.position.y += (pop(t, at, 0.45) - 1) * 1.5 + (base || 0); r.group.visible = t > at;
    });
  }
  function look(e, t, near) {
    var P = e.reveal, up = ease(t, P - 0.05, P + 0.5), k = Math.min(1, t / P);
    e.camera.position.set(lerp(near[0] * (1 - k * 0.7), 0, up), lerp(near[1], 3, up), lerp(near[2] - 0.45 * k, 8.8 - 0.25 * Math.max(0, t - P), up)); e.camera.lookAt(0, lerp(1.42, 1.46, up), lerp(0.98, 0, up));
  }
  function showAll(e) { e.kitchen.visible = true; e.hosts.forEach(function (r) { r.group.visible = true; }); e.props[0].group.scale.setScalar(1); e.props[0].group.position.set(0, H.TABLE_Y, 0.98); }

  // ---------- 1. magic: a dark kitchen, star dust circles the trick, then the light comes on ----------
  H.openings.magic = function (e) {
    var rand = K.rng(77), dust = [], stars = [];
    for (var i = 0; i < 70; i++) dust.push([rand(), rand(), rand(), rand()]);
    for (i = 0; i < 34; i++) stars.push([rand() * 720, rand() * 1280, rand(), rand()]);
    H.openingLight = function (ctx, t) {
      var P = e.reveal, on = ease(t, P - 0.05, P + 0.55), cx = 360, cy = 760, g;
      if (on < 1) { // night, with a warm pool of light around the trick
        ctx.globalCompositeOperation = 'multiply'; g = ctx.createRadialGradient(cx, cy, 90 + on * 900, cx, cy, 640 + on * 1500);
        var m = function (r, gr, b) { return 'rgb(' + [r, gr, b].map(function (v) { return Math.round(lerp(v, 255, on)); }).join(',') + ')'; };
        g.addColorStop(0, m(255, 236, 205)); g.addColorStop(0.45, m(150, 110, 190)); g.addColorStop(1, m(38, 30, 96)); ctx.fillStyle = g; ctx.fillRect(0, 0, 720, 1280);
      }
      ctx.globalCompositeOperation = 'lighter';
      stars.forEach(function (p) { sparkle(ctx, p[0], p[1], 5 + p[2] * 11, (1 - on) * (0.35 + 0.65 * Math.pow(sin(t * 3 + p[3] * 7), 2)), '150,170,255', 0); });
      glow(ctx, cx, cy, 420, '255,196,92', 0.34 * (1 - on));
      dust.forEach(function (p, i) { // two ribbons spiral up around the trick, then fly outward
        var life = (p[0] + t * 0.62) % 1, ang = life * 9 + (i % 2) * PI + p[1] * 0.35, wide = 215 * (0.55 + 0.45 * sin(life * PI)), out = Math.max(0, t - P), fly = 1 + out * 3.4;
        var x = cx + cos(ang) * wide * fly, y = 1010 - life * 560 + sin(ang) * 46; y = cy + (y - cy) * fly;
        sparkle(ctx, x, y, (6 + p[2] * 17) * (1 + out), sin(life * PI) * (1 - ease(t, P + 0.3, P + 1.1)) * Math.min(1, t * 4 + 0.35), i % 3 ? '255,206,96' : '255,140,214', p[3] + t);
      });
      var f = ease(t, P - 0.1, P + 0.04) * (1 - ease(t, P + 0.04, P + 0.4)); glow(ctx, cx, cy, 800, '255,214,140', 0.5 * f); rays(ctx, cx, cy, 1000, 0.26 * f, '255,232,170', t * 0.5, 12);
    };
    return { update: function (t) { jump(e, t); e.props[0].update(trickTime(e, t, 0), e.shot); look(e, t, [0.7, 2.15, 5.3]); }, reset: function () { showAll(e); } };
  };

  // ---------- 2. gift: a present opens and the trick rises out of it ----------
  H.openings.gift = function (e) {
    var g = new THREE.Group(), lid = new THREE.Group(), red = mat(0xD61F4F, 'gloss'), dark = mat(0xB8123F, 'gloss'), gold = mat(0xF2A900, 'gloss'), S = 0.8, i;
    var side = K.roundBox(S, 0.62, 0.07, 0.03);
    [0, 1, 2, 3].forEach(function (k) { var w = new THREE.Group(); w.add(mesh(side, red, 0, 0.31, S / 2 - 0.03), mesh(K.roundBox(0.17, 0.63, 0.04, 0.015), gold, 0, 0.31, S / 2 + 0.02)); w.rotation.y = k * PI / 2; g.add(w); });
    lid.add(mesh(K.roundBox(S + 0.12, 0.17, S + 0.12, 0.05), dark), mesh(K.roundBox(0.17, 0.19, S + 0.14, 0.03), gold), mesh(K.roundBox(S + 0.14, 0.19, 0.17, 0.03), gold));
    [-1, 1].forEach(function (k) { var loop = mesh(new THREE.TorusGeometry(0.15, 0.055, 14, 32), gold, k * 0.17, 0.21, 0); loop.scale.set(1.15, 0.8, 1.3); loop.rotation.z = k * 0.45; lid.add(loop); });
    lid.add(mesh(new THREE.SphereGeometry(0.085, 20, 16), gold, 0, 0.15, 0)); g.add(lid); g.position.set(0, H.TABLE_Y, 0.98); e.scene.add(g);
    var rand = K.rng(12), bits = []; for (i = 0; i < 60; i++) bits.push([rand() - 0.5, rand(), rand(), rand()]);
    var OPEN = 0.45;
    H.openingLight = function (ctx, t) {
      var u = ease(t, OPEN - 0.05, OPEN + 0.25), fade = 1 - ease(t, e.reveal + 0.25, e.reveal + 1); ctx.globalCompositeOperation = 'lighter';
      rays(ctx, 360, 800, 950, 0.3 * u * fade, '255,214,120', t * 0.45, 14); glow(ctx, 360, 790, 400, '255,214,130', 0.5 * u * fade);
      bits.forEach(function (p) { var v = t - OPEN - p[1] * 0.35; if (v > 0) sparkle(ctx, 360 + p[0] * 950 * (1 - Math.exp(-v * 2.2)), 800 - (520 + p[2] * 620) * (1 - Math.exp(-v * 2.4)) + 210 * v * v, 8 + p[3] * 17, 1 - ease(v, 0.7, 1.7), p[3] > 0.5 ? '255,205,90' : '255,130,170', v * 2 + p[1]); });
    };
    return { update: function (t) {
      var P = e.reveal, wob = t < OPEN ? sin(t * 46) * 0.05 * ease(t, 0, OPEN) : 0, fly = Math.max(0, t - OPEN), gone = ease(t, P - 0.12, P + 0.12), rise = pop(t, OPEN + 0.05, 0.45);
      g.visible = gone < 1; g.scale.set(1 + gone * 0.25, Math.max(1e-3, (1 - gone) * (1 - wob)), 1 + gone * 0.25); g.rotation.set(0, 0.5 + wob, wob * 0.5);
      lid.position.set(fly * 1.1, 0.68 + fly * 4.2 - fly * fly * 1.2 + Math.abs(wob), -fly * 0.6); lid.rotation.set(-fly * 2.2, 0, -fly * 3);
      jump(e, t); var o = e.props[0].group; o.visible = t > OPEN; o.scale.setScalar(Math.max(1e-3, lerp(0.3, 1, gone) * rise + (1 - gone) * rise * 0.38)); o.position.set(0, H.TABLE_Y + (1 - gone) * 0.6 * rise, 0.98);
      e.props[0].update(trickTime(e, t, OPEN), e.shot); look(e, t, [0.5, 2.5, 5.9]);
    }, reset: function () { showAll(e); g.visible = false; } };
  };

  // ---------- 3. sky: a dreamy sunset above the clouds, the trick floats on a cloud ----------
  H.openings.sky = function (e) {
    var g = new THREE.Group(), i, rand = K.rng(9), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 8; c.height = 512;
    var gr = x.createLinearGradient(0, 0, 0, 512); [[0, '#5B4FC4'], [0.3, '#A66BD8'], [0.52, '#FF8FB5'], [0.72, '#FFC08F'], [1, '#FFE6B0']].forEach(function (p) { gr.addColorStop(p[0], p[1]); }); x.fillStyle = gr; x.fillRect(0, 0, 8, 512);
    var tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding;
    var back = mesh(new THREE.PlaneGeometry(22, 15), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false }), 0, 0.6, -9); back.castShadow = back.receiveShadow = false; g.add(back);
    ['#FF6B8B', '#FFA24D', '#FFE066', '#7EDB8A', '#6FB7FF', '#B28DFF'].forEach(function (h, n) { var m = new THREE.MeshBasicMaterial({ color: new THREE.Color(h).convertSRGBToLinear(), toneMapped: false, transparent: true, opacity: 0.8 }), arc = mesh(new THREE.TorusGeometry(3.3 - n * 0.17, 0.088, 10, 70, PI), m, 0, 0.1, -6.5); arc.castShadow = arc.receiveShadow = false; g.add(arc); });
    var white = new THREE.MeshStandardMaterial({ color: new THREE.Color(0xCDB4DB).convertSRGBToLinear(), roughness: 0.9, emissive: new THREE.Color(0xFF9DB8).convertSRGBToLinear(), emissiveIntensity: 0.16 }), puff = new THREE.SphereGeometry(1, 26, 20), clouds = [];
    function cloud(cx, cy, cz, w, n, drift) { var o = new THREE.Group(); for (var j = 0; j < n; j++) { var u = n > 1 ? j / (n - 1) * 2 - 1 : 0, r = w * (0.24 + 0.17 * (1 - u * u) + rand() * 0.07), m = mesh(puff, white, u * w * 0.85, r * 0.3 + rand() * w * 0.05, (rand() - 0.5) * w * 0.3); m.scale.setScalar(r); m.castShadow = false; o.add(m); } o.position.set(cx, cy, cz); g.add(o); clouds.push([o, cx, drift]); return o; }
    cloud(-2.4, 2.9, -5, 0.9, 6, 0.2); cloud(2.3, 3.5, -5.4, 0.75, 5, -0.18); cloud(-2.3, 0.7, -3.6, 1.1, 6, 0.12); cloud(2.4, 0.5, -3.4, 1.2, 6, -0.12);
    // The cloud that carries the trick: flat on top at table height
    var base = new THREE.Group(); [[0, 0.36, 0.95, 0.66], [-0.75, 0.3, 0.98, 0.56], [0.75, 0.3, 0.98, 0.56], [-1.35, 0.22, 0.85, 0.46], [1.35, 0.22, 0.85, 0.46], [-0.4, 0.05, 1.3, 0.5], [0.42, 0.05, 1.3, 0.52], [-1.05, 0.0, 1.2, 0.42], [1.05, 0.0, 1.2, 0.42], [0, -0.25, 1.1, 0.6]].forEach(function (p) { var m = mesh(puff, white, p[0], p[1], p[2]); m.scale.set(p[3], p[3] * 0.72, p[3]); m.castShadow = false; base.add(m); });
    var top = mesh(puff, white, 0, H.TABLE_Y - 0.12, 0.98); top.scale.set(1.45, 0.13, 0.62); base.add(top); g.add(base); for (i = 0; i < 5; i++) cloud(-2.4 + i * 1.2, -1.15 + (i % 2) * 0.18, 0.2, 0.85, 5, 0); e.scene.add(g);
    var tw = []; for (i = 0; i < 40; i++) tw.push([rand() * 720, rand() * 900, rand(), rand()]);
    H.openingLight = function (ctx, t) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, 360, 700, 620, '255,214,150', 0.28); tw.forEach(function (p) { sparkle(ctx, p[0], p[1] - t * 26 * p[2], 5 + p[2] * 14, Math.pow(sin(t * 2.6 + p[3] * 7), 2) * 0.95, p[3] > 0.5 ? '255,240,200' : '255,190,230', 0); });
      var P = e.reveal, f = ease(t, P - 0.05, P + 0.08) * (1 - ease(t, P + 0.1, P + 0.7)); rays(ctx, 360, 780, 950, 0.3 * f, '255,240,190', t * 0.4, 14); };
    return { update: function (t) {
      g.visible = true; e.kitchen.visible = false; clouds.forEach(function (p) { p[0].position.x = p[1] + p[2] * t * 2; }); var bob = sin(t * 2.4) * 0.035; base.position.y = bob;
      jump(e, t, bob); e.props[0].group.position.y = H.TABLE_Y + bob; e.props[0].update(trickTime(e, t, 0), e.shot); look(e, t, [0.7, 2.1, 5.6]);
    }, reset: function () { showAll(e); g.visible = false; } };
  };
})();
