// Velaneri, the drought village where the campaign begins.
import * as THREE from 'three';
import { makePhysics } from '../physics.js';
import { makeAir } from '../air.js';
import { buildVillage } from './village/place.js';
import { daylight } from './village/mood.js';
import { MARK, START, FACE, terrain, outside } from './village/plan.js';

export default {
  world: { grid: { cell: .42, nx: 100, nz: 190, ox: -14, oz: -36 }, floors: [0, .3, .6, .9, -.3], shade: { x: 1, y: 0, z: 2, w: 34, h: 34 }, sun: [.66, .62, -.12], terrain, outside },
  async build({ G, root, world, files, tick, later }) {
    const { E, ui, state } = G, A = await buildVillage(root, G.art, files, tick, world);
    const phys = makePhysics(root, E.rip, G.snd, world, { pots: [], ball: null, stones: [], crates: [], bells: [] }), air = makeAir(root);
    return { A, phys, things: [], moving: [], start: { at: START, face: FACE }, title: [[0, 2.2, 0], .08, .10, 18], view: { yaw: .1, pit: .14, dist: 5.4, left: 9, right: 9, look: [0, 1.35, 0] }, looks: [[0, 1.6, 4, .05, .06, 12]], filming: false,
      settle() { }, thin() { }, reset() { }, restore() { }, resume: () => false, welcome() { }, goal: () => ({ text: 'Find the house with the blue door.', done: false }), journal: () => '', before() { }, step(dt, t) { daylight(E.sun, E.PU, E.shafts); air.step(t); }, leave() { phys.dispose(); } };
  },
};
