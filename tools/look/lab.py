"""Shared helpers for making village assets with Blender as a Python module (pip install bpy). No window, no add-ons, no network.
The method is the old one: sculpt a heavy shape, make a light copy, and bake what the light copy lost into its pictures."""
import bpy, bmesh, numpy as np, math, os, json, base64
from mathutils import Vector, Matrix

def fresh():
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = 24; s.cycles.use_denoising = False; s.render.threads_mode = 'AUTO'; s.render.bake.margin = 6
    w = bpy.data.worlds.new('w'); s.world = w; return s
# ---------- noise on arrays of points, the same every time ----------
_P = np.random.RandomState(7).permutation(256); _P = np.concatenate([_P, _P, _P]); _G = np.random.RandomState(3).normal(size=(256, 3)); _G /= np.linalg.norm(_G, axis=1)[:, None]
def noise(p):
    p = np.asarray(p, float); i = np.floor(p).astype(int); f = p - i; i &= 255; u = f * f * f * (f * (f * 6 - 15) + 10); out = np.zeros(len(p))
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1): h = _P[_P[_P[i[:, 0] + dx] + i[:, 1] + dy] + i[:, 2] + dz]; g = _G[h]; d = f - (dx, dy, dz); out += (g * d).sum(1) * np.where(dx, u[:, 0], 1 - u[:, 0]) * np.where(dy, u[:, 1], 1 - u[:, 1]) * np.where(dz, u[:, 2], 1 - u[:, 2])
    return out * 1.5
def fbm(p, n=4, k=2.03):
    p = np.asarray(p, float); a, s, t = 1., np.zeros(len(p)), 0.
    for j in range(n): s += a * noise(p + j * 17.3); t += a; a *= .5; p = p * k
    return s / t
def ridge(p, n=4): 
    p = np.asarray(p, float); a, s, t = 1., np.zeros(len(p)), 0.
    for j in range(n): s += a * (1 - np.abs(noise(p + j * 9.1)) * 2); t += a; a *= .5; p = p * 2.1
    return s / t
def cells(p, seed=0):
    "distance to the nearest and second nearest of scattered points: chips, cracks"
    p = np.asarray(p, float); i = np.floor(p).astype(int); d1 = np.full(len(p), 9.); d2 = d1.copy(); idn = np.zeros(len(p), int)
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            for dz in (-1, 0, 1):
                c = i + (dx, dy, dz); h = _P[_P[_P[c[:, 0] & 255] + (c[:, 1] & 255)] + (c[:, 2] & 255)]; r = (_G[h] * .5 + .5); d = np.linalg.norm(c + r - p, axis=1); n = d < d1; d2 = np.where(n, d1, np.minimum(d2, d)); idn = np.where(n, h, idn); d1 = np.where(n, d, d1)
    return d1, d2, idn
# ---------- meshes ----------
def mesh(name, v, f): m = bpy.data.meshes.new(name); m.from_pydata([tuple(x) for x in v], [], [tuple(x) for x in f]); m.update(); o = bpy.data.objects.new(name, m); bpy.context.scene.collection.objects.link(o); return o
def verts(o): a = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', a); return a.reshape(-1, 3)
def normals(o): a = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('normal', a); return a.reshape(-1, 3)
def put(o, v): o.data.vertices.foreach_set('co', np.asarray(v, float).ravel()); o.data.update()
def only(*os, active=None):
    bpy.ops.object.select_all(action='DESELECT')
    for o in os: o.select_set(True)
    bpy.context.view_layer.objects.active = active or os[-1]
def apply(o, kind, **k): only(o); m = o.modifiers.new(kind, kind); [setattr(m, a, b) for a, b in k.items()]; bpy.ops.object.modifier_apply(modifier=m.name); return o
def remesh(o, size): return apply(o, 'REMESH', mode='VOXEL', voxel_size=size)
def copy(o, name): c = o.copy(); c.data = o.data.copy(); c.name = name; bpy.context.scene.collection.objects.link(c); return c
def lighter(o, tris): n = sum(len(p.vertices) - 2 for p in o.data.polygons); return apply(o, 'DECIMATE', ratio=min(1, tris / n), use_collapse_triangulate=True)
def smooth(o, angle=None):
    for p in o.data.polygons: p.use_smooth = True
    if angle: only(o); bpy.ops.object.shade_auto_smooth(angle=math.radians(angle)) if hasattr(bpy.ops.object, 'shade_auto_smooth') else None
def join(os, name): only(*os); bpy.ops.object.join(); o = bpy.context.view_layer.objects.active; o.name = name; return o
def unwrap(o, margin=.01, angle=66): only(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(angle), island_margin=margin); bpy.ops.object.mode_set(mode='OBJECT')
def uv(o): l = o.data.uv_layers.active.data; a = np.empty(len(l) * 2); l.foreach_get('uv', a); return a.reshape(-1, 2)
def set_uv(o, a): o.data.uv_layers.active.data.foreach_set('uv', np.asarray(a, float).ravel())
# ---------- baking ----------
def picture(name, w, h, data=False): i = bpy.data.images.new(name, w, h, alpha=False, float_buffer=data); i.colorspace_settings.name = 'Non-Color' if data else 'sRGB'; return i
def material(name, build):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); out = t.nodes.new('ShaderNodeOutputMaterial'); build(t, out); return m
def paint_attr(o, name, rgb):
    "a colour for every vertex, linear, read by the bake as plain light"
    a = o.data.color_attributes.get(name) or o.data.color_attributes.new(name, 'FLOAT_COLOR', 'POINT'); c = np.ones((len(o.data.vertices), 4)); c[:, :3] = rgb; a.data.foreach_set('color', c.ravel())
def glow(name, attr):
    def b(t, out): a = t.nodes.new('ShaderNodeAttribute'); a.attribute_name = attr; e = t.nodes.new('ShaderNodeEmission'); t.links.new(a.outputs['Color'], e.inputs['Color']); t.links.new(e.outputs[0], out.inputs[0])
    return material(name, b)
def blank(o, image):
    "the light shape needs a material that holds the picture being written"
    def b(t, out): n = t.nodes.new('ShaderNodeTexImage'); n.image = image; t.nodes.active = n; d = t.nodes.new('ShaderNodeBsdfDiffuse'); t.links.new(d.outputs[0], out.inputs[0])
    o.data.materials.clear(); o.data.materials.append(material('take', b))
def bake(high, low, image, kind, reach=.03, samples=24, clear=False):
    s = bpy.context.scene; s.cycles.samples = samples; blank(low, image); s.render.bake.use_selected_to_active = True; s.render.bake.cage_extrusion = reach; s.render.bake.max_ray_distance = reach * 2.2; s.render.bake.use_clear = clear; only(*([high] if not isinstance(high, list) else high), low, active=low); bpy.ops.object.bake(type=kind)
def pixels(i): a = np.empty(i.size[0] * i.size[1] * 4, np.float32); i.pixels.foreach_get(a); return a.reshape(i.size[1], i.size[0], 4)[::-1, :, :3]
def srgb(x): x = np.clip(x, 0, 1); return np.where(x < .0031308, x * 12.92, 1.055 * x ** (1 / 2.4) - .055)
def lin(h): h = int(h[1:], 16) if isinstance(h, str) else h; c = np.array([h >> 16 & 255, h >> 8 & 255, h & 255]) / 255; return np.where(c < .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
# ---------- for the game: x right, y up, z towards the viewer ----------
def shape(o, corner=True):
    "corners with position, normal and picture place, shared where they agree"
    m = o.data; m.calc_loop_triangles(); L = np.array([t.loops[:] for t in m.loop_triangles]).ravel(); V = verts(o); vi = np.empty(len(m.loops), int); m.loops.foreach_get('vertex_index', vi); N = np.empty(len(m.loops) * 3); m.corner_normals.foreach_get('vector', N); N = N.reshape(-1, 3); T = uv(o) if m.uv_layers else np.zeros((len(m.loops), 2)); P = V[vi]
    key = np.round(np.concatenate([P[L] * 4000, N[L] * 60, T[L] * 4096], 1)).astype(np.int64); u, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); g = lambda a: np.stack([a[:, 0], a[:, 2], -a[:, 1]], 1); return dict(p=g(P[L][first]), n=g(N[L][first]), t=T[L][first], i=inv.ravel())
def pack(s, scale):
    b = np.concatenate([np.round(s['p'] / scale * 32767).astype('<i2').tobytes() and np.frombuffer(np.round(s['p'] / scale * 32767).astype('<i2').tobytes(), 'u1'), np.frombuffer(np.round(s['t'] * 65535).clip(0, 65535).astype('<u2').tobytes(), 'u1'), np.frombuffer(s['i'].astype('<u2').tobytes(), 'u1'), np.frombuffer(np.round(s['n'] * 127).astype('i1').tobytes(), 'u1')]); return dict(v=len(s['p']), i=len(s['i']), s=round(float(scale), 5), d=base64.b64encode(b.tobytes()).decode())
