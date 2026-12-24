import { softenNormals } from './paint-normal.js';
// The explorer. Shape, skin weights and picture come from tools/vinay/build.py, which builds him from the turnaround sheet part by part.
// How he moves is in vinay/: gaits.js holds the authored poses, motion.js plants the feet and puts it all together.
import * as THREE from 'three';
import { patch, loadTexture, base } from './kit.js';
import { MOVES } from './shadow.js';
import { makeMotion } from './vinay/motion.js';

const V3 = THREE.Vector3;
export function skinShape({ n, t, data }) {
  const buf = Uint8Array.from(atob(data), c => c.charCodeAt(0)).buffer, g = new THREE.BufferGeometry(); let at = 0; const take = (T, k) => { const a = new T(buf.slice(at, at + k * T.BYTES_PER_ELEMENT)); at += k * T.BYTES_PER_ELEMENT; return a; }, set = (name, a, k, norm = false) => g.setAttribute(name, new THREE.BufferAttribute(a, k, norm));
  set('position', Float32Array.from(take(Int16Array, n * 3), v => v / 16000), 3); g.setIndex(new THREE.BufferAttribute(take(Uint16Array, t * 3), 1)); set('skinIndex', take(Uint8Array, n * 4), 4); set('skinWeight', take(Uint8Array, n * 4), 4, true); set('normal', take(Int8Array, n * 3), 3, true); if (buf.byteLength - at >= n * 4) set('uv', take(Uint16Array, n * 2), 2, true); if (g.attributes.uv) softenNormals(g); g.computeBoundingSphere(); return g;
}
// a plain copy of somebody that only the moving shadow sees: a shadow does not need fingers or eyelids
export function shadowOf(mesh, shape) { const s = new THREE.SkinnedMesh(shape, mesh.material); s.bind(mesh.skeleton, mesh.bindMatrix); s.layers.set(MOVES); s.frustumCulled = false; s.userData.caster = true; mesh.userData.airy = true; return s; }

// a person's baked picture, a little calmer and brighter than it was painted
export const paint = map => patch(new THREE.MeshStandardMaterial({ map, roughness: .78, metalness: 0 }), { fbody: '{ float l=dot(diffuseColor.rgb,vec3(.3,.6,.1)); diffuseColor.rgb=mix(vec3(l),diffuseColor.rgb,.86)*1.5; }' });

export async function makeHero() {
  const [d, map] = await Promise.all([fetch(base + 'assets/vinay.json').then(r => r.json()), loadTexture('assets/vinay.webp', { srgb: true, flip: false })]);
  const m = paint(map);
  const bones = {}, list = d.bones.map(([n, , x, y, z]) => { const o = new THREE.Bone(); o.name = n; o.userData = { n, x, y, z }; bones[n] = o; return o; }); d.bones.forEach(([, p, x, y, z], i) => { const q = p ? bones[p].userData : { x: 0, y: 0, z: 0 }; list[i].position.set(x - q.x, y - q.y, z - q.z); if (p) bones[p].add(list[i]); });
  const mesh = new THREE.SkinnedMesh(skinShape(d.full), m); mesh.add(bones.hips); mesh.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(list)); mesh.receiveShadow = true; mesh.frustumCulled = false;
  const root = new THREE.Group(); root.add(mesh, shadowOf(mesh, skinShape(d.low))); const rest = Object.fromEntries(d.bones.map(([n, , x, y, z]) => [n, new V3(x, y, z)]));
  return Object.assign(makeMotion(root, bones, rest, { arms: { L: 13, R: 13 } }), { mesh });
}
