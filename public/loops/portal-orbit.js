/** A luminous golden pearl orbits smoothly through a circle of 16 dark-glass portals on a reflective obsidian floor; each portal blooms with aurora light and rings a soft glass chime as the pearl passes. */
(function () {
  'use strict';
  var DUR = 9.6, N = 16, FIRST = 0.15, STEP = DUR / N, R_ORB = 2.05, H_RING = 0.68, PI = Math.PI;
  var K = LoopKit({ duration: DUR, sub: 16, fov: 30, glowFrom: 0.55, glow: 0.78, vignette: 0.65, exposure: 1.05 });

  K.scene.background = new THREE.Color(0x04030B);
  K.scene.fog = new THREE.FogExp2(0x04030B, 0.028);
  K.room(0x0A0818, [[-5, 6, 5, 5, 5, 1.4, 1.2, 2.2], [6, 4, 4, 4, 6, 1.8, 1.3, 1.1], [0, 8, -4, 7, 4, 0.9, 1.2, 2.0]]);

  // Reflective dark obsidian floor
  var floor = K.mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshPhysicalMaterial({ color: K.lin(0x070612), roughness: 0.28, metalness: 0.2, clearcoat: 0.45, clearcoatRoughness: 0.24, envMapIntensity: 0.75 }), 0, 0, 0);
  floor.rotation.x = -PI / 2;
  floor.castShadow = false;

  var brass = new THREE.MeshStandardMaterial({ color: K.lin(0xD4A24C), metalness: 1, roughness: 0.22, envMapIntensity: 1.3 });
  var stops = [0x4B5BFF, 0x26B5E8, 0x2CE0B8, 0x9C6BFF, 0xE65BFF, 0xFF7A9E, 0xFFB85C].map(K.lin);
  function tone(u) { var x = u * (stops.length - 1), n = Math.min(stops.length - 2, Math.floor(x)); return stops[n].clone().lerp(stops[n + 1], x - n); }

  // 4 chords x 4 notes, all in C D E G A pentatonic and matching the active pad chord
  var NOTES = [64, 67, 72, 76, 69, 72, 76, 64, 62, 69, 74, 69, 67, 74, 79, 67];

  var ringGeo = new THREE.TorusGeometry(0.42, 0.058, 24, 72);
  var innerGeo = new THREE.TorusGeometry(0.365, 0.016, 12, 72);
  var footGeo = new THREE.CylinderGeometry(0.08, 0.12, 0.26, 20);
  var collarGeo = new THREE.CylinderGeometry(0.095, 0.095, 0.04, 20);
  var haloGeo = new THREE.RingGeometry(0.46, 0.51, 48);

  var portals = [], events = [], i;
  for (i = 0; i < N; i++) {
    var th = 2 * PI * i / N;
    var x = R_ORB * Math.cos(th), z = R_ORB * Math.sin(th);
    var c = tone(i / N);
    var tHit = FIRST + i * STEP;
    events.push([+tHit.toFixed(4), NOTES[i], +(0.8 + 0.15 * Math.sin(th)).toFixed(2), +(x / 3.5).toFixed(2)]);

    var grp = new THREE.Group();
    grp.position.set(x, H_RING, z);
    grp.rotation.y = -th;

    var mat = new THREE.MeshPhysicalMaterial({ color: K.lin(0x16142A), roughness: 0.12, metalness: 0.15, clearcoat: 1.0, clearcoatRoughness: 0.06, envMapIntensity: 1.1, emissive: c, emissiveIntensity: 0.08 });
    var ring = new THREE.Mesh(ringGeo, mat); ring.castShadow = ring.receiveShadow = true;

    var innerMat = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.28 });
    var inner = new THREE.Mesh(innerGeo, innerMat);

    var haloMat = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    var halo = new THREE.Mesh(haloGeo, haloMat);

    var foot = new THREE.Mesh(footGeo, new THREE.MeshStandardMaterial({ color: K.lin(0x141224), roughness: 0.4, metalness: 0.5 }));
    foot.position.set(0, -H_RING + 0.13, 0);
    foot.castShadow = foot.receiveShadow = true;

    var collar = new THREE.Mesh(collarGeo, brass);
    collar.position.set(0, -0.42, 0);

    grp.add(ring, inner, halo, foot, collar);
    K.scene.add(grp);
    portals.push({ grp: grp, ring: ring, mat: mat, innerMat: innerMat, halo: halo, haloMat: haloMat, tHit: tHit, th: th });
  }

  // Luminous orbiting pearl + glow + trailing comet beads
  var orbGrp = new THREE.Group();
  var orbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 1.75, 1.3) });
  var orb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 32, 24), orbMat);
  var orbGlow = new THREE.Mesh(new THREE.SphereGeometry(0.30, 24, 16), K.glowMat(0xFFE0A8, 0.42));
  var orbLight = new THREE.PointLight(0xFFD699, 2.2, 6.5, 1.7);
  orbGrp.add(orb, orbGlow, orbLight);
  K.scene.add(orbGrp);

  var TAIL = 10, tailGeo = new THREE.SphereGeometry(1, 16, 12), tail = [];
  for (i = 0; i < TAIL; i++) {
    var tm = new THREE.Mesh(tailGeo, K.glowMat(0xFFD699, 0.35 * (1 - i / TAIL)));
    K.scene.add(tm);
    tail.push(tm);
  }

  var key = new THREE.DirectionalLight(0xB8C8FF, 1.15), hemi = new THREE.HemisphereLight(0x404880, 0x0A0814, 0.55);
  key.position.set(-4, 9, 6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0005;
  var sc = key.shadow.camera; sc.left = -4; sc.right = 4; sc.top = 4; sc.bottom = -4; sc.near = 1; sc.far = 25;
  K.scene.add(key, hemi);

  K.pose = function (t) {
    var w = 2 * PI * t / DUR;
    K.camera.position.set(0.42 * Math.sin(w), 10.6 + 0.22 * Math.cos(w), 17.8);
    K.camera.lookAt(0.10, -0.05, 0);

    var orbAngle = 2 * PI * (t - FIRST) / DUR;
    orbGrp.position.set(R_ORB * Math.cos(orbAngle), H_RING, R_ORB * Math.sin(orbAngle));

    for (var j = 0; j < TAIL; j++) {
      var ta = orbAngle - (j + 1) * 0.045;
      var s = 0.095 * (1 - j / (TAIL + 1));
      tail[j].position.set(R_ORB * Math.cos(ta), H_RING, R_ORB * Math.sin(ta));
      tail[j].scale.setScalar(s);
    }

    portals.forEach(function (p) {
      var age = K.mod(t - p.tHit, DUR);
      var pulse = age < 1.5 ? Math.exp(-age * 2.6) : 0;
      var pre = age > DUR - 0.35 ? Math.pow(1 - (DUR - age) / 0.35, 2) * 0.35 : 0;
      var glow = Math.max(pulse, pre);

      p.mat.emissiveIntensity = 0.08 + 1.35 * glow;
      p.innerMat.opacity = 0.25 + 0.75 * glow;
      var scRing = 1 + 0.075 * pulse * Math.sin(Math.min(1, age / 0.6) * PI);
      p.ring.scale.setScalar(scRing);

      if (age < 1.1) {
        var g = age / 1.1;
        p.halo.scale.setScalar(1 + 0.45 * (1 - (1 - g) * (1 - g)));
        p.haloMat.opacity = 0.55 * Math.pow(1 - g, 1.7);
      } else {
        p.haloMat.opacity = 0;
      }
    });
  };

  K.start({ events: events });
})();
