"""Pass C: where the walk to the well is worn, crumbled and littered, worked out from plan.js, and one tile of packed earth.
python3 ground.py            writes assets/look/walk.webp (r worn, g loose, b leaves) and assets/look/dirt.webp (normal x, normal y, tone)"""
import json, os, subprocess, numpy as np, cv2
from scipy import ndimage as ni
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + '/../..')
P = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', "import*as p from '%s/src/chapters/village/plan.js';import*as a from '%s/src/chapters/village/arrival.js';const bus=[];for(let d=a.stop-26;d<a.stop+22;d+=.25){const q=a.pose(d);bus.push([q.x,q.z,q.h,d-a.stop])}console.log(JSON.stringify({road:p.walk(p.ROAD,.25),rill:p.RILL_LINE,bus,houses:p.HOUSES,well:p.WELL,neem:p.NEEM,slabs:p.SLABS,lane:p.walk(p.LANE,.25)}))" % (ROOT, ROOT)]))
X0, Z0, L, N = -11., -12., 26., 1024; r = np.random.RandomState(5)
z, x = np.mgrid[0:N, 0:N].astype(np.float32); x = X0 + (x + .5) / N * L; z = Z0 + (z + .5) / N * L
def soft(s, seed): f = ni.gaussian_filter(np.random.RandomState(seed).normal(size=(N, N)).astype(np.float32), s, mode='wrap'); return f / f.std()
def ss(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def line(pts, wide=.02): # distance in metres to a line, drawn and measured
    m = np.ones((N, N), np.uint8); q = [((a - X0) / L * N, (b - Z0) / L * N) for a, b in pts]; cv2.polylines(m, [np.round(np.array(q) * 16).astype(np.int32)], False, 0, 1, cv2.LINE_8, 4); return cv2.distanceTransform(m, cv2.DIST_L2, 5) * L / N
wob = soft(20, 1) * .10 + soft(6, 2) * .035
# two wheel tracks of the bus: strongest where it brakes and stands, fading once it has driven on
wear = np.zeros((N, N), np.float32); bus = P['bus']
for s in (-1, 1):
    for lo, hi, k in ((-26, 1.5, 1.), (1.5, 9, .72), (9, 22, .45)):
        pts = [(a + np.cos(h) * s * .92, b - np.sin(h) * s * .92) for a, b, h, d in bus if lo - .3 <= d <= hi + .3]; wear = np.maximum(wear, k * (1 - ss(.10, .34, line(pts) + wob * .7)))
# feet are softer: from the bus over the slab to the queue, along the lane, to the tea stall, and round the platform
W = P['well']; foot = np.zeros((N, N), np.float32)
for pts, w, k in (([(-2.3, 7.2), (-1.7, 5.0), (-.62, 2.7), (.6, 2.5), (1.6, 3.2), (3.2, 3.9)], .55, .95), ([(3.2, 3.9), (2.9, 6.4), (3.1, 9.4), (4.2, 12.8), (5, 16)], .62, .8), ([(.5, 2.5), (.1, .2), (.2, -2.0), (.6, -4.6)], .42, .62), ([(-2.3, 7.2), (-2.7, 9), (-2.4, 11.4), (1.5, 10.7), (3.2, 10.6)], .40, .45), ([(4.6, 4.3), (3.2, 3.9)], .5, .7)):
    foot = np.maximum(foot, k * (1 - ss(w * .55, w * 1.35, line(pts) + wob * 1.6)))
a = np.hypot(x - W[0], z - W[1]); foot = np.maximum(foot, .9 * ss(2.60, 2.85, a) * (1 - ss(3.0, 3.75, a + wob)) * ss(-1.9, .6, z - W[1] + (W[0] - x) * .4)); worn = np.maximum(wear * .95, foot * .8)
# where feet and wheels never come it lies loose: along kerbs, walls and the edge of the road
rill = line(P['rill']); road = line([(a, b) for a, b, _ in P['road']]); edge = np.exp(-((np.maximum(rill - .74, 0)) / .30) ** 2) * (rill > .5); bed = (rill < .60).astype(np.float32)
def block(o, grow): c, s = np.cos(o['ry']), np.sin(o['ry']); dx, dz = x - o['x'], z - o['z']; u, v = dx * c - dz * s, dx * s + dz * c; return np.hypot(np.maximum(np.abs(u) - o['w'] / 2 - grow, 0), np.maximum(np.abs(v) - o['d'] / 2 - grow, 0))
near = np.min([block(o, .25) for o in P['houses']], 0); edge = np.maximum(edge, np.exp(-(near / .34) ** 2)); edge = np.maximum(edge, .85 * np.exp(-((road - 2.9) / .42) ** 2) * (x < -1)); edge = np.maximum(edge, .8 * np.exp(-((a - 2.62) / .16) ** 2)); between = np.exp(-((np.abs(road - .0)) / .30) ** 2) * .42
loose = np.clip(edge * (.72 + .30 * soft(7, 3)) + between * (.6 + .5 * soft(9, 4)) + .16 * ss(.8, 1.9, soft(16, 5)), 0, 1) * (1 - worn * .85); loose = np.maximum(loose, bed * np.clip(.62 + .3 * soft(12, 6), .2, 1))
# leaves gather in the shade of the neem and catch against stone
n = P['neem']; d = np.hypot(x - n[0] + 1.2, z - n[1] - 1.2); shade = 1 - ss(5.0, 10.5, d + soft(30, 7) * .6); litter = np.clip(shade * (.20 + .25 * soft(10, 8) + .9 * edge + .8 * bed * (soft(9, 9) * .3 + .7)), 0, 1) * (1 - .9 * worn); litter = np.maximum(litter, bed * np.clip(.42 + .30 * soft(8, 21), 0, .9)); litter = np.maximum(litter, .52 * edge * ss(.1, 1.4, soft(11, 22)) * (1 - worn))
o = np.stack([worn, loose, litter], 2); o[..., 0] = cv2.GaussianBlur(o[..., 0], (0, 0), 2.6); o = cv2.GaussianBlur(o, (0, 0), .8); f = np.minimum(np.minimum(x - X0, X0 + L - x), np.minimum(z - Z0, Z0 + L - z)); f = ss(0, 2.2, f)[..., None]
o[..., :1] = o[..., :1] * f + .30 * (1 - f) * 0; o[..., 1:] *= f; cv2.imwrite(ROOT + '/assets/look/walk.webp', np.round(o[..., ::-1] * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 82]); cv2.imwrite('/tmp/walk.png', np.round(o[..., ::-1] * 255))
# ---- packed earth: laid on in broad dabs, with a few pressed-in pebbles and hair cracks. Repeats every 2.6 m
def dabs(seed, n, l, w, ang): # overlapping brush marks
    c = np.zeros((N, N), np.float32); q = np.random.RandomState(seed)
    for _ in range(n):
        px, py = q.uniform(0, N, 2); a = ang + q.normal() * .5; k = q.uniform(.6, 1.4); v = float(q.uniform(-1, 1))
        for ox in (-N, 0, N):
            for oy in (-N, 0, N):
                if -120 < px + ox < N + 120 and -120 < py + oy < N + 120: cv2.ellipse(c, ((px + ox, py + oy), (l * k, w * k), np.degrees(a)), v, -1, cv2.LINE_AA)
    return c
base = ni.gaussian_filter(dabs(1, 900, 120, 46, .3), 2.2, mode='wrap'); fine = ni.gaussian_filter(dabs(2, 5200, 40, 15, .3), 1.0, mode='wrap'); g = soft(1.1, 11); g2 = soft(3.2, 12); h = ni.gaussian_filter(base, 4, mode='wrap') * .4 + ni.gaussian_filter(fine, 1.5, mode='wrap') * .34 + g * .10 + g2 * .34; peb = np.zeros((N, N), np.float32); pt = np.zeros((N, N), np.float32)
for i in range(420):
    px, py = r.uniform(0, N, 2); s = 1.8 + r.pareto(2.6) * 2.6; s = min(s, 13); q = r.uniform(.7, 1.0); an = r.uniform(0, 180); t = float(r.uniform(.25, 1))
    for ox in (-N, 0, N):
        for oy in (-N, 0, N):
            if -20 < px + ox < N + 20 and -20 < py + oy < N + 20: cv2.ellipse(peb, ((px + ox, py + oy), (2 * s, 2 * s * q), an), 1, -1, cv2.LINE_AA); cv2.ellipse(pt, ((px + ox, py + oy), (2 * s, 2 * s * q), an), t, -1, cv2.LINE_AA)
dist = np.sqrt(np.clip(ni.gaussian_filter(peb, 1.6, mode='wrap'), 0, 1)); H = h * 1.0 + dist * 2.6; gx = (np.roll(H, -1, 1) - np.roll(H, 1, 1)); gy = (np.roll(H, -1, 0) - np.roll(H, 1, 0)); k = .55; nz = 1 / np.sqrt(1 + (gx * k) ** 2 + (gy * k) ** 2); halo = np.clip(ni.gaussian_filter(np.roll(peb, (3, 2), (0, 1)), 2.4, mode='wrap') - peb, 0, 1)
tone = np.clip(.50 + .15 * ni.gaussian_filter(base, 5, mode='wrap') + .085 * ni.gaussian_filter(fine, 1.6, mode='wrap') + .022 * g + .055 * g2 + (pt - .35) * .42 * peb - .30 * halo, 0, 1); o = np.stack([.5 - gx * k * nz * .5, .5 - gy * k * nz * .5, tone], 2); cv2.imwrite(ROOT + '/assets/look/dirt.webp', np.round(np.clip(o, 0, 1)[..., ::-1] * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 80]); cv2.imwrite('/tmp/dirt.png', np.round(tone * 255)); print({f: os.path.getsize(ROOT + '/assets/look/' + f) // 1024 for f in ('walk.webp', 'dirt.webp')})
