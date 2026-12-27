/** 13 beads slide on rods. Bead i goes to and fro 3+i times in 10.5 s, so they drift into waves and all meet again at the end. A bead rings its own bell at the right end. */
(function () {
  'use strict';
  var DUR = 10.5, N = 13, FIRST = 0.15, A = 1.62, GAP = 0.79, R = 0.3, PI = Math.PI, K = LoopKit({ duration: DUR, sub: 12, fov: 24, glowFrom: 0.95, glow: 0.45, vignette: 0.45, exposure: 0.86 });
  var NOTES = [48, 52, 55, 57, 60, 62, 64, 67, 69, 72, 74, 76, 79], events = [], i, k;
  for (i = 0; i < N; i++) for (k = 0; k < 3 + i; k++) events.push([+(FIRST + k * DUR / (3 + i)).toFixed(4), NOTES[i], 1, +((i - 6) / 11).toFixed(2)]);
  K.room(0xCDBBAA, [[-6, 7, 6, 6, 6, 5, 4.8, 4.5], [8, 2, 5, 2.5, 9, 2.6, 2.7, 3], [0, -9, 3, 9, 3, 1.2, 1.1, 1], [2, 9, -2, 8, 3, 2, 2, 2]]);
  var brass = new THREE.MeshStandardMaterial({ color: K.lin(0xE9BC6C), metalness: 1, roughness: 0.25, envMapIntensity: 1.2 });
  var wall = K.mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: K.lin(0xEBCFBC), roughness: 0.9, envMapIntensity: 0.35 }), 0, 0, -0.75); wall.castShadow = false;
  var stops = [0x3A22C8, 0x1560E8, 0x0598B4, 0x12A45C, 0xF0AE08, 0xF0600E, 0xE0203C].map(K.lin);
  function tone(u) { var x = u * (stops.length - 1), n = Math.min(stops.length - 2, Math.floor(x)); return stops[n].clone().lerp(stops[n + 1], x - n); }
  var ball = new THREE.SphereGeometry(R, 64, 40), rod = new THREE.CylinderGeometry(0.024, 0.024, 4.36, 20), cap = new THREE.SphereGeometry(0.05, 24, 16), beads = [], bell = new THREE.LatheGeometry([[0.001, 0.05], [0.1, 0.045], [0.19, 0.0], [0.235, -0.07], [0.25, -0.075], [0.245, -0.05], [0.2, 0.03], [0.1, 0.085], [0.001, 0.09]].map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 56);
  rod.rotateZ(PI / 2); bell.rotateZ(-PI / 2);
  for (i = 0; i < N; i++) {
    var y = (i - (N - 1) / 2) * GAP, c = tone(i / (N - 1)); K.mesh(rod, brass, 0, y, 0); K.mesh(cap, brass, -2.18, y, 0); K.mesh(cap, brass, 2.18, y, 0);
    var post = new THREE.CylinderGeometry(0.03, 0.03, 0.75, 14); post.rotateX(PI / 2); K.mesh(post, brass, -2.12, y, -0.37); K.mesh(post, brass, 2.12, y, -0.37);
    var m = new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.55, emissive: c }), ring = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 72), new THREE.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false })); ring.position.set(A, y, -0.73); K.scene.add(ring);
    beads.push({ y: y, m: m, b: K.mesh(ball, m, 0, y, 0), ring: ring, bell: K.mesh(bell, brass, A + R + 0.06, y, 0) });
  }
  var key = new THREE.DirectionalLight(0xFFF2E2, 2.1), hemi = new THREE.HemisphereLight(0xFFFFFF, 0xD8B8A0, 0.55); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.012;
  var s = key.shadow.camera; s.left = -4; s.right = 4; s.top = 6.5; s.bottom = -6.5; s.near = 1; s.far = 30; K.scene.add(key, hemi);
  K.pose = function (t, a, b) {
    key.position.set(-4.2 + a * 1.6, 5.4 + b * 1.6, 9);
    var w = 2 * PI * t / DUR; K.camera.position.set(0.9 * Math.sin(w), 0.5 * Math.cos(w), 26.4); K.camera.lookAt(0, 0, 0);
    beads.forEach(function (e, i) {
      var n = 3 + i, per = DUR / n, u = K.mod(t - FIRST, per); e.b.position.x = A * Math.cos(2 * PI * u / per); e.b.rotation.z = -e.b.position.x / R;
      var hit = Math.exp(-u * 3.2); e.m.emissiveIntensity = 0.02 + 0.4 * hit; e.bell.rotation.z = 0.0; e.bell.position.x = A + R + 0.06 + 0.075 * Math.exp(-u * 7) * Math.sin(u * 34);
      var g = Math.min(1, u / 0.9), z = 0.32 + 0.62 * (1 - (1 - g) * (1 - g)); e.ring.scale.set(z, z, 1); e.ring.material.opacity = 0.75 * Math.pow(1 - g, 1.5);
    });
  };
  K.start({ events: events });
})();
