// Velaneri as a stage. Levels 1 to 3 all happen here, so the place, the people and what the player can always do are built once,
// and a level only brings its own events (../village.js, ../well.js). Going from one level to the next keeps everything that is standing.
import * as THREE from 'three';
import { U, clamp, lerp, smooth } from '../../kit.js';
import { makePhysics } from '../../physics.js';
import { makeAir } from '../../air.js';
import { loadPerson, makePerson, seat } from '../../people.js';
import { say } from '../../talk.js';
import { trim } from '../../seen.js';
import { buildVillage } from './place.js';
import { makePots, makeRoom, makeCoil } from './things.js';
import { daylight, evening, indoors } from './mood.js';
import { makeLife } from './life.js';
import { START, FACE, LEDGE, terrain, outside } from './plan.js';
import { NAMES, SAY, PAGE, JOURNAL } from './words.js';

export const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), turn = (from, to) => Math.atan2(to[0] - from[0], to[1] - from[1]);
// behind his shoulder outdoors; across the room indoors
const OUT = { yaw: 0, pit: .13, dist: 5.2, round: true, follow: .9, bump: true, pits: [.015, .85], range: [2.8, 11], look: [0, 1.38, 0] }, ROOM = { yaw: .12, pit: .34, dist: 6.4, left: .55, right: .55, pits: [.20, .62], range: [4.4, 7.4], look: [.35, .95, -.2] };
export const LOADED = 1.32, DOOR = { x: 5.0, z: 4.2 }, BESIDE = [2.35, -.95];   // BESIDE: where Kavya waits at the well

export default {
  world: { grid: { cell: .42, nx: 104, nz: 190, ox: -14, oz: -36 }, rooms: [{ cell: .3, nx: 22, nz: 18, ox: 196.8, oz: -2.6 }], levels: [.9, .6, .575, .3, .26, .18, .13, .03, 0, -.18], shade: { x: 2, y: 0, z: 2, w: 36, h: 36 }, sun: [.52, .76, -.17], terrain, outside },
  async build({ G, root, world, files, tick }) {
    const { E, V, P, ui, snd, state, hero, talk, opt } = G, vil = () => state.village, w = o => say(o, opt), tell = (o, s = 4.5) => ui.say(w(o), s), T = () => U.uTime.value;
    const near = ['lakshmi', 'suri', 'kavya'].map(n => loadPerson(n)), forms = Promise.all([...near, loadPerson('lakshmi', near[0]), loadPerson('suri', near[1]), loadPerson('kavya', near[2])]); forms.catch(() => { }); // these arrive while the houses go up
    const A = await buildVillage(root, G.art, files, tick, world); await tick('Calling the neighbours');
    const [lk, sr, kv, lf, sf, kf] = await forms; lk.shade = lf.g; sr.shade = sf.g; kv.shade = kf.g; // the light shapes cast the shadows of the full ones
   
    const add = p => (root.add(p.root), p), lakshmi = add(makePerson(lk, { wear: 'bun', style: { brisk: .64 } })), suri = add(makePerson(sr, { style: { brisk: .94 } })), kavya = add(makePerson(kv, { wear: 'braid', style: { brisk: .92 } })), folk = [lakshmi, suri, kavya];
    // two neighbours in the queue, and the tea stall's regulars
    const women = [[3.0, 3.42, 2.9, { cloth: 0x8d4a63, hair: 0x453a34, scale: .99 }], [3.74, 3.40, -2.6, { cloth: 0x3f6f86, hair: 0x574a42, scale: 1.03 }]].map(([x, z, a, l]) => { const p = add(makePerson(lf, { ...l, style: { brisk: .74 } })); p.stand(x, 0, z, a); return p; });
    const st = A.stall, sit = [[-1.95, 1.74, .05, { cloth: 0x8fa7b8 }, {}], [-1.05, 1.72, -.05, { cloth: 0xd9d2c0, hair: 0x6b6560 }, { lean: 10, arm: -58, fore: -78 }], [-1.50, 2.84, Math.PI, { cloth: 0xe2ddd0 }, { lean: 3, arm: -40, fore: -70 }]].map(([x, z, a, l, pose], i) => { const p = add(makePerson(sf, l)), [X, Z] = st(x, 2.2 + z); p.root.position.set(X, .18, Z); p.root.rotation.y = a - .36; return { p, breathe: seat(p, { h: .46, ...pose }), i }; });
    const keeper = add(makePerson(sf, { cloth: 0xb9a98a, hair: 0x2a2320 })); { const [x, z] = st(-.02, 2.2 + .02); keeper.stand(x, .3, z, -.36); }
    await tick('Lifting the pots'); const pots = makePots(root, A.model), coil = makeCoil(); suri.root.add(coil); let tie = 7; const room = await makeRoom(root, A.mat, A.model, world, G.art);
    const phys = makePhysics(root, E.rip, snd, world, { pots: [], ball: null, stones: [], crates: [], bells: [] }), air = makeAir(root, 20), life = makeLife(G, root, A); folk.concat(women).forEach(p => { p.disc = world.disc(p.root.position.x, p.root.position.z, .34); });

    let trimmed = null, eve = -1, inside = false, fade = 1, film = null, fT = 0, level = null; const eye = { x: 0, y: 0, z: 0 }, due = [];
    const S = {
      G, root, world, A, lakshmi, suri, kavya, folk, women, keeper, sit, pots, coil, room, phys, air, life, w, tell, T, due, busy: false, stood: 0, OUT, ROOM,
      get inside() { return inside; }, get eve() { return eve; }, set eve(v) { eve = v; }, watch: null, // watch: a place the queue and the tea stall are all looking at
      get fade() { return fade; }, set fade(v) { fade = v; }, get film() { return film; }, get fT() { return fT; }, set fT(v) { fT = v; },
      // small delays run on the game's own clock, so they wait when the game waits and are forgotten on a new journey
      soon(f, s) { due.push([T() + s, f]); },
      seat,
      roll(v) { film = v; fT = 0; G.body[v ? 'add' : 'remove']('film'); }, // while a scene plays, the interface steps back
      ground: p => (x, z) => { const g = world.groundAt(x, z, p.root.position.y + .25); return g < -90 ? p.root.position.y : g; },
      setDown(m, x, y, z, r = 0) { root.attach(m); m.position.set(x, y, z); m.rotation.set(0, r, 0); m.visible = true; },
      at(p, x, y, z, a) { p.stand(x, y, z, a); p.gone = false; p.root.visible = true; p.disc.x = x; p.disc.z = z; }, away(p) { p.gone = true; p.root.visible = false; if (p.disc) p.disc.x = -99; },
      facing: (p, to) => turn([p.root.position.x, p.root.position.z], to), near: (p, r) => Math.hypot(p.root.position.x - P.pos.x, p.root.position.z - P.pos.z) < r,

      // the two in the queue and the regulars at the tea stall, where a morning finds them
      queue() { women.forEach((p, i) => { p.stand(...[[3.0, 0, 3.42, 2.9], [3.74, 0, 3.40, -2.6]][i]); p.gone = false; p.root.visible = true; p.disc.x = p.root.position.x; p.disc.z = p.root.position.z; }); for (const q of sit) { q.p.gone = false; q.p.root.visible = true; } if (coil.parent !== suri.root) { suri.root.add(coil); coil.scale.setScalar(1); } for (const p of folk) p.sits = null; if (G.E.thinned) { sit[1].p.root.visible = women[1].root.visible = false; } },

      // ---------- conversations ----------
      // a framing that keeps both of them in the picture, from whichever side has room
      // while somebody is still walking to his place, the picture goes with him
      frame(p) { const h = S.framing(p); h.live = () => { if (Math.hypot(p.root.position.x - h.on[0], p.root.position.z - h.on[1]) < .12) return; const n = S.framing(p, h[1]); h[0] = n[0]; h[1] = n[1]; h[3] = n[3]; h.on = n.on; }; return h; },
      framing(p, was) { const h = S.compose(p, was); h.on = [p.root.position.x, p.root.position.z]; return h; },
      compose(p, was = V.C.yaw) {
        const gap = Math.hypot(p.root.position.x - P.pos.x, p.root.position.z - P.pos.z); if (gap > 2.5) { // too far apart for one picture: the one who speaks, seen from his side
          const c = p.root.position, y = c.y + 1.0, to = turn([c.x, c.z], [P.pos.x, P.pos.z]), air = q => { let k = .4; for (; k < 4; k += .25) if (world.solid(c.x + Math.sin(q) * k, y + .2 + k * .09, c.z + Math.cos(q) * k)) break; return k; }, q = [.42, -.42, .85, -.85, 0].map(o => to + o).reduce((a, b) => air(b) > air(a) + .3 ? b : a); return [[c.x, y, c.z], q, .07, Math.min(3.4, Math.max(2.7, air(q) - .2))];
        }
        const a = [P.pos.x, P.pos.z], b = [p.root.position.x, p.root.position.z], way = turn(a, b), y = (P.pos.y + p.root.position.y) / 2 + .74, // the panel covers the lower third, so they stand above it
          at = [lerp(a[0], b[0], .56), y + .14, lerp(a[1], b[1], .56)], free = q => { let k = 0; for (; k < 4.6; k += .3) if (world.solid(at[0] + Math.sin(q) * k, y + .3 + k * .09, at[2] + Math.cos(q) * k)) break; return k; }, o = [1.02, .62, 1.45, .34].flatMap(d => [d, -d]).map(d => way + Math.PI + d), others = [...folk, ...women].filter(m => m !== p && m.root.visible && Math.abs(m.root.position.y - P.pos.y) < 1.5).map(m => [m.root.position.x, m.root.position.z]),
          hid = (q, d) => { const c = [at[0] + Math.sin(q) * d, at[2] + Math.cos(q) * d]; let n = 0; for (const e of [a, b]) for (const m of others) { const dx = e[0] - c[0], dz = e[1] - c[1], L = Math.hypot(dx, dz), t = ((m[0] - c[0]) * dx + (m[1] - c[1]) * dz) / (L * L); if (t > -.1 && t < .92 && Math.hypot(c[0] + dx * t - m[0], c[1] + dz * t - m[1]) < .42) n++; } return n; }, // somebody standing in front of one of the two
          score = o.map((q, i) => Math.min(free(q), 4) - hid(q, Math.min(4.5, Math.max(2.6, free(q)))) * 1.3 - (i >> 1 ? .35 + (i >> 1) * .12 : 0) - Math.abs(wrap(q - was)) * .25), q = o[score.indexOf(Math.max(...score))]; // from the side, or over a shoulder where a wall is in the way
        return [at, q, .09, Math.min(4.5, Math.max(2.6, free(q)))];
      },
      chat(key, p, talks, mem, { does, closed, wait, hold, on, at } = {}) { p.want = at ? at() : S.facing(p, [P.pos.x, P.pos.z]); if (!hold) P.look({ x: p.root.position.x, z: p.root.position.z }); talk.start(key, { talk: talks[key], names: NAMES, mem: mem[key] ||= { at: null, asked: [] }, does, hold: hold || S.frame(p), on, closed: () => { p.want = wait ? wait() : null; closed?.(); V.behind(); } }); },

      // ---------- the blue door ----------
      through(to) { if (fade < 1) return; fade = 0; P.halt(); P.busy = .9; snd.creak(); S.soon(() => { S.move(to); G.save(); ui.goal(); S.soon(() => { fade = 1; }, .05); }, .52); },
      move(to) {
        inside = to; room.g.visible = to; life.inside(to);
        if (to) { P.set(room.stand, Math.PI / 2 + .5); V.home(); Object.assign(V.C, { x: P.pos.x + ROOM.look[0], y: P.pos.y + ROOM.look[1], z: P.pos.z + ROOM.look[2], yaw: ROOM.yaw, pit: ROOM.pit, d: ROOM.dist }); }
        else { const q = A.at.raghava(-1.8, 3.9); P.set([q[0], world.groundAt(q[0], q[1], .9), q[1]], -Math.PI / 2); V.home(); V.behind(true); V.yaw = V.C.yaw = .30; level.outdoors?.(); }
        V.free = true; S.look();
      },
      light(shafts) { eve < 0 ? daylight(E.sun, E.PU, shafts) : evening(E.sun, E.PU, eve, shafts); }, // eve: -1 is the plain day, 0 to 1 the evening of Level 3
      look() { if (inside) { S.light(0); room.look(E.R, E.scene); } },
      read() { talk.leaf(PAGE, () => { const s = vil(), first = !s.note; s.note = true; if (first) { ui.newNote(); hero.tap(); S.soon(() => snd.knocks(true), .48); } ui.goal(); G.save(); level.noted?.(); }); },

      // things to use: a person, something outdoors, and what is always there
      npc: (p, r, t, f) => ({ get x() { return p.root.position.x; }, get z() { return p.root.position.z; }, get y() { return p.root.position.y + .35; }, r, t: S.out(t), f }), out: t => () => !inside && !S.busy && t(),
      common(full, not = []) { // full: his hands are not free. not: what this level answers in its own way
        const free = f => S.out(() => !full() && f()), once = (k, o) => () => { vil().seen[k] = true; tell(o, 6); if (k === 'photo') ui.newNote(); G.save(); }, see = k => !vil().seen[k];
        return [
          { k: 'blue', x: DOOR.x, y: 1.1, z: DOOR.z, r: 1.75, t: S.out(() => full() ? 'The blue door' : 'Open the blue door'), f: () => full() ? tell(SAY.stay, 4) : S.through(true) },
          { k: 'tea', x: st(0, 3)[0], y: .2, z: st(0, 3)[1], r: 1.5, t: free(() => see('tea') && 'Ask for tea'), f: once('tea', SAY.tea) },
          { k: 'women', x: 3.38, y: .3, z: 3.42, r: 1.15, t: free(() => see('women') && 'Ask about the queue'), f: once('women', SAY.women) },
          ...[['desk', .9, 1.5, () => !vil().note ? 'Open the notebook' : !see('photo') && 'Read the page again', S.read], ['photo', .9, 1.75, () => see('photo') && vil().note && 'Look at the photograph', once('photo', SAY.photo)], ['window', 1, 1.6, () => see('window') && vil().note && !see('photo') && 'Look out of the window', once('window', SAY.window)], ['boxes', .9, 1.5, () => see('boxes') && 'Read the labels', once('boxes', SAY.boxes)], ['door', 1, 1.2, () => 'Go outside', () => S.through(false)]].map(([k, y, r, t, f]) => ({ k, x: room[k][0], y, z: room[k][2], r: r + .35, t: () => inside && fade === 1 && !S.busy && t(), f })),
        ].filter(o => !not.includes(o.k));
      },
      // both of Lakshmi Amma's pots once they are home. The one he carried stays exactly here until the last level fills it
      home() { S.setDown(pots.own[0], LEDGE[0], .06, LEDGE[1], .6); const q = A.at.last(1.9, 2.55); S.setDown(pots.own[1], q[0], 0, q[1], 1); },
      notes(addNote, [head, body]) { const s = vil(); if (s.note) addNote(head, body, d => { const i = new Image(); i.src = 'assets/notebook.webp'; i.alt = 'A pencil drawing of three round stones in a court, with three crooked dots beneath'; i.className = 'sketch'; d.prepend(i); }); if (s.step >= 3 && !s.seen.answered) addNote(w(JOURNAL.pot[0]), w(JOURNAL.pot[1])); if (s.seen.photo) addNote(w(JOURNAL.photo[0]), w(JOURNAL.photo[1])); },

      // ---------- someone walking a line of [x, z, direction] at their own pace. u: how far along, in metres ----------
      stroll(p, line, u, go, dt, { pace = 1.05, step = .2, off = null } = {}) {
        const LONG = (line.length - 1) * step, at = u => { const i = clamp(u / step, 0, line.length - 1.001), a = line[i | 0], b = line[(i | 0) + 1], t = i % 1, o = off ? off(u) : 0; return [lerp(a[0], b[0], t) + Math.cos(a[2]) * o, lerp(a[1], b[1], t) - Math.sin(a[2]) * o, a[2]]; };
        if (!go) { p.pace = 0; return u; } p.pace = Math.min(pace, (p.pace || 0) + dt * 1.8); u = Math.min(LONG, u + p.pace * dt);
        const q = at(u), f = at(Math.min(LONG, u + .5)), a = turn(q, f), r = p.root; r.position.x = q[0]; r.position.z = q[1]; const g = world.groundAt(q[0], q[1], r.position.y + .3), y = r.position.y; r.position.y = y + clamp((g < -90 ? y : g) - y, -2.2 * dt, 2.2 * dt); if (u < LONG - .3) r.rotation.y += clamp(wrap(a - r.rotation.y) * 5, -2.6, 2.6) * dt; p.want = null; return u;
      },

      // ---------- each frame ----------
      step(dt, t) {
        for (let i = due.length - 1; i >= 0; i--) if (t >= due[i][0]) { const [, f] = due.splice(i, 1)[0]; f(); }
        inside ? indoors(E.sun, E.PU, room, t, Math.max(0, eve)) : S.light(E.shafts); air.flock.visible = eve < .55; if (!inside) air.step(t); life.step(dt, t);
        S.stood = P.speed < .15 && !P.air ? S.stood + dt : 0; eye.x = P.pos.x; eye.y = P.pos.y; eye.z = P.pos.z; if (inside) return;
        const seen = (p, r) => Math.hypot(p.root.position.x - E.cam.position.x, p.root.position.z - E.cam.position.z) < r, dist = p => Math.hypot(p.root.position.x - eye.x, p.root.position.z - eye.z);
        for (const p of folk) { if (p.disc.x > -90) { p.disc.x = p.root.position.x; p.disc.z = p.root.position.z; } if (p.root.visible && seen(p, 30)) if (p.sits) { const a = wrap(Math.atan2(eye.x - p.root.position.x, eye.z - p.root.position.z) - p.root.rotation.y) * 57.3; p.turned = (p.turned || 0) + ((dist(p) < 7 ? clamp(a, -48, 48) : 0) - (p.turned || 0)) * (1 - Math.exp(-dt * 2.5)); p.sits(t, p.turned); } else p.step(dt, S.ground(p), dist(p) < 7 ? eye : null); } if (coil.parent === suri.root) { suri.M.under(coil, .01, .03); coil.rotation.set(.15, .2, 0); } if (t > tie) { tie = t + 9; if (coil.parent === suri.root && suri.M.carrying > .9 && !suri.M.working && !talk.on) suri.M.reach('tie'); } // he works at his knots
        for (const p of women) if (seen(p, 18)) p.step(dt, S.ground(p), S.watch || (dist(p) < 3 ? eye : null)); if (seen(keeper, 18)) keeper.step(dt, () => .3, S.watch || (seen(keeper, 8) ? eye : null)); for (const q of sit) if (seen(q.p, 18)) { const r = q.p.root, a = S.watch ? wrap(Math.atan2(S.watch.x - r.position.x, S.watch.z - r.position.z) - r.rotation.y) * 57.3 : 0; q.look = (q.look || 0) + ((S.watch ? clamp(a, -58, 58) : Math.sin(t * .23 + q.i * 2.1) * 22) - (q.look || 0)) * (1 - Math.exp(-dt * 3)); q.breathe(t + q.i * 2, q.look); }
      },
      // back to how a place is found when nothing is happening in it
      reset() { due.length = 0; eve = -1; S.watch = null; inside = P.pos.x > 100; S.roll(null); fade = 1; S.stood = 0; S.busy = false; hero.root.visible = true; hero.kneel(0, true); S.queue(); room.g.visible = false; U.uWY.value = -6; U.uLife.value = 0; U.uSpread.value = 0; E.rip.on = false; life.quiet(); },
      restore() { const at = state.at; inside = !!at && at[0] > 100; room.g.visible = inside; life.inside(inside); if (inside) S.look(); },
      leave() { S.roll(null); trimmed?.dispose(); trimmed = null; life.dispose(); phys.dispose(); room.dispose(); hero.carry(0, true); hero.root.visible = true; for (const f of [lk, sr, kv]) f.map.dispose(); P.cap = 0; E.PU.blur.value = 1; },
      // what every level here answers in the same way. o: the level's own part
      chapter(o) {
        const base = {
          A, phys, moving: [...pots.own, ...folk.map(p => p.root)], ownPages: true, start: { at: START, face: FACE }, title: [[.4, 2.1, 5.5], .02, .035, 9.2], get view() { return inside ? ROOM : OUT; }, looks: [[0, 1.6, 4, .05, .06, 12], [4, 1.5, 2, .8, .2, 7], [16, 1.4, 32, -.4, .1, 7]],
          folk: { lakshmi, suri, kavya, women, sit, keeper }, pots, room, life, stage: S, get inside() { return inside; }, get filming() { return !!film; }, get fade() { return fade; }, get sat() { return inside || eve < .5 ? 1 : 1 - .30 * smooth(.5, 1, eve); }, // colours leave with the light
          settle(whole) { if (!whole && !trimmed) { const by = Object.fromEntries(A.solids.map(m => [m.name, m])), l = [[by.stone, 44], [A.roof, 60], [by.door, 400], [by.wash, 400], [by.log, 400]].filter(x => x[0]); trimmed = trim(root, l.map(x => x[0]), false, l.map(x => x[1]), .12); } }, thin(low) { trimmed?.lean(low); A.thinner(low); for (const p of [sit[1].p, women[1]]) p.root.visible = !low && !p.gone; E.thinned = low; }, welcome() { }, resume() { if (inside) V.home(); return false; },
          journal(addNote, signs, book) { S.notes(addNote, book); return ''; }, film() { return null; }, before() { }, next() { },
        }; level = Object.defineProperties(base, Object.getOwnPropertyDescriptors(o)); return level;
      },
    };
    return S;
  },
};
