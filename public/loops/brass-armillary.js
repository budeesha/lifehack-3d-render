/** Sixteen nested dark-bronze, antique-brass and frosted-crystal meridian rings on one vertical brass polar spindle unwind from a flat dark eclipse disc into a glowing 3D double-helix celestial globe, then wind smoothly back flat. Voice: musicbox. */
(function () {
  'use strict';
  var DUR = 9.9, PI = Math.PI;
  var K = LoopKit({ duration: DUR, sub: 12, fov: 30, glowFrom: 0.48, glow: 0.68, vignette: 0.62, exposure: 0.94 });

  // Deep midnight observatory environment: cool indigo zenith, subtle warm brass window bounce left, soft sapphire rim right
  K.room(0x0B0F1E, [
    [-7, 6, 6, 5.5, 5.5, 2.2, 1.85, 1.35],
    [7, 4, 5, 4.5, 7, 1.15, 1.45, 2.35],
    [0, -8, 3, 9, 4, 0.55, 0.48, 0.42],
    [0, 9, -4, 8, 4.5, 0.75, 0.95, 1.55],
    [0, 2, 10, 5, 5, 0.85, 0.82, 0.78]
  ]);

  // Moody midnight-indigo to deep slate-blue sky cyclorama with faint warm core nebula dust behind the instrument
  var bgMat = new THREE.ShaderMaterial({
    depthWrite: false,
    uniforms: {
      topCol: { value: K.lin(0x0B1022) },
      midCol: { value: K.lin(0x16203C) },
      botCol: { value: K.lin(0x11172B) }
    },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: [
      'varying vec3 vW;',
      'uniform vec3 topCol, midCol, botCol;',
      'void main(){',
      '  float h = clamp((vW.y + 10.0) / 26.0, 0.0, 1.0);',
      '  vec3 c = h < 0.45 ? mix(botCol, midCol, smoothstep(0.0, 0.45, h)) : mix(midCol, topCol, smoothstep(0.45, 1.0, h));',
      '  float neb = length((vW.xy - vec2(-2.0, 0.6)) * vec2(0.088, 0.080));',
      '  c += vec3(0.075, 0.098, 0.17) * exp(-neb * neb * 1.35);',
      '  float warm = length((vW.xy - vec2(-1.4, 0.4)) * vec2(0.14, 0.14));',
      '  c += vec3(0.075, 0.044, 0.018) * exp(-warm * warm * 2.1);',
      '  gl_FragColor = vec4(c, 1.0);',
      '}'
    ].join('\n')
  });
  var backdrop = new THREE.Mesh(new THREE.PlaneGeometry(96, 78), bgMat);
  backdrop.position.set(-8, 0.5, -24);
  backdrop.rotation.y = 0.28;
  K.scene.add(backdrop);
  K.scene.background = K.lin(0x0D1226);
  K.scene.fog = new THREE.Fog(K.lin(0x0D1226), 34, 72);

  function hash(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  // Subtle brushed dark-slate/obsidian stone texture for the pedestal and floor
  function makeObsidianTex(baseHex, streakA, streakB, roughHex) {
    var sz = 512, cCol = document.createElement('canvas'), cRgh = document.createElement('canvas');
    cCol.width = cCol.height = cRgh.width = cRgh.height = sz;
    var g = cCol.getContext('2d'), r = cRgh.getContext('2d');
    g.fillStyle = baseHex; g.fillRect(0, 0, sz, sz);
    r.fillStyle = roughHex; r.fillRect(0, 0, sz, sz);
    for (var i = 0; i < 60; i++) {
      var y = hash(i * 3.7) * sz, h = 1.5 + hash(i * 6.3) * 8;
      g.fillStyle = hash(i * 10.1) > 0.5 ? streakA : streakB;
      g.fillRect(0, y, sz, h);
      r.fillStyle = hash(i * 8.9) > 0.5 ? 'rgba(90,90,90,0.18)' : 'rgba(180,180,180,0.14)';
      r.fillRect(0, y, sz, h);
    }
    for (var j = 0; j < 2000; j++) {
      var px = hash(j * 1.7 + 11) * sz, py = hash(j * 2.9 + 23) * sz;
      g.fillStyle = hash(j * 5.1) > 0.5 ? 'rgba(180,195,230,0.035)' : 'rgba(0,0,0,0.08)';
      g.fillRect(px, py, 1.4, 1.4);
    }
    var col = new THREE.CanvasTexture(cCol); col.wrapS = col.wrapT = THREE.RepeatWrapping; col.encoding = THREE.sRGBEncoding; col.repeat.set(0.22, 0.22);
    var rgh = new THREE.CanvasTexture(cRgh); rgh.wrapS = rgh.wrapT = THREE.RepeatWrapping; rgh.repeat.set(0.22, 0.22);
    return { col: col, rgh: rgh };
  }

  var obsTex = makeObsidianTex('#181E30', 'rgba(54,66,98,0.16)', 'rgba(10,13,24,0.18)', '#585858');
  var floorMat = new THREE.MeshPhysicalMaterial({ color: 0xFFFFFF, map: obsTex.col, roughnessMap: obsTex.rgh, roughness: 0.34, metalness: 0.28, clearcoat: 0.55, clearcoatRoughness: 0.28, envMapIntensity: 0.85 });
  var brassMat = new THREE.MeshStandardMaterial({ color: K.lin(0xD8AA58), metalness: 0.96, roughness: 0.22, envMapIntensity: 1.50 });
  var bronzeMat = new THREE.MeshStandardMaterial({ color: K.lin(0x5A4C3E), metalness: 0.86, roughness: 0.32, envMapIntensity: 1.05 });
  var gunmetalMat = new THREE.MeshStandardMaterial({ color: K.lin(0x31384D), metalness: 0.88, roughness: 0.26, envMapIntensity: 1.25 });
  var slateMat = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, map: obsTex.col, roughness: 0.50, metalness: 0.16, envMapIntensity: 0.72 });

  // Satin midnight-obsidian floor
  var floor = K.mesh(new THREE.PlaneGeometry(90, 90), floorMat, 0, -4.02, 0);
  floor.rotation.x = -PI / 2;
  floor.castShadow = false;
  floor.receiveShadow = true;

  // Soft luminous reflection pool on the floor underneath the instrument (pulses warmer as rings open)
  var poolCanvas = document.createElement('canvas'); poolCanvas.width = poolCanvas.height = 256;
  var pg = poolCanvas.getContext('2d');
  var grad = pg.createRadialGradient(128, 128, 8, 128, 128, 124);
  grad.addColorStop(0.0, 'rgba(255,205,120,0.85)');
  grad.addColorStop(0.32, 'rgba(90,175,235,0.42)');
  grad.addColorStop(0.68, 'rgba(55,85,175,0.14)');
  grad.addColorStop(1.0, 'rgba(0,0,0,0)');
  pg.fillStyle = grad; pg.fillRect(0, 0, 256, 256);
  var poolTex = new THREE.CanvasTexture(poolCanvas); poolTex.encoding = THREE.sRGBEncoding;
  var poolMat = new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false });
  var pool = new THREE.Mesh(new THREE.PlaneGeometry(9.8, 9.8), poolMat);
  pool.rotation.x = -PI / 2;
  pool.position.set(0, -4.00, 0);
  K.scene.add(pool);

  // Sphere assembly centered at y = 0.35
  var CENTER_Y = 0.35;
  var sphereGroup = new THREE.Group();
  sphereGroup.position.set(0, CENTER_Y, 0);
  K.scene.add(sphereGroup);

  function ringGeoExtrude(rInner, rOuter, depth, bevelT, bevelS, segs) {
    var s = new THREE.Shape();
    s.absarc(0, 0, rOuter, 0, PI * 2, false);
    var h = new THREE.Path();
    h.absarc(0, 0, rInner, 0, PI * 2, true);
    s.holes.push(h);
    var geo = new THREE.ExtrudeGeometry(s, { depth: depth, bevelEnabled: true, bevelThickness: bevelT, bevelSize: bevelS, bevelSegments: 2, curveSegments: segs });
    geo.translate(0, 0, -depth / 2);
    return geo;
  }

  // Fixed outer meridian bezel ring holding the vertical polar spindle cleanly
  var outerFrameGeo = ringGeoExtrude(2.90, 3.06, 0.16, 0.022, 0.016, 72);
  var outerFrame = new THREE.Mesh(outerFrameGeo, bronzeMat);
  outerFrame.castShadow = outerFrame.receiveShadow = true;
  sphereGroup.add(outerFrame);

  // Subtle brass inner lip framing the outer meridian circle
  var outerLipGeo = new THREE.TorusGeometry(2.885, 0.018, 10, 88);
  var outerLip = new THREE.Mesh(outerLipGeo, brassMat);
  sphereGroup.add(outerLip);

  // 24 tiny machined brass degree-index studs inlaid around the outer meridian rim (both front and back)
  var M_STUDS = 24;
  var studGeo = new THREE.CylinderGeometry(0.030, 0.030, 0.22, 10);
  studGeo.rotateX(PI / 2);
  var studInst = new THREE.InstancedMesh(studGeo, brassMat, M_STUDS);
  var dummy = new THREE.Object3D();
  for (var s = 0; s < M_STUDS; s++) {
    var sa = s * 2 * PI / M_STUDS;
    dummy.position.set(Math.cos(sa) * 2.98, Math.sin(sa) * 2.98, 0);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    studInst.setMatrixAt(s, dummy.matrix);
  }
  studInst.instanceMatrix.needsUpdate = true;
  sphereGroup.add(studInst);

  // Continuous slender vertical brushed-brass polar spindle joining top finial -> all 16 rings -> core -> bottom pedestal
  var spindleGeo = new THREE.CylinderGeometry(0.034, 0.034, 6.08, 18);
  var spindle = new THREE.Mesh(spindleGeo, brassMat);
  spindle.castShadow = spindle.receiveShadow = true;
  sphereGroup.add(spindle);

  // Ornamental turned antique-brass top & bottom polar finials
  var finialPts = [[0.001, 0], [0.16, 0.0], [0.15, 0.08], [0.09, 0.14], [0.11, 0.22], [0.055, 0.34], [0.075, 0.42], [0.001, 0.50]].map(function (p) { return new THREE.Vector2(p[0], p[1]); });
  var topFinialGeo = new THREE.LatheGeometry(finialPts, 28);
  var topFinial = new THREE.Mesh(topFinialGeo, brassMat);
  topFinial.position.set(0, 3.04, 0);
  topFinial.castShadow = true;
  sphereGroup.add(topFinial);

  var botCap = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.22, 24), brassMat);
  botCap.position.set(0, -3.02, 0);
  botCap.castShadow = true;
  sphereGroup.add(botCap);

  // Stepped dark-obsidian & brass pedestal cradling the meridian frame down flush to floor y = -4.02 (local y = -4.37)
  var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.36, 0.64, 32), bronzeMat);
  neck.position.set(0, -3.44, 0);
  neck.castShadow = neck.receiveShadow = true;
  sphereGroup.add(neck);

  var pedRing = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.24, 0.12, 48), brassMat);
  pedRing.position.set(0, -3.79, 0);
  pedRing.castShadow = pedRing.receiveShadow = true;
  sphereGroup.add(pedRing);

  var pedBase = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.62, 0.52, 48), slateMat);
  pedBase.position.set(0, -4.11, 0);
  pedBase.castShadow = pedBase.receiveShadow = true;
  sphereGroup.add(pedBase);

  var pedTrim = new THREE.Mesh(new THREE.TorusGeometry(1.60, 0.032, 10, 64), brassMat);
  pedTrim.rotation.x = PI / 2;
  pedTrim.position.set(0, -4.35, 0);
  sphereGroup.add(pedTrim);

  // Central celestial sun-core orb with diagonal filigree brass ring and soft warm halo
  var coreMat = new THREE.MeshPhysicalMaterial({
    color: K.lin(0xE89B35), roughness: 0.18, metalness: 0.08, clearcoat: 1.0, clearcoatRoughness: 0.06,
    emissive: K.lin(0xF5A83C), emissiveIntensity: 0.32
  });
  var core = new THREE.Mesh(new THREE.SphereGeometry(0.42, 36, 24), coreMat);
  sphereGroup.add(core);

  var coreBand = new THREE.Mesh(new THREE.TorusGeometry(0.465, 0.018, 10, 48), brassMat);
  coreBand.rotation.set(0.55, 0.35, 0.25);
  sphereGroup.add(coreBand);

  var coreHaloMat = K.glowMat(K.lin(0xFFB85C), 0.14);
  var coreHalo = new THREE.Mesh(new THREE.SphereGeometry(0.68, 24, 18), coreHaloMat);
  sphereGroup.add(coreHalo);

  // Celestial palette for the 16 nested crystal light channels (cool sapphire/indigo rim -> aurora teal/emerald -> warm honey-gold/coral core)
  var PALETTE = [0x4B5CE8, 0x228CE6, 0x16BFA8, 0x4BD484, 0xE5B438, 0xF08B2B, 0xEA6438].map(K.lin);
  function sampleColor(u) {
    var x = Math.max(0, Math.min(1, u)) * (PALETTE.length - 1);
    var i = Math.min(PALETTE.length - 2, Math.floor(x));
    return PALETTE[i].clone().lerp(PALETTE[i + 1], x - i);
  }

  // 16 nested rings mounted coaxially on the vertical brass polar spindle
  var N = 16, R0 = 2.66, DR = 0.125;
  var FIRST_UP = 0.16, STEP_UP = 0.215, OPEN_DUR = 0.78;
  var FIRST_DOWN = 5.95, STEP_DOWN = 0.21, CLOSE_DUR = 0.78;

  // C major pentatonic (no semitones anywhere -> zero clashes with pads or each other)
  var OPEN_NOTES = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 81, 79, 76, 74, 72];
  var CLOSE_NOTES = [72, 74, 76, 79, 76, 74, 72, 69, 67, 64, 62, 60, 62, 64, 67, 60];

  // Fixed polar brass bearing collar bushings along the spindle at each ring's north & south pole
  var bushingGeo = new THREE.CylinderGeometry(0.058, 0.058, 0.056, 12);
  var bushingInst = new THREE.InstancedMesh(bushingGeo, brassMat, N * 2);

  var rings = [], events = [];
  for (var i = 0; i < N; i++) {
    var rad = R0 - i * DR; // 2.66 down to 0.785
    var u = i / (N - 1);
    var col = sampleColor(u);

    // Polar brass bearing bushings (north & south)
    dummy.position.set(0, rad, 0); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
    bushingInst.setMatrixAt(i * 2, dummy.matrix);
    dummy.position.set(0, -rad, 0); dummy.updateMatrix();
    bushingInst.setMatrixAt(i * 2 + 1, dummy.matrix);

    var grp = new THREE.Group();
    sphereGroup.add(grp);

    // Every third ring is satin antique brass, others dark gunmetal so the flat eclipse disc reads richly
    var frameMat = (i % 3 === 0 ? brassMat : gunmetalMat).clone();
    var frameGeo = ringGeoExtrude(rad - 0.025, rad + 0.025, 0.068, 0.011, 0.006, 52);
    var frame = new THREE.Mesh(frameGeo, frameMat);
    frame.castShadow = frame.receiveShadow = true;
    grp.add(frame);

    // Recessed luminous frosted-crystal inner channel visible from front, back, and edge-on
    var lightMat = new THREE.MeshStandardMaterial({
      color: col.clone().multiplyScalar(0.28), roughness: 0.22, metalness: 0.1,
      emissive: col, emissiveIntensity: 0.06
    });
    var lightGeo = new THREE.TorusGeometry(rad - 0.030, 0.019, 8, 56);
    var lightRing = new THREE.Mesh(lightGeo, lightMat);
    grp.add(lightRing);

    // Tiny bright polar detent glint ring flashing gently at each pole when the ring clicks open or shut
    var jewelMat = new THREE.MeshBasicMaterial({ color: col.clone().multiplyScalar(1.8), transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false });
    var jewelTop = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 8), jewelMat);
    jewelTop.position.set(0, rad, 0);
    var jewelBot = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 8), jewelMat);
    jewelBot.position.set(0, -rad, 0);
    grp.add(jewelTop, jewelBot);

    var tUp = FIRST_UP + i * STEP_UP;
    var tDown = FIRST_DOWN + (N - 1 - i) * STEP_DOWN;
    var targetAng = (i + 1) * (12.8 * PI / 180); // monotonic 3D double-helix fan (12.8 deg to 204.8 deg)
    var pan = +(Math.sin((i - 7.5) * 0.22) * 0.48).toFixed(2);

    events.push([+tUp.toFixed(4), OPEN_NOTES[i], +(0.76 + 0.24 * u).toFixed(2), pan]);
    events.push([+tDown.toFixed(4), CLOSE_NOTES[N - 1 - i], +(0.68 + 0.22 * (1 - u)).toFixed(2), -pan]);

    rings.push({
      grp: grp, lightMat: lightMat, jewelMat: jewelMat, col: col,
      tUp: tUp, tDown: tDown, targetAng: targetAng, i: i
    });
  }
  bushingInst.instanceMatrix.needsUpdate = true;
  sphereGroup.add(bushingInst);

  // Key light + cool sapphire rim + gentle hemi fill
  var key = new THREE.DirectionalLight(0xFFE7C2, 2.15);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.015;
  var sc = key.shadow.camera;
  sc.left = -5.5; sc.right = 5.5; sc.top = 5.5; sc.bottom = -5.5; sc.near = 2; sc.far = 36;

  var rim = new THREE.DirectionalLight(0x7CA8FF, 1.15);
  rim.position.set(7.5, 5.0, -7.0);
  var hemi = new THREE.HemisphereLight(0x7B96CC, 0x261E18, 0.55);
  K.scene.add(key, rim, hemi);

  function easeOutSpring(u) {
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    return 1 - Math.pow(1 - u, 3.0) + Math.sin(u * PI * 2.0) * Math.exp(-u * 4.5) * 0.04;
  }

  function easeInOut(u) {
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2.2) / 2;
  }

  K.pose = function (t, a, b) {
    key.position.set(-7.2 + a * 1.6, 8.8 + b * 1.6, 10.5);

    var w = 2 * PI * t / DUR;
    var az = 0.28 + 0.14 * Math.sin(w);
    var dist = 27.6;
    var camY = 5.8 + 0.45 * Math.cos(w);
    K.camera.position.set(Math.sin(az) * dist, camY, Math.cos(az) * dist);
    K.camera.lookAt(0.18, -0.05, 0);

    var totalLit = 0;
    for (var k = 0; k < N; k++) {
      var r = rings[k];
      var uUp = K.mod(t - r.tUp, DUR);
      var uDown = K.mod(t - (r.tDown - CLOSE_DUR), DUR);
      var uLand = K.mod(t - r.tDown, DUR);
      var cycleDownStart = r.tDown - CLOSE_DUR;

      var f = 0;
      if (uUp < (cycleDownStart - r.tUp)) {
        f = uUp < OPEN_DUR ? easeOutSpring(uUp / OPEN_DUR) : 1.0;
        if (uUp >= OPEN_DUR) {
          f += Math.sin(w * 2 - r.i * 0.35) * 0.025 * Math.min(1, (uUp - OPEN_DUR) / 0.3);
        }
      } else if (uDown < CLOSE_DUR) {
        f = 1.0 - easeInOut(uDown / CLOSE_DUR);
      } else {
        f = 0;
      }

      var settle = (uLand < 0.28) ? Math.sin(uLand / 0.28 * PI) * Math.exp(-uLand * 8.5) * 0.025 : 0;
      r.grp.rotation.y = (f + settle) * r.targetAng;

      var hitOpen = Math.exp(-uUp * 3.4);
      var hitClose = Math.exp(-uLand * 4.2);
      var hit = Math.max(hitOpen, hitClose);
      var lit = Math.max(0, Math.min(1, f));
      totalLit += lit;

      r.lightMat.emissiveIntensity = 0.06 + 1.38 * lit + 0.55 * hit;
      r.jewelMat.opacity = Math.min(1, 0.08 + 0.22 * lit + 0.72 * hit);
      var js = 1.0 + 0.85 * hit;
      r.grp.children[2].scale.setScalar(js);
      r.grp.children[3].scale.setScalar(js);
    }

    var bloom = totalLit / N; // 0 at flat eclipse disc -> 1 at blazing celestial double-helix
    coreMat.emissiveIntensity = 0.26 + 1.65 * bloom;
    coreHaloMat.opacity = 0.10 + 0.34 * bloom;
    coreHalo.scale.setScalar(0.95 + 0.36 * bloom);
    coreBand.rotation.y = w;
    poolMat.opacity = 0.14 + 0.42 * bloom;
  };

  K.start({ events: events });
})();
