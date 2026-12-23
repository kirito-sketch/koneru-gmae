"""Sculpts the villagers from the supplied character sheets: shape, skeleton weights and a two-sided picture for each.
    python3 people.py [names]        (needs numpy, scipy, opencv, scikit-image, fast-simplification)
A body is made of parts (head, body, two arms, feet). Each part is rounded out from its outline, then they are joined into one skin,
so every point knows which part it came from. Most sheets show one three-quarter view: it is sculpted as drawn and then turned to face front."""
import numpy as np, cv2, json, os, sys
from scipy import ndimage as ni
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve
from skimage import measure
import fast_simplification as fs
HERE = os.path.dirname(os.path.abspath(__file__)); DOC = HERE + '/../../docs/koneru/reference/'; OUT = HERE + '/../../assets/village/'
S = lambda a, b, t: (lambda q: q * q * (3 - 2 * q))(np.clip((np.asarray(t, float) - a) / (b - a), 0, 1))

# pixel positions on the sheets. arms: shoulder, elbow, wrist, fingertip with half widths. turn: how far the figure faces away from us, in degrees
WHO = dict(
  lakshmi=dict(sheet='npcs/lakshmi-amma-suri-nitya-mahesh.png', x=(60, 440), mid=252, floor=869, top=44, tall=1.52, turn=28, skirt=838, chin=157, neck=176, collar=205, waist=372, hip=440,
    armR=[(168, 222, 36), (120, 340, 30), (97, 455, 27), (105, 545, 42)], armL=[(340, 222, 34), (374, 345, 28), (402, 452, 26), (396, 535, 40)], sleeve=(300, 270),
    legs=[(195, 440), (190, 640), (188, 838), (188, 862)], legsL=[(308, 440), (322, 640), (322, 838), (345, 858)], head=(246, 104), nose=(287, 118), brow=(276, 86), hair=(196, 226, 60, 106), back=[(150, 330, 262, 340), (330, 372, 185, 300)], cloth='green'),
  suri=dict(sheet='npcs/lakshmi-amma-suri-nitya-mahesh.png', x=(480, 860), mid=664, floor=868, top=17, tall=1.72, turn=28, skirt=None, chin=140, neck=156, collar=185, waist=392, hip=425, crotch=545,
    armR=[(578, 218, 40), (538, 335, 36), (512, 440, 30), (528, 540, 48)], armL=[(752, 215, 40), (796, 330, 32), (826, 440, 28), (818, 532, 44)], sleeve=(330, 315),
    legs=[(612, 440), (598, 640), (588, 822), (592, 862)], legsL=[(716, 440), (722, 640), (728, 815), (775, 855)], head=(652, 78), nose=(690, 92), brow=(679, 72), hair=(606, 634, 34, 70), back=[(132, 380, 592, 655), (380, 412, 634, 676), (412, 540, 690, 752)], cloth='shirt'),
  kavya=dict(sheet='characters/kavya.png', x=(70, 450), mid=259, floor=852, top=28, tall=1.66, turn=0, skirt=None, chin=146, neck=162, collar=190, waist=362, hip=420, crotch=478, rear=(1074, 259), side=(574, 744, 655),
    armR=[(180, 212, 36), (140, 318, 32), (101, 420, 26), (110, 508, 42)], armL=[(340, 212, 36), (380, 318, 32), (418, 418, 26), (424, 508, 42)], sleeve=(320, 320),
    legs=[(214, 440), (208, 610), (203, 790), (200, 838)], legsL=[(306, 440), (312, 610), (317, 790), (320, 838)], head=(258, 84), nose=(258, 106), brow=(258, 80), hair=None, back=[], cloth=None),
)
NAMES = ['hips', 'spine', 'chest', 'neck', 'head'] + [b + s for s in 'LR' for b in ('cl', 'ua', 'fa', 'ha', 'fi')] + [b + s for s in 'LR' for b in ('th', 'sh', 'ft', 'to')] + ['bag']; I = NAMES.index
UP = dict(spine='hips', chest='spine', neck='chest', head='neck', cl='chest', ua='cl', fa='ua', ha='fa', fi='ha', th='hips', sh='th', ft='sh', to='ft', bag='hips')

def poisson(M):                                              # how deep inside its outline each point lies, smoothly
    idx = -np.ones(M.shape, int); p = np.flatnonzero(M.ravel()); idx.ravel()[p] = np.arange(len(p)); W = M.shape[1]; r, c, v = [np.arange(len(p))], [np.arange(len(p))], [np.full(len(p), 4.)]
    for d in (1, -1, W, -W): q = idx.ravel()[p + d]; k = q >= 0; r.append(np.flatnonzero(k)); c.append(q[k]); v.append(np.full(k.sum(), -1.))
    u = np.zeros(M.size); u[p] = spsolve(coo_matrix((np.concatenate(v), (np.concatenate(r), np.concatenate(c)))).tocsc(), np.ones(len(p))); return u.reshape(M.shape)
def clean(p):                                                # the figure's own colours carried past its outline
    a = p[..., 3]; m = ni.binary_opening(a > 200, iterations=1); l, n = ni.label(m); m = l == 1 + int(np.argmax(ni.sum(m, l, range(1, n + 1)))); core = ni.binary_erosion(m, iterations=3)
    i = ni.distance_transform_edt(~core, return_distances=False, return_indices=True); rgb = p[..., :3].astype(np.float32)[i[0], i[1]]; k = np.clip(ni.distance_transform_edt(~core) / 14, 0, 1)[..., None]; return m, rgb * (1 - k) + cv2.GaussianBlur(rgb, (0, 0), 3) * k
def along(P, chain):                                         # nearest place on a chain of joints: distance, half width there
    best = np.full(P.shape[:-1], 1e9); rad = np.zeros(P.shape[:-1])
    for a, b in zip(chain, chain[1:]):
        A, B = np.array(a[:2], float), np.array(b[:2], float); t = np.clip(((P - A) @ (B - A)) / ((B - A) @ (B - A)), 0, 1); d = np.linalg.norm(P - A - t[..., None] * (B - A), axis=-1); k = d < best; best = np.where(k, d, best); rad = np.where(k, a[2] + (b[2] - a[2]) * t, rad)
    return best, rad

def sculpt(name, faces=7000, only=''):                    # only: a lighter shape for people who are just passing the time, sharing the same picture
    w = WHO[name]; im = cv2.imread(DOC + w['sheet'], cv2.IMREAD_UNCHANGED); x0, x1 = w['x']; H, W = 887, x1 - x0; mid = w['mid']; M, front = clean(im[:, x0:x1]); ys, xs = np.mgrid[0:H, 0:W].astype(float); X = xs + x0 - mid; PX = np.dstack([xs + x0, ys]); th = np.radians(w['turn']); st, ct = np.sin(th), np.cos(th)
    # an oval body a wide and b deep, turned by th: where its middle lies along our line of sight, and how thick it looks
    def oval(ab): a, b = ab, 1.; q = a * a * ct * ct + b * b * st * st; return -(a * a - b * b) * st * ct / q, a * b / q
    parts = {}; lum = cv2.cvtColor(front.astype(np.float32), cv2.COLOR_BGR2GRAY); relief = np.clip(cv2.GaussianBlur(lum, (0, 0), 1.6) - cv2.GaussianBlur(lum, (0, 0), 9), -28, 28)
    armM = {}
    for s in 'RL':
        d, r = along(PX, w['arm' + s]); m = M & (d < r) & (ys > w['arm' + s][0][1] - 34); sl = w['sleeve'][s == 'L']; armM[s] = m; k = float(w['arm' + s][1][0] - mid)
        u = poisson(m); h = np.sqrt(np.maximum(2 * u, 0)); hand = S(w['arm' + s][2][1] - 6, w['arm' + s][2][1] + 26, ys); h = h * (1 - .28 * hand); parts['arm' + s] = [m, h, -X * st / max(ct, .1) * .92, 0]
    arms = armM['R'] | armM['L']; torso = M.copy()
    for s, k in (('R', -1), ('L', 1)):                       # what is left of the body beside an arm, closed again under it
        sh, el = w['arm' + s][0], w['arm' + s][1]; torso &= ~(armM[s] & ((ys > sh[1] + 40) | ((X * k) > (sh[0] - mid) * k + 4)))
    torso = ni.binary_opening(torso, iterations=3); l, n = ni.label(torso); torso = l == 1 + int(np.argmax(ni.sum(torso, l, range(1, n + 1)))); body = torso & (ys > w['neck'] - 12)
    legs = S(w.get('crotch') or 2000, (w.get('crotch') or 2000) + 40, ys); low = ys > (w['skirt'] or 9999) - 6
    if w.get('crotch'): c = (w['legs'][1][0] + w['legsL'][1][0]) / 2 - mid; body &= ~((ys > w['crotch'] - 8) & (np.abs(X - np.interp(ys, [w['crotch'], w['crotch'] + 60], [(w['legs'][0][0] + w['legsL'][0][0]) / 2 - mid + 2, c])) < 3))
    if w['skirt']: body &= ~low
    z1, f1 = oval(1.42 if not w['skirt'] else 1.36); z2, f2 = oval(1.14); u = poisson(body); h = np.sqrt(np.maximum(2 * u, 0)); row = h.max(1, keepdims=True); g = S(w['hip'] - 60, w['hip'] + 70, ys) if w['skirt'] else legs; flat = np.sqrt(np.clip(h / np.maximum(ni.gaussian_filter1d(row, 5, axis=0), 1), 0, 1)); half = row * 1.0
    width = np.array([np.ptp(np.flatnonzero(b)) / 2 if b.any() else 0 for b in body])[:, None]; width = ni.gaussian_filter1d(width, 6, axis=0); round_ = np.sqrt(np.clip(1 - np.clip(X - ni.gaussian_filter1d(np.array([np.flatnonzero(b).mean() + x0 - mid if b.any() else 0 for b in body])[:, None], 6, axis=0), -width, width) ** 2 / np.maximum(width, 1) ** 2, 0, 1)) * width
    chest = float(np.median(width[w['collar'] + 60:w['waist'] - 10])); deep = ni.gaussian_filter1d(np.minimum(np.where(width > 0, width, chest), chest * 1.06), 22, axis=0) * (.72 + .28 * S(w['neck'] - 6, w['collar'] + 44, ys[:, :1])); whole = np.where(body, np.minimum(round_ / np.maximum(width, 1) * (deep if not w['skirt'] else deep * (1 - g) + np.minimum(width, chest * 1.25) * g), h * 2.6), 0)   # trunk: an oval across the whole width. legs: each its own round
    if w['skirt']: hb = whole * (f1 * (1 - g) + f2 * g); zb = X * (z1 * (1 - g) + z2 * g)
    else: hb = whole * f1 * (1 - g) + h * .90 * g; zb = X * (z1 * (1 - g) + -st / max(ct, .1) * .9 * g)
    parts['body'] = [body, hb, zb, 0]
    toe = S(w['floor'] - 62, w['floor'] - 26, ys); long = .125 / (w['tall'] / (w['floor'] - w['top'])) * ct; ahead = .055 / (w['tall'] / (w['floor'] - w['top'])) * ct      # shoes reach forward, which a front view cannot show
    if not w['skirt']: f = parts['body']; e = np.sqrt(np.clip(f[1] / np.maximum(ni.maximum_filter(f[1], (1, 61)), 1), 0, 1)); f[1] = f[1] * (1 - toe) + long * e * toe * body; f[2] = f[2] + ahead * toe
    if w['skirt']: fm = M & low; u = poisson(fm); hf = np.sqrt(np.maximum(2 * u, 0)); parts['feet'] = [fm, hf * (1 - toe) + long * .92 * np.sqrt(np.clip(hf / max(hf.max(), 1), 0, 1)) * toe, -X * st / ct * .55 + 4 + ahead * toe, 0]
    hm = M & (ys < w['neck'] + 20) & ~arms; hm &= ~((ys > w['chin'] + 2) & (np.abs(X - (w['head'][0] - mid)) > 44)); zh, fh = oval(.84); u = poisson(hm); hx = w['head'][0] - mid; hh = np.sqrt(np.maximum(2 * u, 0)); hw = np.array([np.ptp(np.flatnonzero(b)) / 2 if b.any() else 0 for b in hm])[:, None]
    hc = np.array([np.flatnonzero(b).mean() + x0 - mid if b.any() else hx for b in hm])[:, None]; hw, hc = [ni.gaussian_filter1d(q, 5, axis=0) for q in (hw, hc)]; dome = np.sqrt(np.clip(1 - ((ys - w['head'][1]) / (w['head'][1] - w['top'] + 1)) ** 2, .0, 1)) ; dome = np.where(ys < w['head'][1], dome, 1); full = max(hw[int(w['head'][1])][0], 1); hr = np.clip(1 - np.abs((X - hc) / np.maximum(hw, 1)) ** 2.7, 0, 1) ** (1 / 2.5) * np.where(ys < w['head'][1], full * dome, hw)
    neck = S(w['chin'] - 10, w['chin'] + 8, ys); g2 = lambda cx, cy, sx, sy: np.exp(-((xs + x0 - cx) / sx) ** 2 - ((ys - cy) / sy) ** 2); nx, ny = w['nose']; face = 9 * g2(nx, ny, 7, 10) + 4 * g2(nx - 1, ny - 14, 5, 12) + 3 * g2(nx - 2, ny + 26, 18, 8) - 3 * g2(nx - 20, ny - 14, 8, 6) - 3 * g2(nx + 14, ny - 14, 7, 6)
    parts['head'] = [hm, np.where(hm, hr, 0) * (fh * (1 - neck) + .95 * neck), (X - hx) * zh + (-4 if not w['turn'] else 0) - 4 * neck, face]
    # ---------- one skin from all parts ----------
    q = 3; Y, XX = np.arange(0, H, q), np.arange(0, W, q); Z = np.arange(-132, 135, q).astype(float); fields = {}
    for k, (m, h, z, extra) in parts.items():
        h = cv2.GaussianBlur(h.astype(np.float32), (0, 0), 1.6); D = ni.distance_transform_edt(~m); z = cv2.GaussianBlur((np.broadcast_to(z, (H, W))).astype(np.float32), (0, 0), 3); h = np.where(m, h, -D * .9)[np.ix_(Y, XX)]; z = z[np.ix_(Y, XX)]; e = (relief * .10 * m + extra)[np.ix_(Y, XX)]
        dz = Z[None, None] - z[..., None]; fw = np.where(dz > 0, e[..., None], 0) * np.clip(np.abs(dz) / np.maximum(h, 1)[..., None], 0, 1) ** 2; fields[k] = h[..., None] - np.maximum(np.abs(dz) - fw, 0)
    order = list(fields); F = fields[order[0]].copy(); K = 7.
    for k in order[1:]: a, b = F, fields[k]; t = np.clip(.5 + .5 * (a - b) / K, 0, 1); F = b + (a - b) * t + K * t * (1 - t) * .5
    F = ni.gaussian_filter(F, .7); V, T, _, _ = measure.marching_cubes(np.pad(F, 1, constant_values=-30), 0); V -= 1; E = np.r_[T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]
    lab, n = ni.label(np.pad(F, 1, constant_values=-30) > 0); big = 1 + int(np.argmax(ni.sum(np.ones(lab.shape), lab, range(1, n + 1)))); vi = np.clip(np.round(V + 1).astype(int), 0, np.array(lab.shape) - 1); near = ni.maximum_filter((lab == big).astype(np.uint8), 3); ok = near[vi[:, 0], vi[:, 1], vi[:, 2]] > 0; T = T[ok[T].all(1)]
    for a in (.5, -.52) * 3: s = np.zeros_like(V); k = np.zeros(len(V)); np.add.at(s, E[:, 0], V[E[:, 1]]); np.add.at(k, E[:, 0], 1); V = V + a * (s / np.maximum(k, 1)[:, None] - V)
    used = np.unique(T); re = np.zeros(len(V), int); re[used] = np.arange(len(used)); V, T = V[used], re[T]; V, T = fs.simplify(V.astype(np.float32), T.astype(np.int64), target_count=faces)
    who = {k: ni.map_coordinates(f, V.T, order=1) for k, f in fields.items()}; px = V[:, 1] * q + x0; py = V[:, 0] * q; pz = V[:, 2] * q + Z[0]
    # ---------- to metres, turned to face front, standing level ----------
    sc = w['tall'] / (w['floor'] - w['top']); view = np.c_[(px - mid), w['floor'] - py, pz]; turn = lambda v: np.c_[v[:, 0] * ct - v[:, 2] * st, v[:, 1], v[:, 0] * st + v[:, 2] * ct]                       # undo the turn
    def joint(x, y, z): return turn(np.array([[x - mid, w['floor'] - y, z]]))[0] * sc
    zat = lambda k, x, y: float(parts[k][2][min(int(y), H - 1), int(np.clip(x - x0, 0, W - 1))]) if np.ndim(parts[k][2]) else 0.
    J = {}; mx = lambda a, b: (np.array(a) + np.array(b)) / 2
    for s, lg in (('R', 'legs'), ('L', 'legsL')):
        for b, p in zip(('ua', 'fa', 'ha'), w['arm' + s]): J[b + s] = joint(p[0], p[1], zat('arm' + s, p[0], p[1]))
        a, b = np.array(w['arm' + s][2][:2], float), np.array(w['arm' + s][3][:2], float); f = a + (b - a) * .42; J['fi' + s] = joint(f[0], f[1], zat('arm' + s, *f))
        for b, p in zip(('th', 'sh', 'ft'), w[lg]): J[b + s] = joint(p[0], p[1], -(p[0] - mid) * st / max(ct, .1) * .9)
    for b in ('th', 'sh', 'ft'):                             # hips, knees and ankles are made even, whatever the drawing's perspective did
        a, c = J[b + 'L'], J[b + 'R']; o = np.array([(a[0] - c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2 * .3]); o[0] = max(o[0], .07); J[b + 'L'] = o; J[b + 'R'] = o * (-1, 1, 1)
    ank = J['ftL'].copy(); [J.__setitem__('sh' + s, J['sh' + s] * (1, 1, 0) + (0, 0, .008)) or J.__setitem__('ft' + s, np.array([ank[0] * k, .100, -.028])) for s, k in (('L', 1), ('R', -1))]; [J.__setitem__('to' + s, J['ft' + s] + np.array([0.012 * k, -.074, .118])) for s, k in (('L', 1), ('R', -1))]
    yy = lambda y: (w['floor'] - y) * sc; J['hips'] = np.array([0, yy(w['hip']) + .03, 0]); J['spine'] = np.array([0, yy(w['waist']) + .02, 0]); J['chest'] = np.array([0, yy(w['waist'] * .42 + w['collar'] * .58), 0]); hd = joint(w['head'][0], w['chin'] - 14, 0); J['neck'] = np.array([hd[0] * .5, yy(w['collar']) + .03, hd[2] * .5 - .01]); J['head'] = np.array([hd[0], hd[1], hd[2] - .012])
    for s, k in (('L', 1), ('R', -1)): J['cl' + s] = np.array([.03 * k, J['ua' + s][1] + .02, 0])
    J['bag'] = J['hips'] + (.12, 0, .05); P = turn(view) * sc; feet = P[:, 1] < .10; tilt = np.polyfit(P[feet][:, 0], [0] * feet.sum(), 1) if False else None
    for s, k in (('L', 1), ('R', -1)):                       # both soles flat on the ground
        side = (P[:, 0] * k > .015) & (P[:, 1] < .2)
        if side.any(): lo = np.percentile(P[side][:, 1], 1.5); P[:, 1] -= np.where(P[:, 0] * k > .0, lo * S(.42, .06, P[:, 1]), 0)
    P[:, 1] = np.maximum(P[:, 1], 0)
    fy = lambda y: (w['floor'] - y) * sc; bx, by = w['brow']; hz, hh_ = [ni.gaussian_filter(np.broadcast_to(q_, (H, W)).astype(float), 2)[by, bx - x0] for q_ in (parts['head'][2], parts['head'][1])]; fx = float(turn(np.array([[bx - mid, 0, hz + hh_]]))[0, 0]) * sc; ahead_ = S(.0, .05, P[:, 2] - J['head'][2]) * (P[:, 1] > J['head'][1] - .05)
    b_ = lambda y, sx, sy, a: a * np.exp(-((P[:, 0] - fx) / sx) ** 2 - ((P[:, 1] - fy(y)) / sy) ** 2)
    P[:, 2] += ahead_ * (b_(w['nose'][1], .011, .012, .015) + b_(w['nose'][1] - 12, .008, .022, .008) + b_(w['nose'][1] + 20, .022, .010, .006) + b_(w['chin'] - 8, .022, .014, .007) + b_(w['nose'][1] - 32, .034, .010, .004) - b_(w['nose'][1] - 18, .05, .012, .003))
    # ---------- weights: each part follows its own bones ----------
    n = len(P); Wt = np.zeros((n, len(NAMES))); rest = np.max([who[k] for k in who if not k.startswith('arm')], 0); taken = np.zeros(n)
    for s in 'RL':
        a = S(-4, 5, who['arm' + s] - rest); sh, el, wr, fi = [J[b + s] for b in ('ua', 'fa', 'ha', 'fi')]; u1, u2, u3 = [(b - a_) / np.linalg.norm(b - a_) for a_, b in ((sh, el), (el, wr), (wr, fi))]; t1, t2, t3 = (P - sh) @ u1, (P - el) @ u2, (P - wr) @ u3; f_, h_, g_ = S(-.032, .032, t2), S(-.02, .02, t3), S(.045, .08, t3); a = a * S(-.05, .05, t1)
        for b, v in (('ua', 1 - f_), ('fa', f_ * (1 - h_)), ('ha', f_ * h_ * (1 - g_)), ('fi', f_ * h_ * g_)): Wt[:, I(b + s)] += a * v
        k = 1 if s == 'L' else -1; cap = (1 - a) * S(.04, .14, P[:, 0] * k) * S(J['chest'][1] + .04, J['ua' + s][1] - .02, P[:, 1]) * (1 - S(J['neck'][1] + .0, J['neck'][1] + .05, P[:, 1])); Wt[:, I('cl' + s)] += cap * .8; taken = np.maximum(taken, a)
    r = np.clip(1 - Wt.sum(1), 0, 1); y = P[:, 1]; hd_ = S(J['head'][1] - .035, J['head'][1] + .02, y); nk = S(J['neck'][1] - .02, J['neck'][1] + .03, y) * (1 - hd_); ch = S(J['chest'][1] - .10, J['chest'][1] + .05, y) * (1 - nk - hd_); lo = 1 - hd_ - nk - ch; hp = lo * (1 - S(J['hips'][1] + .02, J['spine'][1] + .06, y)); sp = lo - hp
    if w['skirt']: feetp = S(-2, 3, who['feet'] - who['body']); leg = (1 - S(J['shL'][1] - .10, J['hips'][1] + .02, y)) * (1 - feetp) * .86 + feetp; hl = S(-.13, .13, P[:, 0]) * (1 - feetp) + (P[:, 0] > 0) * feetp
    else: feetp = 0; leg = 1 - S(J['thL'][1] - .10, J['thL'][1] + .06, y); hl = np.where(y > yy(w['crotch']) , S(-.03, .03, P[:, 0]), (P[:, 0] > 0).astype(float))
    for b, v in (('head', hd_), ('neck', nk), ('chest', ch), ('spine', sp), ('hips', hp * (1 - leg))): Wt[:, I(b)] += r * v
    for s, h in (('L', hl), ('R', 1 - hl)):
        kn, an, ba = J['sh' + s], J['ft' + s], J['to' + s]; v = r * hp * leg * h; k = 1 - S(kn[1] - .07, kn[1] + .06, y); f = (1 - S(.09, .15, y)) if not w['skirt'] else feetp; t = S(ba[2] - .02, ba[2] + .03, P[:, 2]) * f
        for b, q_ in (('th', 1 - k), ('sh', k * (1 - f)), ('ft', k * f * (1 - t)), ('to', k * f * t)): Wt[:, I(b + s)] += v * q_
    E = np.r_[T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]; E = np.r_[E, E[:, ::-1]]; A = coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), shape=(n, n)).tocsr(); A.data[:] = 1; D = np.maximum(np.asarray(A.sum(1)).ravel(), 1)
    for _ in range(3): Wt = Wt + .45 * (A @ Wt / D[:, None] - Wt)
    o = np.argsort(-Wt, 1)[:, :4]; w4 = np.take_along_axis(Wt, o, 1); w4 /= np.maximum(w4.sum(1, keepdims=True), 1e-9); b8 = np.floor(w4 * 255).astype(int); b8[:, 0] += 255 - b8.sum(1)
    fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); 
    if (P[T[:, 0]] * np.cross(P[T[:, 1]], P[T[:, 2]])).sum() < 0: T = T[:, ::-1]; fn = -fn
    N = np.zeros_like(P); [np.add.at(N, T[:, i], fn) for i in range(3)]; N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9
    # ---------- the two pictures: as drawn, and the same body from behind ----------
    if w.get('rear'): cx, _ = w['rear']; hw_ = max(mid - x0, x1 - mid); _, back = clean(im[:, cx - (x1 - mid):cx + (mid - x0)]); back = back[:, ::-1]
    else:
        back = front.copy(); ref = lambda v, a, b: a + np.abs(((v - a) % (2 * (b - a)) + 2 * (b - a)) % (2 * (b - a)) - (b - a)) * -1 + (b - a)
        def fill(y0, y1, xa, xb, src=None):
            gy, gx = np.mgrid[y0:y1, 0:W].astype(np.float32); sx = (ref(gx + x0, xa, xb) - x0).astype(np.float32); sy = gy if src is None else ref(gy, *src).astype(np.float32); back[y0:y1] = cv2.remap(front.astype(np.float32), sx, sy, cv2.INTER_LINEAR)
        hx0, hx1, hy0, hy1 = w['hair']; fill(0, w['chin'] + 4, hx0, hx1, (hy0, hy1)); [fill(*b) for b in w['back']]
        am = cv2.GaussianBlur(ni.binary_dilation(arms, iterations=5).astype(np.float32), (0, 0), 2)[..., None]; back = back * (1 - am) + front * am
        seam = cv2.GaussianBlur(back, (0, 0), 2.); edge = np.zeros((H, 1, 1), np.float32); [edge.__setitem__(slice(max(y - 5, 0), y + 5), 1) for b in w['back'] for y in b[:2]]; back = back * (1 - edge) + seam * edge
    tint = np.zeros((H, 2 * W), np.uint8); both = np.hstack([front, back]); hsv = cv2.cvtColor(np.clip(both, 0, 255).astype(np.uint8), cv2.COLOR_BGR2HSV); yy2 = np.mgrid[0:H, 0:2 * W][0]
    if w['cloth'] == 'green': tint[(hsv[..., 0] > 17) & (yy2 > w['neck'] - 6)] = 255
    if w['cloth'] == 'shirt': tint[(yy2 > w['neck'] - 20) & (yy2 < w['waist'] - 8) & (hsv[..., 1] < 128)] = 255
    if w['hair']: tint[(yy2 < w['chin'] + 6) & (hsv[..., 1] < 70)] = 128
    tint = cv2.GaussianBlur(tint, (0, 0), 1.2); pic = np.dstack([np.clip(both, 0, 255), np.where(tint > 0, 255 - tint * .5, 255)]).astype(np.uint8)   # alpha: 255 leave, 191 hair, 127 cloth that may take another colour
    if w.get('side'): _, sd = clean(im[:, w['side'][0]:w['side'][1]]); pic = np.hstack([pic, np.dstack([np.clip(sd, 0, 255), np.full(sd.shape[:2], 255)]).astype(np.uint8)])
    if only: name += only
    else: cv2.imwrite(OUT + name + '_skin.webp', pic, [cv2.IMWRITE_WEBP_QUALITY, 86])
    bones = [[b, (UP[b] if b in UP else UP[b[:-1]] + (b[-1] if UP[b[:-1]] in ('cl', 'ua', 'fa', 'ha', 'th', 'sh', 'ft') else '')) if b != 'hips' else None] + [round(float(v), 4) for v in J[b]] for b in NAMES]
    head = json.dumps(dict(n=n, t=len(T), bones=bones, view=dict(turn=w['turn'], s=sc, mid=mid - x0, floor=w['floor'], w=W, h=H, all=pic.shape[1], side=w['side'][2] - w['side'][0] + 2 * W if w.get('side') else 0, face=round(fx, 4) if w['turn'] else None)), separators=(',', ':')).encode(); head += b' ' * (-len(head) % 4 + 0)
    with open(OUT + name + '.bin', 'wb') as f:
        f.write(np.array([len(head)], '<u4').tobytes() + head)
        for a in (np.round(P * 16000).astype('<i2'), T.astype('<u2'), o.astype('u1'), b8.astype('u1'), np.round(N * 127).astype('i1')): f.write(a.tobytes()); 
        # the reader takes them in this order: positions, triangles, bone numbers, weights, normals
    print(name, 'face', round(fx, 4), n, 'points', len(T), 'triangles', os.path.getsize(OUT + name + '.bin') // 1024, 'KB +', 0 if only else os.path.getsize(OUT + name + '_skin.webp') // 1024, 'KB', {k: [round(float(q_), 2) for q_ in J[k]] for k in ('hips', 'uaL', 'uaR', 'haL', 'haR', 'head', 'shL')}, 'box', P.min(0).round(2), P.max(0).round(2))
if __name__ == '__main__':
    [sculpt(p) for p in (sys.argv[1:] or WHO)]
    if len(sys.argv) < 2: sculpt('lakshmi', 2600, '_far'); sculpt('suri', 2600, '_far')
