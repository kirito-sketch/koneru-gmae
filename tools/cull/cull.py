"""Finds every stone and bark face that some playable camera can see, and writes assets/seen.bin.
Run it last, after any change to the court's geometry: python3 cull.py <folder with node_modules> [views]"""
import base64, mimetypes, os, struct, sys
import numpy as np
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + '/../..') + '/'; NM = sys.argv[1] + '/node_modules/'; VIEWS = int(sys.argv[2]) if len(sys.argv) > 2 else 3600
JS = r"""async ([views, seed]) => { const k = window.koneru, T = k.THREE, R = k.R, S = new T.Scene(), W = 720, H = 405, rt = new T.WebGLRenderTarget(W, H), px = new Uint8Array(W * H * 4), src = [k.A.stone, k.A.bark], base = []; let n0 = 1; R.setClearColor(0, 0);
  const mat = new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: 'attribute vec3 id; flat varying vec3 v; void main(){ v=id; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }'.replace('flat varying', 'flat out'), fragmentShader: 'flat in vec3 v; void main(){ gl_FragColor=vec4(v,1.); }' });
  for (const m of src) { const g = m.geometry.toNonIndexed(), n = g.attributes.position.count / 3, id = new Uint8Array(n * 9); for (let i = 0; i < n; i++) { const q = i + n0; for (let j = 0; j < 3; j++) id.set([q & 255, q >> 8 & 255, q >> 16 & 255], i * 9 + j * 3); } const h = new T.BufferGeometry(); h.setAttribute('position', g.attributes.position); h.setAttribute('id', new T.BufferAttribute(id, 3, true)); const o = new T.Mesh(h, mat); o.frustumCulled = false; S.add(o); base.push([n0, n]); n0 += n; }
  const seen = new Uint8Array(n0), cam = new T.PerspectiveCamera(35, W / H, .5, 900); let s = seed; const r = (a, b) => { s = s * 16807 % 2147483647; return a + (b - a) * s / 2147483647; };
  const look = (x, y, z, yaw, pit, d, fov = 35) => { const c = Math.cos(pit); if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); } cam.position.set(x + Math.sin(yaw) * c * d, y + Math.sin(pit) * d, z + Math.cos(yaw) * c * d); cam.lookAt(x, y, z); cam.updateMatrixWorld(); R.setRenderTarget(rt); R.clear(); R.render(S, cam); R.readRenderTargetPixels(rt, 0, 0, W, H, px); for (let i = 0; i < px.length; i += 4) seen[px[i] | px[i + 1] << 8 | px[i + 2] << 16] = 1; };
  const CAMY = .44, films = k.end.shots; for (const f of films) for (let i = 0; i < f.length - 1; i++) for (let q = 0; q <= 6; q++) { const a = f[i], b = f[i + 1], t = q / 6, v = [1, 2, 3, 4, 5, 6].map(j => a[j] + (b[j] - a[j]) * t); for (const m of [1, 1.2, 1.45]) look(v[0], v[1], v[2], v[3], v[4], v[5] * m, m > 1 ? 44 : 35); }
  for (const [p, y, t, d] of k.shots) for (const m of [.9, 1, 1.4]) for (const e of [-.1, 0, .1]) look(p[0], p[1], p[2], y + e, t, d * m, 42);
  let done = 0; while (done < views) { const x = r(-18, 9), z = r(-9.4, 17), y = k.groundAt(x, z, 3); if (y < -90 || k.blocked(x, z, y)) continue; look(x + 1.5 + r(-1.4, 1.4), y + 1.1, z - 1.6 + r(-1.4, 1.4), r(CAMY - 1.02, CAMY + .77), r(.19, 1.02), Math.exp(r(Math.log(7.6), Math.log(38))), r(0, 1) < .3 ? 48 : 35); done++; }
  // keep the neighbours of anything visible, so edges and slivers never open up
  const out = []; src.forEach((m, q) => { const [b, n] = base[q], I = m.geometry.index.array, P = m.geometry.attributes.position, vs = new Uint8Array(P.count); let raw = 0; for (let i = 0; i < n; i++) if (seen[b + i]) { raw++; vs[I[i * 3]] = vs[I[i * 3 + 1]] = vs[I[i * 3 + 2]] = 1; } const bits = new Uint8Array((n + 7) >> 3); let kept = 0; for (let i = 0; i < n; i++) if (seen[b + i] || vs[I[i * 3]] + vs[I[i * 3 + 1]] + vs[I[i * 3 + 2]] >= 2) { bits[i >> 3] |= 1 << (i & 7); kept++; } let t = ''; for (const c of bits) t += String.fromCharCode(c); out.push({ n, raw, kept, bits: btoa(t) }); }); return out; }"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox']); g = b.new_page(viewport={'width': 480, 'height': 270}); g.set_default_timeout(580000)
    def serve(r):
        u = r.request.url; f = ROOT + (u[14:].split('?')[0] or 'index.html') if u.startswith('http://k.test/') else NM + 'three/' + u.split('three@0.180.0/')[1] if 'three@' in u else NM + 'cannon-es/' + u.split('cannon-es@0.20.0/')[1] if 'cannon-es@' in u else None
        if not f: return r.abort()
        if not os.path.exists(f): return r.fulfill(status=404, body='')
        r.fulfill(body=open(f, 'rb').read(), content_type=mimetypes.guess_type(f)[0] or 'application/octet-stream')
    g.route('**/*', serve); g.add_init_script('window.__still=1;window.__full=1'); g.goto('http://k.test/'); g.wait_for_function('document.body.classList.contains("loaded")', timeout=300000)
    res = g.evaluate(JS, [VIEWS, 77]); b.close()
with open(ROOT + 'assets/seen.bin', 'wb') as f:
    f.write(struct.pack('<I', len(res)))
    for q in res: f.write(struct.pack('<I', q['n']) + base64.b64decode(q['bits'])); print(f"{q['n']} faces, {q['raw']} seen, {q['kept']} kept")
