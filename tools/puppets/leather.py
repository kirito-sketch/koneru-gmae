"""Helpers for cutting a painted puppet into pieces: masks from smooth outlines, painted overlap, ink edges."""
import cv2, numpy as np, os
from scipy import ndimage as ni
HERE = os.path.dirname(os.path.abspath(__file__)); SHEET = HERE + '/../../docs/koneru/reference/puppets/nerali-boy-king-aadhirai-elder-king.png'
im = cv2.imread(SHEET)[..., :3].astype(np.float32); H, W = im.shape[:2]; INK = np.array([10, 18, 34], np.float32)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); SS = 4

def curve(pts, closed=True, n=10):
    """Catmull-Rom through the points. A point written as (x, y, 1) is a sharp corner."""
    P = [np.array(p[:2], float) for p in pts]; corner = [len(p) > 2 for p in pts]; N = len(P); out = []
    for i in range(N if closed else N - 1):
        a, b, c, d = (P[(i - 1) % N] if closed or i else P[0]), P[i], P[(i + 1) % N], (P[(i + 2) % N] if closed or i < N - 2 else P[-1])
        m1, m2 = (c - a) / 2, (d - b) / 2
        if corner[i]: m1 = c - b
        if corner[(i + 1) % N]: m2 = c - b
        L = np.linalg.norm(c - b); m1 *= min(1, L / (np.linalg.norm(m1) + 1e-6) * 1.0); m2 *= min(1, L / (np.linalg.norm(m2) + 1e-6) * 1.0)
        for t in np.linspace(0, 1, n, endpoint=False): out.append((2 * t**3 - 3 * t**2 + 1) * b + (t**3 - 2 * t**2 + t) * m1 + (-2 * t**3 + 3 * t**2) * c + (t**3 - t**2) * m2)
    if not closed: out.append(P[-1])
    return np.array(out)
def area(pts, smooth=True):
    q = curve(pts) if smooth else np.array([p[:2] for p in pts], float); m = np.zeros((H * SS // 2, W * SS // 2), np.uint8); cv2.fillPoly(m, [np.round(q * SS / 2 * 16).astype(np.int32)], 255, cv2.LINE_AA, 4); return cv2.resize(m, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
def disc(x, y, r): return np.clip(r + .5 - np.hypot(xx - x, yy - y), 0, 1)
def capsule(a, b, ra, rb):
    a, b = np.array(a, float), np.array(b, float); d = b - a; L2 = d @ d; t = np.clip(((xx - a[0]) * d[0] + (yy - a[1]) * d[1]) / L2, 0, 1); return np.clip(ra + (rb - ra) * t + .5 - np.hypot(xx - a[0] - t * d[0], yy - a[1] - t * d[1]), 0, 1)

# everything joined to the paper outside the ink lines is not puppet
def figure(seeds):
    g = cv2.GaussianBlur(im, (0, 0), .8); lab = cv2.cvtColor(np.clip(g, 0, 255).astype(np.uint8), cv2.COLOR_BGR2LAB).astype(np.float32); paper = cv2.cvtColor(cv2.GaussianBlur(cv2.medianBlur(im.astype(np.uint8), 5), (0, 0), 3), cv2.COLOR_BGR2LAB).astype(np.float32)
    like = (lab[..., 0] > 205) & (np.abs(lab[..., 1] - 130) < 13) & (np.abs(lab[..., 2] - 147) < 20); l, n = ni.label(like); out = np.zeros((H, W), bool)
    for x, y in seeds:
        k = l[y, x]
        if k: out |= l == k
    out = ni.binary_dilation(out, iterations=1); a = 1 - cv2.GaussianBlur(out.astype(np.float32), (0, 0), .7); return np.clip((a - .25) / .6, 0, 1)

def texture(box, seed=3):
    """An endless patch of the painted hide inside box, for painting what other pieces used to cover."""
    x0, y0, x1, y1 = box; t = im[y0:y1, x0:x1]; t = np.concatenate([t, t[::-1]], 0); t = np.concatenate([t, t[:, ::-1]], 1); return t[(yy.astype(int) - y0) % t.shape[0], (xx.astype(int) - x0) % t.shape[1]]
class Piece:
    """rgb (premultiplied later) and alpha in sheet coordinates, with the pin it turns on."""
    def __init__(self, name, pin): self.name, self.pin, self.c, self.a = name, pin, np.zeros((H, W, 3), np.float32), np.zeros((H, W), np.float32)
    def paint(self, colour, m):
        c = np.broadcast_to(np.asarray(colour, np.float32), (H, W, 3)); m3 = m[..., None]; na = m + self.a * (1 - m); self.c = np.where(na[..., None] > 1e-4, (c * m3 + self.c * self.a[..., None] * (1 - m3)) / np.maximum(na[..., None], 1e-4), self.c); self.a = na; return self
    def cut(self, m): self.a = self.a * (1 - m); return self
    def keep(self, m): self.a = self.a * m; return self
    def line(self, pts, w=3.0, colour=INK, closed=False, smooth=True, alpha=1.0):
        q = curve(pts, closed) if smooth else np.array([p[:2] for p in pts], float); m = np.zeros((H * 2, W * 2), np.uint8); cv2.polylines(m, [np.round(q * 2 * 16).astype(np.int32)], closed, 255, max(1, int(round(w * 2))), cv2.LINE_AA, 4); m = cv2.resize(m, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255; inside = np.minimum(m * alpha, 1); return self.paint(colour, inside)
    def dots(self, pts, r=2.6, colour=(222, 244, 252)):
        for x, y in pts: self.paint(colour, np.clip(r + .5 - np.hypot((xx - x), (yy - y) * 1.08), 0, 1) * (self.a > .5))
        return self
    def edge(self, w=3.0, strength=.94):
        """The dark cut edge every leather piece has. Where the painting already has one, this changes nothing."""
        d = ni.distance_transform_edt(self.a > .5); m = np.clip((w - d) / 1.3 + .3, 0, 1) * (self.a > .02) * strength; dark = np.clip((self.c.mean(2) - 30) / 60, 0, 1); m = m * dark; self.c = self.c * (1 - m[..., None]) + INK * m[..., None]; return self
    def pinhead(self, x, y, r=6.2):
        self.paint(INK, disc(x, y, r + 1.8)); g = np.clip(1 - np.hypot(xx - x + r * .28, yy - y + r * .3) / (r * 1.5), 0, 1)[..., None]; self.paint(np.array([52, 86, 120], np.float32) * (1 - g) + np.array([196, 226, 240], np.float32) * g, disc(x, y, r)); return self
    def box(self, pad=2):
        q = np.argwhere(self.a > .02); y0, x0 = q.min(0) - pad; y1, x1 = q.max(0) + pad + 1; return max(0, x0), max(0, y0), min(W, x1), min(H, y1)
def shade(c, k): return np.asarray(c, np.float32) * np.asarray(k, np.float32)
def erase(m, r=7):
    """The painting with something removed and closed over from its surroundings."""
    mk = (ni.binary_dilation(m > .1, iterations=1) * 255).astype(np.uint8); return cv2.inpaint(np.clip(im, 0, 255).astype(np.uint8), mk, r, cv2.INPAINT_TELEA).astype(np.float32)
def pack(pieces, width=1400, gap=3):
    """Shelf-pack the pieces. Returns the atlas (BGRA) and {name: [u, v, w, h, pinx, piny]}."""
    items = [(p, p.box()) for p in pieces]; items.sort(key=lambda q: -(q[1][3] - q[1][1])); x = y = gap; row = 0; at = {}
    for p, (x0, y0, x1, y1) in items:
        w, h = x1 - x0, y1 - y0
        if x + w + gap > width: x, y, row = gap, y + row + gap, 0
        at[p.name] = (x, y, x0, y0, w, h, p); x += w + gap; row = max(row, h)
    A = np.zeros((y + row + gap, width, 4), np.float32); out = {}
    for n, (u, v, x0, y0, w, h, p) in at.items(): A[v:v + h, u:u + w, :3] = p.c[y0:y0 + h, x0:x0 + w]; A[v:v + h, u:u + w, 3] = p.a[y0:y0 + h, x0:x0 + w] * 255; out[n] = [int(u), int(v), int(w), int(h), round(float(p.pin[0] - x0), 1), round(float(p.pin[1] - y0), 1)]
    return np.clip(A, 0, 255).astype(np.uint8), out
