"""Bakes assets/light_*.png. Opens the game in a headless browser, exports its triangles, traces them, packs the grid.
Usage: python3 bake.py <folder with node_modules>   (needs playwright, numpy, scipy, opencv and gcc)"""
import base64, json, mimetypes, os, subprocess, sys
import cv2, numpy as np
from scipy import ndimage as ni
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + '/../..') + '/'; NM = sys.argv[1] + '/node_modules/'
EXPORT = r"""() => { const T = k.constructor, out = []; const S = window.koneru.scene; S.updateMatrixWorld(true); const lin = (r, g, b) => [r, g, b]; const push = (g, m, c, thru, vc) => { const P = g.attributes.position, I = g.index, C = vc && g.attributes.color, e = m.elements, n = I ? I.count : P.count, v = new Float32Array(9); const tx = (i, o) => { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); v[o] = e[0] * x + e[4] * y + e[8] * z + e[12]; v[o + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; v[o + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; }; for (let i = 0; i < n; i += 3) { const a = I ? I.getX(i) : i, b = I ? I.getX(i + 1) : i + 1, d = I ? I.getX(i + 2) : i + 2; tx(a, 0); tx(b, 3); tx(d, 6); if (Math.max(v[0], v[3], v[6]) < -32 || Math.min(v[0], v[3], v[6]) > 42 || Math.max(v[2], v[5], v[8]) < -30 || Math.min(v[2], v[5], v[8]) > 34) continue; const q = C ? [C.getX(a), C.getY(a), C.getZ(a)] : [1, 1, 1]; out.push(...v, Math.min(.85, c[0] * q[0]), Math.min(.85, c[1] * q[1]), Math.min(.85, c[2] * q[2]), thru); } };
  const skip = new Set(); window.koneru.phys.list.forEach(e => skip.add(e.mesh)); window.koneru.hero.root.traverse(o => skip.add(o)); window.koneru.A.fg.traverse(o => skip.add(o)); const M = window.koneru.M, kind = { [M.stone.uuid]: [.62, .42, .28], [M.wood.uuid]: [.42, .20, .08], [M.bark.uuid]: [.42, .27, .17], [M.plain.uuid]: [1, 1, 1], [M.clay.uuid]: [1, 1, 1], [M.brass.uuid]: [.5, .26, .06] };
  S.traverse(o => { if (!o.isMesh || skip.has(o) || !(o.layers.mask & 1) || !o.visible || o.geometry.type === 'SphereGeometry' && o.renderOrder < 0) return; const m = o.material; if (m.isMeshBasicMaterial || m.isShaderMaterial) return; if (m === M.ground) return push(o.geometry, o.matrixWorld, [.17, .16, .06], 0, false); if (o.isInstancedMesh) { const a = o.matrixWorld.clone(), b = o.matrixWorld.clone(); for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, b); push(o.geometry, a.multiplyMatrices(o.matrixWorld, b), m.map ? [.13, .22, .035] : [.4, .3, .2], m.map ? .42 : 0, false); } return; } if (m.map && m.alphaTest) return push(o.geometry, o.matrixWorld, [.12, .19, .035], .5, false); push(o.geometry, o.matrixWorld, kind[m.uuid] || [.36, .22, .13], 0, !!kind[m.uuid]); });
  const u = new Uint8Array(new Float32Array(out).buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); }""".replace("const T = k.constructor, out", "const out")
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox']); g = b.new_page(viewport={'width': 320, 'height': 180}); g.set_default_timeout(400000)
    def serve(r):
        u = r.request.url; f = ROOT + (u[14:].split('?')[0] or 'index.html') if u.startswith('http://k.test/') else NM + 'three/' + u.split('three@0.180.0/')[1] if 'three@' in u else NM + 'cannon-es/' + u.split('cannon-es@0.20.0/')[1] if 'cannon-es@' in u else None
        if not f: return r.abort()
        if not os.path.exists(f): return r.fulfill(status=404, body='')
        r.fulfill(body=open(f, 'rb').read(), content_type=mimetypes.guess_type(f)[0] or 'application/octet-stream')
    g.route('**/*', serve); g.add_init_script('window.__still=1;window.__full=1'); g.goto('http://k.test/'); g.wait_for_function('document.body.classList.contains("loaded")', timeout=300000); open(HERE + '/tris.bin', 'wb').write(base64.b64decode(g.evaluate(EXPORT))); b.close()
lo, hi, n = [-20, -5, -12], [29, 10, 19], [98, 30, 62]
subprocess.check_call(['gcc', '-O3', '-march=native', '-ffast-math', 'bake.c', '-o', 'bake', '-lm', '-lpthread'], cwd=HERE); subprocess.check_call(['./bake', *map(str, n), os.environ.get('RAYS', '220'), *map(str, lo + hi), '.60', '.60', '.32'], cwd=HERE)
L = np.fromfile(HERE + '/light.bin', np.float32).reshape(n[2], n[1], n[0], 7); bad = L[..., 6] > .30                                   # points buried in stone borrow from the nearest open one
i = ni.distance_transform_edt(bad, return_distances=False, return_indices=True); L = L[i[0], i[1], i[2], :6]; w = (~bad).astype(np.float32); s = (.55, .55, .55)
for c in range(6): L[..., c] = ni.gaussian_filter(L[..., c], s)
a = np.sqrt(np.clip(L[..., :3] * np.pi / 6, 0, 1)); d = np.clip(L[..., 3:] * .5 + .5, 0, 1); cols = 8; rows = -(-n[2] // cols)
def sheet(x, name):
    o = np.zeros((rows * n[1], cols * n[0], 3), np.uint8)
    for k in range(n[2]): r, c = divmod(k, cols); o[r * n[1]:(r + 1) * n[1], c * n[0]:(c + 1) * n[0]] = np.round(x[k] * 255)
    cv2.imwrite(ROOT + 'assets/' + name, o[..., ::-1], [cv2.IMWRITE_PNG_COMPRESSION, 9])
sheet(a, 'light_a.png'); sheet(d, 'light_d.png'); json.dump(dict(n=n, cols=cols, min=lo, max=hi), open(ROOT + 'assets/light.json', 'w')); print('mean light', (L[..., :3] * np.pi).mean((0, 1, 2)))
