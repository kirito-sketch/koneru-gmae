"""The neem over the well: a buttressed trunk and six limbs along the same lines as the old ones (plan.js, place.js), carved with bark that follows
the wood, baked onto a light shape. Also writes where its leaves hang.   python3 neem.py <out folder>"""
import sys, time; from lab import *; import cv2
OUT = sys.argv[1]; S = 1024; fresh(); t0 = time.time(); r = np.random.RandomState(11); B = lambda p: np.array([p[0], -p[2], p[1]], float)
def curve(p, n): # Catmull-Rom through the points
    p = [np.array(q, float) for q in p]; p = [2 * p[0] - p[1]] + p + [2 * p[-1] - p[-2]]; o = []
    for i in range(1, len(p) - 2):
        a, b, c, d = p[i - 1:i + 3]
        for t in np.linspace(0, 1, n, endpoint=False): o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(o + [p[-2]])
def tube(c, rad, sides, name='t'):
    v, f = [], []; up = np.array([0, 0, 1.]); u0 = None
    for i, p in enumerate(c):
        d = c[min(i + 1, len(c) - 1)] - c[max(i - 1, 0)]; d /= np.linalg.norm(d); u = np.cross(d, up if u0 is None else np.cross(u0, d)) if u0 is None else u0 - d * (u0 @ d)
        if np.linalg.norm(u) < 1e-3: u = np.cross(d, [1, 0, 0])
        u /= np.linalg.norm(u); u0 = u; w = np.cross(d, u)
        for k in range(sides): a = k / sides * 2 * math.pi; v.append(p + (u * math.cos(a) + w * math.sin(a)) * rad[i])
    for i in range(len(c) - 1):
        for k in range(sides): a, b = i * sides + k, i * sides + (k + 1) % sides; f.append((a, b, b + sides, a + sides))
    f += [tuple(range(sides))[::-1], tuple((len(c) - 1) * sides + k for k in range(sides))]; return mesh(name, v, f)
bones = [] # every piece of wood as points with a radius, to know which way the grain runs
def limb(p, a, b, n=8, sides=14, pw=1.): c = curve([B(q) for q in p], n); t = np.linspace(0, 1, len(c)); rad = a + (b - a) * t ** pw; bones.append((c, rad)); return tube(c, rad, sides)
solid = [limb([[0, -.5, 0], [-.05, .9, 0], [-.18, 2.1, .05], [-.33, 3.5, .1]], .80, .70, 8, 20)]
for i in range(13): # folds of the trunk that run down into roots
    a = i / 13 * 6.283 + r.uniform(-.2, .2); l = r.uniform(1.25, 2.35); c, s = math.cos(a), math.sin(a); c2, s2 = math.cos(a + r.uniform(-.35, .35)), math.sin(a + r.uniform(-.35, .35)); k = r.uniform(.22, .38)
    solid.append(limb([[-.28 + c * .50, r.uniform(2.5, 3.4), .05 + s * .50], [c * .68 - .1, 1.5, s * .68], [c * .98, .50, s * .98], [c2 * l * .80, .02, s2 * l * .80], [c2 * l * 1.12, -.30, s2 * l * 1.12]], k * .72, k * .95, 7, 10))
T = [[[-.3, 3.0, .1], [-1.7, 4.3, 1.0], [-3.9, 5.0, 2.4], [-6.4, 5.5, 3.7], [-8.6, 6.2, 5.0]], [[-.4, 3.1, 0], [-1.4, 5.2, -.6], [-3.4, 6.6, -1.6], [-5.8, 7.2, -2.0]], [[-.2, 3.0, .1], [.8, 5.0, .8], [2.6, 6.3, 2.4], [4.4, 7.0, 4.2]], [[-.3, 3.1, 0], [.6, 5.4, -1.0], [2.0, 7.2, -2.6], [3.8, 8.0, -4.4]], [[-.35, 3.2, .1], [-.5, 5.6, .5], [-.8, 7.6, .9], [-1.4, 9.4, 1.4]], [[-.3, 3.0, .2], [-.6, 4.7, 2.2], [-1.2, 5.8, 4.4], [-1.6, 6.3, 6.8]]]
tips, thin = [], []; G = lambda p: [round(float(p[0]), 2), round(float(p[2]), 2), round(float(-p[1]), 2)]
for i, p in enumerate(T):
    p = [p[0]] + [[q[0] + r.normal() * .16, q[1] + r.normal() * .16, q[2] + r.normal() * .16] for q in p[1:-1]] + [p[-1]]; R0 = [.50, .42, .42, .40, .44, .38][i]; solid.append(limb(p, R0, R0 * .20, 10, 12, .8)); c = bones[-1][0]
    for j in range(8): # boughs, and twigs on the boughs
        t = .30 + j * .092 + r.uniform(-.03, .03); o = c[int(t * (len(c) - 1))]; a = r.uniform(0, 6.283); l = r.uniform(1.4, 2.7) * (1.25 - t * .45); e = o + np.array([math.cos(a) * l, math.sin(a) * l, r.uniform(.2, 1.35)]); m = (o + e) / 2 + np.array([r.normal() * .15, r.normal() * .15, r.uniform(.1, .4)]); q = R0 * (1 - .8 * t) * .55; b = curve([o, m, e], 4); (solid if q > .13 else thin).append(limb([[x[0], x[2], -x[1]] for x in (o, m, e)], max(q, .05), .03, 4, 7)); tips += [G(e), G(m)]
        for _ in range(2): w = b[r.randint(4, len(b))]; a2 = a + r.uniform(-1.3, 1.3); f = w + np.array([math.cos(a2), math.sin(a2), r.uniform(-.1, .7)]) * r.uniform(.6, 1.15); thin.append(tube(curve([w, (w + f) / 2 + [0, 0, .12], f], 2), np.linspace(.035, .012, 5), 4)); tips.append(G(f))
    tips += [G(c[-1]), G(c[int(len(c) * .84)])]
high = join(solid, 'high'); remesh(high, .026); apply(high, 'SMOOTH', factor=.6, iterations=9); print('wood', len(high.data.vertices), round(time.time() - t0, 1), flush=True)
v, n = verts(high), normals(high); from scipy.spatial import cKDTree; P = np.concatenate([b[0] for b in bones]); D = np.concatenate([np.gradient(b[0], axis=0) for b in bones]); D /= np.linalg.norm(D, axis=1)[:, None]; R = np.concatenate([b[1] for b in bones]); acc = np.cumsum(np.concatenate([np.concatenate([[37.7], np.linalg.norm(np.diff(b[0], axis=0), axis=1)]) for b in bones]))
d, k = cKDTree(P).query(v, 5); w = 1 / (d + .02) ** 3; w /= w.sum(1)[:, None]; g = (D[k] * w[..., None]).sum(1); g /= np.linalg.norm(g, axis=1)[:, None] # the grain at every point
along = (v * g).sum(1)[:, None] * g; q = (v - along) + along * .16 # squeeze along the grain, so noise turns into long plates and fissures
warp = np.stack([fbm(v * 1.3 + j * 9, 2) for j in range(3)], 1) * .16; rough = np.clip(R[k[:, 0]] * 2.4, .28, 1); r1 = ridge(q * 5.2 + warp * 5, 3); fis = np.clip(r1 - .30, 0, 1) * 2.0; c1, c2, _ = cells(q * 8.5 + warp * 8); plate = np.clip((c2 - c1) * 3.2, 0, 1); lump = fbm(v * 1.5, 3); h = rough * (.055 * plate - .060 * fis + .018 * fbm(q * 22, 2)) + .10 * lump * np.clip(R[k[:, 0]], .1, .9)
put(high, v + n * h[:, None]); paint = glow('paint', 'paint'); v2 = verts(high)
base = lin('#8a6a52') * (.5 + .5 * lump[:, None] * 0 + .5); pal = np.array([lin(x) for x in ('#7d5b45', '#977259', '#8b7566', '#6d4c3a')]); wt = np.stack([fbm(q * (1.6 + i * .3) + i * 21, 3) * 4 for i in range(4)], 1); wt = np.exp(wt * 1.6); wt /= wt.sum(1)[:, None]; c = wt @ pal; c = c * (.46 + .74 * np.clip(plate * 1.1 - fis * .62, 0, 1))[:, None]; c *= (1 + .30 * fbm(q * 14 + 5, 2))[:, None]
up = np.clip(n[:, 2], 0, 1); c = c * (1 - .28 * up[:, None]) + lin('#b69a7a') * .28 * up[:, None]; lich = np.clip(fbm(v * 3.4 + 60, 3) - .16, 0, 1)[:, None] * 2.2; c = c * (1 - .42 * lich) + lin('#a8a184') * .42 * lich; foot = np.clip(.75 - v[:, 2] + .3 * fbm(v * 3, 2), 0, 1)[:, None]; c = c * (1 - .45 * foot) + lin('#8a5236') * .45 * foot; paint_attr(high, 'paint', np.clip(c, 0, 1)); high.data.materials.clear(); high.data.materials.append(paint); smooth(high)
low = copy(high, 'neem'); low.data.materials.clear(); lighter(low, 4600); smooth(low); unwrap(low, .004, 72); print('light shape', len(low.data.polygons), round(time.time() - t0, 1), flush=True)
u = uv(low); set_uv(low, u * .985 + .0); col, nor, occ = picture('col', S, S), picture('nor', S, S, True), picture('occ', S, S, True); bake(high, low, col, 'EMIT', .06, 1); bake(high, low, nor, 'NORMAL', .06, 4); print('baked', round(time.time() - t0, 1), flush=True); bake(high, low, occ, 'AO', .06, 24); print('shade', round(time.time() - t0, 1), flush=True)
tw = join(thin, 'twigs'); smooth(tw); unwrap(tw); set_uv(tw, np.full((len(tw.data.loops), 2), .9955))
c, nn, a = pixels(col).copy(), pixels(nor).copy(), pixels(occ).mean(2, keepdims=True).copy(); f = int(S * .012); c[:f, -f:] = srgb(lin('#5d4435')); nn[:f, -f:] = (.5, .5, 1); a[:f, -f:] = 1; np.save(OUT + '/neem.npy', np.concatenate([c, nn, a], 2)); cv2.imwrite(OUT + '/neem_col.png', np.round(np.clip(c, 0, 1)[..., ::-1] * 255))
m = max(np.abs(verts(low)).max(), np.abs(verts(tw)).max()); json.dump(dict(wood=pack(shape(low), m), twigs=pack(shape(tw), m), tips=tips), open(OUT + '/neem.json', 'w')); print('twigs', sum(len(p.vertices) - 2 for p in tw.data.polygons), 'tips', len(tips), round(time.time() - t0, 1))
