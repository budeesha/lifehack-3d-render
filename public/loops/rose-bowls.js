/** A sculpted 5-petal rose-curve twin copper rail mounted on deep midnight burgundy-obsidian velvet. A glowing marble glides two continuous laps, kissing 15 bronze singing bowls to light the dark blossom into rich amber, coral, rose and gold, then hushing them softly back to dark. Voice: bowl. */
(function () {
  'use strict';
  var DUR = 10.0, HALF = 5.0, PI = Math.PI, TAU = 2 * PI;
  var K = LoopKit({ duration: DUR, sub: 14, fov: 36, glowFrom: 0.52, glow: 0.62, vignette: 0.66, exposure: 0.92 });

  // Rich midnight burgundy-garnet velvet backdrop with subtle vertical architectural fluting
  var bgMat = new THREE.ShaderMaterial({
    depthWrite: false,
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: [
      'varying vec3 vW;',
      'void main(){',
      '  float r = length(vW.xy * vec2(0.15, 0.12));',
      '  vec3 edge = vec3(0.005, 0.0018, 0.0035);',
      '  vec3 core = vec3(0.032, 0.009, 0.016);',
      '  vec3 c = mix(core, edge, smoothstep(0.0, 1.35, r));',
      '  float flute = sin(vW.x * 9.0);',
      '  c += vec3(0.007, 0.0025, 0.0035) * (flute * 0.5 + 0.5) * exp(-r * r * 0.60);',
      '  float ember = exp(-length((vW.xy - vec2(-1.3, 3.0)) * vec2(0.20, 0.18)) * 1.6);',
      '  c += vec3(0.024, 0.008, 0.007) * ember;',
      '  gl_FragColor = vec4(c, 1.0);',
      '}'
    ].join('\n')
  });
  var backWall = new THREE.Mesh(new THREE.PlaneGeometry(40, 48), bgMat);
  backWall.position.set(0, 0.1, -1.28);
  K.scene.add(backWall);
  K.scene.background = new THREE.Color(0.008, 0.0025, 0.005);

  // Dark studio reflections with warm copper/amber softboxes so antique bronze gleams cleanly
  K.room(0x100508, [
    [-6, 6, 7, 5, 5, 3.2, 2.1, 1.3],
    [7, 2, 6, 3.5, 7, 1.5, 1.3, 1.7],
    [0, -8, 4, 8, 3, 1.0, 0.5, 0.35],
    [1, 8, -2, 6, 3, 1.2, 0.8, 0.6]
  ]);

  function makeGlowTex(inner, mid) {
    var sz = 128, cv = document.createElement('canvas'); cv.width = cv.height = sz;
    var ctx = cv.getContext('2d');
    var g = ctx.createRadialGradient(sz / 2, sz / 2, 0, sz / 2, sz / 2, sz / 2);
    g.addColorStop(0.0, inner || 'rgba(255,255,255,1.0)');
    g.addColorStop(0.32, mid || 'rgba(255,255,255,0.42)');
    g.addColorStop(0.68, 'rgba(255,255,255,0.08)');
    g.addColorStop(1.0, 'rgba(255,255,255,0.0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, sz, sz);
    return new THREE.CanvasTexture(cv);
  }
  var wallGlowTex = makeGlowTex('rgba(255,255,255,0.92)', 'rgba(255,255,255,0.32)');

  var copperMat = new THREE.MeshStandardMaterial({
    color: K.lin(0xC2824E), metalness: 0.94, roughness: 0.28, envMapIntensity: 1.15
  });
  var bronzeMat = new THREE.MeshStandardMaterial({
    color: K.lin(0x5E3E2A), metalness: 0.88, roughness: 0.36, envMapIntensity: 0.85
  });
  var darkWoodMat = new THREE.MeshStandardMaterial({
    color: K.lin(0x22110E), roughness: 0.62, metalness: 0.05, envMapIntensity: 0.35
  });

  // Lush, softly rounded 5-petal blossom curve (gentle pinch so inner bowls sit with generous open gaps!)
  function rosePoint(th) {
    var r = 1.56 + 0.34 * Math.cos(5 * th);
    var ang = PI / 2 - th; // th = 0 at top crown petal, clockwise
    return new THREE.Vector3(
      0.86 * r * Math.cos(ang),
      1.04 * r * Math.sin(ang) + 0.04,
      0.18 * Math.sin(5 * th)
    );
  }

  var NS = 600, rawPts = [], cum = [0], i;
  for (i = 0; i <= NS; i++) {
    rawPts.push(rosePoint(i / NS * TAU));
    if (i > 0) cum.push(cum[i - 1] + rawPts[i].distanceTo(rawPts[i - 1]));
  }
  var TOTAL_L = cum[NS];

  function sampleArc(s) {
    var sw = K.mod(s, TOTAL_L);
    var lo = 0, hi = NS;
    while (lo < hi - 1) {
      var mid = (lo + hi) >> 1;
      if (cum[mid] <= sw) lo = mid; else hi = mid;
    }
    var seg = Math.max(1e-6, cum[hi] - cum[lo]);
    var f = (sw - cum[lo]) / seg;
    var p = rawPts[lo].clone().lerp(rawPts[hi], f);
    var pPrev = rawPts[(lo + NS - 1) % NS], pNext = rawPts[(hi + 1) % NS];
    var T = pNext.clone().sub(pPrev).normalize();
    var B = new THREE.Vector3(0, 0, 1);
    B.addScaledVector(T, -B.dot(T)).normalize();
    var N = new THREE.Vector3().crossVectors(B, T).normalize(); // outward in XY plane
    return { p: p, T: T, N: N, B: B };
  }

  // Twin parallel copper rails + recessed luminous filament tube
  var TRACK_SEG = 260, rail1Pts = [], rail2Pts = [], midPts = [];
  var RAIL_HALF = 0.084, RAIL_R = 0.028;
  for (i = 0; i < TRACK_SEG; i++) {
    var st = sampleArc(i / TRACK_SEG * TOTAL_L);
    rail1Pts.push(st.p.clone().addScaledVector(st.N, RAIL_HALF));
    rail2Pts.push(st.p.clone().addScaledVector(st.N, -RAIL_HALF));
    midPts.push(st.p.clone().addScaledVector(st.B, -0.006));
  }
  var rail1 = K.mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rail1Pts, true), 260, RAIL_R, 12, true), copperMat, 0, 0, 0);
  var rail2 = K.mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rail2Pts, true), 260, RAIL_R, 12, true), copperMat, 0, 0, 0);
  rail1.castShadow = rail2.castShadow = true;

  var filGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(midPts, true), 260, 0.022, 8, true);
  var filUni = { uPhase: { value: 0.0 } };
  var filMat = new THREE.ShaderMaterial({
    uniforms: filUni,
    vertexShader: 'varying float vS; void main(){ vS = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: [
      'varying float vS; uniform float uPhase;',
      'float smoothDiff(float a, float b){ return smoothstep(a - 0.022, a + 0.022, b); }',
      'void main(){',
      '  float lit = 0.0; float head = 0.0;',
      '  if (uPhase < 1.0) {',
      '    lit = 1.0 - smoothDiff(uPhase, vS);',
      '    float d = min(abs(vS - uPhase), 1.0 - abs(vS - uPhase));',
      '    head = exp(-d * d * 2600.0);',
      '  } else {',
      '    float p2 = uPhase - 1.0;',
      '    lit = smoothDiff(p2, vS);',
      '    float d = min(abs(vS - p2), 1.0 - abs(vS - p2));',
      '    head = exp(-d * d * 2600.0);',
      '  }',
      '  vec3 dimCol = vec3(0.012, 0.005, 0.004);',
      '  vec3 warmCol = mix(vec3(1.05, 0.44, 0.10), vec3(1.18, 0.72, 0.24), sin(vS * 31.416) * 0.5 + 0.5);',
      '  vec3 col = mix(dimCol, warmCol, lit) + vec3(1.25, 0.95, 0.65) * head * 0.75;',
      '  gl_FragColor = vec4(col, 1.0);',
      '}'
    ].join('\n')
  });
  K.scene.add(new THREE.Mesh(filGeo, filMat));

  // 75 dark-bronze cross-ties
  var NTIES = 75, tieGeo = new THREE.CylinderGeometry(0.014, 0.014, RAIL_HALF * 2 + 0.02, 8);
  var ties = new THREE.InstancedMesh(tieGeo, bronzeMat, NTIES);
  var dummy = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0);
  for (i = 0; i < NTIES; i++) {
    var ts = sampleArc(i / NTIES * TOTAL_L);
    dummy.position.copy(ts.p).addScaledVector(ts.B, -0.020);
    dummy.quaternion.setFromUnitVectors(up, ts.N);
    dummy.scale.set(1, 1, 1); dummy.updateMatrix();
    ties.setMatrixAt(i, dummy.matrix);
  }
  K.scene.add(ties);

  // Sculpted central dark walnut medallion hub + 5 radial bronze spokes to the petal valleys
  var hubGeo = new THREE.CylinderGeometry(0.32, 0.37, 0.16, 36); hubGeo.rotateX(PI / 2);
  K.mesh(hubGeo, darkWoodMat, 0, 0.04, -0.45);
  K.mesh(new THREE.TorusGeometry(0.35, 0.026, 12, 48), copperMat, 0, 0.04, -0.37);
  K.mesh(new THREE.SphereGeometry(0.095, 24, 16), bronzeMat, 0, 0.04, -0.36);

  var N_BOWLS = 15;
  for (i = 0; i < 5; i++) {
    var val = sampleArc(((i + 0.5) / 5) * TOTAL_L);
    var pStart = new THREE.Vector3(0, 0.04, -0.42);
    var pEnd = val.p.clone().addScaledVector(val.B, -0.10);
    var dist = pStart.distanceTo(pEnd);
    var strut = K.mesh(new THREE.CylinderGeometry(0.020, 0.024, dist, 10), bronzeMat, 0, 0, 0);
    strut.position.copy(pStart).lerp(pEnd, 0.5);
    strut.quaternion.setFromUnitVectors(up, pEnd.clone().sub(pStart).normalize());
    var tip = sampleArc((i / 5) * TOTAL_L);
    var postLen = tip.p.z - (-1.28);
    var post = new THREE.CylinderGeometry(0.024, 0.030, postLen, 10); post.rotateX(PI / 2);
    K.mesh(post, bronzeMat, tip.p.x, tip.p.y, -1.28 + postLen / 2);
    var collar = new THREE.CylinderGeometry(0.068, 0.080, 0.05, 16); collar.rotateX(PI / 2);
    K.mesh(collar, copperMat, tip.p.x, tip.p.y, -1.25);
  }

  // 15 hand-turned hollow bronze singing bowls (outer radius 0.165, runner radius 0.112 -> exact 0.277 kiss!)
  var BOWL_R = 0.165, MARBLE_R = 0.112;
  var BOWL_OFFSET = BOWL_R + MARBLE_R; // 0.277 exact tangential contact!
  var lathePts = [
    new THREE.Vector2(0.002, -0.145),
    new THREE.Vector2(0.072, -0.140),
    new THREE.Vector2(0.125, -0.102),
    new THREE.Vector2(0.158, -0.042),
    new THREE.Vector2(BOWL_R, 0.018),
    new THREE.Vector2(BOWL_R - 0.007, 0.034),
    new THREE.Vector2(BOWL_R - 0.022, 0.030),
    new THREE.Vector2(BOWL_R - 0.032, -0.030),
    new THREE.Vector2(0.098, -0.088),
    new THREE.Vector2(0.002, -0.102)
  ];
  var bowlShellGeo = new THREE.LatheGeometry(lathePts, 32);
  bowlShellGeo.rotateX(PI / 2);

  var poolGeo = new THREE.SphereGeometry(BOWL_R - 0.028, 24, 14, 0, TAU, 0, PI * 0.44);
  poolGeo.scale(1, 0.45, 1);
  poolGeo.rotateX(PI / 2);
  poolGeo.translate(0, 0, -0.042);

  var rippleGeo = new THREE.RingGeometry(BOWL_R * 0.96, BOWL_R * 1.13, 40);

  // Rich jewel palette (deep honey-amber, burnt tangerine, coral-ruby, rose-magenta, copper-gold, warm champagne)
  var stops = [
    0xD87E0E, // rich honey amber
    0xCE4A10, // burnt tangerine
    0xBC2A2A, // coral ruby
    0x9E1E54, // deep rose garnet
    0xB85224, // burnished copper
    0xC8941E  // warm antique gold
  ].map(K.lin);
  function bowlColor(u) {
    var x = u * stops.length, i0 = Math.floor(x) % stops.length, i1 = (i0 + 1) % stops.length;
    return stops[i0].clone().lerp(stops[i1], x - Math.floor(x));
  }

  // Consonant D major pentatonic singing-bowl notes (zero half-tones!)
  var NOTES = [50, 54, 57, 62, 59, 64, 69, 66, 62, 69, 71, 66, 64, 59, 54];
  var FIRST = 0.15;
  var bowls = [], events = [];

  for (i = 0; i < N_BOWLS; i++) {
    var frac = i / N_BOWLS;
    var bs = sampleArc(frac * TOTAL_L);
    var bPos = bs.p.clone().addScaledVector(bs.N, -BOWL_OFFSET);
    var col = bowlColor(frac);
    var note = NOTES[i];
    var t1 = +(FIRST + frac * HALF).toFixed(4);
    var t2 = +(FIRST + HALF + frac * HALF).toFixed(4);
    var pan = +(Math.max(-0.55, Math.min(0.55, bs.p.x / 2.0 * 0.45))).toFixed(2);
    var accent = i % 3 === 0 ? 1.12 : 0.92;
    events.push([t1, note, accent, pan]);
    events.push([t2, note, +(accent * 0.78).toFixed(2), pan]);

    // Slender mounting arm tying bowl securely back onto the inner rail edge
    var armMid = bs.p.clone().addScaledVector(bs.N, -0.15).addScaledVector(bs.B, -0.09);
    var arm = K.mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.18, 8), bronzeMat, armMid.x, armMid.y, armMid.z);
    arm.quaternion.setFromUnitVectors(up, bs.N);

    // Wall anchor pin behind each bowl into the dark fluted wall
    var bPostLen = Math.max(0.2, (bPos.z - 0.10) - (-1.28));
    var bPost = new THREE.CylinderGeometry(0.015, 0.018, bPostLen, 8); bPost.rotateX(PI / 2);
    K.mesh(bPost, bronzeMat, bPos.x, bPos.y, -1.28 + bPostLen / 2);

    var grp = new THREE.Group();
    grp.position.set(bPos.x, bPos.y, bs.p.z + 0.06);
    grp.lookAt(bPos.x * 0.22, bPos.y * 0.22, 13.0);

    var shellMat = new THREE.MeshStandardMaterial({
      color: K.lin(0x784E30), metalness: 0.90, roughness: 0.30, envMapIntensity: 1.0,
      emissive: col, emissiveIntensity: 0.0
    });
    var shell = new THREE.Mesh(bowlShellGeo, shellMat); shell.castShadow = true; shell.receiveShadow = true; grp.add(shell);

    // Dark smoked obsidian interior when unlit -> luminous jewel glow when lit!
    var poolMat = new THREE.MeshStandardMaterial({
      color: K.lin(0x0A0608), roughness: 0.16, metalness: 0.18,
      emissive: col, emissiveIntensity: 0.005, envMapIntensity: 0.35
    });
    var pool = new THREE.Mesh(poolGeo, poolMat); grp.add(pool);

    var rimGlowMat = K.glowMat(col, 0.0);
    var ripple = new THREE.Mesh(rippleGeo, rimGlowMat);
    ripple.position.z = 0.042;
    grp.add(ripple);
    K.scene.add(grp);

    var wallPoolMat = new THREE.MeshBasicMaterial({
      map: wallGlowTex, color: col, transparent: true, opacity: 0.0,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    var wallPool = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 1.32), wallPoolMat);
    wallPool.position.set(bPos.x * 1.04, bPos.y * 1.04, -1.24);
    K.scene.add(wallPool);

    bowls.push({
      grp: grp, basePos: grp.position.clone(), baseZ: bs.p.z + 0.06,
      shellMat: shellMat, poolMat: poolMat,
      ripple: ripple, rimGlowMat: rimGlowMat,
      wallPoolMat: wallPoolMat,
      col: col, t1: t1, t2: t2, i: i
    });
  }
  events.sort(function (a, b) { return a[0] - b[0]; });

  // Runner marble cradled cleanly on the twin copper rails
  // Distance from marble center to rail at ±0.084: sqrt((0.112+0.028)^2 - 0.084^2) = 0.112!
  var runnerGrp = new THREE.Group();
  var runnerMat = new THREE.MeshStandardMaterial({
    color: K.lin(0xFFCB68), metalness: 0.35, roughness: 0.16,
    emissive: K.lin(0xFFA024), emissiveIntensity: 1.45
  });
  var runnerBall = new THREE.Mesh(new THREE.SphereGeometry(MARBLE_R, 32, 24), runnerMat);
  runnerGrp.add(runnerBall);
  var runnerHaloMat = new THREE.MeshBasicMaterial({
    map: wallGlowTex, color: K.lin(0xFFAA3C), transparent: true, opacity: 0.58,
    blending: THREE.AdditiveBlending, depthWrite: false
  });
  var runnerHalo = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.86), runnerHaloMat);
  runnerHalo.position.z = 0.02;
  runnerGrp.add(runnerHalo);
  K.scene.add(runnerGrp);

  var runnerLight = new THREE.PointLight(0xFFB04C, 2.0, 4.6, 1.8);
  K.scene.add(runnerLight);

  // Sculptural warm key + cool plum rim + deep muted hemi
  var key = new THREE.DirectionalLight(0xFFDAB0, 1.55);
  key.position.set(-4.5, 6.2, 8.2);
  var rim = new THREE.DirectionalLight(0x9E64A2, 0.65);
  rim.position.set(4.5, -3.5, -4.0);
  var hemi = new THREE.HemisphereLight(0x643C4A, 0x12060A, 0.38);
  K.scene.add(key, rim, hemi);

  var warmCol = K.lin(0xFFAD38), coolCol = K.lin(0xD8E2FF);
  var warmEmi = K.lin(0xFF9C24), coolEmi = K.lin(0x90B4F0);
  var darkPool = K.lin(0x0A0608);

  function smooth01(x) { var c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); }

  K.pose = function (t) {
    // Generous balanced portrait framing with wide clean margins on all sides
    var w = TAU * t / DUR;
    K.camera.position.set(0.28 * Math.sin(w), 0.12 + 0.14 * Math.cos(w), 11.45 + 0.16 * Math.sin(w));
    K.camera.lookAt(0.08, 0.04, -0.05);

    var phase = K.mod((t - FIRST) / HALF, 2.0);
    var arcS = K.mod(phase, 1.0) * TOTAL_L;
    var rs = sampleArc(arcS);
    var mPos = rs.p.clone().addScaledVector(rs.B, MARBLE_R);
    runnerGrp.position.copy(mPos);
    runnerHalo.lookAt(K.camera.position);
    runnerLight.position.copy(mPos).addScaledVector(rs.B, 0.25);

    var coolMix = smooth01((phase - 0.90) / 0.22) * smooth01((2.0 - phase) / 0.22);
    runnerMat.color.copy(warmCol).lerp(coolCol, coolMix);
    runnerMat.emissive.copy(warmEmi).lerp(coolEmi, coolMix);
    runnerHaloMat.color.copy(warmCol).lerp(coolCol, coolMix);
    runnerLight.color.copy(warmCol).lerp(coolCol, coolMix);

    filUni.uPhase.value = phase;

    for (var i = 0; i < bowls.length; i++) {
      var b = bowls[i];
      var p1 = K.mod(t - b.t1, DUR);
      var p2 = K.mod(t - b.t2, DUR);

      var lit = 0.0;
      if (p1 < HALF) {
        lit = smooth01(p1 / 0.14);
      } else {
        lit = 1.0 - smooth01(p2 / 0.42);
      }

      var ringAge = Math.min(p1, p2);
      var hit = Math.exp(-ringAge * 3.8);
      var dip = -0.038 * Math.exp(-ringAge * 8.5) * Math.sin(ringAge * 26.0);
      var scPulse = 1.0 + 0.042 * Math.exp(-ringAge * 5.2);
      b.grp.position.set(b.basePos.x, b.basePos.y, b.baseZ + dip);
      b.grp.scale.setScalar(scPulse);

      var breath = 0.05 * Math.sin(w * 2 - b.i * 0.42);
      b.poolMat.color.copy(darkPool).lerp(b.col, 0.08 + 0.92 * lit);
      b.poolMat.emissiveIntensity = 0.004 + 0.92 * lit + 0.56 * hit + Math.max(0, breath) * lit;
      b.shellMat.emissiveIntensity = 0.03 * lit + 0.24 * hit;
      b.wallPoolMat.opacity = 0.21 * lit + 0.15 * hit;

      if (ringAge < 0.82) {
        var g = ringAge / 0.82;
        var rscl = 1.0 + 1.15 * (1 - (1 - g) * (1 - g));
        b.ripple.visible = true;
        b.ripple.scale.setScalar(rscl);
        b.rimGlowMat.opacity = 0.68 * Math.pow(1 - g, 1.6);
      } else {
        b.ripple.visible = false;
      }
    }
  };

  K.start({ events: events });
})();
