/** Shared by all loops. Do not change it for one loop: soft many-exposure frames, smooth glow and the HACK interface that render.mjs uses. */
window.LoopKit = function (o) { // o: duration, sub, fov, glowFrom, glow, vignette, exposure
  'use strict';
  var q = new URLSearchParams(location.search), W = +(q.get('w') || 540), HT = +(q.get('h') || 960), SUB = +(q.get('sub') || o.sub || 12), FPS = 30, K = {};
  var out = document.getElementById('out'); out.width = W; out.height = HT; var ctx = out.getContext('2d'), gl = document.createElement('canvas');
  var renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: true, preserveDrawingBuffer: true }); renderer.setSize(W, HT, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.NoToneMapping;
  K.scene = new THREE.Scene(); K.camera = new THREE.PerspectiveCamera(o.fov, W / HT, 0.5, 90); K.W = W; K.H = HT;
  K.lin = function (h) { return new THREE.Color(h).convertSRGBToLinear(); };
  K.mod = function (a, b) { return ((a % b) + b) % b; };
  K.mesh = function (g, m, x, y, z, noShadow) { var e = new THREE.Mesh(g, m); e.position.set(x || 0, y || 0, z || 0); e.castShadow = e.receiveShadow = !noShadow; K.scene.add(e); return e; };
  K.glowMat = function (c, op) { return new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false }); };
  K.room = function (wall, boxes) { // boxes: x, y, z, width, height, r, g, b
    var s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.BoxGeometry(20, 20, 20), new THREE.MeshBasicMaterial({ color: K.lin(wall), side: THREE.BackSide })));
    boxes.forEach(function (b) { var m = new THREE.Mesh(new THREE.PlaneGeometry(b[3], b[4]), new THREE.MeshBasicMaterial({ color: new THREE.Color(b[5], b[6], b[7]), side: THREE.DoubleSide })); m.position.set(b[0], b[1], b[2]); m.lookAt(0, 0, 0); s.add(m); });
    K.scene.environment = new THREE.PMREMGenerator(renderer).fromScene(s, 0.02).texture;
  };
  var half = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }, near = { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false };
  var one = new THREE.WebGLRenderTarget(W, HT, half), sum = new THREE.WebGLRenderTarget(W, HT, near), bw = Math.round(W / 4), bh = Math.round(HT / 4), g1 = new THREE.WebGLRenderTarget(bw, bh, half), g2 = new THREE.WebGLRenderTarget(bw, bh, half);
  if (renderer.capabilities.isWebGL2) one.samples = 4;
  var flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
  function pass(fs, uni, blend) { var s = new THREE.Scene(), m = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: 'varying vec2 v;' + fs, uniforms: uni, depthTest: false, depthWrite: false, transparent: !!blend, blending: blend || THREE.NoBlending }); s.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m)); return { s: s, m: m }; }
  var add = pass('uniform sampler2D a;uniform float k;void main(){gl_FragColor=vec4(min(texture2D(a,v).rgb,vec3(6.))*k,1.);}', { a: { value: one.texture }, k: { value: 1 / SUB } }, THREE.CustomBlending);
  add.m.blendSrc = add.m.blendDst = THREE.OneFactor; add.m.blendEquation = THREE.AddEquation;
  var bright = pass('uniform sampler2D a;uniform vec2 px;uniform float lo;void main(){vec3 g=vec3(0.);for(int x=0;x<4;x++)for(int y=0;y<4;y++)g+=max(min(texture2D(a,v+(vec2(float(x),float(y))-1.5)*px).rgb,vec3(4.))-lo,0.);gl_FragColor=vec4(g/16.,1.);}', { a: { value: sum.texture }, px: { value: new THREE.Vector2(1 / W, 1 / HT) }, lo: { value: o.glowFrom } });
  var blur = pass('uniform sampler2D a;uniform vec2 d;void main(){vec3 g=vec3(0.);float n=0.;for(int i=-16;i<=16;i++){float x=float(i)/16.,w=exp(-x*x*4.5);g+=texture2D(a,v+d*x).rgb*w;n+=w;}gl_FragColor=vec4(g/n,1.);}', { a: { value: null }, d: { value: new THREE.Vector2() } });
  function smooth(from, to, x, y) { blur.m.uniforms.a.value = from.texture; blur.m.uniforms.d.value.set(x, y); renderer.setRenderTarget(to); renderer.render(blur.s, flat); }
  var fin = pass('uniform sampler2D a,b;uniform float gl,vg,ex;vec3 f(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}void main(){vec3 c=texture2D(a,v).rgb+texture2D(b,v).rgb*gl;vec2 d=v-.5;c*=1.-dot(d,d)*vg;c=f(c*ex);c=pow(c,vec3(1./2.2));c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5)/150.;gl_FragColor=vec4(c,1.);}', { a: { value: sum.texture }, b: { value: g1.texture }, gl: { value: o.glow }, vg: { value: o.vignette }, ex: { value: o.exposure || 1 } });
  function halton(i, b) { var f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; }
  function frame(t) {
    renderer.setRenderTarget(sum); renderer.setClearColor(0, 0); renderer.clear(); renderer.autoClear = true;
    for (var i = 0; i < SUB; i++) {
      var a = halton(i + 1, 2), b = halton(i + 1, 3); K.pose(t + ((i + 0.5) / SUB - 0.5) * 0.5 / FPS, a - 0.5, b - 0.5);
      K.camera.setViewOffset(W, HT, a - 0.5, b - 0.5, W, HT); K.camera.updateMatrixWorld();
      renderer.setRenderTarget(one); renderer.render(K.scene, K.camera); renderer.autoClear = false; renderer.setRenderTarget(sum); renderer.render(add.s, flat); renderer.autoClear = true;
    }
    renderer.setRenderTarget(g1); renderer.render(bright.s, flat); smooth(g1, g2, 70 / 1080, 0); smooth(g2, g1, 0, 70 / 1920);
    renderer.setRenderTarget(null); renderer.render(fin.s, flat); ctx.drawImage(gl, 0, 0);
  }
  K.start = function (info) {
    window.HACK = { ready: false, duration: o.duration, jpeg: function (t) { frame(t); return out.toDataURL('image/jpeg', 0.96); }, info: function () { return Object.assign({ dur: o.duration }, info); } };
    frame(0); HACK.ready = true;
    if (q.get('play') !== null) (function loop(ms) { frame(ms / 1000 % o.duration); requestAnimationFrame(loop); })(0);
  };
  return K;
};
