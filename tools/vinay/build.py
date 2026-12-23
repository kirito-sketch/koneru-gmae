"""Builds Vinay from the supplied turnaround sheet: shape, skin weights and one baked picture.
    python3 build.py            (needs numpy, scipy, opencv)
Every part is a tube of rings whose widths and depths were measured on the sheet (front, side and back stand at the same scale).
Arms, hands, satchel, hair and ears are closed shapes of their own, so a raised arm never drags the shirt or the bag with it.
All units below are pixels of the sheet until the very end. x to his left, y down the sheet, z the way he faces."""
import numpy as np, cv2, json, base64, os, sys
from scipy import ndimage as ni
from scipy.interpolate import PchipInterpolator as Smooth
HERE = os.path.dirname(os.path.abspath(__file__)); DOC = HERE + '/../../docs/koneru/reference/characters/vinay-p.png'; OUT = HERE + '/../../assets/'
FLOOR, CX, CB, CZ, S0 = 832., 275., 1073., 668., 1.80 / 798; UP = 3                       # soles, middle of the front, back and side drawing, metres per pixel
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1)); mix = lambda a, b, t: a + (b - a) * t
def table(*rows): r = np.array(rows, float); return lambda y, k=1: Smooth(r[:, 0], r[:, k])(np.clip(y, r[0, 0], r[-1, 0]))
# ---------- the drawings, with their colours carried past the outline and drawn three times larger ----------
im = cv2.imread(DOC, cv2.IMREAD_UNCHANGED).astype(np.float32)
def view(x0, x1):
    p = im[:, x0:x1]; m = ni.binary_opening(p[..., 3] > 200, iterations=1); l, n = ni.label(m); m = l == 1 + int(np.argmax(ni.sum(m, l, range(1, n + 1)))); core = ni.binary_erosion(m, iterations=2); i = ni.distance_transform_edt(~core, return_distances=False, return_indices=True); rgb = p[..., :3][i[0], i[1]]
    b = cv2.resize(rgb, None, fx=UP, fy=UP, interpolation=cv2.INTER_CUBIC); b = np.clip(b + (b - cv2.GaussianBlur(b, (0, 0), 2.2)) * .55, 0, 255); return b, x0
ART = dict(front=view(85, 475), side=view(550, 775), back=view(875, 1265))
def look(which, x, y):                                                                      # colour of a drawing at sheet position x, y
    b, x0 = ART[which]; return cv2.remap(b, ((np.asarray(x, np.float32) - x0 + .5) * UP - .5).astype(np.float32), ((np.asarray(y, np.float32) + .5) * UP - .5).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
rng = np.random.default_rng(4); parts = []
def oval(a, w, zf, zb, n=2.0, cx=0.):                                                       # a: angle, 0 ahead, + to his left. An oval that may be deeper in front than behind
    s, c = np.sin(a), np.cos(a); zc = (zf + zb) / 2; d = (zf - zb) / 2; k = (np.abs(s) ** n + np.abs(c) ** n) ** (-1 / n); return cx + w * s * k, zc + d * c * k
class Part:
    """rows x cols points. paint(P, N, a) gives colours for a finer grid of the same shape; skin(P) gives {bone: weight}"""
    def __init__(s, name, shape, rows, cols, size, paint, skin, mirror=False, lo=None, dense=(0, 1), angles=None):
        s.name, s.shape, s.rows, s.cols, s.size, s.paint, s.skin, s.mirror, s.lo = name, shape, np.asarray(rows, float), cols, size, paint, skin, mirror, lo or (max(4, len(rows) // 3), max(5, cols // 2)); s.angles = angles; parts.append(s)
    def grid(s, v, a): V, A = np.meshgrid(v, a, indexing='ij'); return np.dstack(s.shape(V, A))
def around(n): return np.linspace(-np.pi, np.pi, n + 1)
def halves(a, w, cx, y, soft=.20, lim=1.0):                                                      # front and back drawing laid around a tube without smearing at its sides
    q = np.abs(np.arctan2(np.sin(a), np.cos(a))); f = lambda t: np.where(t < 1.05, np.sin(t), np.sin(1.05) + (t - 1.05) * (1 - np.sin(1.05)) / (np.pi / 2 - 1.05)); sg = np.sign(np.sin(a)); u = np.clip(f(np.minimum(q, np.pi / 2)), 0, lim) * sg; v = np.clip(f(np.minimum(np.pi - q, np.pi / 2)), 0, lim) * sg; k = sm(np.pi / 2 - soft, np.pi / 2 + soft, q)[..., None]
    return look('front', CX + cx + w * u, y) * (1 - k) + look('back', CB - cx - w * v, y) * k
def body(a, w, y):                                                                          # trunk: his left hip is painted from his right one, because the satchel was drawn over it; and the shade under his arms stays off the shirt
    c = halves(a, w, 0, y, lim=1.0); m = halves(-np.abs(np.arctan2(np.sin(a), np.cos(a))), w, 0, y); k = sm(.30, .55, np.sin(a)) * sm(350, 362, y) * np.where(np.cos(a) > 0, 1, 0) + sm(.05, .25, np.sin(a)) * sm(346, 358, y) * np.where(np.cos(a) > 0, 0, 1); c = c * (1 - k[..., None]) + m * k[..., None]
    q = np.exp(-((np.abs(np.sin(a)) - 1) / .22) ** 2) * sm(205, 225, y) * sm(352, 335, y); plain = halves(np.where(np.cos(a) > 0, np.clip(np.arctan2(np.sin(a), np.cos(a)), -.80, .80), np.pi - np.clip(np.arctan2(np.sin(a), -np.cos(a)), -.80, .80)), w, 0, np.interp(y, [205, 285, 352], [286, 312, 340])); return c * (1 - q[..., None]) + plain * q[..., None]

# ================= torso: collar to belt =================
tw = table((150, 25), (158, 30), (166, 46), (176, 64), (190, 76), (215, 79), (245, 76), (275, 72), (315, 70), (345, 70.5), (362, 71), (374, 69), (386, 68)); tf = table((150, 26), (158, 29), (166, 33), (178, 39), (190, 43), (215, 51), (240, 59), (265, 62), (300, 63), (340, 65), (362, 65), (374, 60), (386, 56)); tb = table((150, -33), (158, -36), (166, -40), (178, -47), (190, -53), (215, -59), (240, -61), (265, -60), (290, -58), (315, -55), (340, -51), (362, -48), (374, -46), (386, -46))
def torso(y, a):
    x, z = oval(a, tw(y), tf(y), tb(y), 2.25); k = np.sin(y * .19 + a * 2.3) * np.sin(y * .083 - a * 3.1) * sm(200, 330, y) * 1.3; c = np.cos(a); fold = sm(368, 356, y) * sm(330, 356, y) * 2.2
    drop = sm(190, 160, y) * (np.abs(x) / 62) ** 2 * 15                                       # shoulders fall away from the neck
    return x * (1 + (k + fold) / 70), y + drop, z + c * (k + fold) + np.where(c > 0, 2.0 * np.exp(-((np.abs(x) - 30) / 15) ** 2 - ((y - 262) / 26) ** 2), 0)
def torso_skin(P):
    x, y = np.abs(P[:, 0]), P[:, 1]; side = P[:, 0] > 0; ch = sm(330, 262, y); hp = sm(348, 386, y); cap = sm(40, 78, x) * sm(262, 205, y) * .62; w = {'chest': ch * (1 - cap), 'spine': (1 - ch) * (1 - hp), 'hips': hp, 'clL': ch * cap * side, 'clR': ch * cap * ~side}; nk = sm(172, 156, y) * .55; return {**{k: v * (1 - nk) for k, v in w.items()}, 'neck': nk}
Part('torso', torso, [152, 158, 165, 173, 183, 196, 212, 230, 250, 272, 295, 318, 338, 352, 362, 370, 378, 386], 26, (760, 430), lambda P, N, a: body(a, tw(P[..., 1]), P[..., 1]), torso_skin, lo=(7, 12))
# the collar stands off the neck
Part('collar', lambda y, a: (lambda t, c: (oval(a, 27 + 8 * t, 25 + 11 * t * (.55 + .45 * np.maximum(c, 0)), -30 - 7 * t, 2.05)[0], 149 + 13 * t + 8 * t * np.maximum(c, 0) ** 3 + np.abs(np.sin(a)) * 2 * t - 2.5 * (1 - t) * (1 - np.maximum(c, 0)), oval(a, 27 + 8 * t, 25 + 11 * t * (.55 + .45 * np.maximum(c, 0)), -30 - 7 * t, 2.05)[1]))((y - 148) / 10, np.cos(a)), [148, 151, 155, 158], 22, (420, 40), lambda P, N, a: halves(a, 32, 0, np.where(np.cos(a) > 0, 160 + (P[..., 1] - 149) * .5, 155 + (P[..., 1] - 149) * .6)), lambda P: {'chest': np.full(len(P), .55), 'neck': np.full(len(P), .45)}, lo=(2, 10))

# ================= trousers =================
pw = table((370, 69), (386, 70), (400, 73), (440, 79), (480, 84), (500, 80)); pf = table((370, 57), (386, 56), (415, 58), (440, 59), (465, 57), (490, 54), (500, 50)); pb = table((370, -47), (386, -47), (415, -55), (440, -59), (465, -57), (490, -50), (500, -44))
hipw = lambda y: sm(440, 505, y)
Part('pelvis', lambda y, a: (*oval(a, pw(y) * (1 - .12 * sm(480, 500, y)), pf(y), pb(y), 2.35), )[:1] + (y,) + (*oval(a, pw(y), pf(y), pb(y), 2.35), )[1:], [369, 376, 384, 390, 402, 420, 440, 460, 478, 492, 500], 24, (660, 230), lambda P, N, a: body(a, pw(P[..., 1]), P[..., 1]), lambda P: (lambda h, l: {'hips': 1 - h * .72, 'thL': h * .72 * l, 'thR': h * .72 * (1 - l)})(sm(430, 500, P[:, 1]), sm(-26, 26, P[:, 0])), lo=(4, 11))
lc = table((430, 42), (480, 44), (515, 47), (540, 49), (565, 50.5), (590, 51), (615, 53.5), (640, 57), (690, 59.5), (715, 65), (738, 65), (752, 65)); lw = table((430, 36), (480, 40), (515, 40), (540, 38.5), (565, 35), (590, 32), (615, 34), (640, 35), (665, 34), (690, 35), (715, 34), (728, 32), (738, 28), (752, 24)); lf = table((430, 50), (480, 55), (515, 52), (540, 48), (565, 45), (590, 40), (615, 31), (640, 25), (665, 20), (690, 21), (715, 17), (738, 14), (752, 10)); lb = table((430, -46), (480, -49), (515, -48), (540, -47), (565, -48), (590, -50), (615, -55), (640, -60), (665, -59), (690, -58), (715, -60), (738, -54), (752, -50))
def leg(y, a): x, z = oval(a, lw(y), lf(y), lb(y), 2.15, lc(y)); k = np.sin(y * .21 + a * 2) * sm(560, 660, y) * 1.9 + np.sin(y * .33 - a * 1.4) * sm(650, 710, y) * 1.6 + np.sin(y * .13 + a * 3) * sm(520, 470, y) * .8; return x + np.sin(a) * k, y, z + np.cos(a) * k
def leg_paint(P, N, a):
    y = P[..., 1]; e = np.arctan2(np.sin(a), np.cos(a)); e = np.where((np.sin(e) < -.55) & (y < 530), np.where(np.cos(e) > 0, -.58, np.pi + .58), e); c = halves(-e, lw(y), -lc(y), y); q = sm(.55, .82, np.sin(a))[..., None] * sm(506, 520, y)[..., None]; return c * (1 - q) + look('side', CZ + np.clip(P[..., 2], lb(y) + 5, lf(y) - 5), y) * q
leg_skin = lambda P: (lambda h, k: {'hips': h * .42, 'th': (1 - h * .42) * (1 - k), 'sh': (1 - h * .42) * k})(sm(490, 430, P[:, 1]), sm(596, 644, P[:, 1]))
Part('leg', leg, [430, 455, 480, 505, 530, 556, 580, 596, 608, 620, 632, 646, 662, 680, 698, 714, 728, 740, 752], 15, (430, 560), leg_paint, leg_skin, True, lo=(7, 8))
bc = table((736, 65), (765, 66), (790, 70), (815, 74), (832, 75)); bw = table((736, 22), (752, 23), (768, 23), (782, 26), (794, 29), (812, 30.5), (817, 30), (819, 32), (832, 32)); bf = table((736, 8), (752, 13), (764, 20), (773, 38), (781, 58), (789, 72), (800, 80), (815, 83), (817, 83), (819, 86), (832, 86)); bb = table((736, -48), (752, -51), (768, -51), (790, -54), (815, -53), (817, -53), (819, -55), (832, -55))
def boot(y, a):                                                                             # the last ring closes under the sole
    yy = np.minimum(y, 832.); u = sm(832, 834, y); w = bw(yy) * (1 - u); x, z = oval(a, w, mix(bf(yy), 15, u), mix(bb(yy), 15, u), 2.6, 0); x = x * (1 - .16 * sm(20, 84, z)); return bc(yy) + x + .16 * np.maximum(z, 0) * sm(768, 800, yy), yy, z
def boot_paint(P, N, a):
    x, y, z = P[..., 0], np.minimum(P[..., 1], 829), P[..., 2]; f = look('front', CX + np.clip(x, 44, 104), y); b = look('back', CB - np.clip(x, 44, 100), y); s = look('side', CZ + np.clip(z, -52, 82), y); q = sm(.35, .70, np.abs(np.sin(a)))[..., None]; k = (np.cos(a) < 0)[..., None]; return np.where(k, b, f) * (1 - q) + s * q
Part('boot', boot, [736, 746, 756, 764, 772, 780, 788, 798, 810, 817, 818.5, 832, 834], 18, (380, 170), boot_paint, lambda P: (lambda s, t: {'sh': s * .7, 'ft': 1 - s * .7 - t, 'to': t})(sm(758, 738, P[:, 1]), sm(22, 48, P[:, 2]) * sm(766, 786, P[:, 1])), True, lo=(6, 9))

# ================= arms: a sleeve to the rolled cuff, then skin =================
AX = np.array([[56, 201, -4, 14], [66, 208, -4, 25], [78, 221, -4, 32], [93, 254, -4, 31.5], [105, 286, -4, 28.5], [113, 306, -3, 28.5], [117, 316, -3, 30.5], [121, 327, -3, 31], [124.5, 336, -2, 29.5], [126, 339, -2, 21.5], [128, 345, -2, 20.8], [135, 361, 0, 19.8], [143, 379, 3, 16.8], [151, 397, 6, 13.6], [157, 411, 8, 12.0], [161, 420, 9.5, 10.6], [164, 428, 11, 6.5]], float)
al = np.r_[0, np.cumsum(np.linalg.norm(np.diff(AX[:, :3], axis=0), axis=1))]; ax = [Smooth(al, AX[:, k]) for k in range(4)]
def arm(l, a):
    c = np.stack([f(l) for f in ax[:3]], -1); t = np.stack([f.derivative()(l) for f in ax[:3]], -1); t /= np.linalg.norm(t, axis=-1, keepdims=True); f = np.array([0, 0, 1.]) - t * t[..., 2:3]; f /= np.linalg.norm(f, axis=-1, keepdims=True); s = np.cross(f, t); s *= np.sign(s[..., :1]); r = ax[3](l); flat = 1 - .20 * sm(al[11], al[14], l); k = np.sin(l * .33 + a * 2) * sm(al[8], al[5], l) * sm(20, 60, l) * 1.1
    end = np.where(l < 4, np.sqrt(np.clip(l / 4, 0, 1)) * .75 + .25, 1); return tuple(np.moveaxis(c + s * (np.sin(a) * (r * flat + k) * end)[..., None] + f * (np.cos(a) * (r + k) * end)[..., None], -1, 0))
def arm_paint(P, N, a): y = P[..., 1]; a = np.arctan2(np.sin(a), np.cos(a)); a = np.where((y < 300) & (np.sin(a) < -.25), np.where(np.cos(a) > 0, -.25, np.pi + .25), a); l = np.interp(y, AX[:, 1], al); w = ax[3](l) * np.where(l < al[8], .92, .84); c = ax[0](l); return halves(-a, np.where(y < 262, np.minimum(w, 26), w), -np.where(y < 262, c + 4, c), np.maximum(y, 212), lim=.92)
def arm_skin(P): l = np.interp(P[:, 1], AX[:, 1], al); e = al[9] - 2; k = sm(e - 17, e + 13, l); h = sm(al[13], al[15], l); c = sm(30, 0, l) * .5; return {'cl': c, 'ua': (1 - c) * (1 - k), 'fa': (1 - c) * k * (1 - h), 'ha': k * h}
Part('arm', arm, np.r_[0, 1.2, 4, al[1], al[1] + 12, al[2], al[3], al[4], al[5], al[6], al[7], al[8] - 1, al[8] + 2, al[9], al[10], al[11], al[12], al[13], al[14], al[15], al[16]], 14, (400, 440), arm_paint, arm_skin, True, lo=(8, 7))

# ================= hands: a palm, four fingers and a thumb, each a tube of its own. Palms face his sides =================
W3 = np.array([160., 418, 9]); D = np.array([.36, .92, .10]); D /= np.linalg.norm(D); PN = np.array([-.86, .22, -.42]); PN -= D * (PN @ D); PN /= np.linalg.norm(PN); TH = np.cross(D, PN); TH *= np.sign(TH[2]); mm = .001 / S0
at = lambda d, t, n: W3 + (D * d + TH * t + PN * n) * mm                                     # millimetres from the wrist: along the hand, towards the thumb, out of the palm
SKIN = look('front', CX + np.array([[140.]]), np.array([[372.]]))[0, 0]
def tube(name, pts, rad, cols, skin, thick=1.0, size=(60, 60), nail=False, side=None, lo=None):
    C = np.array(pts, float); R = np.array(rad, float); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; g = [Smooth(L, C[:, k]) for k in range(3)]; q = Smooth(L, R); sd = TH if side is None else side
    def shape(v, a): c = np.stack([f(v) for f in g], -1); t = np.stack([f.derivative()(v) for f in g], -1); t /= np.linalg.norm(t, axis=-1, keepdims=True); u = sd - t * (t @ sd)[..., None]; u /= np.linalg.norm(u, axis=-1, keepdims=True); n = np.cross(t, u); n *= np.sign((n @ PN))[..., None]; r = q(v)[..., None] * mm; return tuple(np.moveaxis(c + u * np.sin(a)[..., None] * r + n * np.cos(a)[..., None] * r * (np.interp(v, *thick)[..., None] if isinstance(thick, tuple) else thick), -1, 0))
    def paint(P, N, a): v = np.linspace(0, 1, P.shape[0])[:, None]; s = np.cos(a); c = SKIN * (1.0 + .10 * s[..., None] - .10 * (v[..., None] - .4)) ; k = (.10 * np.exp(-((v - .45) / .05) ** 2) + .08 * np.exp(-((v - .72) / .04) ** 2)) * (s < .2) if name.startswith('finger') else 0 * s; c = c * (1 - (k * np.ones_like(s))[..., None]); nl = (sm(.80, .84, v) * sm(.985, .955, v) * sm(.52, .72, -s) if nail else 0 * s); return mix(c, np.array([150., 178, 226]), (nl * np.ones_like(s))[..., None] * .75)
    return Part(name, shape, L, cols, size, paint, skin, True, lo=lo or (3, 4))
tube('palm', [at(-16, 0, 0), at(2, 0, 0), at(22, 1, 0), at(48, 2, 0), at(74, 1, 1), at(90, 0, 2), at(94, 0, 2)], [25.5, 26, 31, 39, 41, 37, 20], 12, lambda P: (lambda d: {'fa': sm(12, -8, d) * .5, 'ha': 1 - sm(12, -8, d) * .5})(((P - W3) @ D) / mm), thick=([0, 40, 80, 300], [.92, .66, .44, .38]), size=(150, 100), lo=(3, 6))
FING = [(30, 84, 72, 8.9, 3), (10.5, 88, 80, 9.2, 0), (-9, 86, 74, 8.8, -2), (-27, 79, 58, 7.8, -5)]
for i, (t, d, ln, r, fan) in enumerate(FING):
    j1, j2 = d + ln * .46, d + ln * .74; sk = lambda P, d=d, j1=j1: (lambda v: {'ha': 1 - sm(d - 8, d + 6, v), 'fi': sm(d - 8, d + 6, v) * (1 - sm(j1 - 7, j1 + 5, v)), 'fj': sm(j1 - 7, j1 + 5, v)})(((P - W3) @ D) / mm)
    tube('finger%d' % i, [at(d - 10, t, 0), at(d + ln * .2, t + fan * .3, 3), at(j1, t + fan * .6, 7), at(j2, t + fan * .8, 14), at(d + ln * .90, t + fan, 21), at(d + ln * .97, t + fan, 24)], [r, r * .98, r * .97, r * .88, r * .70, r * .18], 7, sk, thick=.94, nail=True)
tube('thumb', [at(16, 22, 4), at(34, 36, 9), at(54, 47, 15), at(72, 53, 21), at(83, 56, 25), at(87, 57, 27)], [13, 12.2, 10.6, 9.8, 7.4, 2], 7, lambda P: (lambda v: {'ha': 1 - sm(20, 40, v), 'tb': sm(20, 40, v)})(((P - W3) @ D) / mm), nail=True, side=(TH * .3 + D * -.6 + PN * .2))

# ================= neck and head =================
HX = 2.5                                                                                     # the drawn face stands this much to one side
nw = table((126, 27), (136, 28), (148, 27), (160, 27.5), (178, 30)); nf = table((126, 8), (138, 14), (148, 21), (160, 25), (178, 30)); nb = table((126, -34), (138, -33), (150, -31), (164, -33), (178, -38))
Part('neck', lambda y, a: (oval(a, nw(y), nf(y), nb(y))[0], y, oval(a, nw(y), nf(y), nb(y))[1]), [126, 134, 142, 150, 158, 168, 178], 14, (300, 90), lambda P, N, a: mix(np.broadcast_to(SKIN * .80, P.shape), look('front', CX + np.clip(P[..., 0], -15, 15), np.clip(156 + (P[..., 1] - 150) * .6, 156, 168)) * .95, (sm(.2, .7, np.cos(a)) * sm(140, 152, P[..., 1]))[..., None]) * (.80 + .20 * sm(138, 158, P[..., 1]))[..., None], lambda P: (lambda k, h: {'neck': k * (1 - h), 'chest': 1 - k, 'head': k * h})(sm(180, 164, P[:, 1]), sm(146, 128, P[:, 1])), lo=(2, 7))
hw = table((40, 5), (46, 20), (56, 30), (68, 34.5), (80, 35.5), (92, 34.5), (102, 34), (112, 33.6), (120, 33), (128, 31.2), (135, 28.2), (141, 23.5), (146, 17), (150, 9), (152.5, 1)); hf = table((40, 14), (46, 32), (56, 44), (68, 50), (80, 52), (90, 52.5), (100, 50), (110, 50.5), (118, 51.5), (126, 52.5), (134, 53), (140, 51.5), (146, 51), (150, 44), (152.5, 26)); hb = table((40, 0), (46, -18), (56, -32), (68, -40), (80, -43), (95, -44), (110, -42), (122, -37), (132, -28), (141, -14), (146, -2), (150, 10), (152.5, 22))
B = lambda x, y, cx, cy, sx, sy: np.exp(-((x - cx) / sx) ** 2 - ((y - cy) / sy) ** 2); two = lambda x, y, cx, cy, sx, sy: B(np.abs(x), y, cx, cy, sx, sy)
def relief(x, y):
    nose = np.interp(y, [90, 95, 101, 108, 113, 117, 120, 123, 126], [0, 2.5, 6, 10.5, 14, 15.2, 11.5, 4, 0]) * np.exp(-np.abs(x / np.interp(y, [92, 104, 116, 124], [4.2, 4.6, 6.4, 6.6])) ** 2.2)
    return nose + 5.0 * two(x, y, 7.6, 118.5, 3.0, 3.6) - 5.6 * two(x, y, 16, 99.5, 9.0, 5.4) + 3.3 * two(x, y, 16.2, 100.6, 6.4, 3.3) + 2.4 * two(x, y, 15, 91, 12, 3.6) + 1.6 * two(x, y, 22, 110, 9, 7) - 1.6 * two(x, y, 14.5, 124, 5, 7) + 2.6 * B(x, y, 0, 129.2, 9.5, 2.2) + 3.0 * B(x, y, 0, 134.2, 8.2, 2.3) - 2.2 * B(x, y, 0, 131.6, 11, 1.0) - 1.6 * B(x, y, 0, 138.6, 9, 2.0) + 3.4 * B(x, y, 0, 145.0, 9, 4.6) - 1.0 * B(x, y, 0, 126, 2.0, 3.0)
def head(y, a): x, z = oval(a, hw(y), hf(y), hb(y), 2.22); f = sm(.05, .45, np.cos(a)); return x + HX * 0, y, z + relief(x, y) * f
def head_paint(P, N, a):
    x, y, z = P[..., 0], P[..., 1], P[..., 2]; f = look('front', CX + HX + x, y); s = look('side', CZ + np.minimum(z, 44), y); b = look('back', CB - x * .9, y); k = sm(25.5, 30.5, np.abs(x) + 14 * sm(.25, -.05, np.cos(a)))[..., None]; g = sm(-.45, -.80, np.cos(a))[..., None]; c = (f * (1 - k) + s * k) * (1 - g) + b * g
    # skin where the drawn ear was, because the ear is a shape of its own
    e = np.exp(-((z - 3) / 13) ** 2 - ((y - 112) / 15) ** 2) * sm(26, 30, np.abs(x)); c = mix(c, look('side', np.full_like(x, CZ + 27), np.clip(y, 100, 124)), np.clip(e * 1.6, 0, 1)[..., None]); d = sm(148, 153, y)[..., None]; c = mix(c, SKIN * .62, d * .7); c = mix(c, SKIN * .72, (sm(128, 142, y) * sm(.45, .05, np.cos(a)))[..., None])
    # his eyes, redrawn large: white, iris, pupil, a light in it, and the line of the lashes
    for q in (-1, 1):
        u, v = (x - q * 16.3) * q, y - 100.4; lid = 2.75 * np.sqrt(np.clip(1 - (np.abs(u + .3) / 7.4) ** 2.1, 0, 1)); lo_ = 2.45 * np.sqrt(np.clip(1 - (np.abs(u - .3) / 7.4) ** 2.2, 0, 1)); ins = sm(-.35, .35, np.minimum(v + lid, lo_ - v)) * (np.abs(u) < 7.4) * (np.cos(a) > .2); r = np.hypot(u + .15 * q, v + .25); w = np.stack([186 - 30 * sm(3, 7, np.abs(u)), 196 - 38 * sm(3, 7, np.abs(u)), 208 - 30 * sm(3, 7, np.abs(u))], -1) * (1 - .30 * sm(-1.0, -3.0, v))[..., None]
        w = mix(w, np.array([22., 38, 66]), sm(3.25, 2.75, r)[..., None]); w = mix(w, np.array([10., 12, 16]), sm(1.55, 1.15, r)[..., None]); w = mix(w, np.array([250., 250, 250]), sm(.95, .55, np.hypot(x - q * 16.3 + 1.0, v + 1.35))[..., None]); c = mix(c, w, ins[..., None]); lash = np.exp(-((v + lid + .15) / .62) ** 2) * (np.abs(u + .3) < 7.7) * (np.cos(a) > .2); c = mix(c, np.array([18., 20, 26]), np.clip(lash * 1.05, 0, 1)[..., None]); low = np.exp(-((v - lo_ - .2) / .45) ** 2) * (np.abs(u) < 7) * .35 * (np.cos(a) > .2); c = mix(c, np.array([48., 62, 100]), low[..., None])
    return c
fa_ = np.sort(np.r_[np.linspace(-1.05, 1.05, 19), np.linspace(1.05, np.pi, 7)[1:], -np.linspace(1.05, np.pi, 7)[1:]])
Part('head', head, [42, 50, 62, 76, 86, 90, 94, 97.5, 100.5, 103.5, 107, 111, 114.5, 117.5, 120.5, 124, 127.5, 129.5, 131.6, 134, 137.5, 141.5, 146, 150, 152.4], len(fa_) - 1, (640, 560), head_paint, lambda P: (lambda k: {'head': k, 'neck': 1 - k})(sm(158, 146, P[:, 1]) * .0 + 1), lo=(7, 10), angles=fa_)
def ear(v, a):                                                                               # a shallow shell with a rim, leaning back
    r = np.sin(np.clip(v, 0, 1) * np.pi / 2); u, w = np.sin(a) * r * 7.6 * (1 - .18 * np.cos(a)), -np.cos(a) * r * 13.6; rim = 3.4 * np.exp(-((v - .80) / .16) ** 2) - 1.4 * np.exp(-((v - .35) / .3) ** 2); out = np.where(v < 1, rim, 0) - 5.5 * sm(.9, 1.35, v); k = np.where(v > 1, 1 - (v - 1) * .5, 1); return 37.5 + out - u * k * .16, 112 + w * k, 2.5 + u * k - w * .10
Part('ear', ear, [0, .3, .55, .74, .88, 1.0, 1.35], 12, (130, 60), lambda P, N, a: look('side', CZ + 2.5 + (P[..., 2] - 2.5), P[..., 1]), lambda P: {'head': np.ones(len(P))}, True, lo=(2, 5))

# ================= hair: one mass with a real hairline, and loose locks over it =================
qw = table((34.5, 1), (37, 14), (41, 24), (48, 34), (56, 42), (66, 47.5), (78, 49), (88, 46.5), (98, 42), (110, 38.5), (122, 38), (134, 35), (150, 30)); qf = table((34.5, 12), (37, 30), (41, 43), (48, 56), (56, 64), (64, 67.5), (72, 66), (82, 60), (100, 54), (150, 40)); qb = table((34.5, 10), (37, -4), (41, -14), (48, -24), (56, -35), (66, -45), (78, -50), (92, -52), (104, -51.5), (116, -47), (128, -42), (140, -34), (150, -29))
edge_ = Smooth(np.radians([0, 14, 30, 44, 56, 68, 80, 92, 104, 118, 135, 160, 180]), [71, 73, 72, 77, 88, 104, 108, 97, 101, 124, 138, 145, 147])
def low(a): q = np.abs(np.arctan2(np.sin(a), np.cos(a))); return edge_(q) + np.where(q < .9, 3.2 * np.sin(a * 7 + .6), 1.5 * np.sin(a * 9))
def curl(x, y, z): return np.sin(x * .17 + 1.3 * np.sin(y * .11) + z * .05) * np.sin(y * .19 + 1.5 * np.sin(z * .12 + x * .06)) + .55 * np.sin(z * .23 + 1.2 * np.sin(x * .15 + y * .1)) * np.sin(x * .29 + y * .13)
def hair(t, a):
    y = 34.5 + (low(a) - 34.5) * (1 - np.cos(np.minimum(t, 1) * np.pi / 2)) ** .92; x, z = oval(a, qw(y), qf(y), qb(y), 2.08); k = curl(x, y, z) * 2.7 * sm(0, .25, t) * sm(1.02, .8, t); s = 1 + k / 48; tuck = np.where(t > 1, .86, 1.) * (1 - .05 * sm(.86, 1, t)); return x * s * tuck, y + np.where(t > 1, 2, 0) - k * .25, 6 + (z - 6) * s * tuck
def hair_paint(P, N, a):
    x, y, z = P[..., 0], P[..., 1], P[..., 2]; c, s = np.cos(a), np.abs(np.sin(a)); yh = np.where(c > 0, np.minimum(y, 66 + 26 * sm(.2, .75, s)), np.minimum(y, 136)); f = look('front', CX + HX + np.clip(x * .92, -44, 44), np.clip(yh, 40, 92)); b = look('back', CB - np.clip(x * .92, -42, 42), np.clip(y, 40, 138)); d = look('side', CZ + np.clip(z * .92, -44, 52), np.clip(np.where(z > 30, np.minimum(y, 74), np.minimum(y, 98)), 44, 98)); q = sm(.62, .90, s)[..., None]; o = np.where((c > 0)[..., None], f, b) * (1 - q) + d * q
    l = o @ np.array([.11, .59, .30]); o = np.where(((l > 92) | (o[..., 2] - o[..., 0] > 34))[..., None], np.array([38., 36, 44]), o); return o * (.80 + .20 * curl(x, y, z))[..., None]
Part('hair', hair, [0, .10, .22, .34, .46, .57, .67, .76, .84, .91, .965, 1.0, 1.1], 30, (520, 330), hair_paint, lambda P: {'head': np.ones(len(P))}, lo=(5, 12))
locks = []
for i in range(104):
    u = (i + .5) / 104; a = i * 2.39996; t = .26 + .74 * np.sqrt(u) if i % 3 else .93 + .06 * rng.random(); p, q, r_ = [np.array(hair(np.array([[min(t, .985)]]), np.array([[a + o]]))).ravel() for o in (0, .02, 0)]; n = p - np.array([0, 84, 4.]); n[1] *= .55; n /= np.linalg.norm(n); g = np.cross(n, rng.normal(size=3)); g[1] = abs(g[1]) * .8 + .35; g -= n * (g @ n); g /= np.linalg.norm(g); s = np.cross(n, g); ln = 8 + 5 * rng.random(); R = 4 + 2.4 * rng.random(); pts = []
    for j in range(5): h = j / 4; w = h * 3.0; go = g * (ln * (h - .4)) + s * R * (np.cos(w) - .4) * (1 if i % 2 else -1); pts.append(p + go + n * (2.2 * np.sin(np.pi * h) - .4 - (go @ go) / 86))
    locks.append((np.array(pts), 2.1 + .9 * rng.random(), n))
def lock_shape(P, r, n):
    L = np.linspace(0, 1, len(P)); g = [Smooth(L, P[:, k]) for k in range(3)]
    def shape(v, a): c = np.stack([f(v) for f in g], -1); t = np.stack([f.derivative()(v) for f in g], -1); t /= np.linalg.norm(t, axis=-1, keepdims=True); u = np.cross(t, n); u /= np.linalg.norm(u, axis=-1, keepdims=True); m = np.cross(u, t); k = r * np.sin(np.pi * (.10 + .84 * v)) ** .7; return tuple(np.moveaxis(c + u * (np.sin(a) * k * 1.25)[..., None] + m * (np.cos(a) * k * .8)[..., None], -1, 0))
    return shape
for i, (P, r, n) in enumerate(locks): Part('lock', lock_shape(P, r, n), np.linspace(0, 1, 5), 4, None, None, lambda P: {'head': np.ones(len(P))}, lo=(0, 0))

# ================= satchel: a soft box hanging at his left hip, turned out a little behind him =================
BC, BA = np.array([84., 372, -52.]), np.radians(38); BX, BZ = np.array([np.cos(BA), 0, np.sin(BA)]), np.array([np.sin(BA), 0, -np.cos(BA)])        # along its width, and out of its front
def bag(v, a):
    y = np.clip(v, 0, 116); w = np.where((v < -1.5) | (v > 117.5), .02, 1) * 40 * (1 - .06 * np.sin(y / 116 * np.pi)) * np.where(v < 0, .55, 1) * np.where(v > 116, .6, 1); d = np.where((v < -1.5) | (v > 117.5), .02, 1) * (15 + 5 * sm(10, 80, y)) * np.where(v < 0, .4, 1) * np.where(v > 116, .5, 1); s, c = np.sin(a), np.cos(a); k = (np.abs(s) ** 3.6 + np.abs(c) ** 3.6) ** (-1 / 3.6); flap = np.where((c > .3) & (y < 62), 2.4, 0) * sm(66, 60, y); o = BC + BX * (w * s * k)[..., None] + BZ * ((d * c * k) + flap)[..., None]; return o[..., 0], BC[1] + y, o[..., 2]
def bag_paint(P, N, a):
    v = P - BC; u, h, d = v @ BX, P[..., 1], v @ BZ; f = look('back', 999 - u * 1.02, np.clip(h, 374, 484)); s = look('front', CX + 98 + np.clip(d, -14, 16) * .9, np.clip(h, 378, 482)); k = sm(.55, .25, np.cos(a))[..., None]; b = look('back', 999 - u, np.clip(h, 440, 480)) * .72; q = sm(-.2, -.6, np.cos(a))[..., None]; return (f * (1 - k) + s * k) * (1 - q) + b * q
Part('bag', bag, [-2, -1, 0, 14, 34, 54, 61, 64, 80, 98, 110, 116, 117, 118], 18, (330, 230), bag_paint, lambda P: {'bag': np.ones(len(P))}, lo=(4, 8))
def strap(v, a):                                                                             # the last hand's width of strap, from the shirt to the bag
    A, Bp, C = np.array([70., 352, 6]), np.array([82., 372, -22]), np.array([88., 384, -44]); t = v[..., None]; c = A * (1 - t) ** 2 + Bp * 2 * t * (1 - t) + C * t * t; s, k = np.sin(a), np.cos(a); return tuple(np.moveaxis(c + np.array([.25, .60, .76]) * (s * 6.4)[..., None] * np.array([1, 1, 1]) + np.array([.97, -.15, -.1]) * (k * 2.0)[..., None], -1, 0))
Part('strap', strap, [0, .3, .6, 1], 6, (60, 60), lambda P, N, a: np.full(P.shape, 1.) * look('front', np.array([[CX + 30.]]), np.array([[318.]]))[0, 0] * (.8 + .2 * np.cos(a))[..., None], lambda P: (lambda k: {'bag': k, 'hips': 1 - k})(sm(350, 384, P[:, 1])), lo=(2, 4))

# ---------- joints ----------
J = dict(hips=(0, .940, 0), spine=(0, 1.045, .004), chest=(0, 1.215, 0), neck=(0, 1.470, -.014), head=(0, 1.552, -.004), clL=(.030, 1.415, .004), bag=(.190, 1.036, -.060), thL=(.094, .888, .002), shL=(.122, .478, -.014), ftL=(.152, .116, -.038), toL=(.172, .034, .082))
px = lambda p: (p[0] * S0, (FLOOR - p[1]) * S0, p[2] * S0); J.update(uaL=px((79, 206, -3)), faL=px((125.5, 338, -2)), haL=px(W3 - D * 2 * mm), fiL=px(at(86, 1, 2)), fjL=px(at(122, 1, 7)), tbL=px(at(28, 33, 8)))
PAR = dict(spine='hips', chest='spine', neck='chest', head='neck', cl='chest', ua='cl', fa='ua', ha='fa', fi='ha', fj='fi', tb='ha', th='hips', sh='th', ft='sh', to='ft', bag='hips'); NAMES = ['hips', 'spine', 'chest', 'neck', 'head'] + [b + s for s in 'LR' for b in ('cl', 'ua', 'fa', 'ha', 'fi')] + [b + s for s in 'LR' for b in ('th', 'sh', 'ft', 'to')] + ['bag'] + [b + s for s in 'LR' for b in ('fj', 'tb')]; IX = {n: i for i, n in enumerate(NAMES)}
pos = {n: np.array(J[n] if n in J else J[n[:-1] + 'L']) * ((1, 1, 1) if n in J else (-1, 1, 1)) for n in NAMES}

# ---------- one picture: every part gets a rectangle ----------
AW = 1536; shelf = []; x = y = h = 0; todo = sorted([p for p in parts if p.size], key=lambda p: -p.size[1]); 
for p in todo:
    w_, h_ = p.size
    if x + w_ + 8 > AW: x, y, h = 0, y + h + 8, 0
    p.at = (x + 4, y + 4); x += w_ + 8; h = max(h, h_)
AH = int(np.ceil((y + h + 8) / 64) * 64); tex = np.zeros((AH, AW, 3), np.float32)
def normals(P): du = np.gradient(P, axis=0); dv = np.gradient(P, axis=1); n = np.cross(dv, du); return n / (np.linalg.norm(n, axis=-1, keepdims=True) + 1e-9)
for p in todo:
    w_, h_ = p.size; v = np.interp(np.linspace(0, len(p.rows) - 1, h_ + 8), np.arange(len(p.rows)), p.rows); base = p.angles if p.angles is not None else around(p.cols); a = np.interp(np.linspace(0, len(base) - 1, w_ + 8), np.arange(len(base)), base); G = p.grid(v, a); A = np.broadcast_to(a, G.shape[:2]); c = p.paint(G, normals(G), A); x, y = p.at; tex[max(y - 4, 0):y + h_ + 4, max(x - 4, 0):x + w_ + 4] = np.broadcast_to(c, G.shape)[(0 if y >= 4 else 4 - y):, (0 if x >= 4 else 4 - x):]
hairp = next(p for p in parts if p.name == 'hair')
cv2.imwrite(OUT + 'vinay.webp', np.clip(tex, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 88])

# ---------- meshes: the full one, and a plain one that casts his shadow ----------
def mesh(lo):
    Ps, Ns, Us, Bs, Ts = [], [], [], [], []; n = 0
    for p in parts:
        base = p.angles if p.angles is not None else around(p.cols)
        if lo:
            if not p.lo[0]: continue
            v = np.interp(np.linspace(0, len(p.rows) - 1, p.lo[0] + 1), np.arange(len(p.rows)), p.rows); a = np.interp(np.linspace(0, len(base) - 1, p.lo[1] + 1), np.arange(len(base)), base); rv, ra = np.linspace(0, 1, len(v)), np.linspace(0, 1, len(a))
        else: v, a = p.rows, base; rv, ra = np.linspace(0, 1, len(v)), np.linspace(0, 1, len(a))
        G = p.grid(v, a); e = 1e-3; fine = lambda V, A: np.dstack(p.shape(V, A)); V, A = np.meshgrid(v, a, indexing='ij'); dv = np.maximum((v[-1] - v[0]) * .004, 1e-4); N = np.cross(fine(V, A + .02) - fine(V, A - .02), fine(np.minimum(V + dv, v[-1]), A) - fine(np.maximum(V - dv, v[0]), A)); N /= np.linalg.norm(N, axis=-1, keepdims=True) + 1e-9
        mid = G.mean((0, 1)); flip = np.sign(np.sum(N * (G - G.mean(1, keepdims=True)))) or 1; N = N * flip; bad = np.linalg.norm(N, axis=-1) < .5; N[bad] = (0, -1, 0)
        r, c = len(v), len(a); q = np.arange(r * c).reshape(r, c); T = np.concatenate([np.stack([q[:-1, :-1], q[1:, :-1], q[:-1, 1:]], -1).reshape(-1, 3), np.stack([q[:-1, 1:], q[1:, :-1], q[1:, 1:]], -1).reshape(-1, 3)]); g = G.reshape(-1, 3); ar = np.linalg.norm(np.cross(g[T[:, 1]] - g[T[:, 0]], g[T[:, 2]] - g[T[:, 0]]), axis=1); T = T[ar > 1e-6]; f = np.sum(np.cross(g[T[:, 1]] - g[T[:, 0]], g[T[:, 2]] - g[T[:, 0]]) * N.reshape(-1, 3)[T].mean(1)); T = T if f > 0 else T[:, ::-1]
        if p.size: x, y = p.at; w_, h_ = p.size; U = np.dstack(np.broadcast_arrays((x + ra[None] * (w_ - 1) + .5) / AW, (y + rv[:, None] * (h_ - 1) + .5) / AH))
        else: x, y = hairp.at; w_, h_ = hairp.size; o = rng.random() * .8; U = np.dstack(np.broadcast_arrays((x + (o + .10 * rv[:, None]) * w_) / AW, (y + (.35 + .08 * np.abs(ra[None] - .5) + .25 * ((o * 7) % 1)) * h_) / AH))
        W = p.skin(g)
        for side in ('LR' if p.mirror else 'L'):
            k = np.array([-1 if side == 'R' else 1, 1, 1]); w = np.zeros((len(g), len(NAMES)))
            for b, val in W.items(): w[:, IX[b if b in IX else b + side]] += val
            Ps.append(g * k); Ns.append(N.reshape(-1, 3) * k); Us.append(U.reshape(-1, 2)); Bs.append(w); Ts.append((T if side == 'L' else T[:, ::-1]) + n); n += len(g)
    P, N, U, Wt, T = [np.concatenate(q) for q in (Ps, Ns, Us, Bs, Ts)]; P = np.c_[P[:, 0], FLOOR - P[:, 1], P[:, 2]] * S0; N = N * (1, -1, 1)
    s = np.sum(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]) * N[T].mean(1)); T = T[:, ::-1] if s < 0 else T
    o = np.argsort(-Wt, 1)[:, :4]; w4 = np.take_along_axis(Wt, o, 1); w4 /= w4.sum(1, keepdims=True); b8 = np.floor(w4 * 255).astype(int); b8[:, 0] += 255 - b8.sum(1)
    print('low' if lo else 'full', len(P), 'points', len(T), 'triangles', 'box', P.min(0).round(3), P.max(0).round(3))
    return dict(n=len(P), t=len(T), data=base64.b64encode(b''.join(a.tobytes() for a in (np.round(P * 16000).astype('<i2'), T.astype('<u2'), o.astype('u1'), b8.astype('u1'), np.round(N * 127).astype('i1'), np.round(U * 65535).astype('<u2')))).decode())
bones = [[n, None if n == 'hips' else PAR[n] if n in PAR else PAR[n[:-1]] + (n[-1] if PAR[n[:-1]] + n[-1] in IX else '')] + [round(float(q), 4) for q in pos[n]] for n in NAMES]
json.dump(dict(bones=bones, full=mesh(False), low=mesh(True)), open(OUT + 'vinay.json', 'w'), separators=(',', ':')); print('picture', AW, AH, os.path.getsize(OUT + 'vinay.webp') // 1024, 'KB, shape', os.path.getsize(OUT + 'vinay.json') // 1024, 'KB')
