"""Clay storybook scene for the Kids Studio AI project.
blender -b -P kids_studio_scene.py -- <output folder> [samples] [scale%] [shot ...]"""
import bpy, math, random, sys
from mathutils import Vector
args = sys.argv[sys.argv.index('--') + 1:]
OUT, SAMPLES, SCALE = args[0], int(args[1]) if len(args) > 1 else 96, int(args[2]) if len(args) > 2 else 100
ONLY = args[3:]
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def mat(name, rgb, rough=0.75, bump=0.12, scale=9, emit=0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
    lin = [((c / 255) / 12.92 if c / 255 <= .04045 else ((c / 255 + .055) / 1.055) ** 2.4) for c in rgb]
    b.inputs['Base Color'].default_value = (*lin, 1); b.inputs['Roughness'].default_value = rough
    if emit:
        b.inputs['Emission Color'].default_value = (*lin, 1); b.inputs['Emission Strength'].default_value = emit
    if bump:  # fingerprints and dents
        t = n.new('ShaderNodeTexCoord'); a = n.new('ShaderNodeTexNoise'); a.inputs['Scale'].default_value = scale; a.inputs['Detail'].default_value = 5
        p = n.new('ShaderNodeBump'); p.inputs['Strength'].default_value = bump * 3; p.inputs['Distance'].default_value = 0.04
        l.new(t.outputs['Object'], a.inputs['Vector']); l.new(a.outputs[0], p.inputs['Height']); l.new(p.outputs['Normal'], b.inputs['Normal'])
    return m

PAPER = mat('paper', (238, 230, 214), .9, .05, 30); INK = mat('ink', (40, 38, 38), .8, .05)
RED = mat('red', (214, 72, 54)); GREEN = mat('green', (112, 138, 104)); SAGE = mat('sage', (154, 172, 136)); MOSS = mat('moss', (78, 104, 84))
GREY = mat('elephant', (142, 150, 164)); PINK = mat('pink', (226, 164, 152)); CREAM = mat('cream', (244, 226, 190)); WOOD = mat('wood', (126, 84, 58))
WHITE = mat('cloud', (246, 243, 236)); MOON = mat('moon', (250, 216, 130), .6, .15, 5); GLOW = mat('glow', (255, 196, 96), .5, 0, 1, 2.5)
TABLE = mat('table', (205, 196, 184), .85, .04, 14)

def fin(o, m, bevel=0, smooth=True, parent=None):
    o.data.materials.append(m)
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 5
    if smooth and hasattr(o.data, 'polygons'):
        for p in o.data.polygons: p.use_smooth = True
    if parent: o.parent = parent
    return o
def ball(loc, s, m, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=32, location=loc, rotation=rot); o = bpy.context.object; o.scale = s if isinstance(s, tuple) else (s,) * 3
    return fin(o, m, parent=parent)
def box(loc, s, m, bevel=.05, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.scale = s
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); return fin(o, m, bevel, parent=parent)
def cone(loc, r, h, m, r2=.03, v=48, rot=(0, 0, 0), parent=None, bevel=.05):
    bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=r2, depth=h, location=loc, rotation=rot); return fin(bpy.context.object, m, bevel, parent=parent)
def tube(pts, r, m, parent=None, taper=None):
    c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 8; c.use_fill_caps = True; c.resolution_u = 24
    s = c.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1)
    for i, (bp, p) in enumerate(zip(s.bezier_points, pts)):
        bp.co = p; bp.handle_left_type = bp.handle_right_type = 'AUTO'; bp.radius = taper[i] if taper else 1
    o = bpy.data.objects.new('tube', c); sc.collection.objects.link(o); c.materials.append(m)
    if parent: o.parent = parent
    return o

# Table and open book
box((0, 0, -.55), (60, 60, .2), TABLE, 0)
def leaf(side, lift, inset, m, thick):
    xs = [i / 24 for i in range(25)]; W = 4.3 - inset; D = 2.9 - inset * .6; v = []; f = []
    for z0 in (0, -thick):
        for x in xs:
            z = lift + .34 * math.sin(min(1, x * 1.7) * math.pi) * (1 - x) + z0
            v += [(side * (x * W + .02), -D, z), (side * (x * W + .02), D, z)]
    n = len(xs)
    for i in range(n - 1):
        a = 2 * i; f += [(a, a + 1, a + 3, a + 2), (2 * n + a, 2 * n + a + 2, 2 * n + a + 3, 2 * n + a + 1), (a, a + 2, 2 * n + a + 2, 2 * n + a), (a + 1, 2 * n + a + 1, 2 * n + a + 3, a + 3)]
    a = 2 * n - 2; f += [(a, a + 1, 2 * n + a + 1, 2 * n + a)]
    me = bpy.data.meshes.new('leaf'); me.from_pydata(v, [], f); me.update(); me.validate()
    o = bpy.data.objects.new('leaf', me); sc.collection.objects.link(o); fin(o, m)
    bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(); bpy.ops.object.mode_set(mode='OBJECT'); o.select_set(False)
box((0, 0, -.4), (9.1, 6.2, .1), RED, .04)
for side in (-1, 1):
    for k in range(7): leaf(side, -.3 + k * .05, .16 + random.random() * .05, PAPER, .035)
    for r, w in enumerate((2.9, 2.9, random.uniform(1.5, 2.3))):  # writing that follows the curve of the page
        pts = []
        for k in range(15):
            d = (.75 if side > 0 else 3.65 - w) + w * k / 14 if side > 0 else 3.65 - w * k / 14
            u = d / 4.3; pts.append((side * d, -2.0 - r * .25, .34 * math.sin(min(1, u * 1.7) * math.pi) * (1 - u) + .004))
        tube(pts, .022, INK)

# Hills rise from the pages
ball((-2.5, 1.2, 0), (1.9, 1.15, .95), GREEN); ball((2.3, 1.35, 0), (2.1, 1.1, 1.15), SAGE); ball((.1, 1.9, 0), (1.9, .8, 1.55), MOSS); ball((0, .25, 0), (3.5, 1.25, .36), SAGE)
# House
H = bpy.data.objects.new('house', None); sc.collection.objects.link(H); H.location = (2.25, 1.0, 1.0); H.rotation_euler = (0, .03, -.22); H.scale = (1.05,) * 3
box((0, 0, .42), (1.0, .85, .95), CREAM, .09, parent=H); cone((0, 0, 1.25), .98, .85, RED, .05, 4, (0, 0, math.pi / 4), H, .08)
box((.3, .05, 1.45), (.19, .19, .6), WOOD, .04, parent=H); box((-.2, -.43, .22), (.28, .07, .52), WOOD, .05, parent=H); box((.24, -.43, .5), (.27, .06, .27), GLOW, .03, parent=H)
box((.24, -.465, .5), (.03, .03, .27), WOOD, .01, parent=H); box((.24, -.465, .5), (.27, .03, .03), WOOD, .01, parent=H)
for i in range(4): ball((.55 + i * .13, .1, 1.95 + i * .2), .1 + i * .035, WHITE, parent=H)
# Trees
for x, y, z, s, m in [(-3.4, 1.0, .62, .9, MOSS), (-2.75, 1.65, .85, 1.15, MOSS), (-1.55, 1.75, .9, .8, GREEN), (3.65, 1.0, .55, .85, GREEN), (.9, 1.75, 1.35, .7, GREEN)]:
    cone((x, y, z + .1 * s), .1 * s, .5 * s, WOOD, .08 * s)
    for k in range(3): cone((x + random.uniform(-.03, .03), y, z + (.5 + k * .36) * s), (.5 - k * .12) * s, .58 * s, m, .05, rot=(random.uniform(-.05, .05), random.uniform(-.05, .05), 0))
# Flowers and stones
for i in range(16):
    x = random.uniform(-3.1, 3.1); y = random.uniform(-.75, -.1); z = .36 * math.sqrt(max(0, 1 - (x / 3.5) ** 2 - ((y - .25) / 1.25) ** 2))
    if abs(x + .55) < .95 or z < .08: continue
    cone((x, y, z + .08), .018, .2, MOSS, .015, bevel=0); ball((x, y, z + .2), .06, random.choice([RED, CREAM, PINK]))

# Elephant
E = bpy.data.objects.new('elephant', None); sc.collection.objects.link(E); E.location = (-.6, -.25, .3); E.rotation_euler = (0, 0, -.5); E.scale = (.92,) * 3
ball((.12, 0, .82), (.68, .52, .56), GREY, parent=E)
for x, y in [(-.26, -.27), (-.26, .27), (.5, -.27), (.5, .27)]:
    cone((x, y, .3), .2, .6, GREY, .17, parent=E, bevel=.06)
    for t in (-.09, 0, .09): ball((x - .17, y + t, .06), (.04, .045, .045), CREAM, parent=E)
ball((-.62, 0, 1.28), (.47, .45, .45), GREY, parent=E)
for s in (-1, 1):
    ball((-.42, s * .52, 1.32), (.12, .37, .42), GREY, (0, 0, s * -.45), E); ball((-.475, s * .53, 1.31), (.09, .26, .31), PINK, (0, 0, s * -.45), E)
    ball((-1.02, s * .19, 1.38), .055, INK, parent=E); ball((-1.065, s * .2, 1.405), .016, WHITE, parent=E); ball((-.97, s * .29, 1.2), (.04, .08, .055), PINK, parent=E)
tube([(-.95, 0, 1.2), (-1.28, 0, 1.0), (-1.45, 0, .78), (-1.68, 0, .82), (-1.74, 0, 1.06)], .15, GREY, E, [1.15, .95, .8, .68, .6])
tube([(.76, 0, .95), (.96, .02, .84), (1.0, .03, .6)], .035, GREY, E); ball((1.0, .03, .56), (.055, .055, .08), INK, parent=E)
bpy.ops.mesh.primitive_torus_add(location=(-.33, 0, 1.0), rotation=(0, 1.15, 0), major_radius=.39, minor_radius=.095, major_segments=64); fin(bpy.context.object, RED, parent=E)
box((-.42, -.36, .72), (.15, .07, .42), RED, .04, (.15, .1, .1), E)
# Sky pieces hanging on threads
def thread(x, y, z): tube([(x, y, z), (x, y, 9)], .007, INK)
ball((-1.35, 1.5, 3.55), (.52, .2, .52), MOON); thread(-1.35, 1.5, 4.05)
def cloud(x, y, z, s):
    for dx, dz, r in [(-.45, 0, .27), (-.12, .13, .36), (.27, .06, .31), (.55, -.03, .2)]: ball((x + dx * s, y, z + dz * s), (r * s, r * s * .7, r * s), WHITE)
    thread(x, y, z + .4 * s)
cloud(.75, 1.7, 3.95, .95); cloud(-3.1, 1.4, 3.2, .8); cloud(3.5, 1.6, 3.7, .7)
def star(x, y, z, r):
    v = [((r if i % 2 == 0 else r * .5) * math.sin(i * math.pi / 5), 0, (r if i % 2 == 0 else r * .5) * math.cos(i * math.pi / 5)) for i in range(10)]
    me = bpy.data.meshes.new('star'); me.from_pydata(v, [], [list(range(10))]); o = bpy.data.objects.new('star', me); sc.collection.objects.link(o); o.location = (x, y, z); o.rotation_euler = (0, random.uniform(-.3, .3), random.uniform(-.3, .3))
    s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .09; fin(o, MOON, .03, False); thread(x, y, z + r)
for a in [(-2.3, 1.3, 4.25, .17), (-.35, 1.4, 4.35, .14), (2.05, 1.4, 4.35, .17), (2.75, 1.3, 3.25, .13), (-.3, 1.2, 3.0, .12)]: star(*a)

# Light and camera
def area(loc, target, size, power, col):
    d = bpy.data.lights.new('a', 'AREA'); d.size = size; d.energy = power; d.color = col; o = bpy.data.objects.new('a', d); sc.collection.objects.link(o)
    o.location = loc; o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return d
key = area((-6, -7, 8), (0, 0, 1), 3.5, 1100, (1, .9, .78)); fill = area((8, -6, 5), (0, 0, 1), 6, 260, (.78, .87, 1)); rim = area((3, 8, 7), (0, 0, 1.5), 3, 500, (1, .82, .66))
win = bpy.data.lights.new('w', 'POINT'); win.energy = 0; win.color = (1, .65, .3); win.shadow_soft_size = .15; wo = bpy.data.objects.new('w', win); sc.collection.objects.link(wo); wo.location = (2.35, .15, 1.6)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND')
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
back = box((0, 14, 8), (80, .2, 40), TABLE, 0); BACK = back.data.materials[0] = mat('back', (196, 186, 174), 1, 0)

sc.render.engine = 'CYCLES'; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 6
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.render.resolution_percentage = SCALE; sc.render.image_settings.file_format = 'PNG'
def mood(night):
    key.energy, fill.energy, rim.energy, win.energy = (520, 330, 700, 50) if night else (1100, 260, 500, 0)
    key.color = (.55, .68, 1) if night else (1, .9, .78); rim.color = (.5, .62, 1) if night else (1, .82, .66)
    bg.inputs[0].default_value = (.10, .14, .26, 1) if night else (.85, .88, .95, 1); bg.inputs[1].default_value = .8 if night else .45
    b = next(x for x in BACK.node_tree.nodes if x.type == 'BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value = (.07, .10, .19, 1) if night else (.5, .44, .37, 1)
def shoot(name, res, loc, target, lens, night=False, f=4.0, focus=(-1.2, -.5, 1.2)):
    if ONLY and name not in ONLY: return
    mood(night); sc.render.resolution_x, sc.render.resolution_y = res; cam.location = loc; cam.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    c = cam.data; c.lens = lens; c.dof.use_dof = True; c.dof.aperture_fstop = f; c.dof.focus_distance = (Vector(focus) - Vector(loc)).length
    sc.render.filepath = f'{OUT}/{name}.png'; bpy.ops.render.render(write_still=True)
shoot('kids-cover', (1110, 1000), (-1.2, -12.5, 5.0), (0, .3, 1.55), 42)
shoot('kids-wide', (1600, 900), (1.2, -11.8, 4.0), (.1, .4, 1.75), 43, True)
shoot('kids-frame-1', (1200, 675), (-4.2, -6.2, 2.5), (-.75, .1, 1.3), 50, f=2.2)
shoot('kids-frame-2', (1200, 675), (4.6, -6.4, 3.0), (2.15, .8, 2.05), 47, True, 2.2, (2.2, .6, 1.5))
shoot('kids-frame-3', (1200, 675), (-.5, -8.6, 2.5), (-.5, 1.3, 2.75), 46, True, 2.5, (-1.35, 1.4, 3.5))
shoot('kids-card', (578, 820), (-1.9, -10.0, 3.6), (-.95, .4, 1.95), 46)
