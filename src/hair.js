// Hair with real volume, built from small tubes: Vinay's curls, Kavya's braid, Lakshmi Amma's bun. Each hangs from a bone.
import * as THREE from 'three';
import { Build } from './kit.js';
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

// loose curls over the scalp: short hooks that start on the head and turn back on themselves. Middle of the head at 0,0,0
export function curls() {
  const b = new Build(), r = seeded(77), n = 190, X = .094, Y = .112, Z = .112;
  for (let i = 0; i < n; i++) {
    const u = 1 - 1.62 * (i + .5) / n, a = i * 2.39996, s = Math.sqrt(1 - u * u), d = [Math.cos(a) * s, u, Math.sin(a) * s]; // spread evenly over the head
    const line = d[2] > .15 ? .50 - .05 * Math.cos(d[0] * 3) : d[2] > -.35 ? .02 + .55 * Math.max(0, d[2] + .1) : -.52; if (d[1] < line) continue;                  // hairline: brow, temples, nape
    const o = [d[0] * X, d[1] * Y, d[2] * Z], t = new THREE.Vector3(r() - .5, r() * .3 - .45, r() - .5).cross(new THREE.Vector3(...d)).normalize(), k = .013 + r() * .009, up = .014 + r() * .012, P = [];
    for (let j = 0; j < 5; j++) { const q = j / 4 * 4.3, h = up * Math.sin(Math.min(q, 2.6)) + .003; P.push([o[0] + d[0] * h + t.x * k * (1 - Math.cos(q)), o[1] + d[1] * h + t.y * k * (1 - Math.cos(q)), o[2] + d[2] * h + t.z * k * (1 - Math.cos(q))]); }
    const c = .020 + r() * .022; b.tube(P, .0085 + r() * .003, new THREE.Color(c * 1.25, c * .92, c * .72).getHex(), 5, 4, .62);
  }
  return b.geometry();
}
const ball = (b, x, y, z, w, h, d, c, t = 0) => b.add(new THREE.SphereGeometry(1, 9, 7), [x, y, z], [0, 0, t], [w, h, d], c);
// a thick plait down the back, wider at the crossings. From the bottom of the skull
export function braid() { const b = new Build(); for (const s of [-1, 1]) ball(b, s * .035, .075, -.055, .055, .075, .055, 0x2a2220); for (let i = 0; i < 9; i++) { const t = i / 8; for (const s of [-1, 1]) ball(b, s * .013, .015 - i * .038, -.092 - .035 * Math.sin(t * 2.4) + (i % 2 ? .004 : -.004), .024 - t * .006, .030, .021 - t * .005, i % 2 ? 0x2c2320 : 0x221b19, s * .5); } ball(b, 0, -.325, -.112, .012, .014, .012, 0x5a3b24); ball(b, 0, -.372, -.110, .021, .046, .018, 0x241d1b); return b.geometry(); }
// a low knot at the nape
export function bun() { const b = new Build(); for (let i = 0; i < 3; i++) b.add(new THREE.TorusGeometry(.030 - i * .009, .019, 7, 14), [-.006, .012, -.118 - i * .011], [.35, 0, i * .9], undefined, [0x5f5a56, 0x6c6762, 0x78736d][i]); return b.geometry(); }
