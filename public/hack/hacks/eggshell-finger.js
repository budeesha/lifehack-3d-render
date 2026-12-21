(function () {
  'use strict';
  var H = window.HACK, K = H.kit, O = H.objects, mat = K.mat, mesh = K.mesh, ease = K.ease, sin = Math.sin, cos = Math.cos;
  var lerp = K.lerp, ball = K.ball, shadows = K.shadows, clear = K.clear;

  H.hacks['eggshell-finger'] = function () {
    var g = new THREE.Group(), LY = 0.29;
    var bowl = O.bowl({ color: 0x2E8FD6, rim: 0xFFFFFF }); g.add(bowl);
    // raw egg: clear white pool and a big yolk, high in the bowl so the camera sees it
    var white = mesh(new THREE.CylinderGeometry(0.31, 0.29, 0.03, 40), clear(0xFFF7D8, 0.88), 0, LY, 0); g.add(white);
    var yolk = ball(1, mat(0xF2A81E, 'gloss'), -0.09, LY + 0.01, -0.04); yolk.scale.set(0.11, 0.06, 0.11); g.add(yolk);
    // eggshell piece: a curved cap, white inside, brown outside
    var shell = new THREE.Group(), cap = new THREE.SphereGeometry(0.13, 20, 10, 0, Math.PI * 2, 0, 1.0);
    var outM = mat(0x8E4E22), inM = mat(0xFFF6EA).clone(); inM.side = THREE.BackSide;
    shell.add(mesh(cap, outM)); shell.add(mesh(cap, inM)); g.add(shell);
    // finger pointing down: skin-coloured tube, round tip, nail on the camera side
    var finger = new THREE.Group(), skin = mat(0xF0B88E);
    finger.add(mesh(new THREE.CylinderGeometry(0.06, 0.068, 0.4, 20), skin, 0, 0.2, 0));
    finger.add(ball(0.06, skin, 0, 0, 0));
    var nail = ball(1, mat(0xFFE2DC, 'gloss'), 0, 0.06, 0.05); nail.scale.set(0.045, 0.06, 0.022); finger.add(nail);
        var bead = ball(0.035, clear(0x7CC8F2, 0.9), 0, -0.05, 0.015); finger.add(bead);
    g.add(finger);
    var yes = O.badge(true); g.add(yes);
    var home = [0.0, LY - 0.05, 0.07], TOP = home[1] + 0.13 + 0.05;
    return { group: g, zoom: 1.2, update: function (s, c) {
      var L = c.act1 - c.act0, touch = c.act0 + L * 0.45;
      // finger comes in at the tip, gets a water bead, hovers, dips onto the shell, then lifts it out
      var fin = ease(s, c.tip + 0.1, c.tip + 0.6), down = ease(s, c.act0, touch), up = ease(s, touch + 0.15, c.act1), away = ease(s, c.why + 0.9, c.why + 1.4);
      var fy = lerp(0.8, TOP + 0.09, fin) - down * 0.09 + up * 0.22 + away * 0.5;
      finger.position.set(home[0], fy, home[2]); finger.rotation.set(0.5, 0, 0);
      finger.visible = fin > 0 && away < 1; shadows(finger, false);
      bead.scale.setScalar(Math.max(1e-3, K.pop(s, c.tip + 0.6, 0.35) * (1 - ease(s, touch - 0.05, touch + 0.1))));
      // shell floats and bobs until the finger picks it up
      var bob = sin(s * 3) * 0.006;
      if (s < touch + 0.15) { shell.position.set(home[0], home[1] + bob, home[2]); shell.rotation.set(0, s * 0.3, 0.12); }
      else { shell.position.set(finger.position.x, finger.position.y - 0.185, finger.position.z); shell.rotation.set(0, 0.5, 0); }
      shell.visible = away < 0.5; shadows(shell, s < touch);
      yes.position.set(0.5, 0.42, 0.22); yes.scale.setScalar(Math.max(1e-3, K.pop(s, c.win + 0.45, 0.4)));
    } };
  };
})();
