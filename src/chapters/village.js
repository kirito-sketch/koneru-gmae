// Level 1, Homecoming. The last bus drops him in a dry village, an old neighbour has two pots, and his grandfather's door is blue.
import * as THREE from 'three';
import { clamp, lerp, smooth } from '../kit.js';
import stage, { LOADED, BESIDE, turn } from './village/stage.js';
import { pose, limit, stop as STOP, busMotion, exitPose, appear, end, brake, stepHeight } from './village/arrival.js';
import { makeBus, makeDust } from './village/things.js';
import { makeEngineSound } from './village/sound.js';
import { START, FACE, LANE, WELL, LEDGE, walk } from './village/plan.js';
import { TALKS, SAY, GOALS, END } from './village/words.js';

const HOME = [2.02, .92];
export default {
  stage,
  async level({ G, root: own }, S) {
    const { E, V, P, ui, snd, state, hero, talk } = G, { root, world, A, lakshmi, suri, kavya, folk, pots, room, w, tell, T, soon } = S, me = () => state.village;
    const bus = makeBus(A.mat), dust = makeDust(own), motor = makeEngineSound(snd); own.add(bus.g); bus.g.visible = false;

    // ---------- where she walks: off the platform, down the lane, to the last door ----------
    const last = A.at.last(-.2, 3.4), way = walk([HOME, [2.02, 2.1], [2.25, 3.7], ...LANE.slice(1), [17.0, 34.6], last], .2), LONG = (way.length - 1) * .2, aside = u => -.5 * smooth(2, 5, u) * smooth(LONG - 1, LONG - 5, u); // she keeps to the channel side of the lane, so he can always see her
    const onWay = u => { const i = clamp(u / .2, 0, way.length - 1.001), a = way[i | 0], b = way[(i | 0) + 1], t = i % 1, o = aside(u); return [lerp(a[0], b[0], t) + Math.cos(a[2]) * o, lerp(a[1], b[1], t) - Math.sin(a[2]) * o, a[2]]; };
    const along = (x, z) => { let m = 1e9, u = 0; way.forEach((q, i) => { const d = Math.hypot(q[0] - x, q[1] - z); if (d < m) { m = d; u = i * .2; } }); return u; };

    // ---------- state of the scene ----------
    let busAt = 0, busV = 0, laid = false, said = -1, calledAt = -1, down = 0, beckon = 0, fuss = 6, match = 0;
    const holding = () => me().step === 1;
    // both of her pots, wherever the story has them
    function layPots() {
      const s = me(), [a, b] = pots.own; if (s.step === 0) { S.setDown(a, 1.62, .575, 1.50, .4); S.setDown(b, 1.98, .575, 1.86, 2); lakshmi.M.carry(0, true); hero.carry(0, true); }
      if (s.step === 1) { hero.root.add(a); hero.carry(1, true); } if (s.step === 2) { S.setDown(a, ...s.pot); hero.carry(0, true); } laid = s.step >= 3; if (laid) { S.home(); hero.carry(0, true); }
      if (s.step === 1 || s.step === 2) { lakshmi.root.add(b); lakshmi.M.carry(1, true); } if (s.step >= 3) lakshmi.M.carry(0, true); P.cap = holding() ? LOADED : 0;
    }
    function placeFolk() {
      const s = me(); if (s.step === 0) S.at(lakshmi, HOME[0], .575, HOME[1], -.1); else { if (s.step >= 3) s.walked = LONG; const u = s.walked, q = onWay(u); S.at(lakshmi, q[0], world.groundAt(q[0], q[1], .9), q[1], s.step >= 3 ? turn(q, LEDGE) : q[2]); }
      S.at(suri, .35, 0, -3.1, -1.1); suri.M.carry(1, true, 'coil'); if (s.called) wait([1, 3]); else S.away(kavya); if (s.step === 1 || s.step === 2) lakshmi.disc.x = -99; // walking with him, she is never in his way
    }

    // ---------- conversations ----------
    const chat = (key, p, does) => S.chat(key, p, TALKS(me()), me().said, { does, on: id => { if (id === 'down') { kavya.want = S.facing(kavya, WELL); kavya.M.reach('point'); } }, wait: () => key === 'pot' && me().step === 0 ? -.1 : null });
    // two hands under it, then the knees straighten: the pot leaves the ground only when he has the weight
    function take(first) {
      const s = me(), [a, b] = pots.own; s.step = 1; s.pot = null; P.look(a.getWorldPosition(new THREE.Vector3())); hero.reach('lift'); P.busy = 1.55; S.busy = true;
      soon(() => { snd.clay(.6); hero.root.add(a); hero.carry(1); P.cap = LOADED; }, .62); soon(() => { S.busy = false; }, 1.3);
      if (first) { s.walked = 0; lakshmi.disc.x = -99; lakshmi.M.reach('lift'); soon(() => { lakshmi.root.add(b); lakshmi.M.carry(1); snd.clay(.4); }, .66); } ui.goal(); G.save();
    }
    function drop(home) {
      const s = me(), a = pots.own[0], x = home ? LEDGE[0] : P.pos.x + Math.sin(P.face) * .48, z = home ? LEDGE[1] : P.pos.z + Math.cos(P.face) * .48, y = home ? .06 : Math.max(-.18, world.groundAt(x, z, P.pos.y + .1)); P.look({ x, z }); hero.reach('lower'); P.busy = 1.5; S.busy = true; P.cap = 0;
      s.step = home ? 3 : 2; s.pot = home ? null : [x, y, z]; soon(() => { hero.carry(0); S.setDown(a, x, y, z, home ? .6 : P.face); S.life.clay(a.position, 1); snd.knock(.25); if (home) { snd.memory(.04); s.walked = Math.max(s.walked, LONG - 6); ui.newNote(); soon(check, .9); } }, .72); soon(() => { S.busy = false; }, 1.2); if (!home) tell(SAY.drop, 3); ui.goal(); G.save();
    }
    // when the pot is home and the notebook has been read, in either order, Kavya calls
    // She is already standing there when he can next see the well, so she never appears out of the air.
    const ready = () => { const s = me(); return s.step >= 3 && s.note && !s.called; };
    function check() { ui.goal(); if (!ready() || S.inside) return; wait(); calledAt = T() + .9; }
    function wait(to = [2.6, 5]) { S.at(kavya, BESIDE[0], .575, BESIDE[1], turn(BESIDE, to)); }
    function call() { me().called = true; calledAt = -1; tell(SAY.call, 5); kavya.want = S.facing(kavya, [P.pos.x, P.pos.z]); kavya.M.tap(); beckon = T() + 5; snd.note(4, .05); ui.goal(); G.save(); }
    function finish() { const s = me(); S.roll('well'); match = 0; s.done = true; ui.goal(); G.save(); snd.memory(.05); }
    const once = f => S.out(() => !holding() && f());

    const things = [
      S.npc(lakshmi, 2.3, () => { const s = me(); return s.step === 0 ? (s.said.pot?.at ? 'Go on talking' : 'Talk to Lakshmi Amma') : s.step === 3 && s.walked > LONG - .07 && !s.said.home?.over ? 'Talk to Lakshmi Amma' : false; }, () => me().step === 0 ? chat('pot', lakshmi, () => take(true)) : chat('home', lakshmi)),
      S.npc(suri, 2.1, () => !holding() && 'Talk to Suri', () => chat('suri', suri)), S.npc(kavya, 2.6, () => me().called && !me().done && 'Talk to Kavya', () => chat('well', kavya, finish)),
      { x: LEDGE[0], y: .2, z: LEDGE[1], r: 1.9, t: S.out(() => holding() && 'Set the pot by the ring'), f: () => drop(true) },
      { get x() { return P.pos.x + Math.sin(P.face) * 1.3; }, get z() { return P.pos.z + Math.cos(P.face) * 1.3; }, get y() { return P.pos.y - .1; }, r: 1.4, t: S.out(() => holding() && S.stood > 1.1 && 'Set the pot down'), f: () => drop(false) },
      { get x() { return me().pot?.[0] ?? 999; }, get z() { return me().pot?.[2] ?? 999; }, get y() { return (me().pot?.[1] ?? 0) - .5; }, r: 1.7, t: S.out(() => me().step === 2 && 'Pick the pot up'), f: () => take(false) },
      ...S.common(holding),
      // once this level is over, the way on is offered again at the well
      { x: WELL[0] - 1.2, y: .6, z: WELL[1], r: 2.1, t: once(() => me().done && G.following() && 'Look behind the bucket'), f: () => G.onward() },
    ];

    // ---------- the bus ----------
    function busTo(d) {
      const {x,z,h}=pose(d);
      bus.g.position.set(x,0,z); bus.g.rotation.y=h;
    }
    const trail = (n, s) => { const p = bus.g.position, h = bus.g.rotation.y; for (let i = 0; i < n; i++) { const k = -4.2 + Math.random() * 1.8, o = (Math.random() - .5) * 2.2; dust.puff(p.x + Math.sin(h) * k + Math.cos(h) * o, .25 + Math.random() * .3, p.z + Math.cos(h) * k - Math.sin(h) * o, s * (.8 + Math.random() * .7), 2.2 + Math.random() * 1.6, -Math.sin(h) * .5 + (Math.random() - .5), -Math.cos(h) * .5 + (Math.random() - .5), .5); } };
    let puffT = 0; function drive(dt) { // it only exists while it can be seen or heard
      if (!bus.g.visible) return; if(S.film !== 'bus') busAt += busV * dt; busTo(busAt); bus.roll(busV * dt); puffT -= dt; if (busV > 1.5 && puffT <= 0 && bus.g.position.z > -46) { puffT = .09; trail(1, 1.7); } motor.set(busV, Math.hypot(bus.g.position.x - E.cam.position.x, bus.g.position.z - E.cam.position.z)); if (busAt > limit) { bus.g.visible = false; motor.stop(); } }
    function arrive() { S.roll('bus'); bus.slide(0); bus.g.visible = true; [busAt,busV] = busMotion(0); hero.root.visible = false; P.set(START, FACE); drive(0); S.fade = 1; }
    function landed() { // the dust thins, and he is standing where the painting has him
      S.roll(null); const s = me(), v = S.OUT; hero.root.visible = true; if (!s.arrived) { s.arrived = true; P.set(START, FACE); tell(SAY.start, 4.6); } if (busAt < STOP + 4) { bus.g.visible = false; motor.stop(); } V.pit = v.pit; V.dist = v.dist; V.behind(); V.free = true; G.save(); ui.goal(); }
    // the last picture of the level: over the rim to the wall behind the bucket, and beside it the dots he drew at nine
    const shots = { door: [[-3.67, 1.38, 7.12], 1.96, .065, 5.95], mark: [[0, 1.67, 7], 0, .035, 7.2], well: [[WELL[0] + .72, 1.24, WELL[1]], -Math.PI / 2 - .30, .42, 2.7] };

    return S.chapter({
      moving: [bus.g, ...pots.own, ...folk.map(p => p.root)], things, bus,
      showAll() { const k = room.g.visible; room.g.visible = true; bus.g.visible = true; kavya.root.visible = true; dust.puff(0, 1, 3, 1, .1); return () => { room.g.visible = k; bus.g.visible = false; kavya.root.visible = me().called; }; },
      reset() { S.reset(); said = -1; calledAt = -1; bus.g.visible = false; motor.stop(); G.$('match').className = ''; A.bucket.position.y = A.bucketY; A.rope.visible = true; },
      restore() { S.restore(); layPots(); placeFolk(); if (ready() && !S.inside) { wait(); calledAt = T() + 1.5; } },
      outdoors() { if (ready()) { wait(); calledAt = T() + 1.1; } else if (me().step === 0 && me().note) soon(() => { S.life.clay(pots.own[0].position, 1); snd.knock(.2); tell(SAY.clink, 5); }, 1.2); }, noted() { soon(check, .1); },
      resume() { if (S.inside) V.home(); if (me().arrived) return false; arrive(); return true; },
      goal() { const s = me(), g = s.done ? 'done' : s.called ? 'well' : s.step === 1 ? 'carry' : s.step === 2 ? 'lift' : S.inside && !s.note ? 'desk' : s.step >= 3 ? (s.note ? 'out' : 'door') : s.note ? 'pot' : 'both'; return { title: 'Homecoming', text: w(GOALS[g]), done: s.done }; },
      next() { if (S.film === 'bus') landed(); else if (S.film === 'well' && S.fT > .4) S.fT = 9; },
      film(k) { const far = v => v.flat().map((q, i) => i === 5 ? q * k : q); if (S.film === 'bus') return S.fT < 3.56 ? [far(shots.door), 1] : [shots.mark.flat().map((v, i) => i === 5 ? v * Math.min(k, 1.15) : i === 0 && k > 1.15 ? -1.55 : v), 1]; if (S.film === 'well') return [far(shots.well), S.fT < .05 || G.calm()]; return null; },
      // A staged descent uses the walking rig and the real stair heights without gravity moving him twice.
      get exitGround() { return S.film==='bus' && S.fT>=appear && S.fT<3.56 ? stepHeight : null; },
      before(dt, paused) {
        if (S.film === 'bus' && !paused) {
          const was=S.fT, f=S.fT+=dt;
          bus.slide(smooth(appear,2.12,f)*(1-smooth(2.92,3.16,f)));
          [busAt,busV]=busMotion(f); busTo(busAt);
          if(was<brake && f>=brake){snd.thud();trail(6,1.4);}
          if(f>=appear){
            const {x,y,z,face}=exitPose(f);
            if(was<appear){P.set([x,y,z],face);hero.root.visible=true;}
            P.pos.set(x,y,z); P.face=face;
          }
          if(f>end)landed();
        }
        if (S.film === 'well' && !paused) { S.fT += dt; const f = S.fT; if (match === 0 && f > 1.3) { match = 1; G.$('match').className = 'on'; snd.paper(); } if (f > 5.2) { S.roll(null); G.$('match').className = ''; V.clearCut(); V.behind(true); ui.finish(w(END.title), w(END.text)); } }
      },
      step(dt, t) {
        S.step(dt, t); if (!S.inside) { drive(S.film==='bus' && ui.panel ? 0 : dt); dust.step(dt, E.H * E.q); } hands();
        if (calledAt >= 0 && t > calledAt && !talk.on && !S.film && S.fade === 1 && !S.inside) call(); if (G.playing && !S.inside) guide(dt);
        // small things they do on their own: she fusses with her pots until he comes near, and Kavya beckons until he does
        if (me().step === 0 && !talk.on && t > fuss) { fuss = t + 6 + 3 * Math.sin(t * 7); if (!S.near(lakshmi, 2.6)) { lakshmi.M.reach('pick'); soon(() => S.life.clay(pots.own[0].position, .5), .5); } }
        if (me().called && !me().done && !talk.on && t > beckon) { beckon = t + 5.5; if (!S.near(kavya, 3.2)) kavya.M.tap(); }
      },
      leave() { motor.stop(); G.$('match').className = ''; hero.carry(0, true); lakshmi.M.carry(0, true); P.cap = 0; },
      // for tests and the review pages
      jump: { door: () => { P.set([4.1, .3, 4.2], Math.PI / 2); }, through: S.through, drop, help: () => take(true), read: S.read, lift: () => take(false), way, LONG, get step() { return me().step; } },
    });

    // a pot sits between the hands that hold it
    function hands() { for (const [m, M] of [[pots.own[0], hero], [pots.own[1], lakshmi.M]]) if (m.parent !== root) M.under(m); }
    // Lakshmi Amma goes ahead of him at her own pace, and waits when he falls behind
    function guide(dt) {
      const s = me(), p = lakshmi; if (s.step < 1 || laid || S.busy || talk.on) return; const his = along(P.pos.x, P.pos.z), gap = s.walked - his, clear = (() => { const q = onWay(Math.min(LONG, s.walked + .45)); return Math.hypot(q[0] - P.pos.x, q[1] - P.pos.z) > .5; })(), go = s.walked < LONG - .05 && (s.step === 3 || gap < 2.4 || (down && gap < 3.6)) && !(s.step === 2 && gap > .8) && clear; down = go;
      s.walked = S.stroll(p, way, s.walked, go, dt, { pace: gap < .9 ? 1.42 : gap < 1.8 ? 1.28 : 1.05, off: aside });
      if (!go) { if (s.step === 3 && s.walked >= LONG - .06) { laid = true; p.M.reach('lower'); soon(() => { p.M.carry(0); const r = p.root, x = r.position.x + Math.sin(r.rotation.y) * .47, z = r.position.z + Math.cos(r.rotation.y) * .47; S.setDown(pots.own[1], x, Math.max(0, world.groundAt(x, z, .3)), z, 1); S.life.clay(pots.own[1].position, .7); }, .74); p.disc.x = p.root.position.x; p.disc.z = p.root.position.z; p.want = S.facing(p, LEDGE); return; } if (p.want === null) p.want = S.facing(p, [P.pos.x, P.pos.z]); }
      const k = Math.min(3, Math.floor(s.walked / LONG * 4.2)); if (k > said && s.walked > 4) { if (said >= 0 || k < 2) tell(SAY.walk[Math.max(0, k)], 5); said = k; }
    }
  },
};
