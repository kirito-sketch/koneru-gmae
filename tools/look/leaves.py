"""Neem sprays, one leaf at a time, photographed from the side on nothing. python3 leaves.py <out folder>"""
import sys, time; from lab import *; import cv2
OUT = sys.argv[1]; sc = fresh(); r = np.random.RandomState(4); t0 = time.time()
V, F, C = [], [], []
pal = [lin(x) for x in ('#5d6e2c', '#6f7d33', '#4c5f2a', '#83883c', '#94913f', '#3f5226')]
def leaflet(o, d, up, l, w, c): # a curved blade with a fold down the middle
    d = d / np.linalg.norm(d); s = np.cross(d, up); s /= np.linalg.norm(s) + 1e-9; n = np.cross(s, d); b = len(V); bend = r.uniform(-.25, .12); side = r.uniform(-.18, .18)
    for t, k in ((0, .05), (.22, .85), (.5, 1), (.78, .62), (1, .0)):
        p = o + d * l * t + n * bend * l * t * t + s * side * l * t * t
        for q, z in ((-1, .22), (0, 0), (1, .22)): V.append(p + s * q * w * k * .5 + n * z * w * k); C.append(c * (1.10 if q else .82) * (.85 + .35 * t))
    for i in range(4):
        for j in range(2): a = b + i * 3 + j; F.append((a, a + 1, a + 4, a + 3))
def spray(o, d, l, dark): # one compound leaf, hanging a little
    d = d / np.linalg.norm(d); up = np.array([0, 0, 1.]); n = r.randint(6, 9); p = o.copy(); tone = r.uniform(.72, 1.25) * dark; hue = pal[r.randint(0, 6)]
    for i in range(n):
        t = (i + 1) / n; d2 = d + np.array([0, 0, -.95 * t * t]); d2 /= np.linalg.norm(d2); p = p + d2 * l / n; s = np.cross(d2, up); s /= np.linalg.norm(s) + 1e-9
        for k in (-1, 1): leaflet(p, s * k * 1.0 + d2 * .75 + r.normal(size=3) * .14 - up * .16, up + r.normal(size=3) * .3, l * .36 * (1.1 - .45 * t) * r.uniform(.85, 1.15), l * .115, hue * tone * r.uniform(.8, 1.22))
    leaflet(p, d2, up, l * .3, l * .1, hue * tone * 1.15)
def clump(cx, seed, wide, tall, n):
    global r; r = np.random.RandomState(seed)
    for i in range(n):
        a = r.uniform(0, 6.283); u = r.uniform(-1, 1); k = r.uniform(.12, .62) ** .8; c = np.array([math.cos(a) * math.sqrt(1 - u * u) * wide, math.sin(a) * math.sqrt(1 - u * u) * .5, u * tall]); o = np.array([cx, 0, .10]) + c * k * .62; d = c * 1.0 + np.array([0, 0, .12]) + r.normal(size=3) * .16; spray(o, d, r.uniform(.17, .27), .62 + .5 * np.clip((o[1] * -1.2 + .35) + u * .3, 0, 1))
clump(-.5, 1, .52, .40, 92); clump(.5, 6, .46, .46, 84)
o = mesh('leaves', V, F); smooth(o); C = np.array(C); paint_attr(o, 'paint', np.clip(C, 0, 1))
def show(t, out): a = t.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'paint'; d = t.nodes.new('ShaderNodeBsdfDiffuse'); e = t.nodes.new('ShaderNodeBsdfTranslucent'); m = t.nodes.new('ShaderNodeMixShader'); m.inputs[0].default_value = .35; t.links.new(a.outputs['Color'], d.inputs[0]); t.links.new(a.outputs['Color'], e.inputs[0]); t.links.new(d.outputs[0], m.inputs[1]); t.links.new(e.outputs[0], m.inputs[2]); t.links.new(m.outputs[0], out.inputs[0])
o.data.materials.append(material('leaf', show)); sc.world.use_nodes = True; b = sc.world.node_tree.nodes['Background']; b.inputs[0].default_value = (1, 1, 1, 1); b.inputs[1].default_value = 1.0
L = bpy.data.lights.new('sun', 'SUN'); L.energy = 2.2; L.angle = .6; lo = bpy.data.objects.new('sun', L); lo.rotation_euler = (.55, .25, 0); sc.collection.objects.link(lo)
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = 2.0; co = bpy.data.objects.new('c', cam); co.location = (0, -6, 0); co.rotation_euler = (math.pi / 2, 0, 0); sc.collection.objects.link(co); sc.camera = co
sc.render.resolution_x, sc.render.resolution_y = 1024, 512; sc.render.film_transparent = True; sc.cycles.samples = 48; sc.view_settings.view_transform = 'Standard'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.filepath = OUT + '/neem_leaves.png'; bpy.ops.render.render(write_still=True); print(len(F) * 2, 'triangles drawn as two cards', round(time.time() - t0, 1))
