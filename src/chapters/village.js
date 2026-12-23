// Level 1, Homecoming. Velaneri, the drought village: a bus leaves, an old neighbour has two empty pots, and his grandfather's door is blue.
import * as THREE from 'three';
import { U, clamp, lerp, smooth } from '../kit.js';
import { makePhysics } from '../physics.js';
import { makeAir } from '../air.js';
import { loadPerson, makePerson, seat } from '../people.js';
import { say } from '../talk.js';
import { buildVillage } from './village/place.js';
import { makeBus, makeDust, makePots, makeRoom } from './village/things.js';
import { daylight, indoors } from './village/mood.js';
import { makeEngineSound } from './village/sound.js';
import { START, FACE, ROAD, LANE, WELL, LEDGE, HOUSES, IN, walk, terrain, outside } from './village/plan.js';
import { NAMES, TALKS, SAY, PAGE, GOALS, JOURNAL, END } from './village/words.js';

const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), turn = (from, to) => Math.atan2(to[0] - from[0], to[1] - from[1]);
// behind his shoulder outdoors; across the room indoors
const OUT = { yaw: 0, pit: .13, dist: 5.2, round: true, follow: .9, bump: true, pits: [.015, .85], range: [2.8, 11], look: [0, 1.38, 0] }, ROOM = { yaw: .12, pit: .34, dist: 6.4, left: .55, right: .55, pits: [.20, .62], range: [4.4, 7.4], look: [.35, .95, -.2] };
const LOADED = 1.32, HOME = [2.02, .92], DOOR = { x: 5.0, z: 4.2 };

export default {
  world: { grid: { cell: .42, nx: 104, nz: 190, ox: -14, oz: -36 }, rooms: [{ cell: .3, nx: 22, nz: 18, ox: 196.8, oz: -2.6 }], levels: [.9, .6, .575, .3, .26, .18, 0, -.18], shade: { x: 2, y: 0, z: 2, w: 36, h: 36 }, sun: [.52, .76, -.17], terrain, outside },
  async build({ G, root, world, files, tick }) {
    const { E, V, P, ui, snd, state, hero, talk, opt } = G, me = () => state.village, w = o => say(o, opt), tell = (o, s = 4.5) => ui.say(w(o), s);
    const A = await buildVillage(root, G.art, files, tick, world); await tick('Calling the neighbours');
    const [lk, sr, kv] = await Promise.all(['lakshmi', 'suri', 'kavya'].map(n => loadPerson(n))), [lf, sf] = await Promise.all([loadPerson('lakshmi', lk), loadPerson('suri', sr)]);
    const add = p => (root.add(p.root), p), lakshmi = add(makePerson(lk, { wear: 'bun', style: { brisk: .64 } })), suri = add(makePerson(sr, { style: { brisk: .94 } })), kavya = add(makePerson(kv, { wear: 'braid', style: { brisk: .92 } })); const folk = [lakshmi, suri, kavya];
    // two neighbours in the queue, and the tea stall's regulars
    const women = [[3.0, 3.42, 2.9, { cloth: 0x8d4a63, hair: 0x453a34, scale: .99 }], [3.74, 3.40, -2.6, { cloth: 0x3f6f86, hair: 0x574a42, scale: 1.03 }]].map(([x, z, a, l]) => { const p = add(makePerson(lf, { ...l, style: { brisk: .74 } })); p.stand(x, 0, z, a); return p; });
    const st = A.stall, sit = [[-1.95, 1.74, .05, { cloth: 0x8fa7b8 }, {}], [-1.05, 1.72, -.05, { cloth: 0xd9d2c0, hair: 0x6b6560 }, { lean: 10, arm: -58, fore: -78 }], [-1.50, 2.84, Math.PI, { cloth: 0xe2ddd0 }, { lean: 3, arm: -40, fore: -70 }]].map(([x, z, a, l, pose], i) => { const p = add(makePerson(sf, l)), [X, Z] = st(x, 2.2 + z); p.root.position.set(X, .18, Z); p.root.rotation.y = a - .36; const breathe = seat(p, { h: .46, ...pose }); return { p, breathe, i }; });
    const keeper = add(makePerson(sf, { cloth: 0xb9a98a, hair: 0x2a2320 })); { const [x, z] = st(-.02, 2.2 + .02); keeper.stand(x, .3, z, -.36); }
    await tick('Lifting the pots'); const pots = makePots(root, A.model), bus = makeBus(A.mat); root.add(bus.g); bus.g.visible = false; const dust = makeDust(root), room = await makeRoom(root, A.mat, A.model, world, G.art);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.215, .045, 8, 24).rotateX(Math.PI / 2), A.mat.rubble); { const n = ring.geometry.attributes.position.count; ring.geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(.55), 3)); ring.geometry.setAttribute('aR', new THREE.BufferAttribute(new Float32Array(n).fill(.4), 1)); ring.geometry.setAttribute('aE', new THREE.BufferAttribute(new Float32Array(n * 4), 4)); } ring.position.set(LEDGE[0], .03, LEDGE[1]); ring.receiveShadow = true; root.add(ring);
    const phys = makePhysics(root, E.rip, snd, world, { pots: [], ball: null, stones: [], crates: [], bells: [] }), air = makeAir(root, 20), motor = makeEngineSound(snd); folk.concat(women).forEach(p => { p.disc = world.disc(p.root.position.x, p.root.position.z, .34); });

    // ---------- where she walks: off the platform, down the lane, to the last door ----------
    const last = A.at.last(-.2, 3.4), way = walk([HOME, [2.02, 2.1], [2.25, 3.7], ...LANE.slice(1), [17.0, 34.6], last], .2), LONG = (way.length - 1) * .2, onWay = u => { const i = clamp(u / .2, 0, way.length - 1.001), a = way[i | 0], b = way[(i | 0) + 1], t = i % 1; // she keeps to the channel side of the lane, so he can always see her
      const o = -.5 * smooth(2, 5, u) * smooth(LONG - 1, LONG - 5, u); return [lerp(a[0], b[0], t) + Math.cos(a[2]) * o, lerp(a[1], b[1], t) - Math.sin(a[2]) * o, a[2]]; };
    const along = (x, z) => { let m = 1e9, u = 0; way.forEach((q, i) => { const d = Math.hypot(q[0] - x, q[1] - z); if (d < m) { m = d; u = i * .2; } }); return u; };
    const floorAt = p => (x, z) => { const g = world.groundAt(x, z, p.root.position.y + .25); return g < -90 ? p.root.position.y : g; };

    // ---------- state of the scene ----------
    let inside = false, fade = 1, film = null, fT = 0, stood = 0, busAt = 0, busV = 0, busy = false, said = -1, calledAt = -1, down = 0, eye = { x: 0, y: 0, z: 0 }, beckon = 0, fuss = 6; const T = () => U.uTime.value;
    // small delays run on the game's own clock, so they wait when the game waits and are forgotten on a new journey
    const due = [], soon = (f, s) => due.push([T() + s, f]);
    const holding = () => me().step === 1, set = (m, x, y, z, r = 0) => { root.attach(m); m.position.set(x, y, z); m.rotation.set(0, r, 0); m.visible = true; };
    // both of her pots, wherever the story has them
    function layPots() {
      const s = me(), [a, b] = pots.own; if (s.step === 0) { set(a, 1.62, .575, 1.50, .4); set(b, 1.98, .575, 1.86, 2); lakshmi.M.carry(0, true); hero.carry(0, true); }
      if (s.step === 1) { hero.root.add(a); hero.carry(1, true); } if (s.step === 2) { set(a, ...s.pot); hero.carry(0, true); } if (s.step >= 3) { set(a, LEDGE[0], .06, LEDGE[1], .6); const q = A.at.last(1.9, 2.55); set(b, q[0], 0, q[1], 1); hero.carry(0, true); }
      if (s.step === 1 || s.step === 2) { lakshmi.root.add(b); lakshmi.M.carry(1, true); } if (s.step >= 3) lakshmi.M.carry(0, true); P.cap = holding() ? LOADED : 0;
    }
    function placeFolk() {
      const s = me(); if (s.step === 0) lakshmi.stand(HOME[0], .575, HOME[1], -.1); else { if (s.step >= 3) s.walked = LONG; const u = s.walked, q = onWay(u), y = world.groundAt(q[0], q[1], .9); lakshmi.stand(q[0], y, q[1], s.step >= 3 ? turn(q, LEDGE) : q[2]); }
      suri.stand(.35, 0, -3.1, -1.1); kavya.root.visible = s.called; if (s.called) kavya.stand(2.35, .575, -.95, turn([2.35, -.95], [1, 3])); for (const p of folk) { p.disc.x = p.root.position.x; p.disc.z = p.root.position.z; } if (!s.called) kavya.disc.x = -99; if (s.step === 1 || s.step === 2) lakshmi.disc.x = -99; // walking with him, she is never in his way
    }

    // ---------- conversations ----------
    // a framing that keeps both of them in the picture, from whichever side has room
    function frame(p) { const a = [P.pos.x, P.pos.z], b = [p.root.position.x, p.root.position.z], way1 = turn(a, b), y = (P.pos.y + p.root.position.y) / 2 + .74, // the panel covers the lower third, so they stand above it
        at = [lerp(a[0], b[0], .56), y + .14, lerp(a[1], b[1], .56)], free = q => { let k = 0; for (; k < 4.6; k += .3) if (world.solid(at[0] + Math.sin(q) * k, y + .3, at[2] + Math.cos(q) * k)) break; return k; }; const o = [1.02, -1.02].map(d => way1 + Math.PI + d), g = o.map(q => free(q) - Math.abs(wrap(q - V.C.yaw)) * .25), q = o[g[0] >= g[1] ? 0 : 1]; return [at, q, .09, Math.min(4.5, Math.max(2.6, free(q)))]; }
    function chat(key, p, does) { const s = me(), mem = s.said[key] ||= { at: null, asked: [] }; p.want = turn([p.root.position.x, p.root.position.z], [P.pos.x, P.pos.z]); P.look({ x: p.root.position.x, z: p.root.position.z }); talk.start(key, { talk: TALKS[key], names: NAMES, mem, does, hold: frame(p), closed: () => { p.want = null; if (key === 'pot' && me().step === 0) p.want = -.1; V.behind(); } }); }
    function help() { const s = me(); s.step = 1; s.walked = 0; lakshmi.disc.x = -99; hero.reach('pick'); lakshmi.M.reach('pick'); P.busy = 1.15; busy = true; const [a, b] = pots.own; soon(() => { snd.clay(.6); hero.root.add(a); hero.carry(1); lakshmi.root.add(b); lakshmi.M.carry(1); P.cap = LOADED; busy = false; ui.goal(); G.save(); }, .56); ui.goal(); }
    function drop(home) {
      const s = me(), a = pots.own[0]; hero.reach('pick'); P.busy = 1.0; hero.carry(0); P.cap = 0; busy = true; const x = home ? LEDGE[0] : P.pos.x + Math.sin(P.face) * .46, z = home ? LEDGE[1] : P.pos.z + Math.cos(P.face) * .46, y = home ? .06 : Math.max(-.18, world.groundAt(x, z, P.pos.y + .1));
      s.step = home ? 3 : 2; s.pot = home ? null : [x, y, z]; soon(() => { set(a, x, y, z, home ? .6 : P.face); snd.clay(1); snd.knock(.25); busy = false; if (home) { snd.memory(.04);  s.walked = Math.max(s.walked, LONG - 6); ui.newNote(); soon(check, .9); } }, .42); if (!home) tell(SAY.drop, 3); ui.goal(); G.save();
    }
    function lift() { const s = me(); s.step = 1; s.pot = null; hero.reach('pick'); P.busy = 1.0; busy = true; soon(() => { hero.root.add(pots.own[0]); hero.carry(1); P.cap = LOADED; snd.clay(.6); busy = false; }, .48); ui.goal(); G.save(); }
    // when the pot is home and the notebook has been read, in either order, Kavya calls
    // She is already standing there when he can next see the well, so she never appears out of the air.
    const ready = () => { const s = me(); return s.step >= 3 && s.note && !s.called; };
    function check() { ui.goal(); if (!ready() || inside) return; wait(); calledAt = T() + .9; }
    function wait() { kavya.root.visible = true; kavya.stand(2.35, .575, -.95, turn([2.35, -.95], [2.6, 5])); kavya.disc.x = 2.35; kavya.disc.z = -.95; }
    function call() { me().called = true; calledAt = -1; tell(SAY.call, 5); kavya.want = turn([2.35, -.95], [P.pos.x, P.pos.z]); kavya.M.tap(); beckon = T() + 5; snd.note(4, .05); ui.goal(); G.save(); }

    // ---------- the blue door ----------
    function through(to) { if (fade < 1) return; fade = 0; P.halt(); P.busy = .9; snd.creak(); soon(() => { move(to); G.save(); ui.goal(); soon(() => { fade = 1; }, .05); }, .52); }
    function move(to) { inside = to; room.g.visible = to; if (to) { P.set(room.stand, Math.PI / 2 + .5); V.home(); Object.assign(V.C, { x: P.pos.x + ROOM.look[0], y: P.pos.y + ROOM.look[1], z: P.pos.z + ROOM.look[2], yaw: ROOM.yaw, pit: ROOM.pit, d: ROOM.dist }); } else { const q = A.at.raghava(-1.8, 3.9); P.set([q[0], world.groundAt(q[0], q[1], .9), q[1]], -Math.PI / 2); V.home(); V.behind(true); V.yaw = V.C.yaw = .30; if (ready()) { wait(); calledAt = T() + 1.1; } else if (me().step === 0 && me().note) soon(() => { snd.clay(1); snd.knock(.2); tell(SAY.clink, 5); }, 1.2); } V.free = true; look(); }
    const look = () => { if (!inside) return; room.look(E.R, E.scene); };
    function read() { talk.leaf(PAGE, () => { const s = me(), first = !s.note; s.note = true; if (first) { ui.newNote(); hero.tap(); soon(() => snd.knocks(true), .48); } ui.goal(); G.save(); soon(check, .1); }); }
    const once = (k, o) => () => { me().seen[k] = true; tell(o, 6); if (k === 'photo') ui.newNote(); G.save(); };
    function finish() { const s = me(); roll('well'); fT = 0; s.done = true; ui.goal(); G.save(); snd.memory(.05); }

    const npc = (p, r, t, f) => ({ get x() { return p.root.position.x; }, get z() { return p.root.position.z; }, get y() { return p.root.position.y + .35; }, r, t, f }), out = t => () => !inside && !busy && t();
    const things = [
      npc(lakshmi, 2.3, out(() => { const s = me(); return s.step === 0 ? (s.said.pot?.at ? 'Go on talking' : 'Talk to Lakshmi Amma') : s.step === 3 && s.walked > LONG - .07 && !s.said.home?.over ? 'Talk to Lakshmi Amma' : false; }), () => me().step === 0 ? chat('pot', lakshmi, help) : chat('home', lakshmi)),
      npc(suri, 2.1, out(() => !holding() && 'Talk to Suri'), () => chat('suri', suri)), npc(kavya, 2.6, out(() => me().called && !me().done && 'Talk to Kavya'), () => chat('well', kavya, finish)),
      { x: LEDGE[0], y: .2, z: LEDGE[1], r: 1.9, t: out(() => holding() && 'Set the pot by the ring'), f: () => drop(true) },
      { get x() { return P.pos.x + Math.sin(P.face) * 1.3; }, get z() { return P.pos.z + Math.cos(P.face) * 1.3; }, get y() { return P.pos.y - .1; }, r: 1.4, t: out(() => holding() && stood > 1.1 && 'Set the pot down'), f: () => drop(false) },
      { get x() { return me().pot?.[0] ?? 999; }, get z() { return me().pot?.[2] ?? 999; }, get y() { return (me().pot?.[1] ?? 0) - .5; }, r: 1.7, t: out(() => me().step === 2 && 'Pick the pot up'), f: lift },
      { x: DOOR.x, y: 1.1, z: DOOR.z, r: 1.75, t: out(() => holding() ? 'The blue door' : 'Open the blue door'), f: () => holding() ? tell(SAY.stay, 4) : through(true) },
      { get x() { return st(0, 3)[0]; }, y: .2, get z() { return st(0, 3)[1]; }, r: 1.5, t: out(() => !holding() && !me().seen.tea && 'Ask for tea'), f: once('tea', SAY.tea) },
      { x: 3.38, y: .3, z: 3.42, r: 1.15, t: out(() => !holding() && !me().seen.women && 'Ask about the queue'), f: once('women', SAY.women) },
      ...[['desk', .9, 1.5, () => !me().note ? 'Open the notebook' : me().seen.photo && 'Read the page again', read], ['photo', .9, 1.75, () => !me().seen.photo && me().note && 'Look at the photograph', once('photo', SAY.photo)], ['window', 1, 1.6, () => !me().seen.window && me().note && me().seen.photo && 'Look out of the window', once('window', SAY.window)], ['boxes', .9, 1.5, () => !me().seen.boxes && 'Read the labels', once('boxes', SAY.boxes)], ['door', 1, 1.2, () => 'Go outside', () => through(false)]].map(([k, y, r, t, f]) => ({ x: room[k][0], y, z: room[k][2], r: r + .35, t: () => inside && fade === 1 && !busy && t(), f })),
    ];

    // ---------- the bus ----------
    const line = walk(ROAD.slice().reverse().map(([x, z]) => [x, z]), .5), busTo = d => { const i = clamp(d / .5, 0, line.length - 2), a = line[i | 0], b = line[(i | 0) + 1], t = i % 1, h = Math.atan2(b[0] - a[0], b[1] - a[1]), x = lerp(a[0], b[0], t) + Math.cos(h) * -.0, z = lerp(a[1], b[1], t); bus.g.position.set(x - Math.cos(h) * -.95, 0, z + Math.sin(h) * -.95); bus.g.rotation.y = h; return [x, z, h]; };
    const STOP = (() => { let k = 0; line.forEach((q, i) => { if (Math.abs(q[1] - 7.4) < Math.abs(line[k][1] - 7.4)) k = i; }); return k * .5; })();
    const trail = (n, s) => { const p = bus.g.position, h = bus.g.rotation.y; for (let i = 0; i < n; i++) { const k = -4.2 + Math.random() * 1.8, o = (Math.random() - .5) * 2.2; dust.puff(p.x + Math.sin(h) * k + Math.cos(h) * o, .25 + Math.random() * .3, p.z + Math.cos(h) * k - Math.sin(h) * o, s * (.8 + Math.random() * .7), 2.2 + Math.random() * 1.6, -Math.sin(h) * .5 + (Math.random() - .5), -Math.cos(h) * .5 + (Math.random() - .5), .5); } };
    let puffT = 0; function drive(dt) { // it only exists while it can be seen or heard
      if (!bus.g.visible) return; busAt += busV * dt; busTo(busAt); bus.roll(busV * dt); puffT -= dt; if (busV > 1.5 && puffT <= 0 && bus.g.position.z > -46) { puffT = .09; trail(1, 1.7); } motor.set(busV, Math.hypot(bus.g.position.x - E.cam.position.x, bus.g.position.z - E.cam.position.z)); if (busAt > (line.length - 4) * .5) { bus.g.visible = false; motor.stop(); } }
    const roll = v => { film = v; G.body[v ? 'add' : 'remove']('film'); }; // while a scene plays, the interface steps back
    function arrive() { roll('bus'); fT = 0; bus.g.visible = true; busAt = STOP - 15; busV = 13; hero.root.visible = false; P.set([-6.05, 0, 2.6], .3); drive(0); fade = 1; }
    function landed() { // the dust thins, and he is standing where the painting has him
      roll(null); const s = me(); hero.root.visible = true; if (!s.arrived) { s.arrived = true; P.set(START, FACE); tell(SAY.start, 4.6); } if (busAt < STOP + 12) { busAt = STOP + 14; busV = 6; } V.pit = OUT.pit; V.dist = OUT.dist; V.behind(); V.free = true; G.save(); ui.goal(); }
    const shots = { door: [[-4.7, 1.25, 4.6], -1.18, .05, 9.2], mark: [[0, 1.67, 7], 0, .035, 7.2], well: [[WELL[0] - .1, 1.0, WELL[1]], -.35, .74, 4.3] };

    return {
      A, phys, things, moving: [bus.g, ...pots.own, ...folk.map(p => p.root)], ownPages: true, start: { at: START, face: FACE }, title: [[.4, 2.1, 5.5], .02, .035, 9.2], get view() { return inside ? ROOM : OUT; }, looks: [[0, 1.6, 4, .05, .06, 12], [4, 1.5, 2, .8, .2, 7], [16, 1.4, 32, -.4, .1, 7]],
      folk: { lakshmi, suri, kavya, women, sit, keeper }, pots, bus, room, get inside() { return inside; }, get filming() { return !!film; }, get fade() { return fade; },
      settle() { }, thin(low) { A.neem.forEach(m => { m.count = Math.round(m.instanceMatrix.count * (low ? .55 : 1)); }); A.grass.visible = !low; A.stubble.count = Math.round(A.stubble.instanceMatrix.count * (low ? .45 : 1)); A.trees[1].visible = !low; sit[1].p.root.visible = women[1].root.visible = !low; },
      showAll() { const k = room.g.visible; room.g.visible = true; bus.g.visible = true; kavya.root.visible = true; dust.puff(0, 1, 3, 1, .1); return () => { room.g.visible = k; bus.g.visible = false; kavya.root.visible = me().called; }; },
      reset() { due.length = 0; inside = P.pos.x > 100; roll(null); fade = 1; stood = 0; busy = false; said = -1; calledAt = -1; bus.g.visible = false; motor.stop(); hero.root.visible = true; room.g.visible = false; U.uWY.value = -6; U.uLife.value = 0; U.uSpread.value = 0; E.rip.on = false; },
      restore() { const at = state.at; inside = !!at && at[0] > 100; room.g.visible = inside; if (inside) look(); layPots(); placeFolk(); if (ready() && !inside) { wait(); calledAt = T() + 1.5; } },
      resume(first) { if (inside) { V.home(); } if (me().arrived) return false; arrive(); return true; }, welcome(first) { if (first) return; },
      goal() { const s = me(), g = s.done ? 'done' : s.called ? 'well' : s.step === 1 ? 'carry' : s.step === 2 ? 'lift' : inside && !s.note ? 'desk' : s.step >= 3 ? (s.note ? 'out' : 'door') : s.note ? 'pot' : 'both'; return { title: 'Homecoming', text: w(GOALS[g]), done: s.done }; },
      journal(addNote, signs, [head, body]) { const s = me(); if (s.note) addNote(head, body, d => { const i = new Image(); i.src = 'assets/notebook.webp'; i.alt = 'A pencil drawing of three round stones in a court, with three crooked dots beneath'; i.className = 'sketch'; d.prepend(i); }); if (s.step >= 3) addNote(w(JOURNAL.pot[0]), w(JOURNAL.pot[1])); if (s.seen.photo) addNote(w(JOURNAL.photo[0]), w(JOURNAL.photo[1])); return ''; },
      next() { if (film === 'bus') landed(); else if (film === 'well' && fT > .4) fT = 9; },
      film(k) { if (film === 'bus') return fT < 3.0 ? [[shots.door[0], ...shots.door.slice(1)].flat().map((v, i) => i === 5 ? v * k : v), fT < .05 ? 1 : 1] : [shots.mark.flat().map((v, i) => i === 5 ? v * Math.min(k, 1.15) : v), 1]; if (film === 'well') return [shots.well.flat(), 0]; return null; },
      before(dt, paused) {
        if (film === 'bus' && !paused) { const was = fT; fT += dt; if (fT < 1.7) { busAt = STOP - 15 * (1 - smooth(-1.7, 1.7, fT)) * 2 * .5; const u = fT / 1.7; busAt = STOP - 15 * (1 - u) ** 2; busV = 2 * 15 * (1 - u) / 1.7; if (was === 0) busTo(busAt); } else if (fT < 2.7) busV = 0; else busV = Math.min(9, busV + dt * 2.4);
          if (was < 1.5 && fT >= 1.5) { snd.thud(); trail(9, 2.0); } if (was < 1.75 && fT >= 1.75) { hero.root.visible = true; P.set([-6.15, 0, 1.9], .2); } if (fT > 1.75 && fT < 3) { const v = 1.35 * smooth(1.75, 2.1, fT); P.pos.x += Math.sin(.12) * v * dt; P.pos.z += Math.cos(.12) * v * dt; P.face = .12; }
          if (was < 3 && fT >= 3) { busAt = STOP + 13; busV = 5.5; P.set(START, FACE); trail(22, 2.6); for (let i = 0; i < 12; i++) dust.puff(-3 + Math.random() * 2.4, .5 + Math.random() * .8, 4 - Math.random() * 7, 2.6, 2.6, .2, -.5, .5); } if (fT > 4.6) landed(); }
        if (film === 'well' && !paused) { fT += dt; if (fT > 2.8) { roll(null); $level(); } }
      },
      step(dt, t) {
        for (let i = due.length - 1; i >= 0; i--) if (t >= due[i][0]) { const [, f] = due.splice(i, 1)[0]; f(); }
        inside ? indoors(E.sun, E.PU, room, t) : daylight(E.sun, E.PU, E.shafts); if (!inside) { air.step(t); drive(dt); dust.step(dt, E.H * E.q); } hands();
        if (calledAt >= 0 && t > calledAt && !talk.on && !film && fade === 1 && !inside) call();
        stood = P.speed < .15 && !P.air ? stood + dt : 0; if (G.playing && !inside) guide(dt);
        // small things they do on their own: she fusses with her pots until he comes near, and Kavya beckons until he does
        if (me().step === 0 && !talk.on && t > fuss) { fuss = t + 6 + 3 * Math.sin(t * 7); if (Math.hypot(P.pos.x - HOME[0], P.pos.z - HOME[1]) > 2.6) lakshmi.M.reach('pick'); }
        if (me().called && !me().done && !talk.on && t > beckon) { beckon = t + 5.5; if (Math.hypot(P.pos.x - 2.35, P.pos.z + .95) > 3.2) kavya.M.tap(); }
        eye.x = P.pos.x; eye.y = P.pos.y; eye.z = P.pos.z; if (inside) return; const near = (p, r) => Math.hypot(p.root.position.x - E.cam.position.x, p.root.position.z - E.cam.position.z) < r;
        for (const p of folk) if (p.root.visible && near(p, 30)) p.step(dt, floorAt(p), Math.hypot(p.root.position.x - eye.x, p.root.position.z - eye.z) < 7 ? eye : null); for (const p of women) if (near(p, 18)) p.step(dt, floorAt(p), Math.hypot(p.root.position.x - eye.x, p.root.position.z - eye.z) < 3 ? eye : null); if (near(keeper, 18)) keeper.step(dt, () => .3, near(keeper, 8) ? eye : null); for (const q of sit) if (near(q.p, 18)) q.breathe(t + q.i * 2, Math.sin(t * .23 + q.i * 2.1) * 22);
      },
      leave() { roll(null); motor.stop(); phys.dispose(); room.dispose(); hero.carry(0, true); hero.root.visible = true; for (const f of [lk, sr, kv]) f.map.dispose(); P.cap = 0; E.PU.blur.value = 1; },
      // for tests and the review pages
      jump: { door: () => { P.set([DOOR.x - .9, .3, DOOR.z], Math.PI / 2); }, through, drop, help, read, lift, way, LONG, get step() { return me().step; } },
    };

    function $level() { G.$('lvName').textContent = w(END.title); G.$('lvText').textContent = w(END.text); G.$('lvNext').hidden = true; V.clearCut(); V.behind(); ui.open('level'); }
    // a pot sits between the hands that hold it
    function hands() { for (const [m, M] of [[pots.own[0], hero], [pots.own[1], lakshmi.M]]) { if (m.parent === root) continue; const h = M.hands.L, r = M.hands.R; if (!h || !r) continue; m.position.set((h[0] + r[0]) / 2, (h[1] + r[1]) / 2 - .19, (h[2] + r[2]) / 2 + .045); m.rotation.set(-.10, .4, 0); } }
    // Lakshmi Amma goes ahead of him at her own pace, and waits when he falls behind
    function guide(dt) {
      const s = me(); if (s.step < 1 || (s.step > 2 && s.walked > LONG - .06) || busy || talk.on) return; const his = along(P.pos.x, P.pos.z), gap = s.walked - his, go = s.walked < LONG - .05 && (s.step === 3 || gap < 2.4 || (down && gap < 3.6)) && !(s.step === 2 && gap > .8) && !(() => { const q = onWay(Math.min(LONG, s.walked + .45)); return Math.hypot(q[0] - P.pos.x, q[1] - P.pos.z) < .5; })(); down = go ? 1 : 0; const p = lakshmi, u0 = s.walked;
      if (go) { p.pace = Math.min(gap < .9 ? 1.42 : gap < 1.8 ? 1.28 : 1.05, (p.pace || 0) + dt * 1.8); s.walked = Math.min(LONG, s.walked + p.pace * dt); const q = onWay(s.walked), f = onWay(Math.min(LONG, s.walked + .5)), a = turn(q, f); p.root.position.x = q[0]; p.root.position.z = q[1]; const g = world.groundAt(q[0], q[1], p.root.position.y + .3), y = p.root.position.y; p.root.position.y = y + clamp((g < -90 ? y : g) - y, -2.2 * dt, 2.2 * dt); if (s.walked < LONG - .3) p.root.rotation.y += clamp(wrap(a - p.root.rotation.y) * 5, -2.6, 2.6) * dt; p.want = null; }
      else { p.pace = 0; if (s.step === 3 && s.walked >= LONG - .06) { p.M.carry(0); p.M.reach('pick'); soon(() => { const q = A.at.last(1.9, 2.55); set(pots.own[1], q[0], 0, q[1], 1); snd.clay(.5); }, .38); p.disc.x = p.root.position.x; p.disc.z = p.root.position.z; p.want = turn([p.root.position.x, p.root.position.z], LEDGE); return; } if (p.want === null) p.want = turn([p.root.position.x, p.root.position.z], [P.pos.x, P.pos.z]); }
      const k = Math.min(3, Math.floor(s.walked / LONG * 4.2)); if (k > said && s.walked > 4) { if (said >= 0 || k < 2) tell(SAY.walk[Math.max(0, k)], 5); said = k; } void u0;
    }
  },
};
