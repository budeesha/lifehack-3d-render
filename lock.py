"""How It Works: a padlock, built and animated in Blender.
blender -b --factory-startup -P lock.py -- --out frames --times 1,5,9          (test pictures)
blender -b --factory-startup -P lock.py -- --out frames --part 1/2 --fps 30    (all frames)
The key pushes the pins through its real edge shape, so pins, springs and balls always follow the physics.
1 unit = about 1 cm. X = pin direction, Z = up, camera looks along +Y at the cut face (y = 0).
"""
import bpy, bmesh, sys, os, math, json, argparse, time
T00 = time.time()
def log(x): print('STEP', x, round(time.time() - T00, 1), flush=True)
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view

a = argparse.ArgumentParser()
a.add_argument('--out', default='frames'); a.add_argument('--times', default=''); a.add_argument('--part', default='1/1')
a.add_argument('--fps', type=int, default=30); a.add_argument('--scale', type=int, default=100)
a.add_argument('--samples', type=int, default=24); a.add_argument('--engine', default='eevee')
A = a.parse_args(sys.argv[sys.argv.index('--') + 1:])
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, A.out); os.makedirs(OUT, exist_ok=True)
T = json.load(open(os.path.join(HERE, 'timing.json')))   # when each step starts, in seconds

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene

# ---------- materials ----------
def mat(name, color, metal=1.0, rough=.25, glow=0, coat=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat
    if glow: b.inputs['Emission Color'].default_value = (*color, 1); b.inputs['Emission Strength'].default_value = glow
    return m
BODY = mat('body', (.50, .30, .09), 1, .28); CUT = mat('cut', (.018, .05, .115), 0, .55, coat=.15); HOLE = mat('hole', (.004, .006, .012), 0, .8)
CORE = mat('core', (.80, .50, .13), 1, .22); CORECUT = mat('corecut', (.92, .55, .10), .25, .42)
STEEL = mat('steel', (.72, .75, .80), 1, .14); KEYM = mat('key', (.86, .88, .93), .65, .22, coat=.5); WRONG = mat('wrong', (.30, .27, .27), .5, .5)
PIN = mat('pin', (1.0, .16, .05), .35, .25, coat=.6); DRV = mat('drv', (.02, .42, 1.0), .35, .25, coat=.6)
SPR = mat('spr', (.85, .87, .9), 1, .2); CAM = mat('cam', (.55, .10, .85), .4, .28, coat=.6); LINE = mat('line', (1, .1, .05), 0, .5, 1.6)

# ---------- shapes ----------
def obj(name, bm_or_mesh, m, smooth=True):
    if isinstance(bm_or_mesh, bmesh.types.BMesh):
        me = bpy.data.meshes.new(name); bmesh.ops.recalc_face_normals(bm_or_mesh, faces=bm_or_mesh.faces); bm_or_mesh.to_mesh(me); bm_or_mesh.free()
    else: me = bm_or_mesh
    o = bpy.data.objects.new(name, me); S.collection.objects.link(o); me.materials.append(m)
    if smooth: me.shade_smooth(); me.set_sharp_from_angle(angle=math.radians(35))
    return o
def lathe(profile, seg=48, axis='Z'):
    """profile: [(radius, along)] closed at both ends"""
    bm = bmesh.new(); rings = []
    for r, h in profile:
        rings.append([bm.verts.new((r * math.cos(2 * math.pi * k / seg), r * math.sin(2 * math.pi * k / seg), h)) for k in range(seg)])
    for p, q in zip(rings, rings[1:]):
        for k in range(seg): bm.faces.new((p[k], p[(k + 1) % seg], q[(k + 1) % seg], q[k]))
    bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1])
    if axis == 'X': bmesh.ops.transform(bm, matrix=Matrix.Rotation(math.pi / 2, 4, 'Y'), verts=bm.verts)
    return bm
def cyl(r, h0, h1, axis='Z', seg=48): return lathe([(r, h0), (r, h1)], seg, axis)
def box(x0, x1, y0, y1, z0, z1, bevel=0, seg=5):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector(((x0 + x1) / 2 + v.co.x * (x1 - x0), (y0 + y1) / 2 + v.co.y * (y1 - y0), (z0 + z1) / 2 + v.co.z * (z1 - z0)))
    if bevel: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=seg, profile=.6, affect='EDGES')
    return bm
def moved(bm, x=0, y=0, z=0): bmesh.ops.translate(bm, vec=(x, y, z), verts=bm.verts); return bm
def ball(r, seg=32): bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2, radius=r); return bm
def boolean(o, cutter, op='DIFFERENCE', apply=True):
    cutter.hide_render = True; cutter.hide_viewport = False; cutter.display_type = 'WIRE'
    m = o.modifiers.new('b', 'BOOLEAN'); m.operation = op; m.solver = 'EXACT'; m.object = cutter; m.material_mode = 'TRANSFER'
    if apply:
        dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
        o.modifiers.clear(); o.data = me; me.set_sharp_from_angle(angle=math.radians(35)); bpy.data.objects.remove(cutter)

# ---------- sizes ----------
SHEAR, FLOOR, WALL = .85, -.20, 2.50                      # core surface, where a pin rests with no key, end of the spring hole
ZP = [.72 + .62 * i for i in range(5)]                    # pin positions
RIGHT, BAD = [.10, .32, .00, .24, .14], [.32, .05, .28, .00, .36]     # how deep each key is cut under each pin
PLEN = [SHEAR - k for k in RIGHT]; DLEN = .60             # each key pin fits the right key exactly
TIP, LEG, LEGX, ZB, TOP = 3.75, .45, 1.90, 4.62, 5.55
BALL, OUT_X, IN_X = .40, LEGX - LEG + .28 - .40, LEGX - LEG - .42

def edge(cuts, z):
    """Key edge height (x) at position z on the key"""
    x = min([.50] + [c + max(0, abs(z - p) - .09) * 1.0 for c, p in zip(cuts, ZP)])
    return min(x, -.30 + (TIP - z) * .95) if z <= TIP else -9
def pin_tip(cuts, z, offset):
    """The pin has a cone tip: it rests on whatever part of the key touches it first"""
    if cuts is None: return FLOOR
    return max([FLOOR] + [edge(cuts, z - offset + d / 100) - abs(d) / 100 * .95 for d in range(-13, 14, 1) if z - offset + d / 100 > -.2])

# ---------- body ----------
body = obj('body', box(-2.95, 2.95, -1.45, 1.45, 0, TOP, .38, 6), BODY)
for h in [cyl(.87, -.5, 4.05), cyl(.97, 4.0, 5.12), moved(cyl(LEG + .03, .45, 9), -LEGX), moved(cyl(LEG + .03, 3.95, 9), LEGX),
          moved(cyl(.43, -LEGX, LEGX, 'X'), 0, 0, ZB)] + [moved(cyl(.185, .5, WALL, 'X', 32), 0, 0, z) for z in ZP]:
    boolean(body, obj('h', h, HOLE))
front = body.copy(); front.data = body.data.copy(); S.collection.objects.link(front)
boolean(body, obj('c', box(-9, 9, -9, 0, -9, 19), CUT)); boolean(front, obj('c', box(-9, 9, 0, 9, -9, 19), CUT))

log('core (')
# ---------- core (turns; the front is cut away again on every frame) ----------
core = obj('core', lathe([(.80, -.03), (.85, .03), (.85, 3.95), (.80, 4.0)], 64), CORE)
boolean(core, obj('h', box(-.62, .62, -.135, .135, -1, 3.9), HOLE))
for z in ZP: boolean(core, obj('h', moved(cyl(.185, FLOOR - .17, 1.2, 'X', 32), 0, 0, z), HOLE))
knife = obj('knife', box(-9, 9, -9, .001, -9, 19), CORECUT); boolean(core, knife, apply=False)
split = core.modifiers.new('split', 'EDGE_SPLIT'); split.split_angle = math.radians(30)   # clean cut faces

log('keys')
# ---------- keys ----------
def key(name, cuts, m, square):
    zs = [i * .02 for i in range(int(TIP / .02) + 1)]
    right = [(edge(cuts, z), z) for z in zs]; back = [(max(-.55, -.34 - (TIP - z) * .7), z) for z in zs[::-1]]
    pts = right + back
    bm = bmesh.new(); f = bm.faces.new([bm.verts.new((x, -.10, z)) for x, z in pts])
    e = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, vec=(0, .20, 0), verts=[v for v in e['geom'] if isinstance(v, bmesh.types.BMVert)])
    o = obj(name, bm, m)
    parts = [obj('n', box(-.62, .62, -.14, .14, -.75, -.02, .05, 3), m),
             obj('n', box(-1.25, 1.25, -.15, .15, -2.95, -.65, .14, 4) if square else moved(cyl(1.32, -.15, .15, seg=72), 0), m)]
    if not square: parts[1].data.transform(Matrix.Translation((0, 0, -1.85)) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
    hole = cyl(.36, -1, 1); bmesh.ops.transform(hole, matrix=Matrix.Translation((0, 0, -2.4)) @ Matrix.Rotation(math.pi / 2, 4, 'X'), verts=hole.verts)
    boolean(parts[1], obj('h', hole, m))
    groove = obj('g', box(-.16, -.02, -.12, -.075, -.1, TIP - .75), m); boolean(o, groove)
    b = parts[1].modifiers.new('bev', 'BEVEL'); b.width = .035; b.segments = 3; b.limit_method = 'ANGLE'
    for p in parts: p.parent = o
    return o
good, bad = key('good', RIGHT, KEYM, False), key('bad', BAD, WRONG, True)

log('pins, s')
# ---------- pins, springs ----------
pins, drvs, sprs = [], [], []
def spring_mesh(length, r=.125, wire=.026, turns=7, axis='X', me=None):
    n, k = turns * 20, 8; v = []
    for i in range(n + 1):
        t = 2 * math.pi * turns * i / n; h = wire + (length - 2 * wire) * i / n
        for j in range(k):
            q = 2 * math.pi * j / k; rr = r + wire * math.cos(q); p = (h + wire * math.sin(q), rr * math.cos(t), rr * math.sin(t))
            v.append(p if axis == 'X' else (p[1], p[2], p[0]))
    if me: me.vertices.foreach_set('co', [c for p in v for c in p]); me.update(); return me
    f = [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for i in range(n) for j in range(k)]
    me = bpy.data.meshes.new('spring'); me.from_pydata(v, [], f); return me
for z, L in zip(ZP, PLEN):
    pins.append(obj('pin', lathe([(.03, 0), (.165, .13), (.165, L - .015), (.15, L)], 32, 'X'), PIN))
    drvs.append(obj('drv', lathe([(.15, 0), (.165, .015), (.165, DLEN - .02), (.145, DLEN)], 32, 'X'), DRV)); drvs[-1].location.z = z
    sprs.append(obj('spr', spring_mesh(1), SPR)); sprs[-1].location.z = z
legspring = obj('legspring', spring_mesh(1, .27, .05, 5, 'Z'), SPR)

log('shackle')
# ---------- shackle, cam, balls ----------
path = [(-LEGX, 1.35 + i * .3) for i in range(16)] + [(-LEGX * math.cos(math.pi * i / 40), 6.15 + LEGX * math.sin(math.pi * i / 40)) for i in range(41)] + [(LEGX, 6.15 - i * .2) for i in range(1, 11)] + [(LEGX, 4.05)]
bm = bmesh.new(); rings = []
for i, (x, z) in enumerate(path):
    p, q = path[max(0, i - 1)], path[min(len(path) - 1, i + 1)]; t = Vector((q[0] - p[0], 0, q[1] - p[1])).normalized(); n = Vector((t.z, 0, -t.x))
    r = LEG - (.05 if i in (0, len(path) - 1) else 0)
    rings.append([bm.verts.new(Vector((x, 0, z)) + r * (n * math.cos(2 * math.pi * k / 48) + Vector((0, 1, 0)) * math.sin(2 * math.pi * k / 48))) for k in range(48)])
for p, q in zip(rings, rings[1:]):
    for k in range(48): bm.faces.new((p[k], p[(k + 1) % 48], q[(k + 1) % 48], q[k]))
bm.faces.new(rings[0]); bm.faces.new(rings[-1])
shackle = obj('shackle', bm, STEEL)
for s_ in (-1, 1): boolean(shackle, obj('h', moved(ball(BALL + .02), s_ * OUT_X, 0, ZB), STEEL))
shackle.data.transform(Matrix.Translation((LEGX, 0, 0)))          # turns around the long leg
cam = obj('cam', lathe([(.86, 4.05), (.93, 4.12), (.93, 5.0), (.86, 5.07)], 72), CAM)
for s_ in (-1, 1): boolean(cam, obj('h', moved(ball(BALL + .03), 0, s_ * (IN_X - .02), ZB), CAM))
balls = [obj('ball', ball(BALL), STEEL) for _ in range(2)]
line = obj('line', box(SHEAR - .014, SHEAR + .014, -.2, -.185, .25, 3.65), LINE)

log('movemen')
# ---------- movement ----------
def ease(t, a0, a1):
    u = max(0, min(1, (t - a0) / (a1 - a0))); return u * u * (3 - 2 * u)
def mix(p, q, u): return p + (q - p) * u
def spring_out(t, a0, d=.5):
    u = max(0, (t - a0) / d); return 0 if u <= 0 else 1 - math.exp(-5 * u) * math.cos(9 * u)
def state(t):
    s = {}
    s['open'] = ease(t, T['slice'], T['slice'] + 1.1)
    bi, bo = T['bad_in'], T['bad_out']; gi = T['good_in']
    s['bad'] = mix(-6.2, 0, ease(t, bi, bi + 1.5)) + mix(0, -6.2, ease(t, bo, bo + .8)); s['bad_on'] = bi <= t < bo + .85
    s['good'] = mix(-6.2, 0, ease(t, gi, gi + 2.6)); s['good_on'] = t >= gi
    wig = T['bad_turn']; s['turn'] = 0
    if wig < t < wig + 1.0: s['turn'] = 2.6 * abs(math.sin((t - wig) * math.pi * 3))
    s['turn'] += 90 * ease(t, T['turn'], T['turn'] + 1.2)
    s['balls'] = ease(t, T['turn'] + .95, T['turn'] + 1.25)
    s['pop'] = spring_out(t, T['pop']); s['swing'] = ease(t, T['pop'] + .45, T['pop'] + 1.5)
    s['aligned'] = t >= gi + 2.5 and t < T['turn'] + .3; s['stuck'] = wig - .1 < t < wig + 1.1
    s['line'] = s['aligned'] or s['stuck']
    return s
#            camera target (x, z), height of the picture, side angle, up angle
SHOTS = {'wide': (0, 2.75, 14.2, -20, 9), 'inside': (.55, 2.7, 9.2, -9, 6), 'pins': (.85, 1.95, 5.9, -7, 5), 'low': (.45, .9, 8.6, -10, 5),
         'gap': (.95, 1.95, 5.3, 6, 4), 'turn': (.1, 2.6, 9.4, -9, 8), 'end': (0, 3.3, 15.2, -17, 9)}
def camera(t):
    cs = T['camera']; i = max(k for k, c in enumerate(cs) if c[0] <= t or k == 0); now = SHOTS[cs[i][1]]
    if i: now = tuple(mix(p, q, ease(t, cs[i][0], cs[i][0] + cs[i][2])) for p, q in zip(SHOTS[cs[i - 1][1]], now))
    x, z, h, az, el = now; az += 2.5 * math.sin(t * .7)
    d = h / 2 / math.tan(CAMD.angle_y / 2); az, el = math.radians(az), math.radians(el)
    cam_o.location = (x + d * math.sin(az) * math.cos(el), -d * math.cos(az) * math.cos(el), z + d * math.sin(el))
    cam_o.rotation_euler = (Vector((x, 0, z)) - cam_o.location).to_track_quat('-Z', 'Y').to_euler()
def pose(t):
    s = state(t); r = math.radians(s['turn'])
    front.location = (-7.5 * s['open'] ** 1.6, -3.2 * min(1, s['open'] * 2.2), 0); front.rotation_euler.z = -.7 * s['open']; front.hide_render = s['open'] >= 1
    turnm = Matrix.Rotation(r, 4, 'Z')                     # the front... pins go to the back, away from the viewer
    core.matrix_world = turnm; cam.matrix_world = turnm
    cuts, off = (RIGHT, s['good']) if s['good_on'] else (BAD, s['bad']) if s['bad_on'] else (None, 0)
    good.hide_render = not s['good_on']; bad.hide_render = not s['bad_on']
    for c in good.children: c.hide_render = good.hide_render
    for c in bad.children: c.hide_render = bad.hide_render
    good.matrix_world = Matrix.Translation((0, 0, s['good'])) @ turnm; bad.matrix_world = Matrix.Translation((0, 0, s['bad'])) @ turnm
    for i, z in enumerate(ZP):
        tip = pin_tip(cuts, z, off); top = tip + PLEN[i]
        pins[i].matrix_world = turnm @ Matrix.Translation((tip, 0, z))
        if s['turn'] > 5: top = max(top, SHEAR)
        drvs[i].location.x = top; b = top + DLEN; sprs[i].location.x = b; spring_mesh(WALL - b, me=sprs[i].data)
    lift = 1.62 * s['pop']; shackle.location = (-LEGX, 0, lift); shackle.rotation_euler.z = math.radians(38) * s['swing']
    legspring.location = (-LEGX, 0, .47); spring_mesh(1.35 + min(lift, 1.7) - .47, .27, .05, 5, 'Z', legspring.data)
    for o, k in zip(balls, (-1, 1)): o.location = (k * mix(OUT_X, IN_X, s['balls']), 0, ZB)
    line.hide_render = not s['line']; c = (.05, 1, .25) if s['aligned'] else (1, .06, .03)
    b = LINE.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = (*c, 1); b.inputs['Base Color'].default_value = (*c, 1)
    camera(t); return s

log('light')
# ---------- light, picture ----------
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; n = W.node_tree.nodes; l = W.node_tree.links; bg = n['Background']
env = n.new('ShaderNodeTexEnvironment'); hdr = os.path.join(bpy.utils.resource_path('LOCAL'), 'datafiles', 'studiolights', 'world', 'studio.exr')
env.image = bpy.data.images.load(hdr); l.new(env.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = .55
def area(loc, size, power, color):
    d = bpy.data.lights.new('a', 'AREA'); d.size = size; d.energy = power; d.color = color; o = bpy.data.objects.new('a', d); S.collection.objects.link(o)
    o.location = loc; o.rotation_euler = (Vector((0, 0, 2.5)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
area((-7, -10, 11), 5, 1500, (1, .93, .85)); area((8, -7, 3), 4, 500, (.6, .78, 1)); area((3, 7, 9), 5, 1300, (.45, .6, 1)); area((-7, 5, 1), 4, 700, (1, .45, .25))
CAMD = bpy.data.cameras.new('cam'); cam_o = bpy.data.objects.new('camera', CAMD); S.collection.objects.link(cam_o); S.camera = cam_o
CAMD.lens = 70; CAMD.sensor_fit = 'VERTICAL'; CAMD.sensor_height = 36; CAMD.clip_end = 300
R = S.render; R.resolution_x, R.resolution_y, R.resolution_percentage = 1080, 1920, A.scale
R.film_transparent = True; R.image_settings.file_format = 'PNG'; R.image_settings.color_mode = 'RGBA'; R.image_settings.compression = 15
S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'
if A.engine == 'cycles':
    R.engine = 'CYCLES'; S.cycles.samples = A.samples; S.cycles.use_denoising = True
    try:
        p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'CUDA'; p.get_devices()
        for d in p.devices: d.use = d.type == 'CUDA'
        S.cycles.device = 'GPU' if any(d.use for d in p.devices) else 'CPU'
    except Exception as e: print('CPU', e)
else:
    R.engine = 'BLENDER_EEVEE'; S.eevee.taa_render_samples = A.samples; S.eevee.use_raytracing = True

if A.times: todo = [(round(float(t) * A.fps), float(t)) for t in A.times.split(',')]
else:
    i, n_ = map(int, A.part.split('/')); total = round(T['end'] * A.fps); todo = [(f, f / A.fps) for f in range(total) if f * n_ // total == i - 1]
log('ready')
for f, t in todo:
    path_ = os.path.join(OUT, '%05d.png' % f)
    if not A.times and os.path.exists(path_): continue
    t0 = time.time(); pose(t); R.filepath = path_; bpy.context.view_layer.update(); bpy.ops.render.render(write_still=True)
    print('FRAME', f, round(time.time() - t0, 1), 's', flush=True)
