(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var V = K.V, lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear, many = K.many, drop = K.drop;

  H.hacks['snack-bag-fold'] = function () {
    var g = new THREE.Group(), i, RED = 0xD8322E, LIGHT = 0xE8574A;
    var bag = new THREE.Group(), inner = new THREE.Group(); inner.position.y = -0.3; bag.add(inner); g.add(bag);
    var body = mesh(K.roundBox(0.54, 0.5, 0.24, 0.11), mat(RED, 'gloss'), 0, 0.25, 0); inner.add(body);
    var logo = ball(1, mat(0xF7C531, 'gloss'), 0, 0.26, 0.105); logo.scale.set(0.15, 0.11, 0.04); inner.add(logo);
    var stripe = mesh(K.roundBox(0.5, 0.05, 0.25, 0.024), mat(0xFFF3DC, 'gloss'), 0, 0.08, 0); inner.add(stripe);
    var top = mesh(K.roundBox(0.3, 0.24, 0.16, 0.03), mat(RED, 'gloss'), 0, 0.58, 0); inner.add(top);
    var corners = [-1, 1].map(function (k) { var p = new THREE.Group(); p.position.set(k * 0.27, 0.47, 0); var c = mesh(K.roundBox(0.13, 0.24, 0.16, 0.03), mat(LIGHT, 'gloss'), -k * 0.065, 0.12, 0); p.add(c); inner.add(p); return p; });
    var roll = mesh(new THREE.CylinderGeometry(1, 1, 0.54, 20), mat(RED, 'gloss')); roll.rotation.z = Math.PI / 2; inner.add(roll);
    var chipM = mat(0xF7C531, 'gloss'), chipG = new THREE.SphereGeometry(0.1, 16, 10); chipG.scale(1, 0.3, 1);
    var inChips = [[-0.06, 0.71, 0.6], [0.05, 0.73, -0.5], [0.0, 0.68, 0.1]].map(function (p) { var m = mesh(chipG, chipM, p[0], p[1], 0); m.rotation.set(1.2, 0, p[2]); inner.add(m); return m; });
    var outChips = [0, 1, 2].map(function () { var m = mesh(chipG, chipM); g.add(m); return m; });
    var no = O.badge(false), yes = O.badge(true); g.add(no, yes);
    return { group: g, zoom: 1.0, update: function (s, c) {
      var L = c.act1 - c.act0, lean = ease(s, c.tip + 0.2, c.tip + 0.8) * (1 - ease(s, c.tip + 1.5, c.tip + 2.0));
      var squeeze = ease(s, c.go - 0.7, c.go + 0.1), fold = ease(s, c.act0, c.act0 + L * 0.35), rl = ease(s, c.act0 + L * 0.35, c.act0 + L * 0.8), tuck = ease(s, c.act0 + L * 0.8, c.act1);
      var flip = ease(s, c.open - 0.1, c.open + 0.45) * (1 - ease(s, c.why - 0.1, c.why + 0.5)), shake = flip > 0.95 ? sin(s * 24) * 0.12 : 0;
      bag.position.set(0, 0.3 + flip * 0.12, 0); bag.rotation.set(0, 0, lean * 0.75 + flip * Math.PI + shake); shadows(bag, flip === 0);
      body.scale.set(1, 1, 1 - squeeze * 0.25 + tuck * 0.05 * sin(tuck * Math.PI));
      corners.forEach(function (p, k) { var d = k ? 1 : -1; p.rotation.z = -d * fold * 2.0; p.scale.set(1, 1 - rl * 0.6, 1 - squeeze * 0.2); p.position.y = 0.47 - rl * 0.0; p.visible = rl < 0.98; });
      top.scale.set(1, Math.max(0.05, 1 - rl * 0.95), 1 - squeeze * 0.2); top.position.y = lerp(0.58, 0.49, rl); top.visible = rl < 0.98;
      var rr = 0.015 + rl * 0.05; roll.visible = rl > 0.02; roll.scale.set(rr, 1, rr); roll.position.set(0, lerp(0.7, 0.5, rl), tuck * 0.03); roll.rotation.x = tuck * 0.4;
      inChips.forEach(function (m, k) { m.visible = rl < 0.3 && !(k < 2 && s > c.tip + 0.55 + k * 0.15); });
      // two chips slide out when the open bag leans over
      outChips.forEach(function (m, k) {
        var t0 = c.tip + 0.55 + k * 0.15, u = ease(s, t0, t0 + 0.45), gone = ease(s, c.go - 0.3, c.go + 0.1); m.visible = k < 2 && s > t0 && gone < 1;
        m.position.set(lerp(-0.25, -0.5 + k * 0.1, u), lerp(0.62, 0.03, u * u) + sin(u * Math.PI) * 0.12, 0.12 + k * 0.08); m.rotation.set(lerp(1.2, 0, u), 0, k); m.scale.setScalar(Math.max(1e-3, 1 - gone)); shadows(m, u === 1);
      });
      no.position.set(-0.5, 0.38, 0.25); no.scale.setScalar(Math.max(1e-3, K.pop(s, c.tip + 1.1, 0.35) * (1 - ease(s, c.go - 0.4, c.go)))); 
      yes.position.set(0.5, 0.42, 0.25); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.4, 0.4)));
    } };
  };
})();
