"""Vinay's skeleton and skin weights. Reads the sculpted shape in src/hero-mesh.js and writes bones and weights back into it.
Run after build.py, or alone after changing a joint:  python3 rig.py        (build.py runs it at the end)"""
import base64, json, os, re, numpy as np
from scipy.sparse import coo_matrix
F = os.path.dirname(os.path.abspath(__file__)) + '/../../src/hero-mesh.js'; d = json.loads(re.search(r'export default (\{.*\});', open(F).read(), re.S).group(1))
P = np.frombuffer(base64.b64decode(d['pos']), '<i2').reshape(-1, 3) / 16000; T = np.frombuffer(base64.b64decode(d['idx']), '<u2').reshape(-1, 3).astype(int); X, Y, Z = P.T; ax = np.abs(X)
# joints in metres, left side. Each sits where the real joint would be inside the painted body, not on its surface
J = dict(hips=(0, .940, 0), spine=(0, 1.045, .004), chest=(0, 1.215, 0), neck=(0, 1.470, -.014), head=(0, 1.552, -.004), clL=(.030, 1.415, .004), uaL=(.182, 1.402, -.002), faL=(.284, 1.112, -.006), haL=(.342, .880, .002), fiL=(.368, .806, .012),
    thL=(.094, .888, .002), shL=(.122, .478, -.014), ftL=(.152, .116, -.038), toL=(.172, .034, .082), bag=(.158, 1.0376, -.009))
UP = dict(spine='hips', chest='spine', neck='chest', head='neck', cl='chest', ua='cl', fa='ua', ha='fa', fi='ha', th='hips', sh='th', ft='sh', to='ft', bag='hips')
S = lambda a, b, t: (lambda q: q * q * (3 - 2 * q))(np.clip((t - a) / (b - a), 0, 1))
names = ['hips', 'spine', 'chest', 'neck', 'head'] + [b + s for s in 'LR' for b in ('cl', 'ua', 'fa', 'ha', 'fi')] + [b + s for s in 'LR' for b in ('th', 'sh', 'ft', 'to')] + ['bag']; I = names.index
pos = {n: (np.array(J[n]) if n in J else np.array(J[n[:-1] + 'L']) * (-1, 1, 1)) for n in names}; W = np.zeros((len(P), len(names))); armL = np.zeros(len(P))

# which part of the body a point belongs to: arm, body or bag (the same lines the sculptor used, in metres)
s0 = d['s']; py = 812 - Y / s0; px = ax / s0; line = np.interp(py, [150, 180, 230, 300, 340, 400, 480], [98, 86, 78, 76, 95, 124, 132])
bag = S(58, 74, X / s0) * S(352, 384, py) * (1 - S(448, 474, py)) * (X / s0 > np.interp(py, [345, 470], [60, 76]))
for s, k in (('L', 1), ('R', -1)):
    sh, el, wr, fi = [pos[b + s] for b in ('ua', 'fa', 'ha', 'fi')]; side = (X * k > 0); a = side * S(-9, 9, px - line) * (py < 490) * S(156, 178, py + np.clip(px - 85, 0, 30) * .6)
    if s == 'L':                                          # below the elbow the satchel lies against the arm: only what is close to the bones of the arm belongs to it
        seg = lambda p, q: np.linalg.norm(P - p - np.clip((P - p) @ (q - p) / ((q - p) @ (q - p)), 0, 1)[:, None] * (q - p), axis=1); tip = fi + (fi - wr) * .9; near = np.minimum(seg(el, wr), seg(wr, tip)); a = a * (1 - S(.062, .080, near) * (1 - S(1.10, 1.17, Y)))
    armL = np.maximum(armL, a) if s == 'L' else armL
    u1, u2 = el - sh, wr - el; L1, L2 = np.linalg.norm(u1), np.linalg.norm(u2); t1 = (P - sh) @ u1 / L1; t2 = (P - el) @ u2 / L2; t3 = (P - wr) @ ((fi - wr) / np.linalg.norm(fi - wr))
    fa = S(-.034, .034, t2); ha = S(-.022, .022, t3); f = S(.052, .088, t3) * (Z < .075)          # elbow, wrist, knuckles
    arm = a * S(-.055, .050, t1); W[:, I('ua' + s)] += arm * (1 - fa); W[:, I('fa' + s)] += arm * fa * (1 - ha); W[:, I('ha' + s)] += arm * fa * ha * (1 - f); W[:, I('fi' + s)] += arm * fa * ha * f
    cap = side * np.clip(S(.045, .150, ax) * S(1.285, 1.375, Y) * (1 - S(1.455, 1.50, Y)), 0, 1); W[:, I('cl' + s)] += (1 - arm) * cap * .85
rest = np.clip(1 - W.sum(1), 0, 1); hd = S(1.525, 1.572, Y); nk = S(1.452, 1.492, Y) * (1 - hd); ch = S(1.105, 1.265, Y) * (1 - nk - hd); lo = 1 - hd - nk - ch; hp = lo * (1 - S(.955, 1.085, Y)); sp = lo - hp
leg = 1 - S(.785, .945, Y + .03 * S(.0, .10, -Z)); half = np.where(Y > .80, S(-.030, .030, X), (X > 0).astype(float))
for n, w in (('head', hd), ('neck', nk), ('chest', ch), ('spine', sp), ('hips', hp * (1 - leg))): W[:, I(n)] += rest * w
for s, h in (('L', half), ('R', 1 - half)):
    kn, an, ball = [pos[b + s] for b in ('sh', 'ft', 'to')]; q = rest * hp * leg * h; k = 1 - S(kn[1] - .058, kn[1] + .050, Y); f = 1 - S(.108, .172, Y); t = S(ball[2] - .022, ball[2] + .026, Z) * f
    W[:, I('th' + s)] += q * (1 - k); W[:, I('sh' + s)] += q * k * (1 - f); W[:, I('ft' + s)] += q * k * f * (1 - t); W[:, I('to' + s)] += q * k * f * t
W /= W.sum(1, keepdims=True)
# let each weight spread a little along the surface, so cloth folds over a joint instead of creasing on one ring of points
E = np.r_[T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]; E = np.r_[E, E[:, ::-1]]; A = coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), shape=(len(P),) * 2).tocsr(); A.data[:] = 1; D = np.asarray(A.sum(1)).ravel()
stiff = np.clip(S(.0, .16, Y) + (Z < .02), .35, 1)[:, None]
for _ in range(4): W = W + .45 * stiff * (A @ W / D[:, None] - W)
bag *= 1 - armL                                            # the hand hangs beside the satchel, it is not part of it
W *= (1 - bag)[:, None]; W[:, I('bag')] += bag; W /= W.sum(1, keepdims=True)
o = np.argsort(-W, 1)[:, :4]; w4 = np.take_along_axis(W, o, 1); w4 /= w4.sum(1, keepdims=True); b8 = np.floor(w4 * 255).astype(int); b8[:, 0] += 255 - b8.sum(1)   # weights add up to exactly one
b64 = lambda a: base64.b64encode(a.tobytes()).decode(); d['si'] = b64(o.astype('u1')); d['sw'] = b64(b8.astype('u1'))
d['bones'] = [dict(n=n, p=(UP[n] if n in UP else (UP[n[:-1]] + (n[-1] if UP[n[:-1]] in ('cl', 'ua', 'fa', 'ha', 'th', 'sh', 'ft') else ''))) if n != 'hips' else None, x=round(float(pos[n][0]), 4), y=round(float(pos[n][1]), 4), z=round(float(pos[n][2]), 4)) for n in names]
open(F, 'w').write('// Generated by tools/art: build.py sculpts the shape from the turnaround sheet, rig.py adds skeleton and weights.\nexport default ' + json.dumps(d) + ';\n'); print(len(names), 'bones,', len(P), 'points,', len(T), 'triangles'); print([(b['n'], b['p']) for b in d['bones']])
