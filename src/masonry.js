// Everything built from stone: walls, floors, stairs, columns, guardians and carved panels. Any chapter can use these.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rnd, clamp, lerp } from './kit.js';

export const C = [0xffffff, 0xf1e6df, 0xffeee0, 0xe4d4ca, 0xf6eae6], DARK = 0x9c8676, pick = () => C[Math.floor(rnd(0, 5))];

// Walls and floors also tell the world where Vinay can stand. One place is built at a time.
let world = null;
export const buildInto = w => { world = w; };
export const pad = (x0, x1, z0, z1, t) => world.pad(x0, x1, z0, z1, t);
export const wallBox = (x0, x1, z0, z1, y0 = -9, y1 = 9) => world.wall(x0, x1, z0, z1, y0, y1);
export const disc = (x, z, r) => world.disc(x, z, r);

// ---------- masonry ----------
export function wall(b, x0, z0, x1, z1, y0, y1, th = .8, o = {}) {      // axis-aligned wall of separate worn blocks
  const alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0), len = alongX ? Math.abs(x1 - x0) : Math.abs(z1 - z0), sx = Math.min(x0, x1), sz = Math.min(z0, z1);
  const rows = Math.max(1, Math.round((y1 - y0) / .56)), rh = (y1 - y0) / rows, top = o.top || (() => y1);
  const at = (q, y, w, h, d, c, bev) => alongX ? b.box(sx + q, y, z0, w, h, d, c, [0, 0, 0], bev) : b.box(x0, y, sz + q, d, h, w, c, [0, 0, 0], bev);
  for (let r = 0; r < rows; r++) { let q = r % 2 ? -.45 : 0; while (q < len) { const w = Math.min(rnd(.8, 1.45), len - q), a = Math.max(q, 0), ww = q + w - a, y = y0 + r * rh; if (ww > .12 && y + rh * .6 < top(a + ww / 2)) at(a + ww / 2, y, ww - .015, rh - .012, th + rnd(-.04, .05), pick(), .055); q += w; } }
  const n = Math.max(1, Math.round(len / 1.0)); for (let i = 0; i < n; i++) { const q = (i + .5) * len / n, t = Math.min(y0 + Math.round((top(q) - y0) / rh) * rh, y1); at(q, y0, len / n, Math.max(.05, t - y0 - .08), th - .16, DARK, 0); if (!o.bare) at(q, t, len / n - .02, .26, th + .26, pick(), .08); }
}
export function post(b, x, z, y0, h, w = 1.0) {
  if (b.rel && w >= .95 && h > 1.2) { b.rel.put(5, x, y0 + h - .52, z + w / 2 + .01, w * .66, w * .66, .06); b.rel.put(5, x + w / 2 + .01, y0 + h - .52, z, w * .66, w * .66, .06, Math.PI / 2); }
  const n = Math.max(1, Math.round(h / .6)); for (let i = 0; i < n; i++) b.box(x, y0 + i * h / n, z, w + rnd(-.03, .03), h / n - .01, w + rnd(-.03, .03), pick(), [0, 0, 0], .06);
  b.box(x, y0 + h, z, w + .28, .24, w + .28, pick(), [0, 0, 0], .08); b.box(x, y0 + h + .24, z, w * .78, .2, w * .78, pick(), [0, 0, 0], .06); b.box(x, y0 + h + .44, z, w * .5, .16, w * .5, pick(), [0, 0, 0], .05);
}
export const bulb = (b, x, z, y0, h, w = .9) => { b.box(x, y0, z, w, h, w, pick(), [0, 0, 0], .08); b.box(x, y0 + h, z, w + .22, .2, w + .22, pick(), [0, 0, 0], .07); b.lathe([[0, 0], [.34, 0], [.3, .1], [.44, .24], [.42, .38], [.26, .5], [.12, .56], [0, .68]], [x, y0 + h + .2, z], pick(), 10, w); };
export function floor(b, x0, x1, z0, z1, y, hole) {
  let z = z0; while (z < z1 - .05) { const d = Math.min(rnd(.85, 1.25), z1 - z); let x = x0 - rnd(0, .6); while (x < x1) { const w = rnd(.8, 1.7), a = Math.max(x, x0), e = Math.min(x + w, x1); if (e - a > .12 && !(hole && hole((a + e) / 2, z + d / 2))) b.box((a + e) / 2, y - .3, z + d / 2, e - a - .035, .3 + rnd(-.018, .012), d - .035, pick(), [rnd(-.006, .006), 0, rnd(-.006, .006)], .035); x += w; } z += d; }
  b.box((x0 + x1) / 2, y - .5, (z0 + z1) / 2, x1 - x0, .42, z1 - z0, 0x7d8a4c);
}
export function stairs(b, axis, a0, a1, c0, c1, y0, y1) {             // climbs from c0 (height y0) to c1 (height y1); a0..a1 is the width
  const n = Math.round(Math.abs(y1 - y0) / .3), run = (c1 - c0) / n; for (let i = 0; i < n; i++) { const y = y0 + (i + 1) * (y1 - y0) / n, c = c0 + (i + .5) * run, m = Math.round((a1 - a0) / 1.3); for (let k = 0; k < m; k++) { const a = a0 + (k + .5) * (a1 - a0) / m, w = (a1 - a0) / m - .02, d = Math.abs(run) + .06; axis === 'z' ? b.box(a, y - .5, c, w, .5 + rnd(-.012, .012), d, pick(), [0, 0, 0], .045) : b.box(c, y - .5, a, d, .5 + rnd(-.012, .012), w, pick(), [0, 0, 0], .045); }
    const l = Math.min(c - run / 2, c + run / 2), h = Math.max(c - run / 2, c + run / 2); axis === 'z' ? pad(a0, a1, l - .02, h + .02, y) : pad(l - .02, h + .02, a0, a1, y); }
}
// carved column in the Vijayanagara manner: square, octagon, square, round, lotus, bracket
export function column(b, x, z, y, h, s = 1) {
  const w = .8 * s, B = (yy, hh, ww, bev = .06) => b.box(x, y + yy, z, ww, hh, ww, pick(), [0, 0, 0], bev), R = (yy, hh, r0, r1, n = 16) => b.cyl(x, y + yy, z, r0, r1, hh, n, pick());
  B(0, .3, w * 1.7, .08); B(.3, .24, w * 1.4, .08); B(.54, h * .2, w * 1.06); const y1 = .54 + h * .2; R(y1, h * .05, w * .62, w * .62, 8); R(y1 + h * .05, h * .1, w * .5, w * .5, 8); B(y1 + h * .15, h * .16, w, .06);
  if (b.rel) for (const [ry, dx, dz] of [[0, 0, 1], [Math.PI / 2, 1, 0]]) { b.rel.put(5, x + dx * w * .5, y + y1 + h * .23, z + dz * w * .5, w * .84, h * .14, .07, ry); b.rel.put(6, x + dx * w * .53, y + .54 + h * .1, z + dz * w * .53, w * .92, h * .185, .08, ry); }
  const y2 = y1 + h * .31; R(y2, h * .025, w * .6, w * .6); R(y2 + h * .025, h * .13, w * .45, w * .42); R(y2 + h * .07, h * .03, w * .52, w * .52); R(y2 + h * .155, h * .03, w * .56, w * .56); R(y2 + h * .185, h * .05, w * .42, w * .68); B(y2 + h * .235, h * .05, w * 1.42, .06);
  const y3 = y2 + h * .285; b.box(x, y + y3, z, w * 2.5, h * .06, w * .9, pick(), [0, 0, 0], .1); b.box(x, y + y3, z, w * .9, h * .06, w * 2.5, pick(), [0, 0, 0], .1);
}
// a standing guardian carved in the round, four-armed and crowned
export function guardian(b, x, y, z, s, c = 0xffe9d4) {
  const S = (px, py, pz, r, sc = [1, 1, 1]) => b.add(new THREE.SphereGeometry(r * s, 12, 9), [x + px * s, y + py * s, z + pz * s], undefined, sc, c), T = (p, r) => b.tube(p.map(q => [x + q[0] * s, y + q[1] * s, z + q[2] * s]), r * s, c, 8, 7, .3);
  b.cyl(x, y, z, .42 * s, .36 * s, .12 * s, 14, c); T([[.1, .98, 0], [.15, .55, .04], [.13, .14, .02]], .12); T([[-.08, .98, 0], [-.17, .56, .07], [-.12, .14, .04]], .12); S(.13, .15, .08, .08, [1, .6, 1.6]); S(-.12, .15, .1, .08, [1, .6, 1.6]);
  b.lathe([[.0, .0], [.23, 0], [.2, .2], [.24, .3], [.14, .44], [0, .45]], [x, y + .78 * s, z], c, 14, s); S(0, 1.38, 0, .2, [1.12, 1.1, .8]); b.add(new THREE.TorusGeometry(.24 * s, .035 * s, 6, 18), [x, y + 1.02 * s, z], [Math.PI / 2, 0, 0], undefined, c); b.add(new THREE.TorusGeometry(.15 * s, .03 * s, 6, 16), [x, y + 1.5 * s, z + .05 * s], [1.0, 0, 0], undefined, c);
  for (const k of [-1, 1]) { S(k * .24, 1.5, 0, .09); T([[k * .24, 1.5, 0], [k * .4, 1.24, .04], [k * .34, 1.0, .16]], .065); T([[k * .22, 1.5, -.02], [k * .46, 1.5, 0], [k * .5, 1.82, .04]], .06); S(k * .5, 1.88, .04, .1, [1, 1, .5]); S(k * .16, 1.72, 0, .06, [.6, 1.2, .6]); T([[k * .2, 1.0, .1], [k * .33, .7, .1], [k * .28, .4, .08]], .035); }
  S(0, 1.77, .02, .15, [.95, 1.15, 1]); b.lathe([[0, 0], [.17, 0], [.19, .05], [.15, .1], [.16, .2], [.11, .3], [.12, .34], [.05, .46], [0, .54]], [x, y + 1.86 * s, z], c, 12, s);
}
export function archNiche(b, x, y, z, w, h, d) {                     // pointed arch frame, opening faces +z
  const sh = (k, up) => { const s = new THREE.Shape(), r = w / 2 + k; s.moveTo(-r, 0); s.lineTo(-r, h * .58); s.bezierCurveTo(-r, h * .86 + up * .6, -r * .3, h * .92 + up * .6, 0, h + up); s.bezierCurveTo(r * .3, h * .92 + up * .6, r, h * .86 + up * .6, r, h * .58); s.lineTo(r, 0); s.lineTo(-r, 0); return s; };
  for (const [k, up, dep] of [[.3, .42, d], [.14, .2, d + .1]]) { const o = sh(k, up); o.holes.push(sh(k === .3 ? .1 : 0, k === .3 ? .1 : 0)); b.add(new THREE.ExtrudeGeometry(o, { depth: dep, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 1, curveSegments: 10 }), [x, y, z], undefined, undefined, k === .3 ? 0xf0dfd2 : 0xfff0e0); }
  b.add(new THREE.ExtrudeGeometry(sh(.05, .05), { depth: .05, bevelEnabled: false }), [x, y, z + .01], undefined, undefined, 0x84695a);
}

// ---------- carvings, lifted from the prop sheet ----------
// atlas order: 0 lotus, 1 yali, 2 river, 3 sun, 4 elephant, 5 rosette, 6 beast
export function reliefs(art) {
  const { w, h, d } = art, list = [], at = (k, u, v) => { const x = Math.min(w - 1, (k % 4 + clamp(u, .01, .99)) * w / 4 | 0), y = Math.min(h - 1, ((k >> 2) + clamp(1 - v, .01, .99)) * h / 2 | 0); return d[(y * w + x) * 4] / 255; };
  const geo = (k, W, H, dep, R = 0, n = 60) => { const g = new THREE.PlaneGeometry(W, H, n, n), P = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < P.count; i++) { const u = uv.getX(i), v = uv.getY(i), edge = Math.min(1, Math.min(u, 1 - u, v, 1 - v) * 14), z = at(k, u, v) * dep * edge, x = P.getX(i); if (R) P.setXYZ(i, Math.sin(x / R) * (R + z), P.getY(i), Math.cos(x / R) * (R + z)); else P.setZ(i, z); uv.setXY(i, (k % 4 + lerp(.012, .988, u)) / 4, 1 - ((k >> 2) + 1 - lerp(.012, .988, v)) / 2); } g.computeVertexNormals(); return g; };
  const tex = k => { const t = art.bump.clone(); t.needsUpdate = true; t.repeat.set(.25, .5); t.offset.set((k % 4) / 4, 1 - ((k >> 2) + 1) / 2); return t; };
  return { geo, tex, put(k, x, y, z, W, H, dep, ry = 0) { const g = geo(k, W, H, dep, 0, W > 1.2 ? 22 : 8); g.rotateY(ry); g.translate(x, y, z); list.push(g); }, merged: () => mergeGeometries(list) };
}
export const SPR = { bush: [4, 4, 690, 443], palm: [704, 4, 490, 628], reeds: [1204, 4, 408, 468], canopy: [1620, 4, 398, 290], canopy2: [1620, 310, 414, 242], sprig: [1620, 570, 286, 187], fern: [4, 470, 260, 272], leaf: [560, 630, 384, 384] };
export const uvBox = (g, n) => { const [x, y, w, h] = SPR[n], uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (x + uv.getX(i) * w) / 2048, 1 - (y + (1 - uv.getY(i)) * h) / 1024); return g; };

