"""Paints the village materials and cuts the dialogue portraits. No outside art: only this script and the project's own portrait sheet.
    python3 paint.py          (needs numpy, opencv, pycairo or cairocffi)"""
import numpy as np, cv2, math, os
try: import cairo
except ImportError: import cairocffi as cairo
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/village/'); R = np.random.default_rng(7)
def noise(n, base, oct=4, fall=.55, seed=0):                    # repeats at the edges
    r = np.random.default_rng(seed); out = np.zeros((n, n), np.float32); a, t = 1., 0.
    for o in range(oct):
        k = base << o; g = r.random((k, k), dtype=np.float32); g = np.pad(g, 2, mode='wrap'); s = n // k if n % k == 0 else None
        big = cv2.resize(g, None, fx=n / k, fy=n / k, interpolation=cv2.INTER_CUBIC); p = int(2 * n / k); out += a * big[p:p + n, p:p + n]; t += a; a *= fall
    out /= t; return (out - out.min()) / (out.max() - out.min())
def normal(h, k): return np.dstack([np.roll(h, 1, 1) - np.roll(h, -1, 1), np.roll(h, 1, 0) - np.roll(h, -1, 0)]) * k
def save(n, rgb, q=86, a=None): im = np.clip(rgb[..., ::-1], 0, 255).astype(np.uint8); im = im if a is None else np.dstack([im, np.clip(a, 0, 255).astype(np.uint8)]); cv2.imwrite(OUT + n, im, [cv2.IMWRITE_WEBP_QUALITY, q]); print(n, os.path.getsize(OUT + n) // 1024, 'KB')
def lerp(a, b, t): return a + (b - a) * t

# ---------- clay roof tiles: 8 columns and 6 courses to a square. Colour, and a height picture packed beside it ----------
def tiles():
    n = 1024; y, x = np.mgrid[0:n, 0:n].astype(np.float32); cols, rows = 8, 6; cw, rh = n / cols, n / rows; wob = (noise(n, 4, 3, seed=1) - .5) * 7
    u = ((x + wob) / cw) % 1; ci = ((x + wob) // cw) % cols; r2 = np.random.default_rng(3); off = r2.random(cols) * .10; v = (y / rh + off[ci.astype(int)]) % 1; ri = np.floor(y / rh + off[ci.astype(int)]) % rows
    barrel = np.sqrt(np.clip(1 - ((u - .5) / .36) ** 2, 0, 1)); pan = np.where(np.abs(u - .5) > .36, .0, barrel); lip = np.clip((v - .90) / .06, 0, 1); h = pan * .8 + (v * .28) * (pan > 0) - np.where(v < .05, .25, 0)
    tone = r2.random((rows, cols))[ri.astype(int), ci.astype(int)]; age = noise(n, 6, 5, seed=4); fine = noise(n, 48, 3, seed=5)
    base = np.array([[186, 84, 46], [206, 108, 60], [160, 66, 38], [218, 132, 84], [142, 62, 42]], np.float32); idx = (tone * 4.999).astype(int); c = base[idx]; c = lerp(c, np.array([196, 98, 58], np.float32), .35)
    c = c * (.74 + .42 * pan[..., None]) * (.90 + .22 * fine[..., None]); c = lerp(c, np.array([96, 62, 50], np.float32), (np.clip((age - .56) * 3.2, 0, 1) * .55)[..., None]); c = lerp(c, np.array([226, 172, 128], np.float32), (np.clip((fine - .74) * 4, 0, 1) * .35 * pan)[..., None])
    c *= (1 - .55 * np.exp(-(v / .05) ** 2))[..., None]; c *= (1 - .55 * np.clip(1 - np.abs(np.abs(u - .5) - .43) / .07, 0, 1))[..., None]; c = lerp(c, np.array([238, 168, 112], np.float32), (.5 * np.exp(-((v - .93) / .035) ** 2) * pan)[..., None]); save('tile.webp', cv2.GaussianBlur(c, (0, 0), .8), 80)
    d = normal(cv2.GaussianBlur(h.astype(np.float32), (0, 0), 2.2), 9); save('tile_n.webp', np.dstack([128 + d[..., 0] * 90, 128 + d[..., 1] * 90, 60 + h * 130]), 80)

# ---------- limewash: hairline cracks, damp at the foot is added by the shader ----------
def plaster():
    n = 1024; a, b, f = noise(n, 3, 5, seed=11), noise(n, 9, 5, seed=12), noise(n, 64, 3, seed=13); strokes = np.zeros((n, n), np.float32); r = np.random.default_rng(14)
    for i in range(1500):
        x, y = r.integers(0, n, 2); L = r.integers(40, 150); an = r.normal(0, .5); w = int(r.integers(5, 16)); t = float(r.normal(0, 1)); dx, dy = int(math.cos(an) * L), int(math.sin(an) * L)
        for ox in (-n, 0, n):
            for oy in (-n, 0, n):
                if -200 < x + ox < n + 200 and -200 < y + oy < n + 200: m = np.zeros_like(strokes) if False else None; cv2.line(strokes, (int(x + ox), int(y + oy)), (int(x + ox + dx), int(y + oy + dy)), t, w, cv2.LINE_AA)
    strokes = cv2.GaussianBlur(strokes, (0, 0), 6); lum = .90 + .07 * (a - .5) + .03 * strokes + .05 * (f - .5); peel = np.clip((b - .665) * 14, 0, 1) * np.clip((a - .35) * 4, 0, 1); edge = np.clip(cv2.GaussianBlur(peel, (0, 0), 4) - peel, 0, 1)
    c = lum[..., None] * np.array([255, 250, 238], np.float32); under = np.array([206, 176, 142], np.float32) * (.86 + .3 * f[..., None]); c = lerp(c, under, (peel * .85)[..., None]); c *= (1 - edge * .5)[..., None]; stain = np.clip((noise(n, 5, 4, seed=15) - .55) * 3, 0, 1); c = lerp(c, c * np.array([.93, .86, .74], np.float32), (stain * .7)[..., None]); save('wash.webp', c, 78)
    h = cv2.GaussianBlur((1 - peel) * .5 + strokes * .06 + f * .10, (0, 0), 1.0); d = normal(h.astype(np.float32), 7); save('wash_n.webp', np.dstack([128 + d[..., 0] * 90, 128 + d[..., 1] * 90, 120 + 60 * f]), 74)

# ---------- leaves and grasses on one sheet ----------
W, H = 2048, 1024
def sheet():
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(s); r = np.random.default_rng(21); c.set_line_cap(1)
    def leaf(x, y, a, L, w, col, bend=0., vein=True):
        c.save(); c.translate(x, y); c.rotate(a); c.move_to(0, 0); c.curve_to(L * .25, -w + bend * L * .1, L * .7, -w * .8 + bend * L * .3, L, bend * L * .45); c.curve_to(L * .7, w * .7 + bend * L * .3, L * .25, w * .9 + bend * L * .1, 0, 0); g = cairo.LinearGradient(0, -w, 0, w); hi = [min(1, k * 1.28 + .05) for k in col]; lo = [k * .70 for k in col]; g.add_color_stop_rgb(0, *hi); g.add_color_stop_rgb(.48, *col); g.add_color_stop_rgb(.52, *[k * .86 for k in col]); g.add_color_stop_rgb(1, *lo); c.set_source(g); c.fill()
        if vein: c.set_source_rgba(.93, .95, .62, .35); c.set_line_width(max(.8, w * .10)); c.move_to(0, 0); c.curve_to(L * .3, bend * L * .02, L * .6, bend * L * .18, L * .94, bend * L * .42); c.stroke()
        c.restore()
    greens = [(.33, .46, .12), (.42, .55, .16), (.27, .39, .11), (.52, .61, .20), (.61, .64, .24), (.36, .50, .19)]
    def only(x, y, w, h): c.reset_clip(); c.rectangle(x + 2, y + 2, w - 4, h - 4); c.clip()
    only(0, 0, 640, 636)
    # 0,0 neem spray 640: drooping compound leaves with thin toothed leaflets
    def neem(cx, cy, size, n, spread):
        for i in range(n):
            a = math.pi / 2 + (i / (n - 1) - .5) * spread + r.normal(0, .10); L = size * (.62 + .38 * r.random()); px, py = cx + r.normal(0, size * .04), cy; k = 11; dark = .72 + .42 * (i / n) + r.random() * .15; bow = r.normal(0, .5); pts = []
            for j in range(k + 1): t = j / k; b = a + bow * t; pts.append((px + math.cos(b) * L * t, py + math.sin(b) * L * t + 18 * t * t, b))
            c.set_source_rgb(.40, .33, .15); c.set_line_width(3.2); c.move_to(*pts[0][:2]); [c.line_to(*p[:2]) for p in pts[1:]]; c.stroke()
            for j in range(1, k + 1):
                x, y, b = pts[j]; t = j / k; ll = size * .23 * (1 - .45 * abs(t - .45)) * (.85 + .3 * r.random())
                for sd in (-1, 1): g = greens[r.integers(0, 6)]; leaf(x, y, b + sd * (1.02 - .30 * t) + r.normal(0, .10), ll, ll * .15, tuple(min(1, q * dark) for q in g), bend=sd * -.34)
                if j == k: leaf(x, y, b, ll, ll * .15, tuple(q * dark for q in greens[3]))
    neem(320, 24, 560, 9, 2.5)
    # 640,0 second spray, sparser, 512
    only(640, 0, 508, 636); neem(896, 20, 470, 5, 1.7)
    # 1152,0 palmyra fan, 512
    only(1152, 0, 508, 520); cx, cy = 1408, 452
    for i in range(38):
        a = -math.pi / 2 + (i / 37 - .5) * 4.5; L = 420 * (.80 + .16 * math.cos((i / 37 - .5) * 4.0)) * (.94 + .1 * r.random()); L = min(L, 250 / max(abs(math.cos(a)), .55)); g = (.36 + .10 * r.random(), .45 + .08 * r.random(), .16); k = .75 + .4 * r.random(); leaf(cx, cy, a, L, 15, tuple(min(1, q * k) for q in g), bend=r.normal(0, .05)); 
        if r.random() < .45: leaf(cx + math.cos(a) * L * .72, cy + math.sin(a) * L * .72, a + r.normal(0, .25), L * .3, 7, (.70, .60, .33), vein=False)
    c.set_source_rgb(.52, .44, .22); c.set_line_width(13); c.move_to(cx, cy); c.line_to(cx, 510); c.stroke()
    # 1664,0 bougainvillea spray 384
    only(1664, 0, 384, 380)
    for i in range(120): x, y = 1856 + r.normal(0, 74), 192 + r.normal(0, 70); leaf(x, y, r.random() * 6.28, 34, 13, greens[r.integers(0, 6)])
    for i in range(210):
        x, y = 1856 + r.normal(0, 80), 184 + r.normal(0, 74); m = [(.86, .16, .42), (.93, .28, .50), (.72, .10, .34), (.96, .44, .58)][r.integers(0, 4)]; a = r.random() * 6.28
        for q in range(3): leaf(x, y, a + q * 2.09, 20, 9, m, vein=False)
        c.set_source_rgb(1, .93, .72); c.arc(x, y, 2.2, 0, 7); c.fill()
    # 0,640 dry grass tuft 384x384
    only(0, 640, 384, 384)
    for i in range(130): x = 192 + r.normal(0, 46); g = [(.74, .60, .30), (.82, .70, .40), (.60, .52, .24), (.50, .50, .20)][r.integers(0, 4)]; leaf(x, 1018, -math.pi / 2 + r.normal(0, .42) + (x - 192) * .004, 150 + 200 * r.random(), 5, g, bend=r.normal(0, .35), vein=False)
    # 384,640 stubble row 512x384: cut stalks
    only(384, 640, 512, 384)
    for i in range(210): x = 384 + 512 * r.random(); L = 80 + 150 * r.random(); g = [(.86, .71, .38), (.78, .62, .30), (.92, .80, .50), (.66, .52, .26)][r.integers(0, 4)]; leaf(x, 1020, -math.pi / 2 + r.normal(0, .16), L, 5.5, g, vein=False)
    # 896,640 green weeds 256x384
    only(896, 640, 256, 384)
    for i in range(70): x = 1024 + r.normal(0, 30); leaf(x, 1018, -math.pi / 2 + r.normal(0, .55), 90 + 170 * r.random(), 11, tuple(k * (.7 + .5 * r.random()) for k in greens[r.integers(0, 6)]), bend=r.normal(0, .5))
    # 1152,640 thatch edge 640x384: palm strips hanging
    only(1152, 640, 640, 384)
    for i in range(420): x = 1152 + 640 * r.random(); L = 180 + 170 * r.random(); k = .55 + .6 * r.random(); leaf(x, 640, math.pi / 2 + r.normal(0, .07), L, 8, (.80 * k, .64 * k, .38 * k), bend=r.normal(0, .06), vein=False)
    # 1792,640 bananas 256x384
    # 1664,392 the white flour line painted along the red foot of a wall, 384x64, repeats
    only(1660, 388, 388, 72); c.set_source_rgb(.97, .94, .86); c.set_line_width(7); c.move_to(1664, 432)
    for i in range(9): x = 1664 + i * 48; c.curve_to(x + 12, 400, x + 12, 400, x + 24, 424); c.curve_to(x + 36, 448, x + 36, 448, x + 48, 432)
    c.stroke(); [(c.arc(1688 + i * 48, 446, 4.5, 0, 7), c.fill()) for i in range(8)]
    only(1792, 640, 256, 384); c.set_source_rgb(.42, .36, .14); c.set_line_width(12); c.move_to(1920, 646); c.line_to(1920, 760); c.stroke()
    for q in range(4):
        for i in range(8): a = math.pi / 2 + (i / 7 - .5) * 2.3; leaf(1920, 720 + q * 52, a, 108, 17, (.93 - .08 * (i % 2), .74 - .07 * (i % 2), .16), bend=(-1 if i < 4 else 1) * -.5, vein=False)
    b = np.ndarray((H, W, 4), np.uint8, s.get_data()).astype(np.float32); al = b[..., 3:]; rgb = np.where(al > 0, b[..., :3] * 255 / np.maximum(al, 1), 0)[..., ::-1]
    # bleed the colour outwards so the cut-out edge has no dark rim, then a little painted mottling
    m = al[..., 0] > 200; _, lab = cv2.distanceTransformWithLabels((~m).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); ys, xs = np.nonzero(m); order = np.zeros(lab.max() + 1, int); order[lab[ys, xs]] = np.arange(len(ys)); k = order[lab]; rgb = rgb[ys[k], xs[k]]
    mott = cv2.resize(noise(1024, 32, 3, seed=30), (W, H)); rgb *= (.86 + .28 * mott)[..., None]; save('leaves.webp', rgb, 84, al[..., 0])

# ---------- dialogue portraits, cut from the supplied sheet ----------
def portraits():
    im = cv2.imread(os.path.dirname(os.path.abspath(__file__)) + '/../../docs/koneru/new/portraits.png').astype(np.float32); bg = np.median(im[:40].reshape(-1, 3), 0)
    for n, x0, x1 in (('lakshmi', 0, 540), ('suri', 545, 1085), ('kavya', 1100, 1625), ('vinay', 1630, 2172)):
        p = im[8:720, x0:x1]; d = np.abs(p - bg).max(2); fg = (d > 16).astype(np.uint8); fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); k, lab, st, _ = cv2.connectedComponentsWithStats(fg); fg = (lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8); inv = np.pad(1 - fg, 1, constant_values=1); k, lab, st, _ = cv2.connectedComponentsWithStats(inv); hole = np.zeros_like(inv)
        for i in range(1, k): hole |= ((lab == i) & (st[i, 4] < 900)).astype(np.uint8)
        fg = np.maximum(fg, hole[1:-1, 1:-1]); a = cv2.GaussianBlur(cv2.erode(fg, np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 1.1) * 255; h = 448; w = round(p.shape[1] * h / p.shape[0]); save(f'{n}.webp', cv2.resize(p, (w, h), interpolation=cv2.INTER_AREA)[..., ::-1], 84, cv2.resize(a, (w, h), interpolation=cv2.INTER_AREA))
# trees seen from a distance: 1024x512, two broad crowns (neem, tamarind) and a thorn hedge that repeats sideways
def trees(W=1024, H=512):
    S = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(S); r = np.random.default_rng(9)
    def crown(ox, blobs, trunk, dark, light, size):
        c.reset_clip(); c.rectangle(ox + 2, 2, 380, 508); c.clip()
        c.set_source_rgb(.27, .20, .15); c.set_line_cap(1)
        for (x0, y0, x1, y1, w) in trunk: c.set_line_width(w); c.move_to(ox + x0, y0); c.curve_to(ox + x0, (y0 + y1) / 2, ox + x1, (y0 + y1) / 2, ox + x1, y1); c.stroke()
        blobs = [(x + np.cos(a) * R * .62 * k, y + np.sin(a) * R * .55 * k, R * r.uniform(.34, .56)) for x, y, R in blobs for a, k in zip(r.uniform(0, 6.283, 9), r.uniform(.2, 1.25, 9))]
        for x, y, R in sorted(blobs, key=lambda b: b[1] + r.uniform(-30, 30)):                      # back to front, each clump lit from the upper right
            for i in range(int(R * R * .42)):
                a, d = r.uniform(0, 6.283), np.sqrt(r.uniform()) * R * (r.uniform(.8, 1.1) if r.uniform() < .8 else r.uniform(1.1, 1.6)); px, py = x + np.cos(a) * d, y + np.sin(a) * d * .82
                lit = np.clip(.5 + .42 * (np.cos(a) * d * .55 - np.sin(a) * d) / R + r.normal(0, .20) - .22 * (y / 512), 0, 1); k = i / (R * R * .42)
                q = [dark[j] + (light[j] - dark[j]) * lit * (.35 + .65 * k) for j in range(3)]; c.set_source_rgb(*q); c.save(); c.translate(ox + px, py); c.rotate(r.uniform(0, 6.283)); c.scale(size * r.uniform(.7, 1.3), size * .42); c.arc(0, 0, 1, 0, 6.283); c.restore(); c.fill()
    crown(0, [(190, 120, 92), (110, 170, 78), (275, 165, 84), (190, 205, 92), (70, 235, 52), (320, 235, 50), (140, 262, 58), (250, 265, 60)], [(190, 508, 186, 250, 26), (188, 380, 110, 230, 14), (188, 360, 275, 220, 14)], (.13, .17, .06), (.62, .66, .28), 5.2)
    crown(384, [(190, 160, 110), (90, 215, 74), (292, 210, 78), (185, 240, 90), (120, 120, 60), (262, 110, 56)], [(192, 508, 190, 260, 30), (190, 400, 90, 250, 15), (190, 390, 290, 240, 15)], (.12, .15, .07), (.55, .56, .25), 4.2)
    c.reset_clip(); c.rectangle(770, 256, 252, 256); c.clip()                # hedge of thorn and milk-bush: low uneven clumps, bare sticks showing through
    c.set_line_width(2.2)
    for i in range(60): x = r.uniform(0, 252); t = r.uniform(-60, 60); h = r.uniform(70, 150); c.set_source_rgb(*(lambda k: [(.42, .33, .24)[j] * k for j in range(3)])(r.uniform(.6, 1.25))); [(c.move_to(770 + x + o, 510), c.curve_to(770 + x + o, 470, 770 + x + o + t, 470, 770 + x + o + t, 510 - h), c.stroke()) for o in (-252, 0, 252)]
    for x, y, R in sorted([(r.uniform(0, 252), r.uniform(30, 118), r.uniform(20, 44)) for _ in range(26)], key=lambda q: -q[1]):
        tone = r.uniform(0, 1)
        for i in range(int(R * R * .34)):
            a, d = r.uniform(0, 6.283), np.sqrt(r.uniform()) * R * r.uniform(.8, 1.25); px, py = x + np.cos(a) * d * 1.25, y + np.sin(a) * d * .8; lit = np.clip(.42 + .4 * (np.sin(a) * d + np.cos(a) * d * .4) / R + py / 420 + r.normal(0, .17), 0, 1); k = i / (R * R * .34)
            q = [(.17, .17, .09)[j] + ((.58, .56, .30)[j] * (1 - tone * .35) + (.62, .50, .26)[j] * tone * .35 - (.17, .17, .09)[j]) * lit * (.4 + .6 * k) for j in range(3)]; c.set_source_rgb(*q)
            for o in (-252, 0, 252): c.save(); c.translate(770 + px + o, 508 - py); c.rotate(r.uniform(0, 6.28)); c.scale(5.6 * r.uniform(.6, 1.3), 2.2); c.arc(0, 0, 1, 0, 6.283); c.restore(); c.fill()
    a = np.ndarray((H, W, 4), np.uint8, S.get_data()).copy().astype(np.float32); al = a[..., 3:] / 255; rgb = np.where(al > .02, a[..., :3] / np.maximum(al, .02), 0)
    blur = cv2.GaussianBlur(rgb * al, (0, 0), 9) / np.maximum(cv2.GaussianBlur(al, (0, 0), 9)[..., None], .004); fill = np.where(al > .5, rgb, blur)      # colour carried past the edge, so mipmaps do not darken it
    save('trees.webp', fill[..., ::-1], 82, al[..., 0] * 255)

if __name__ == '__main__':
    import sys; pick = sys.argv[1:] or ['tiles', 'plaster', 'sheet', 'trees', 'portraits']; [globals()[p]() for p in pick]
