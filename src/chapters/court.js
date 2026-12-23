// Chapter 1. The dry court, three stones, one lever, and the river's return.
import { U, lerp, smooth } from '../kit.js';
import { makePhysics } from '../physics.js';
import { trim } from '../seen.js';
import { makeAir } from '../air.js';
import { buildPlace, PIL, PILZ, BED, TANK, level } from './court/place.js';
import { makeEnding } from './court/ending.js';
import { mood } from './court/mood.js';
import { LEAVES, SHRINE, MEMORY, LANDING, SCRATCH, GATE, HINTS, SIGNS } from '../text.js';

const GOAL = [0, 1, 2], CELLS = [2, 0, 1], START = [-4.6, -3, 14.6];
const MEMSHOT = [[-14.95, 3.15, -4.6], .0, .06, 10.6], GATESHOT = [[12.6, 4.4, -9], .30, .06, 12.5];
const TASK = { dry: 'The court is dry. Find out why.', hall: 'Climb to the old hall and touch the blue water.', set: 'Set the three stones, then pull the brass lever.', done: 'The river is home.' };

// loose things: [x, y, z, size]
const LAYOUT = {
  pots: [[-7.6, 0, 1.6, 1.15], [-8.2, 0, 1.0, .9], [-8.3, 0, 1.9, 1.0], [-1.5, 0, -3.3, 1.1], [-2.2, 0, -3.5, .85], [-3.0, 0, 5.7, 1.0], [-16.7, 1.5, 1.5, 1.2], [-16.9, 1.5, .5, .95], [-7.9, -3, 13.2, 1.1], [-8.1, -3, 14.0, .9], [-1.3, -3, 13.6, 1.0], [5.35, 0, -3.35, .95], [-.6, 0, -3.4, .8], [.5, 0, -3.5, .7]],
  ball: [-4.4, 0, 5.0, .33],
  stones: [[-5.9, 0, 5.5, .2], [-5.4, 0, 5.8, .15], [-6.2, 0, 5.9, .13], [-15.6, 1.5, -.8, .2], [-15.1, 1.5, -.4, .14], [-3.3, 0, -3.4, .17], [-6.3, 0, -4.6, .16]],
  crates: [[-7.4, -3, 15.6, .62, .3], [-6.6, -3, 16.1, .5, 1.0], [-7.2, -2.3, 15.7, .44, .7]],
  bells: { x: -10.95, y: 5.55, z: [-4.3, -2.0, .3] },
  // floors and walls that only loose things can reach: x0, x1, y0, y1, z0, z1
  floors: [[-1, 29, -5.7, -4.7, -10, 15], [-30, -.9, -4.1, -3.1, 6, 40], [-.9, 30, -3.6, -2.6, 14.5, 40]],
  walls: [[-.3, 28, -5, -1, 13.7, 14.6], [27.7, 28.6, -5, 1, -10, 14], [-9, 9, -4, -.1, 3.9, 4.6]],
};

export default {
  world: {
    grid: { cell: .36, nx: 80, nz: 80, ox: -18.4, oz: -10.2 }, floors: [5, -10], shade: { x: 3, y: 0, z: 0, w: 27, h: 24 },
    water: { level, bed: BED, inside: (x, z) => x > -.2 && x < 27.6 && z < 13.7 && z > -9.6 && !(x < 9.6 && z < 4.7), open: (x, z) => x > 0 && x < 27.4 && z < 13.5 && z > -9.4 && !(x < 9.8 && z < 5.3), ...TANK },
  },

  async build({ G, root, world, files, tick, later }) {
    const { $, P, V, E, ui, snd, hero, state } = G, { say } = ui, rip = E.rip;
    const A = await buildPlace(root, { ...G.art, name: files.name }, tick, world); A.gateKnock = 0;
    const phys = makePhysics(root, rip, snd, world, LAYOUT), c = () => state.court, seek = () => state.mode === 'seek';
    const moving = [A.gate, A.lever, ...A.pages.map(p => p.g)], air = makeAir(root);
    let trimmed = null, leverT = 0, leverOn = false, leverTry = 0, memT = 99, memV = 0, asked = false;

    const place = { dry: 1, vinay: P.stand };
    const end = makeEnding({ A, snd, hero, phys, rip, scene: root, place, $, calm: G.calm, body: G.body, height: () => E.H * E.q, shake: v => { V.shake = Math.max(V.shake, v); }, turned(n) { c().card = n; G.save(); } });
    const setTurn = () => A.pillars.forEach((p, i) => { p.a = p.g.rotation.y = -c().turn[i] * Math.PI / 2; });
    const right = () => c().turn.every((v, i) => v === GOAL[i]);

    const act = {
      turn(i) {
        const s = c(); if (s.done || P.busy > 0) return; s.turn[i] = (s.turn[i] + 1) % 4; A.pillars[i].a -= Math.PI / 2; hero.reach('push'); snd.grind(.5); P.busy = .55;
        for (let k = 0; k < 3; k++) later(() => phys.puff(PIL[i], .25, PILZ + .9, 6, 0xd8c4ac, 1.1, .3, .1), k * 200);
        later(() => { snd.thud(); snd.note([0, 2, 3, 4][s.turn[i]]); V.shake = .10; if (!seek()) say(`The stone shows ${SIGNS[s.turn[i]]}.`, 2.4); G.save(); }, 480);
      },
      // the lever is the only judge of the three stones
      lever() {
        const s = c(); if (s.done || P.busy > 0) return;
        if (!right()) { hero.reach('push'); snd.wood(.8); snd.knock(.5); P.busy = .9; leverTry = 1; V.shake = .06; s.pulls++; phys.puff(A.GX, 3.3, A.GZ + 1, 6, 0xd8c4ac, .7, .1, 1.6); G.save(); hint(); return; }
        hero.reach('lever'); P.busy = 1.7; leverOn = true; s.done = true; s.card = 0; s.named = false; G.save(); snd.hush(true); snd.grind(1.2, .22); later(() => { snd.thud(); snd.clink(); V.shake = .2; solve(); }, 1150);
      },
      mem() { if (memT < 9) return; memT = 0; c().hall = true; hero.reach('touch'); snd.pool(); ui.goal(); V.shot(MEMSHOT, 9.5); MEMORY.forEach((m, i) => later(() => { say(m, 3.4); snd.note([0, 2, 3][i], .06); }, 1500 + i * 2500)); G.save(); },
      verse() { hero.reach('touch'); c().shrine = true; snd.note(3, .06); say(SHRINE, 8); ui.goal(); G.save(); },
      read(text, view) { snd.paper(); say(text, 6.5); if (view) V.shot(view, 5.2); },
      page(p) { if (p.got) return; hero.reach('pick'); p.got = true; p.g.visible = false; c().leaves[p.i] = 1; snd.paper(); ui.newNote(); say(LEAVES[p.i][1], 9); G.save(); },
    };
    // Wanderer gets help after a failed pull, one step at a time. Seeker only hears the wood.
    function hint() { const s = c(); if (seek()) { say('It will not move.', 3); return; } say('It will not move.', 2); const h = s.pulls > 2 ? 2 : s.shrine ? 1 : 0; later(() => { if (G.playing && !c().done) say(HINTS[h], 6.5); }, 2100); if (h === 2) { asked = true; ui.newNote(); } }
    function solve() { ui.goal(); G.save(); ui.quiet(); end.begin(finale); }
    function finale() { c().named = true; G.save(); ui.open('end'); const n = c().leaves.filter(Boolean).length; $('found').textContent = n === 3 ? 'You found all three palm leaves.' : `You found ${n} of 3 palm leaves. The rest are still in the court.`; }

    const open = t => () => !c().done && t;
    const things = [
      ...PIL.map((x, i) => ({ x, z: PILZ, y: 1.4, r: 2.2, t: open('Turn the stone'), f: () => act.turn(i) })),
      { x: 7.9, z: -2.9, y: 1.6, r: 2.0, t: open('Pull the lever'), f: act.lever },
      { x: -13.6, z: .4, y: 2.4, r: 2.1, t: () => memT > 9 && (c().hall ? 'Touch the water again' : 'Touch the water'), f: act.mem },
      { x: -7.5, z: -8.4, y: 1.9, r: 2.1, t: () => 'Read the shrine', f: act.verse },
      { x: 8.4, z: 3.2, y: 1.0, r: 1.7, t: () => 'Look at the gate', f: () => act.read(c().named ? 'Nerali.' : GATE, GATESHOT) },
      { x: -4.5, z: 8.75, y: -.6, r: 1.25, t: () => 'Read the step', f: () => act.read(LANDING) },
      { x: -16.7, z: 2.5, y: 2.9, r: 1.5, t: () => 'Read the scratches', f: () => act.read(SCRATCH) },
      ...A.pages.map(p => ({ x: p.x, z: p.z, y: p.g.position.y + .2, r: 1.7, t: () => !p.got && 'Pick up the leaf', f: () => act.page(p) })),
    ];

    return {
      A, act, things, phys, end, place, moving, near: A.fg, shots: [MEMSHOT, GATESHOT],
      start: { at: START, face: 2.9 }, title: [[2.2, .5, -1.5], .45, .27, 23], sketch: [[4.4, .8, -.4], .40, .30, 13.5],
      view: { yaw: .44, pit: .49, dist: 19.5, left: 1.0, right: .75, look: [1.5, 1.1, -1.6] },
      looks: [[2, 0, 0, .44, .4, 26], [-13, 2, -3, 1.2, .2, 14], [12, 0, -6, .3, .4, 16], [-8, -2, 13, .44, .4, 16]],
      get trimmed() { return trimmed; }, get filming() { return end.on; }, get fade() { return 1 - end.dip * end.dip * .92; },
      film: k => end.view(k), next: () => end.next(),

      settle(whole) { if (!whole) trimmed = trim(root, [A.stone, A.bark], files.seen); },
      thin(thin, few) { trimmed?.lean(thin); A.thin.forEach(m => { m.userData.all ??= m.count; m.count = Math.round(m.userData.all * few); }); A.fg.visible = E.W / E.H > 1.25; },
      showAll() { const wasDry = !c().done; end.restored(false); mood(E.sun, E.PU, 0, 0); end.motes.visible = true; A.memory.value = 1; A.memLines.opacity = 1; return () => wasDry ? end.dry() : end.restored(c().named); },

      // put the court back the way he found it, then bring in what the save remembers
      reset() { asked = false; memT = 99; memV = 0; setTurn(); leverOn = false; leverT = 0; A.pages.forEach(p => { p.got = false; p.g.visible = true; }); end.dry(); place.dry = 1; },
      restore() { const s = c(); setTurn(); A.pages.forEach(p => { if (s.leaves[p.i]) { p.got = true; p.g.visible = false; } }); if (s.hall) memV = 1; if (s.done) { leverT = 1; leverOn = true; end.restored(s.named); } },
      // true when the chapter takes the camera itself: the ending was left half way
      resume() { const s = c(); if (!s.done || s.named) return false; end.resume(s.card, finale); return true; },
      welcome(first) { if (!c().done && !c().hall) later(() => G.playing && !end.on && say(G.touch ? 'Tap the ground to walk. Drag to look around.' : 'Click the ground to walk, or use W\u00a0A\u00a0S\u00a0D. Space to jump, Shift to run.', 6), first ? 4300 : 2600); },

      goal() { const s = c(); return { done: s.done, text: s.done ? TASK.done : seek() ? TASK.dry : !s.hall && !s.shrine ? TASK.hall : TASK.set }; },
      journal(add, signs) {
        const s = c(), three = signs(CELLS.map((k, i) => [k, SIGNS[i]]));
        if (s.hall) add('In the hall', MEMORY.join(' '), three); if (s.shrine) add('At the shrine', SHRINE); s.leaves.forEach((v, i) => v && add(...LEAVES[i])); if (asked && !s.done && !s.hall && !seek()) add('The three signs', 'From left to right, facing the gate.', three); if (s.named) add('Nerali', 'She who waits for the last pot.');
        return `${s.leaves.filter(Boolean).length} of 3 palm leaves`;
      },

      before(dt, paused) { if (!paused) end.step(dt); memT += dt; leverTry = Math.max(0, leverTry - dt * 1.6); },
      step(dt, t) {
        const s = c(), touched = s.hall; memV = lerp(memV, touched ? 1 : 0, 1 - Math.exp(-dt * .9)); A.memory.value = memV * 1.25; A.memLines.opacity = memV * (.55 + .12 * Math.sin(t * 2.1)); U.uLamp.value[3].w = memV * 26; A.basinK.value = lerp(1.25, .5, memV) + .15 * Math.sin(t * 2);
        A.memSyms.forEach((m, i) => { m.material.opacity = (touched ? smooth(1.3 + i * 2.5, 2.3 + i * 2.5, memT) : 0) * (.8 + .2 * Math.sin(t * 1.7 + i)); m.position.y = 3.42 + Math.sin(t * .9 + i) * .04; });
        A.pillars.forEach((p, i) => { p.g.rotation.y = lerp(p.g.rotation.y, p.a, 1 - Math.exp(-dt * 8)); p.ring.rotation.z = -t * .25; const n = P.near === things[i], on = end.glow[i]; p.rm.uniforms.k.value = lerp(p.rm.uniforms.k.value, on ? 1.5 : n ? 1.4 : .45 + .08 * Math.sin(t * 2 + i), 1 - Math.exp(-dt * 6)); p.fm.emissiveIntensity = lerp(p.fm.emissiveIntensity, on ? .75 * on : n ? .14 : 0, 1 - Math.exp(-dt * 3)); });
        if (leverOn) leverT = Math.min(1, leverT + dt / 1.1); const e = leverT * leverT * (3 - 2 * leverT); A.lever.rotation.x = lerp(-.62, .95, e) + (leverOn ? 0 : Math.sin(leverTry * Math.PI) * .20 * Math.abs(Math.sin(leverTry * 9)));
        mood(E.sun, E.PU, place.dry, end.eve, E.shafts);
        if (U.uFlow.value > .1) for (const f of A.falls) if (Math.random() < dt * 26) rip.drop(f.x + Math.random() * .9 - .45, f.z + Math.random() * .5 - .25, .22, (Math.random() - .5) * .16); if (Math.random() < dt * 1.1) rip.drop(Math.random() * 27, Math.random() * 23 - 9, .16, .03);
        A.pages.forEach(p => { p.g.rotation.y = t * .5 + p.i; p.g.position.y += Math.cos(t * 1.8 + p.i) * .0016; }); air.step(t);
      },
      leave() { end.leave(); trimmed?.dispose(); phys.dispose(); },
    };
  },
};
