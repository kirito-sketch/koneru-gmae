// Downloads. Shared pictures are fetched once; a chapter's own files come and go with it.
import * as THREE from 'three';
import { U, loadTexture, pixels, base } from './kit.js';
import { loadSeen } from './seen.js';

// the shadow theatre's painted pieces
export const puppets = art => [['pup', 'assets/puppets.webp'], ['nerali', 'assets/puppets/nerali.webp'], ['boy', 'assets/puppets/boy.webp']].map(([k, f]) => new Promise((r, e) => { const i = art[k] = new Image(); i.onload = r; i.onerror = e; i.src = base + f; }));

// surfaces, plants, carvings and puppets that every place can use
export function shared(art, withPuppets = true) {
  const surfaces = [['uStoneA', 'stone'], ['uGrassA', 'grass'], ['uEarthA', 'earth'], ['uWoodA', 'wood'], ['uBarkA', 'bark']];
  return [
    ...surfaces.flatMap(([k, f]) => [loadTexture(`assets/${f}.jpg`, { repeat: true }).then(t => U[k].value = t), loadTexture(`assets/${f}_n.jpg`, { repeat: true }).then(t => U[k.slice(0, -1) + 'N'].value = t)]),
    loadTexture('assets/plants.webp', { srgb: true }).then(t => art.plants = t), loadTexture('assets/carvings.webp', { srgb: true }).then(t => art.carve = t), loadTexture('assets/carvings_h.webp').then(t => art.bump = t), pixels('assets/carvings_h.webp').then(p => Object.assign(art, p)),
    ...(withPuppets ? puppets(art) : []),
    document.fonts?.load('30px Macondo').catch(() => { }),
  ].filter(Boolean);
}

// Baked bounce light: two pictures holding a grid of points, unpacked into 3D textures.
const blank = new THREE.Data3DTexture(new Uint8Array(4), 1, 1, 1); blank.needsUpdate = true; U.uGA.value = U.uGD.value = blank;
export async function loadLight([amount, from, about]) {
  const [a, d, j] = await Promise.all([pixels(amount), pixels(from), fetch(base + about).then(r => r.json())]), [x, y, z] = j.n;
  const mk = p => { const o = new Uint8Array(x * y * z * 4); for (let k = 0; k < z; k++) for (let q = 0; q < y; q++) { const s = ((Math.floor(k / j.cols) * y + q) * p.w + (k % j.cols) * x) * 4; o.set(p.d.subarray(s, s + x * 4), (k * y + q) * x * 4); } const t = new THREE.Data3DTexture(o, x, y, z); t.format = THREE.RGBAFormat; t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t; };
  return { a: mk(a), d: mk(d), min: j.min, max: j.max };
}

// Returns [jobs, files]. files.apply() switches the light on, files.dispose() gives everything back.
// near: he is already in the place this level shares, so only the level's own extra files are needed
export function own(def, near = false) {
  const got = {}, textures = [];
  const jobs = Object.entries(near ? def.extra || {} : { ...def.files, ...def.extra }).map(([k, f]) => k === 'light' ? loadLight(f).then(l => got.light = l).catch(() => { }) : k === 'seen' ? loadSeen(f).then(s => got.seen = s) : loadTexture(...f).then(t => { got[k] = t; textures.push(t); }));
  got.apply = () => { const l = got.light; if (!l) return; U.uGA.value = l.a; U.uGD.value = l.d; U.uG0.value.set(...l.min); U.uG1.value.set(...l.max); U.uGOn.value = 1; };
  got.dispose = () => { textures.forEach(t => t.dispose()); if (got.light) { U.uGA.value = U.uGD.value = blank; got.light.a.dispose(); got.light.d.dispose(); } };
  return [jobs, got];
}
