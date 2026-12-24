// What Level 2 brings with it: the rope that moves, the cup, the leaf, and the weeds over the marker stone. Everything else already stands in the village.
import * as THREE from 'three';
import { M, Build, clamp, smooth } from '../../kit.js';
import { WHEEL, GROOVE } from '../village/fork.js';
import { WELL, MARKER } from '../village/plan.js';

const HEMP = 0xb79c6c, DAMP = 0x6b5535, DOWN = -4.95;
const HAND = [WELL[0] + .16, 1.70, WELL[1] - 1.02];                                      // where the end of the rope is while nobody pulls: over the coping, by Suri
export const PULL = 1.66, KNOTS = [2.30, 3.75, 5.02];                                     // one pull, and where the knots are: metres of rope above the bucket, newest last
export const RIM = [WELL[0] - .66, 1.636, WELL[1] - .72];                                // where the raised bucket stands on the coping
// Suri's rope over the pulley. It is worked out from one number, how much has been hauled, so it can be stopped, saved and picked up anywhere
export function makeRope(root, bucket) {
  const rod = (c, r = .013) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 6).translate(0, .5, 0), M.plain), n = m.geometry.attributes.position.count, k = new THREE.Color(c), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); m.geometry.setAttribute('color', new THREE.BufferAttribute(a, 3)); m.frustumCulled = false; root.add(m); return m; };
  const drop = rod(HEMP), wet = rod(DAMP, .0145), slant = rod(HEMP), knots = KNOTS.map(() => { const b = new Build(); b.add(new THREE.TorusKnotGeometry(.021, .011, 28, 5, 2, 3), undefined, undefined, undefined, 0xc9ae7c); const m = b.mesh(M.plain, false); root.add(m); return m; }), a = new THREE.Vector3(), d = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), hand = new THREE.Vector3(), tail = new Build();
  tail.tube([[HAND[0], HAND[1], HAND[2]], [HAND[0] + .10, 1.05, HAND[2] - .16], [HAND[0] + .32, .60, HAND[2] - .34], [HAND[0] + .62, .60, HAND[2] - .20], [HAND[0] + .55, .605, HAND[2] + .06], [HAND[0] + .28, .60, HAND[2] - .02], [HAND[0] + .42, .612, HAND[2] - .28]], .013, HEMP, 26, 5, 1); const loose = tail.mesh(M.plain); root.add(loose);
  { const b = new Build(); b.add(new THREE.TorusGeometry(GROOVE, .013, 5, 12, Math.PI), [WHEEL[0], WHEEL[1], WHEEL[2]], [0, Math.PI / 2, 0], undefined, HEMP); const m = b.mesh(M.plain); root.add(m); loose.userData.over = m; }
  const top = WHEEL[1], far = WHEEL[2] + GROOVE, near = WHEEL[2] - GROOVE, X = WHEEL[0], R = { hauled: 0, all: [drop, wet, slant, loose, loose.userData.over, ...knots],
    // hauled: metres in. to: where the hands hold it, or nothing while Suri keeps it at the coping
    set(hauled, to, onRim = 0) {
      R.hauled = hauled; const y = Math.min(DOWN + hauled, 1.72); if (onRim) { const e = smooth(0, 1, onRim), lift = Math.sin(Math.PI * onRim) * .16; bucket.position.set(WELL[0] + (RIM[0] - WELL[0]) * e, 1.72 + (RIM[1] - 1.72) * e + lift, WELL[1] + .12 + (RIM[2] - WELL[1] - .12) * e); bucket.rotation.y = e * .8; } else { bucket.position.set(WELL[0], y, WELL[1] + .12); bucket.rotation.set(Math.sin(hauled * 9) * .03, hauled * .8, 0); }
      const bx = bucket.position.x, by = bucket.position.y + .43, bz = bucket.position.z; a.set(X, top, far); d.set(bx - X, by - top, bz - far); const L = d.length(); drop.position.copy(a); drop.scale.set(1, L, 1); drop.quaternion.setFromUnitVectors(up, d.normalize()); const w = Math.min(1.05, L); wet.position.set(bx, by, bz); wet.scale.set(1, w, 1); wet.quaternion.setFromUnitVectors(up, d.clone().negate());
      hand.set(...(to || HAND)); a.set(X, top, near); d.copy(hand).sub(a); const S = d.length(); slant.position.copy(a); slant.scale.set(1, S, 1); d.normalize(); slant.quaternion.setFromUnitVectors(up, d);
      knots.forEach((m, i) => { const s = KNOTS[i], over = s - L; if (over < 0) m.position.set(bx, by, bz).lerp(new THREE.Vector3(X, top, far), s / L); else m.position.copy(a).addScaledVector(d, over); m.visible = over < S - .02 && m.position.y > .74; });
    } };
  return R;
}
export function makeCup(root) {
  const b = new Build(); b.lathe([[0, 0], [.030, 0], [.031, .006], [.035, .05], [.040, .092], [.0415, .094], [.038, .092], [.033, .05], [.028, .010], [0, .010]], [0, 0, 0], 0xc99a4a, 14); for (const y of [.03, .062]) b.add(new THREE.TorusGeometry(.0345 + y * .04, .0014, 4, 16), [0, y, 0], [Math.PI / 2, 0, 0], undefined, 0xa87a34); const m = b.mesh(M.brass); m.castShadow = false;
  const water = new THREE.Mesh(new THREE.CircleGeometry(.037, 14).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x5d7f8c, roughness: .06, metalness: .55 })); water.position.y = .078; m.add(water); root.add(m); return Object.assign(m, { water });
}
export function makeLeaf(root) { const s = new THREE.Shape(); s.moveTo(0, -.085); s.bezierCurveTo(.034, -.05, .032, .03, 0, .085); s.bezierCurveTo(-.026, .03, -.034, -.05, 0, -.085); const g = new THREE.ShapeGeometry(s, 6).rotateX(-Math.PI / 2), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, Math.abs(P.getX(i)) * .35 + Math.abs(P.getZ(i)) ** 2 * 2.2); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0xd8c23e, side: THREE.DoubleSide, emissive: 0x3a3208 })); m.castShadow = true; m.visible = false; root.add(m); return m; }
// weeds in front of the marker stone. gone: 0 there, 1 pulled aside
export function makeWeeds(root, mat, cut) { const g = new THREE.Group(), geo = cut('weed'), list = [[-.30, -.24, .95, .3], [-.36, .02, 1.05, 1.4], [-.30, .26, .9, 2.2], [-.44, -.10, .8, 2.9], [-.42, .18, .85, .8]].map(([x, z, s, a]) => { const m = new THREE.Mesh(geo, mat); m.position.set(MARKER[0] + x, 0, MARKER[1] + z); m.rotation.y = a; m.scale.setScalar(s); m.userData = { a, s }; m.receiveShadow = true; g.add(m); return m; }); root.add(g); return { g, set(v) { g.visible = v < 1; list.forEach((m, i) => { const k = clamp(v * 1.5 - i * .1); m.rotation.set(0, m.userData.a, k * (i % 2 ? 1.5 : -1.5), 'YXZ'); m.scale.setScalar(m.userData.s * (1 - k * .55)); m.position.y = -k * .12; }); } }; }
