"""Puts the baked pieces into web files: python3 pack.py <folder with the .npy, .json and .png of the other steps>"""
import json, os, sys, numpy as np, cv2, cairocffi as cairo, math
from scipy import ndimage as ni
IN = sys.argv[1]; OUT = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + '/../../assets/look') + '/'; Q = lambda q: [cv2.IMWRITE_WEBP_QUALITY, q]; size = {}
def save(n, a, q): cv2.imwrite(OUT + n, a, Q(q)); size[n] = os.path.getsize(OUT + n) // 1024
for n, q in (('stones', 80), ('neem', 78), ('well', 84)):
    a = np.load(f'{IN}/{n}.npy'); c, nn, o = a[..., :3], a[..., 3:6], a[..., 6:7]; hole = c.max(2) < .02; i = ni.distance_transform_edt(hole, return_distances=False, return_indices=True); c, nn, o = c[i[0], i[1]], nn[i[0], i[1]], o[i[0], i[1]]; o = np.maximum(o, .25)
    save(n + '.webp', np.round(np.clip(c * (.38 + .62 * o), 0, 1)[..., ::-1] * 255).astype(np.uint8), q); save(n + '_n.webp', np.round(np.clip(nn, 0, 1)[..., ::-1] * 255).astype(np.uint8), q - 4)
# leaves: colour runs on past the edge, so distant ones do not turn dark at the rim
l = cv2.imread(IN + '/neem_leaves.png', -1).astype(np.float32); a = np.clip(l[..., 3] / 255 * 1.35 - .12, 0, 1); i = ni.distance_transform_edt(l[..., 3] < 200, return_distances=False, return_indices=True); c = l[..., :3][i[0], i[1]]; save('leaves.webp', np.round(np.dstack([c, a * 255])).astype(np.uint8), 82)
# marks on stone and earth, drawn large and worn down: a muggu before the door, and a patch polished by pots
S = 512; s = cairo.ImageSurface(cairo.FORMAT_A8, S * 2, S); k = cairo.Context(s); k.set_source_rgba(1, 1, 1, 1); k.set_line_cap(cairo.LINE_CAP_ROUND); k.translate(256, 256)
def arc(f, n=60): pts = [f(t / n) for t in range(n + 1)]; k.move_to(*pts[0]); [k.line_to(*p) for p in pts[1:]]; k.stroke()
k.set_line_width(10)
for j in range(8): # eight petals, each a loop that crosses its neighbours, then a dot in each gap
    t0 = j * math.pi / 4; arc(lambda t: ((70 + 128 * math.sin(math.pi * t)) * math.cos(t0 + (t - .5) * .92), (70 + 128 * math.sin(math.pi * t)) * math.sin(t0 + (t - .5) * .92))); arc(lambda t: ((34 + 60 * math.sin(math.pi * t)) * math.cos(t0 + .39 + (t - .5) * .8), (34 + 60 * math.sin(math.pi * t)) * math.sin(t0 + .39 + (t - .5) * .8))); k.arc(212 * math.cos(t0 + .39), 212 * math.sin(t0 + .39), 7.5, 0, 6.3); k.fill(); k.arc(150 * math.cos(t0 + .39), 150 * math.sin(t0 + .39), 5.5, 0, 6.3); k.fill(); k.arc(150 * math.cos(t0), 150 * math.sin(t0), 5, 0, 6.3); k.fill()
k.arc(0, 0, 9, 0, 6.3); k.fill(); k.arc(0, 0, 236, 0, 6.3); k.set_line_width(4.5); k.stroke(); s.flush(); w = s.get_stride(); m = np.frombuffer(s.get_data(), np.uint8).reshape(S, w)[:, :S].astype(np.float32) / 255
def soft(sg, sd, n=S): f = ni.gaussian_filter(np.random.RandomState(sd).normal(size=(n, n)), sg, mode='wrap'); return f / f.std()
warp = [ni.map_coordinates(m, np.mgrid[0:S, 0:S] + np.stack([soft(18, 3), soft(18, 4)]) * 2.2, order=1)][0]; y, x = np.mgrid[0:S, 0:S]; walked = np.clip(1.05 - np.exp(-((x - 300) / 80.) ** 2) * .72, 0, 1); powder = np.clip(warp * (.80 + .35 * soft(1.2, 5) + .22 * soft(9, 6)) * walked, 0, 1); powder = np.maximum(powder, ni.gaussian_filter(warp, 4) * .10)
rr = np.hypot(x - 256, y - 256) / 256; rub = np.clip((1 - rr * 1.12 + .10 * soft(26, 8)) * 1.7, 0, 1) * (.72 + .12 * soft(3, 9)); swirl = .02 * np.sin(np.arctan2(y - 256, x - 256) * 2 + rr * 34 + soft(20, 10)); rub = np.clip(rub * (1 + swirl), 0, 1)
save('marks.webp', np.round(np.dstack([rub, rub, powder]) * 255).astype(np.uint8), 80)
g = {}; [g.update(json.load(open(f'{IN}/{n}.json'))) for n in ('stones', 'neem', 'well')]; json.dump(g, open(OUT + 'shapes.json', 'w'), separators=(',', ':')); size['shapes.json'] = os.path.getsize(OUT + 'shapes.json') // 1024; print(size, sum(size.values()), 'KB')
