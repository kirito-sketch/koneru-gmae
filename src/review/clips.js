// What #animations plays. Every clip is an instruction to the same body and motion code the game uses, not a separate recording.
import { PACE } from '../vinay/body.js';
import { rnd, setSeed } from '../kit.js';
const Z = { x: 0, z: 1 }, W = PACE.walk, R = PACE.run, on = (a, b = 1e9, want = W, dir = Z) => t => t >= a && t < b ? { ...dir, want } : {};
// the lab floor: a flat lane, five steps like the ones in the court, a strip of uneven slabs and a wall
export const LAB = { flat: [-40, 40, -40, 40], stairs: { x0: 3, x1: 6, z: 3, n: 5, rise: .3, run: .36, land: 6 }, slabs: { x0: -6.2, x1: -3.4, z: 1, n: 10, d: .7 }, wall: [-12, -8, 4, 5] };
export function buildLab(w) { const s = LAB.stairs, q = LAB.slabs, slabs = []; w.pad(...LAB.flat, 0); for (let i = 0; i < s.n; i++) w.pad(s.x0, s.x1, s.z + i * s.run - .02, s.z + (i + 1) * s.run + .02, (i + 1) * s.rise); w.pad(s.x0, s.x1, s.z + s.n * s.run, s.z + s.n * s.run + s.land, s.n * s.rise); w.wall(...LAB.wall, -1, 1.7); setSeed(11); for (let i = 0; i < q.n; i++) for (let k = 0; k < 4; k++) { const h = Math.max(0, rnd(-.03, .14)), x = q.x0 + k * q.d, z = q.z + i * q.d; w.pad(x, x + q.d, z, z + q.d, h); slabs.push([x, z, q.d, h]); } return slabs; }
// at: x, z, heading, height. pre: seconds already played before the clip starts. go(t): what the player asks for. act: things he does. stage6: not rebuilt yet
export const CLIPS = [
  { id: 'idle', name: 'Idle', pre: 1, len: 26, at: [0, 0, 0] },
  { id: 'walk', name: 'Walk', pre: 2, len: 6, at: [0, -10, 0], go: on(-9) },
  { id: 'run', name: 'Run', pre: 2, len: 4, at: [0, -22, 0], go: on(-9, 1e9, R) },
  { id: 'startwalk', name: 'Start walking', pre: .1, len: 2.6, at: [0, -2, 0], go: on(.5) },
  { id: 'startrun', name: 'Start running', pre: .1, len: 2.4, at: [0, -6, 0], go: on(.5, 1e9, R) },
  { id: 'stop', name: 'Stop (walk)', pre: 2, len: 2.6, at: [0, -6, 0], go: on(-9, .9) },
  { id: 'stoprun', name: 'Stop (run)', pre: 2, len: 2.6, at: [0, -14, 0], go: on(-9, .8, R) },
  { id: 'pace', name: 'Walk to run', pre: 1.5, len: 5, at: [0, -14, 0], go: t => ({ ...Z, want: t > 1.2 && t < 3.6 ? R : W }) },
  { id: 'left', name: 'Turn left', pre: 1.5, len: 3, at: [0, -4, 0], go: t => ({ ...(t < .9 ? Z : { x: 1, z: 0 }), want: W }) },
  { id: 'right', name: 'Turn right', pre: 1.5, len: 3, at: [0, -4, 0], go: t => ({ ...(t < .9 ? Z : { x: -1, z: 0 }), want: W }) },
  { id: 'back', name: 'Turn 180', pre: 1.5, len: 3.4, at: [0, -4, 0], go: t => ({ x: t < .9 ? 0 : .02, z: t < .9 ? 1 : -1, want: W }) },
  { id: 'backrun', name: 'Turn 180 (run)', pre: 1.5, len: 3, at: [0, -8, 0], go: t => ({ x: t < .7 ? 0 : .02, z: t < .7 ? 1 : -1, want: R }) },
  { id: 'up', name: 'Stair ascent', pre: .2, len: 5, at: [4.5, 1.6, 0], go: on(.2, 4.2) },
  { id: 'down', name: 'Stair descent', pre: .2, len: 5, at: [4.5, 6.2, Math.PI, 1.5], go: on(.2, 4.2, W, { x: 0, z: -1 }) },
  { id: 'uneven', name: 'Uneven ground', pre: .2, len: 5.4, at: [-4.8, -.4, 0], go: on(.2, 4.7) },
  { id: 'wall', name: 'Into a wall', pre: .2, len: 4, at: [-10, 0, 0], go: on(.2, 3.4) },
  { id: 'jump', name: 'Jump', pre: .2, len: 2, at: [0, 0, 0], jump: .5 },
  { id: 'jumprun', name: 'Jump (running)', pre: 1.5, len: 2.4, at: [0, -9, 0], go: on(-9, 1e9, R), jump: .6 },
  { id: 'land', name: 'Landing', pre: 1.02, len: 1.4, at: [0, 0, 0], jump: -.62 },
  { id: 'kneel', name: 'Kneel', pre: .2, len: 4.4, at: [0, 0, 0], act: [[.4, h => h.kneel(1)], [2.9, h => h.kneel(0)]], stage6: 1 },
  { id: 'examine', name: 'Examine', pre: .2, len: 2, at: [0, 0, 0], act: [[.4, h => h.reach('touch')]], prop: 'stele', stage6: 1 },
  { id: 'pick', name: 'Pick up', pre: .2, len: 2.2, at: [0, 0, 0], act: [[.4, h => h.reach('pick')]], prop: 'leaf', stage6: 1 },
  { id: 'water', name: 'Touch water', pre: .2, len: 2, at: [0, 0, 0], act: [[.4, h => h.reach('touch')]], prop: 'basin', stage6: 1 },
  { id: 'push', name: 'Push pillar', pre: .2, len: 2, at: [0, 0, 0], act: [[.4, h => h.reach('push')]], prop: 'pillar', stage6: 1 },
  { id: 'lever', name: 'Pull lever', pre: .2, len: 2.6, at: [0, 0, 0], act: [[.4, h => h.reach('lever')]], prop: 'lever', stage6: 1 },
  { id: 'tap', name: 'Tap gate', pre: .2, len: 2.6, at: [0, 0, 0], act: [[.4, h => h.tap()]], prop: 'gate', stage6: 1 },
];
