"""Rubble for kerbs, plinths and walls: twelve hand-laid stones and four slabs, sculpted, lightened and baked onto one sheet.
python3 stones.py <out folder>"""
import sys; from lab import *; import cv2, time
OUT = sys.argv[1]; S = 1024; fresh(); t0 = time.time()
col, nor, occ = picture('col', S, S), picture('nor', S, S, True), picture('occ', S, S, True); parts = {}; paint = glow('paint', 'paint')
def cube(sx, sy, sz): v = [(x * sx / 2, y * sy / 2, z * sz / 2) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]; return mesh('s', v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)])
def sculpt(k, r, size, slab):
    o = cube(*size); bm = bmesh.new(); bm.from_mesh(o.data)
    for v in bm.verts: v.co += Vector(r.uniform(-1, 1, 3) * np.array(size) * (.035 if slab else .085))
    # knocked off corners and a few split faces, the way a hammer leaves them
    for _ in range(3 if slab else 8):
        n = r.normal(size=3); n /= np.linalg.norm(n); n = n * (1, 1, .35) if slab else n; n /= np.linalg.norm(n); d = np.abs(n * np.array(size) / 2).sum(); at = n * d * (r.uniform(.86, .95) if slab else r.uniform(.76, .92)); bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=at, plane_no=n, clear_outer=True); e = [x for x in bm.edges if x.is_boundary]; e and bmesh.ops.holes_fill(bm, edges=e)
    bm.to_mesh(o.data); bm.free(); apply(o, 'BEVEL', width=.115 if not slab else .030, segments=4, limit_method='ANGLE', angle_limit=math.radians(18)); remesh(o, .0085 if not slab else .0125)
    apply(o, 'SMOOTH', factor=.5, iterations=30 if not slab else 8); base = copy(o, 'base'); q = r.uniform(0, 90, 3); v, n = verts(o), normals(o)
    d1, d2, idn = cells(v * 6.5 + q + fbm(v * 5 + q)[:, None] * .5); chip = (idn % 7) / 7 - .5; crack = np.exp(-((d2 - d1) / .045) ** 2) * np.clip((fbm(v * 2.2 + q, 2) - .20) * 6, 0, 1)
    h = .020 * fbm(v * 3.1 + q, 3) + .010 * chip * np.clip((d2 - d1) * 5, 0, 1) + .0055 * fbm(v * 17 + q, 3) - .010 * crack - .0045 * np.clip(fbm(v * 44 + q, 2) - .22, 0, 1) * 6; put(o, v + n * h[:, None]); o.data.update(); return base, o, h, crack, q
def colour(o, h, crack, q, r, slab, seed=0):
    # painted, not photographed: a few close hues laid on in patches, light on worn edges, warm dust on top, damp earth at the foot
    v, n = verts(o), normals(o); me = o.data; e = np.empty(len(me.edges) * 2, int); me.edges.foreach_get('vertices', e); e = e.reshape(-1, 2); L = np.zeros((len(v), 3)); c = np.zeros(len(v)); np.add.at(L, e[:, 0], v[e[:, 1]]); np.add.at(L, e[:, 1], v[e[:, 0]]); np.add.at(c, e.ravel(), 1); curve = -((L / c[:, None] - v) * n).sum(1)
    for _ in range(14): a = np.zeros(len(v)); np.add.at(a, e[:, 0], curve[e[:, 1]]); np.add.at(a, e[:, 1], curve[e[:, 0]]); curve = curve * .4 + a / c * .6
    curve /= np.abs(curve).std() * 2.2 + 1e-9; pal = np.array([lin(x) for x in [('#9d8b7e', '#857468', '#b39f8b', '#94887f', '#a38b74'), ('#a58b76', '#917561', '#b99b7f', '#9a8779', '#ab8565'), ('#9c8f83', '#85776b', '#b3a494', '#91867c', '#a59581')][seed % 3]]); w = np.stack([fbm(v * (2.4 + i * .3) + q + i * 31, 3) * 3.2 + r.uniform(-.25, .25) for i in range(5)], 1); w = np.exp(w * 2.4); w /= w.sum(1)[:, None]; k = w @ pal
    dab = fbm(np.stack([v[:, 0] * 9 + v[:, 1] * 5, v[:, 1] * 9 - v[:, 0] * 5, v[:, 2] * 26], 1) + q, 3); k = k * (1 + .46 * dab)[:, None]; k *= (1 + .30 * np.clip(curve, 0, 1.6) - .34 * np.clip(-curve, 0, 1.5))[:, None]; k = k * (1 - .45 * crack)[:, None]
    top = np.clip(n[:, 2], 0, 1) ** 2 * np.clip(.62 + fbm(v * 4 + q) * 1.2, 0, 1); k = k * (1 - .30 * top[:, None]) + lin('#c9a07a') * .30 * top[:, None]; z = (v[:, 2] - v[:, 2].min()) / np.ptp(v[:, 2]); foot = np.clip((.34 + .3 * fbm(v * 5 + q) - z) * 3, 0, 1); k = k * (1 - .5 * foot[:, None]) + lin('#7c452c') * .5 * foot[:, None]; spot = np.clip(fbm(v * 15 + q + 50, 2) - .24, 0, 1) * 5; k = k * (1 - .35 * np.clip(spot, 0, 1)[:, None]) + lin('#cdbfa8') * .35 * np.clip(spot, 0, 1)[:, None]; paint_attr(o, 'paint', np.clip(k, 0, 1))
CELL = 1 / 4
for i in range(14):
    r = np.random.RandomState(40 + i); slab = i >= 12; size = [(1, 1, 1), (1.06, .94, .92), (.94, 1.06, 1), (1, .9, 1.05)][i % 4] if not slab else [(1.0, 1.0, .20), (1.0, 1.06, .17)][i - 12]
    base, high, h, crack, q = sculpt(i, r, size, slab); base.hide_render = True; colour(high, h, crack, q, r, slab, i); high.data.materials.append(paint); smooth(high); low = copy(high, f'stone{i}'); low.data.materials.clear(); lighter(low, 190 if not slab else 260); smooth(low); unwrap(low, .018, 58)
    t = uv(low); lo, hi = t.min(0), t.max(0); t = (t - lo) / (hi - lo).max(); cx, cy = i % 4, i // 4; w = CELL if not slab else CELL; org = (cx * CELL, 1 - (cy + 1) * CELL) if not slab else ((i - 12) * 2 * CELL, 0); w = CELL * (2 if slab else 1); w2 = CELL
    set_uv(low, np.stack([t[:, 0] * (w if slab else w2) * (.976 if not slab else .488) + org[0] + .003, t[:, 1] * w2 * .976 + org[1] + .003], 1) if not slab else np.stack([t[:, 0] * CELL * .976 + org[0] + .003, t[:, 1] * CELL * .976 + org[1] + .003], 1))
    bake(high, low, col, 'EMIT', .035, 1); bake(high, low, nor, 'NORMAL', .035, 4); bake(high, low, occ, 'AO', .035, 48); low.hide_render = True; parts[('slab' if slab else 'stone') + str(i - 12 if slab else i)] = low; [bpy.data.objects.remove(x) for x in (base, high)]; print(i, len(low.data.polygons), round(time.time() - t0, 1), flush=True)
c, n, a = pixels(col), pixels(nor), pixels(occ).mean(2, keepdims=True); np.save(OUT + '/stones.npy', np.concatenate([c, n, a], 2)); c = c * (.42 + .58 * a) if False else c
cv2.imwrite(OUT + '/stones_col.png', (srgb(np.asarray(c)) if c.max() <= 1.01 and False else np.clip(c, 0, 1))[..., ::-1] * 255); cv2.imwrite(OUT + '/stones_nor.png', n[..., ::-1] * 255); cv2.imwrite(OUT + '/stones_occ.png', a * 255)
far = {} # the same stones again with a third of the faces, on the same picture: for the far wall, for crumbs, and for Low
for k, o in list(parts.items()):
    if k.startswith('stone'): q = copy(o, k + 'l'); lighter(q, 62); smooth(q); far[k + 'l'] = pack(shape(q), np.abs(verts(q)).max()); bpy.data.objects.remove(q)
json.dump({**{k: pack(shape(o), np.abs(verts(o)).max()) for k, o in parts.items()}, **far}, open(OUT + '/stones.json', 'w')); only(*parts.values())
# a look at them under the village's sun before they go anywhere near the game
for j, o in enumerate(parts.values()): o.hide_render = False; o.location = ((j % 7) * 1.35, -(j // 7) * 1.5, 0)
def show(t, out): d = t.nodes.new('ShaderNodeBsdfDiffuse'); i = t.nodes.new('ShaderNodeTexImage'); i.image = col; n = t.nodes.new('ShaderNodeTexImage'); n.image = nor; m = t.nodes.new('ShaderNodeNormalMap'); t.links.new(i.outputs[0], d.inputs[0]); t.links.new(n.outputs[0], m.inputs['Color']); t.links.new(m.outputs[0], d.inputs['Normal']); t.links.new(d.outputs[0], out.inputs[0])
sm = material('show', show)
for o in parts.values(): o.data.materials.clear(); o.data.materials.append(sm)
sc = bpy.context.scene; sc.world.use_nodes = True; sc.world.node_tree.nodes['Background'].inputs[0].default_value = (.55, .7, 1, 1); sc.world.node_tree.nodes['Background'].inputs[1].default_value = .7; L = bpy.data.lights.new('sun', 'SUN'); L.energy = 4; L.color = (1, .86, .68); lo = bpy.data.objects.new('sun', L); lo.rotation_euler = (.6, .5, .3); sc.collection.objects.link(lo); cam = bpy.data.cameras.new('c'); cam.lens = 50; co = bpy.data.objects.new('c', cam); co.location = (4.05, -9.5, 5.4); co.rotation_euler = (1.03, 0, 0); sc.collection.objects.link(co); sc.camera = co; sc.render.resolution_x, sc.render.resolution_y = 1400, 560; sc.cycles.samples = 24; sc.view_settings.view_transform = 'Standard'; sc.render.filepath = OUT + '/stones_look.png'; bpy.ops.render.render(write_still=True); print('done', round(time.time() - t0, 1))
