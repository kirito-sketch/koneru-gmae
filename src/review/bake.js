// Plays a clip through the real body and motion code at 60 steps a second and keeps every pose, so it can be scrubbed both ways.
import * as THREE from 'three';
import { makeBody, PACE } from '../vinay/body.js';
export const FPS = 60;
// how he got about before: his old speeds, instant direction changes, and the old walk blend that read the wished-for speed
function firstBody(pos) {
  const B = { pos, face: 0, speed: 0, air: false, landed: 0, turn: 0, acc: 0 }; let vy = 0; B.still = () => { B.speed = vy = 0; B.air = false; }; B.leap = () => { if (!B.air) { vy = 4.7; B.air = true; } };
  B.step = (dt, { x = 0, z = 0, want = 0, ground, blocked }) => { B.landed = 0; want = want === PACE.walk ? 3.9 : want === PACE.run ? 6.2 : want; const l = Math.hypot(x, z) || 1; x /= l; z /= l; const was = B.speed; B.speed += (want - was) * (1 - Math.exp(-dt * (B.air ? 2.5 : want ? 16 : 18))); B.turn = 0; if (want) { const a = Math.atan2(x, z) - B.face, d = Math.atan2(Math.sin(a), Math.cos(a)); B.turn = -d * 3; B.face += d * (1 - Math.exp(-dt * 18)); }
    if (B.speed > .05) { const dx = want ? x : Math.sin(B.face), dz = want ? z : Math.cos(B.face), s = B.speed * dt, gy = pos.y; if (!blocked(pos.x + dx * s, pos.z, gy)) pos.x += dx * s; if (!blocked(pos.x, pos.z + dz * s, gy)) pos.z += dz * s; } B.acc = (B.speed - was) / dt;
    const gy = ground(pos.x, pos.z, pos.y + .1); if (B.air) { vy -= 13 * dt; pos.y += vy * dt; if (vy < 0 && pos.y <= gy) { pos.y = gy; B.air = false; B.landed = Math.min(1, Math.max(.3, -vy / 7)); } } else pos.y += (gy - pos.y) * (1 - Math.exp(-dt * 16)); }; return B;
}
export function makeActor(hero, world, first) {
  const pos = new THREE.Vector3(), B = first ? firstBody(pos) : makeBody(pos), bones = hero.mesh.skeleton.bones, ground = (x, z) => { const g = world.groundAt(x, z, pos.y + (first ? .1 : .25)); return g < -90 ? pos.y : g; }, v = new THREE.Vector3(), q = new THREE.Quaternion(), e = {}; let steps = [], clock = 0;
  hero.step = (side, hard) => steps.push([side, hard]);
  const A = {
    hero, B, pos, get steps() { return steps; }, clear() { steps = []; },
    start([x, z, face, y = 0]) { pos.set(x, y, z); B.face = face; B.still(); hero.root.position.copy(pos); hero.root.rotation.y = face; hero.reset?.(); hero.kneel(0, true); steps = []; },
    step(dt, want = {}) { B.step(dt, { ...want, ground: world.groundAt, blocked: world.blocked }); if (B.landed) hero.land(B.landed); hero.root.position.copy(pos); hero.root.rotation.y = B.face; clock += dt; first ? hero.update(dt, B.speed, clock, { air: B.air, turn: B.turn, acc: B.acc, ground }) : hero.update(dt, { air: B.air, ground }); },
    // one clip, start to end
    bake(c) {
      A.start(c.at); const pre = Math.round((c.pre || 0) * FPS), n = Math.round(c.len * FPS), F = [], acts = [...(c.act || [])]; let leapt = false; clock = 0;
      for (let i = -pre; i <= n; i++) { const t = i / FPS; if (i > -pre) { while (acts[0] && t >= acts[0][0]) acts.shift()[1](hero); if (c.jump !== undefined && !leapt && t >= c.jump) { leapt = true; B.leap(); } A.step(1 / FPS, c.go?.(t) || {}); } if (i >= 0) F.push(A.keep(t)); steps = i < 0 ? [] : steps; } return F;
    },
    keep(t) { hero.root.updateMatrixWorld(true); const f = { t, p: pos.clone(), yaw: hero.root.rotation.y, q: new Float32Array(bones.length * 4), h: bones[0].position.clone(), speed: Math.hypot(B.vx ?? NaN, B.vz ?? 0) || B.speed, air: B.air, steps, state: hero.state ?? '', w: hero.weights ? { ...hero.weights } : null, joints: bones.map(b => v.setFromMatrixPosition(b.matrixWorld).toArray()), feet: first ? null : hero.feet.map(f => ({ on: f.planted && !B.air, at: f.at.toArray(), to: f.to.toArray(), pitch: f.shown })), hands: first ? null : [hero.hands.L, hero.hands.R] }; steps = []; bones.forEach((b, i) => b.quaternion.toArray(f.q, i * 4)); return f; },
    show(F, t) { const x = Math.min(F.length - 1, Math.max(0, t * FPS)), i = Math.floor(x), k = x - i, a = F[i], b = F[Math.min(i + 1, F.length - 1)]; hero.root.position.lerpVectors(a.p, b.p, k); hero.root.rotation.y = a.yaw + Math.atan2(Math.sin(b.yaw - a.yaw), Math.cos(b.yaw - a.yaw)) * k; bones[0].position.lerpVectors(a.h, b.h, k); bones.forEach((o, j) => { o.quaternion.fromArray(a.q, j * 4).slerp(q.fromArray(b.q, j * 4), k); }); hero.root.updateMatrixWorld(true); e.a = a; return a; },
  };
  return A;
}
// how far each boot drifts while it should be holding still: the lowest part of the sole, in millimetres per metre travelled
export function slip(F, sole) {
  let slid = 0, gone = 0, worst = 0; for (let i = 1; i < F.length; i++) { gone += Math.hypot(F[i].p.x - F[i - 1].p.x, F[i].p.z - F[i - 1].p.z); for (const s of [0, 1]) { const a = sole(F[i - 1], s), b = sole(F[i], s); if (a && b && a.k === b.k) { const d = Math.hypot(b.x - a.x, b.z - a.z); slid += d; worst = Math.max(worst, d * FPS); } } } return { slid, gone, worst };
}
