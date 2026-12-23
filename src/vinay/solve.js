// Two-bone inverse kinematics: turn an upper and a lower bone so the end reaches a point, bending towards a given side.
import * as THREE from 'three';
const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), M = new THREE.Matrix4(), D = new THREE.Vector3(), K = new THREE.Vector3(), Pp = new THREE.Vector3();
// the turn that points a bone along dir with its front towards pole
export function aim(q, dir, pole) { Y.copy(dir).normalize(); X.crossVectors(Y, pole).normalize(); Z.crossVectors(X, Y); return q.setFromRotationMatrix(M.makeBasis(X, Y, Z)); }

export class Limb {
  constructor(upperToLower, lowerToEnd, pole) { this.a = upperToLower.length(); this.b = lowerToEnd.length(); this.u0 = aim(new THREE.Quaternion(), upperToLower, pole).invert(); this.l0 = aim(new THREE.Quaternion(), lowerToEnd, pole).invert(); this.u = new THREE.Quaternion(); this.l = new THREE.Quaternion(); this.knee = new THREE.Vector3(); this.stretch = 0; }
  // from: the hip or shoulder. to: where the ankle or wrist should be. Results are turns in the same space as the points
  // give: ease into full stretch instead of snapping straight, for a leg that carries nothing
  solve(from, to, pole, give = false) {
    const { a, b } = this; D.subVectors(to, from); const want = D.length(), full = (a + b) * .9985, soft = (a + b) * .955; let d = Math.min(Math.max(want, Math.abs(a - b) + .02), full); if (give && want > soft) d = soft + (full - soft) * (1 - Math.exp((soft - want) / (full - soft))); this.stretch = want / (a + b); D.divideScalar(want || 1);
    const h = (a * a - b * b + d * d) / (2 * d), r = Math.sqrt(Math.max(0, a * a - h * h)); Pp.copy(pole).addScaledVector(D, -pole.dot(D)).normalize(); K.copy(from).addScaledVector(D, h).addScaledVector(Pp, r); this.knee.copy(K);
    const end = this.end ??= new THREE.Vector3(); end.copy(from).addScaledVector(D, d); aim(this.u, Y.subVectors(K, from).clone(), pole).multiply(this.u0); aim(this.l, Y.subVectors(end, K).clone(), pole).multiply(this.l0); return this;
  }
}
