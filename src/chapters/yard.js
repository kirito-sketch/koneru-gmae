// Test yard: a paved square with its own floors, pool and light. Only reachable with #rooms. It exists to prove that
// chapters can be built, left and returned to without anything of one place staying behind in another.
import * as THREE from 'three';
import { Build, M, U, setSeed } from '../kit.js';
import { buildInto, wall, post, floor, pad, wallBox } from '../masonry.js';
import { waterMat } from '../water.js';
import { makePhysics } from '../physics.js';
import { makeAir, makeSky } from '../air.js';
import { mood } from './court/mood.js';

const inside = (x, z) => x > 2 && x < 5 && z > 2 && z < 5, level = { y: -.6 };
export default {
  world: { grid: { cell: .36, nx: 40, nz: 40, ox: -7, oz: -7 }, floors: [0, 0], shade: { x: 0, y: 0, z: 0, w: 14, h: 14 }, water: { level, bed: -1.6, inside, open: inside, area: [1.9, 1.9, 5.1, 5.1], height: [0, -1.5], green: [3.5, 3.5, 1], pool: { rip: [1.5, 1.5, 4, 4], edge: [2, 5, 5], cut: [-99, -99] } } },
  async build({ G, root, world, tick }) {
    const { E, ui, state } = G; buildInto(world); setSeed(5); await tick('Sweeping the yard');
    const b = new Build(); floor(b, -6, 6, -6, 6, 0, inside); pad(-6, 6, -6, 6, 0); wallBox(2, 5, 2, 5); b.box(3.5, -1.9, 3.5, 3.2, .3, 3.2); for (const s of [-1, 1]) { wall(b, -6, s * 6.4, 6, s * 6.4, -1, 1.6); wall(b, s * 6.4, -6, s * 6.4, 6, -1, 1.6); wallBox(-6.8, 6.8, s * 6.4 - .4, s * 6.4 + .4); wallBox(s * 6.4 - .4, s * 6.4 + .4, -6.8, 6.8); } post(b, -3, -3, 0, 1.4); wallBox(-3.6, -2.4, -3.6, -2.4);
    root.add(b.mesh(M.stone), makeSky()); const w = new THREE.Mesh(new THREE.PlaneGeometry(3, 3).rotateX(-Math.PI / 2), waterMat([0, 1, 2, 3].map(() => new THREE.Vector3(3.5, 0, 3.5)), new THREE.Vector3(), 0)); w.position.set(3.5, level.y, 3.5); w.renderOrder = 2; w.layers.set(1); root.add(w);
    const phys = makePhysics(root, E.rip, G.snd, world, { pots: [[-1, 0, 2, 1], [-2, 0, 2.4, .8]] }), air = makeAir(root);
    return {
      phys, things: [{ x: -3, z: -3, y: 1.4, r: 1.8, t: () => 'Return to the court', f: () => G.travel('court') }], moving: [], start: { at: [0, 0, 4], face: 3.1 }, title: [[0, .5, 0], .45, .3, 20], view: { yaw: .44, pit: .49, dist: 15, left: 1, right: .75, look: [0, 1.1, -1] }, looks: [[0, 0, 0, .44, .4, 20]], filming: false,
      settle() { }, thin() { }, reset() { U.uWY.value = level.y; U.uSpread.value = 200; U.uLife.value = 1; E.rip.on = true; }, restore() { }, resume: () => false, welcome() { state.yard.visits++; ui.say(`Test yard, visit ${state.yard.visits}. ` + Object.entries(G.took).map(([k, v]) => `${k} ready in ${(v / 1000).toFixed(1)} s`).join(', ') + '.', 6); },
      goal: () => ({ text: 'A test yard. Go back to the court from the post.', done: false }), journal: () => '', before() { }, step(dt, t) { mood(E.sun, E.PU, 0, 0, E.shafts); air.step(t); }, leave() { phys.dispose(); },
    };
  },
};
