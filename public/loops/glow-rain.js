/** Glowing drops fall into dark water. Each drop is one note; its rings spread and cross the others. */
(function () {
  'use strict';
  var STEP = 0.525, DUR = 10.5, FIRST = 0.15, PI = Math.PI, K = LoopKit({ duration: DUR, sub: 16, fov: 34, glowFrom: 0.5, glow: 0.75, vignette: 0.7, exposure: 1.05 });
  // four gentle chords; five drops each, some with a second quiet drop between
  var LINE = [60, 67, 72, 76, 74, 57, 64, 72, 76, 81, 53, 60, 69, 72, 76, 55, 62, 67, 74, 79], SOFT = { 2: 84, 4: 79, 8: 84, 12: 81, 14: 84, 17: 83, 19: 86 };
  var LOW = 53, HIGH = 88, drops = [], stops = [0x3B5BFF, 0x23A8FF, 0x20E0C8, 0x8C7BFF, 0xE66BFF, 0xFF8FB8, 0xFFD27A].map(K.lin);
  function rnd(n) { var x = Math.sin(n * 91.7 + 3.1) * 43758.5; return x - Math.floor(x); }
  function drop(t, note, power, n) { var u = (note - LOW) / (HIGH - LOW), x = u * (stops.length - 1), j = Math.min(stops.length - 2, Math.floor(x)); drops.push({ t: t, note: note, p: power, x: (u - 0.5) * 3.1 + (rnd(n) - 0.5) * 1.5, z: 2.4 - 6.6 * rnd(n + 40), c: stops[j].clone().lerp(stops[j + 1], x - j) }); }
  LINE.forEach(function (m, i) { drop(FIRST + i * STEP, m, i % 5 ? 0.8 : 1.25, i); if (SOFT[i]) drop(FIRST + (i + 0.5) * STEP, SOFT[i], 0.45, i + 100); });
  for (var a0 = 1; a0 < drops.length; a0++) for (var tr = 0; tr < 12; tr++) { var p = drops[a0 - 1], c = drops[a0]; if (Math.hypot(p.x - c.x, p.z - c.z) > 1.5) break; c.z = 2.4 - 6.6 * rnd(a0 * 7 + tr * 13 + 500); }
  var M = 16, U = { d: { value: [] }, c: { value: [] }, cam: { value: new THREE.Vector3() } }, i; for (i = 0; i < M; i++) { U.d.value.push(new THREE.Vector4(0, 0, -1, 0)); U.c.value.push(new THREE.Vector3()); }
  // d: x, z, age, strength
  var water = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: 'varying vec3 w;uniform vec4 d[16];uniform vec3 c[16];uniform vec3 cam;' +
      'vec3 sky(vec3 r){float h=clamp(r.y,0.,1.);vec3 s=mix(vec3(.035,.075,.17),vec3(.004,.008,.03),pow(h,.55));vec3 m=normalize(vec3(0.,.62,-1.));float q=dot(r,m);s=s*.45+vec3(.30,.42,.75)*exp((q-1.)*42.)*.55;return s;}' +
      'void main(){vec2 g=vec2(0.);vec3 e=vec3(0.);for(int i=0;i<16;i++){float a=d[i].z;if(a<0.)continue;vec2 v=w.xz-d[i].xy;float r=length(v)+1e-4,f=1.05*a,x=r-f,wd=.10+.12*a,env=exp(-x*x/(wd*wd*3.))*smoothstep(0.,.05,a)*exp(-a*.75)*d[i].w/(1.+f*.55),k=13.;' +
      'g+=v/r*env*sin(x*k)*.34;float cr=max(0.,cos(x*k));e+=c[i]*env*cr*cr*1.15+c[i]*exp(-r*r*(5./(1.+a*3.)))*exp(-a*3.4)*d[i].w*.9;}' +
      'vec3 n=normalize(vec3(-g.x,1.,-g.y)),V=normalize(w-cam),r=reflect(V,n);r.y=abs(r.y);float fr=.06+.94*pow(1.-max(0.,dot(-V,n)),4.);vec3 col=vec3(.002,.007,.02)+sky(r)*(fr*.55+.05)+e*1.05;float far=smoothstep(9.,26.,-w.z);col=mix(col,vec3(.0022,.0045,.016),far);gl_FragColor=vec4(col,1.);}' }));
  water.rotation.x = -PI / 2; K.scene.add(water); K.scene.background = new THREE.Color(0.0022, 0.0045, 0.016);
  var ball = new THREE.SphereGeometry(1, 24, 16), looks = [], H = 9.5, FALL = 0.62;
  for (i = 0; i < 10; i++) { var body = K.mesh(ball, new THREE.MeshBasicMaterial(), 0, 0, 0, true), tail = K.mesh(ball, K.glowMat(0xffffff, 0.3), 0, 0, 0, true), refl = K.mesh(ball, K.glowMat(0xffffff, 0.2), 0, 0, 0, true); refl.renderOrder = 2; refl.material.depthTest = false; looks.push([body, tail, refl]); }
  var beadsG = []; for (i = 0; i < 60; i++) beadsG.push(K.mesh(ball, new THREE.MeshBasicMaterial(), 0, 0, 0, true));
  K.pose = function (t) {
    var w = 2 * PI * t / DUR; K.camera.position.set(0.35 * Math.sin(w), 6.3 + 0.12 * Math.cos(w), 9.4); K.camera.lookAt(0, 0.1, -1.4); U.cam.value.copy(K.camera.position);
    var act = drops.map(function (d) { return { d: d, age: K.mod(t - d.t + FALL, DUR) - FALL }; }).sort(function (a, b) { return a.age - b.age; });
    var falling = act.filter(function (a) { return a.age < 0; }), wet = act.filter(function (a) { return a.age >= 0; }), i;
    for (i = 0; i < M; i++) { var x = wet[i]; if (!x) { U.d.value[i].z = -1; continue; } var fade = Math.min(1, Math.max(0, (5.4 - x.age) / 1.5)); U.d.value[i].set(x.d.x, x.d.z, x.age, x.d.p * fade); U.c.value[i].set(x.d.c.r, x.d.c.g, x.d.c.b); }
    looks.forEach(function (l, i) { var f = falling[i]; l.forEach(function (m) { m.visible = !!f; }); if (!f) return; var y = H * (1 - Math.pow(1 + f.age / FALL, 1.7)), s = 0.05 + 0.03 * f.d.p; l[0].position.set(f.d.x, y + s, f.d.z); l[0].scale.set(s, s * 1.35, s); l[0].material.color.copy(f.d.c).multiplyScalar(2.2).addScalar(0.7); l[1].position.set(f.d.x, y + 0.6, f.d.z); l[1].scale.set(s * 0.45, 0.6, s * 0.45); l[1].material.color.copy(f.d.c); l[2].position.set(f.d.x, -y - s, f.d.z); l[2].scale.set(s * 0.9, 0.5, s * 0.9); l[2].material.color.copy(f.d.c); });
    var n = 0; wet.forEach(function (x) { if (x.age > 0.75) return; for (var j = 0; j < 7 && n < beadsG.length; j++) { // a small crown and one bead that jumps up
        var T0 = j ? 0.42 + 0.12 * rnd(j + x.d.note) : 0.7, vy = 9.8 * T0 / 2 * 0.62 , a = x.age, y = vy * a - 9.8 * 0.62 / 2 * a * a, m = beadsG[n]; if (y < 0 || a > T0) continue; n++;
        var an = j * 2 * PI / 6 + x.d.note, rr = j ? (0.12 + 0.75 * a) * (0.7 + 0.5 * rnd(j)) : 0, s = (j ? 0.022 : 0.055) * (0.6 + 0.5 * x.d.p); m.visible = true; m.position.set(x.d.x + Math.cos(an) * rr, y + s, x.d.z + Math.sin(an) * rr); m.scale.setScalar(s); m.material.color.copy(x.d.c).multiplyScalar(1.9).addScalar(0.45); } });
    for (; n < beadsG.length; n++) beadsG[n].visible = false;
  };
  K.start({ events: drops.map(function (d) { return [+d.t.toFixed(4), d.note, d.p, +(d.x / 2.4).toFixed(2)]; }) });
})();
