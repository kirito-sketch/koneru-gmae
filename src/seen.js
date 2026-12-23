// Faces no playable camera can ever see are dropped, and the rest is split into areas so off-screen stone is skipped.
// tools/cull/cull.py works out assets/seen.json. If the court has changed since, the counts differ and everything is simply drawn.
import * as THREE from 'three';
import { base } from './kit.js';
export async function loadSeen(url) { try { return (await (await fetch(base + url)).json()).map(({ n, bits }) => ({ n, bits: Uint8Array.from(atob(bits), c => c.charCodeAt(0)) })); } catch { return null; } }

// The lean version of a worn block: its 24 points slide out to the 8 true corners, so the 32 slivers around the edges vanish without leaving gaps.
function lean(g, blocks) {
  const P = g.attributes.position.array, N = g.attributes.normal.array, Q = P.slice(), sliver = new Uint8Array(P.length / 3), v = new Float32Array(3);
  for (const s of blocks) { sliver.fill(1, s, s + 24); for (let i = 0; i < 24; i++) { let a = -1, b = -1; for (let j = 0, da = 9, db = 9; j < 24; j++) { const f = i >> 2, h = j >> 2; if (f >> 1 === h >> 1) continue; const d = (P[(s + i) * 3] - P[(s + j) * 3]) ** 2 + (P[(s + i) * 3 + 1] - P[(s + j) * 3 + 1]) ** 2 + (P[(s + i) * 3 + 2] - P[(s + j) * 3 + 2]) ** 2; if (d < da - 1e-9) { if ((h >> 1) !== (a >> 3)) { db = da; b = a; } da = d; a = j; } else if (d < db && (h >> 1) !== (a >> 3)) { db = d; b = j; } }
      const r = Math.sqrt(((P[(s + i) * 3] - P[(s + a) * 3]) ** 2 + (P[(s + i) * 3 + 1] - P[(s + a) * 3 + 1]) ** 2 + (P[(s + i) * 3 + 2] - P[(s + a) * 3 + 2]) ** 2) / 2); for (let k = 0; k < 3; k++) Q[(s + i) * 3 + k] += r * (N[(s + a) * 3 + k] + N[(s + b) * 3 + k]); } }
  // how far each point is from the edges of its own face, so the shader can draw the joints the slivers used to show
  const E = new Float32Array(P.length / 3 * 4), len = (i, j) => Math.hypot(Q[i * 3] - Q[j * 3], Q[i * 3 + 1] - Q[j * 3 + 1], Q[i * 3 + 2] - Q[j * 3 + 2]); for (const s of blocks) for (let f = s; f < s + 24; f += 4) { const w = len(f + 1, f), h = len(f + 3, f); [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(([x, y], i) => E.set([x * w, y * h, w, h], (f + i) * 4)); }
  const face = (a, b, c) => !sliver[a] || (Math.abs(N[a * 3] * N[b * 3] + N[a * 3 + 1] * N[b * 3 + 1] + N[a * 3 + 2] * N[b * 3 + 2]) > .99 && Math.abs(N[a * 3] * N[c * 3] + N[a * 3 + 1] * N[c * 3 + 1] + N[a * 3 + 2] * N[c * 3 + 2]) > .99); return [new THREE.BufferAttribute(Q, 3), face, new THREE.BufferAttribute(E, 4)];
}
export function trim(scene, meshes, seen, cell = 11) {
  let before = 0, after = 0; const areas = [], done = new Map(); meshes.forEach((m, k) => {
    const g = m.geometry, I = g.index.array, P = g.attributes.position.array, n = I.length / 3, s = seen?.[k]; before += n; if (!s || s.n !== n) { after += n; return; }
    const area = new Map(); for (let t = 0; t < n; t++) { if (!(s.bits[t >> 3] >> (t & 7) & 1)) continue; const a = I[t * 3] * 3, b = I[t * 3 + 1] * 3, c = I[t * 3 + 2] * 3, x = (P[a] + P[b] + P[c]) / 3, z = (P[a + 2] + P[b + 2] + P[c + 2]) / 3, key = Math.floor((x + 1) / cell) + ',' + Math.floor((z + 4) / cell); let l = area.get(key); if (!l) area.set(key, l = []); l.push(I[t * 3], I[t * 3 + 1], I[t * 3 + 2]); after++; }
    for (const l of area.values()) { const q = new THREE.BufferGeometry(); for (const n in g.attributes) q.setAttribute(n, g.attributes[n]); q.setIndex(l); const box = new THREE.Box3(), v = new THREE.Vector3(); for (const i of l) box.expandByPoint(v.fromArray(P, i * 3)); q.boundingBox = box; q.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); const o = new THREE.Mesh(q, m.material); o.receiveShadow = true; o.matrixAutoUpdate = false; scene.add(o); areas.push({ o, full: q, l, m }); }
    m.visible = false; m.userData.whole = true; });
  return { count: [before, after], dispose() { for (const a of areas) { a.full.dispose(); a.low?.dispose(); } areas.length = 0; done.clear(); }, lean(on) { for (const a of areas) { if (on && !a.low && a.m.userData.blocks?.length) { let w = done.get(a.m); if (!w) done.set(a.m, w = lean(a.m.geometry, a.m.userData.blocks)); const q = new THREE.BufferGeometry(), l = []; for (let i = 0; i < a.l.length; i += 3) if (w[1](a.l[i], a.l[i + 1], a.l[i + 2])) l.push(a.l[i], a.l[i + 1], a.l[i + 2]); for (const n in a.full.attributes) q.setAttribute(n, n === 'position' ? w[0] : a.full.attributes[n]); q.setAttribute('aE', w[2]); q.setIndex(l); q.boundingBox = a.full.boundingBox; q.boundingSphere = a.full.boundingSphere; a.low = q; } a.o.geometry = on && a.low ? a.low : a.full; } } };
}
