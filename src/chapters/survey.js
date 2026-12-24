// Level 3, A Story Nobody Remembers. A map nobody asked about, an old woman who knows the shape of it, and a lamp to tell it by.
// It begins where Level 2 ended, with long shadows, and ends after dark.
import { journey } from '../journey.js';
import { U, clamp, lerp, smooth } from '../kit.js';
import stage, { BESIDE, turn, DOOR } from './village/stage.js';
import { WELL, FORK, MARKER, dug, walk } from './village/plan.js';
import { makeEngineSound } from './village/sound.js';
import { laneWay } from './well/water.js';
import { makeCup } from './well/props.js';
import { wellNotes } from './well/rub.js';
import { makePanel } from './survey/panel.js';
import { makeLamp, makeFlames, makeRoll, makeSheet, makeCloth, makeLights, WICK } from './survey/props.js';
import { TALKS, SAY, GOALS, JOURNAL, END } from './survey/words.js';

const SUN = [-.74, .46, .30], AFTER = [9.4, 0, -5.3], RAG = [5, 4.2];                    // the sun is low over the fields now
export default {
  stage,
  async level({ G, root: own }, S) {
    const { E, V, P, ui, snd, state, hero, talk } = G, { A, world, lakshmi, suri, kavya, women, sit, room, life, coil, w, tell, T, soon } = S, me = () => state.survey, easy = () => state.mode !== 'seek', yard = (x, z) => A.at.last(x, z);
    const lamp = makeLamp(own), lights = makeLights(own, A), cloth = makeCloth(own, yard, world), roll = makeRoll(), cup = makeCup(own), damp = laneWay(own), motor = makeEngineSound(snd), lantern = [2.98, .575, -1.62];
    const flames = makeFlames(own, [[0, -9, 0, .062], [lantern[0], lantern[1] + .165, lantern[2], .05]]), sheet = makeSheet(own, { width: 1520, height: 940 }, [room.desk[0] + .28, room.desk[1] + .016, room.desk[2] + .06]); own.add(roll);
    { const b = makeLamp(own); b.scale.setScalar(.36); b.position.set(...lantern); b.visible = true; own.lantern = b; }
    const LAMP = [...yard(-1.0, 4.10)], ASIDE = [...yard(1.78, 2.72)], HER = yard(-.22, 3.62), SEAT = yard(.42, 2.98), HIS = yard(-2.02, 4.62), lampY = (x, z) => Math.max(0, world.groundAt(x, z, .3)), disc = world.disc(-99, 0, .16), glow = { x: 0, y: 0, z: 0, w: 7.5, c: [1.0, .47, .15], k: 0, up: 0, first: true }, there = { x: lantern[0], y: lantern[1], z: lantern[2], w: 5.0, c: [1.0, .56, .22], k: 0, up: .30 }; lights.extra.push(glow, there);
    const down = walk([[10.35, -5.55], [9.0, -6.05], [7.0, -5.75], [5.6, -5.15], [4.6, -4.0], [3.75, -2.95], [2.95, -2.34], [2.62, -2.02], [2.35, -1.30], BESIDE], .2), DOWN = (down.length - 1) * .2;

    // ---------- state of the scene ----------
    let walked = DOWN, want = 0, idle = 0, hinted = 0, glide = null, bus = -1, lit = 0, tale = null, again = false, eve0 = 0, dim = 0, opening = 0, taleT = 0; const done = () => { ui.goal(); G.save(); idle = 0; }, full = () => me().lamp === 1;
    const chat = (key, p, does, more) => S.chat(key, p, TALKS, me().said, { does, ...more }), over = k => me().said[k]?.over, on = yes => yes ? me().lamp === 2 : 0;
    const stepTo = ([x, z], face, f) => { glide = { x0: P.pos.x, z0: P.pos.z, x, z, face, t: 0, T: Math.max(.3, Math.hypot(x - P.pos.x, z - P.pos.z) / 1.25), f }; P.halt(); P.busy = 9; S.busy = true; };
    // the evening follows what he has done, and comes on as he walks down the lane with the map
    const hour = () => { const s = me(); if (s.heard) return 1; if (s.lit) return .95; if (s.lamp === 2) return .76; if (s.asked) return .70; if (s.aligned) return .34 + .30 * (S.inside ? 0 : clamp(1 - (Math.hypot(P.pos.x - LAMP[0], P.pos.z - LAMP[1]) - 3) / 27)); return s.found ? .20 : .05; };

    // ---------- the house: a box with his name on it, and the desk ----------
    const panel = makePanel(G, me, { save: () => G.save(), fits() { sheet.show(panel.base); ui.newNote(); done(); }, marked() { ui.newNote(); done(); } }); sheet.show(panel.base);
    const deskView = () => [[room.desk[0] + .22, room.desk[1], room.desk[2] + .05], 0, 1.02, 2.3];
    function find() { P.look({ x: room.boxes[0], z: room.boxes[2] }); hero.reach('pick'); P.busy = 1.3; S.busy = true; soon(() => { snd.paper(); snd.wood(.35); me().found = true; hero.carry(1, false, 'cup'); tell(SAY.box, 5); }, .55); soon(() => { S.busy = false; ui.newNote(); done(); }, 1.2); }
    function lay() { const s = me(); if (s.seen.laid) return study(); P.look({ x: room.desk[0], z: room.desk[2] }); hero.reach('touch'); P.busy = 1.1; S.busy = true; soon(() => { s.seen.laid = true; hero.carry(0); snd.paper(); }, .4); soon(() => { S.busy = false; study(); }, 1.0); }
    function study() { V.hold = deskView(); panel.open('fit', () => { V.hold = null; V.free = true; if (me().aligned) { tell(SAY.folded, 4); soon(() => { if (easy() && !talk.on && S.inside) tell(SAY.hint.lakshmi, 5); }, 6); } done(); }); }

    // ---------- the last house ----------
    const eyes = () => [[LAMP[0], .92, LAMP[1]], -.62 + .52, .10, 4.7];
    function show() { chat('lamp', lakshmi, () => { me().asked = true; done(); }); }
    function takeLamp() { P.look({ x: ASIDE[0], z: ASIDE[1] }); hero.reach('lift'); P.busy = 1.55; S.busy = true; soon(() => { me().lamp = 1; hero.carry(1); snd.bell?.(0); }, .62); soon(() => { S.busy = false; tell(SAY.take, 3); done(); }, 1.35); }
    function setLamp() { const a = turn([P.pos.x, P.pos.z], LAMP), d = Math.hypot(P.pos.x - LAMP[0], P.pos.z - LAMP[1]); stepTo(d < .3 ? yard(-1.4, 4.6) : [LAMP[0] - Math.sin(a) * .40, LAMP[1] - Math.cos(a) * .40], a, () => { hero.reach('lower'); P.busy = 1.5; S.busy = true; soon(() => { me().lamp = 2; hero.carry(0); snd.bell?.(1); snd.knock(.2); }, .70); soon(() => { S.busy = false; tell(SAY.set, 3.6); lakshmi.want = turn(HER, LAMP); done(); }, 1.3); }); }
    // she lights it, he sits, and the flame fills the picture
    function sitDown() { again = me().heard; eve0 = S.eve; stepTo(HIS, turn(HIS, LAMP), () => { S.busy = true; P.busy = 9; hero.kneel(1); hero.carry(1, false, 'lap'); }); S.roll('lamp'); if (!me().lit) { lakshmi.sits = null; S.at(lakshmi, HER[0], world.groundAt(HER[0], HER[1], .4), HER[1], turn(HER, LAMP)); lakshmi.M.kneel(1); lakshmi.M.carry(1, false, 'lap'); soon(() => lakshmi.M.reach('light'), .9); soon(() => { me().lit = true; life.cap('wick', null, 1); snd.wood(.18); G.save(); }, 2.0); } }
    async function begin() { // the theatre is fetched here, and nowhere earlier
      if (opening) return; opening = 1; let m; try { m = await import('./survey/tale.js' + (taleT ? '?again=' + taleT : '')); } catch (e) { console.warn('The theatre could not be fetched.', e); taleT++; opening = 0; back(); soon(() => tell({ en: 'The lamp won’t settle. Check your connection, and sit down again.' }, 6), 1.2); return; } if (S.film !== 'lamp') { opening = 0; return; }
      const s = me(); tale = m.openTale(G, { at: again ? 0 : s.second, keep: t => { if (!again) { s.second = Math.max(0, Math.min(95, t)); G.save(); } }, shown() { seated(); S.eve = Math.max(S.eve, .95); }, leave() { tale = null; back(); },
        end({ skipped }) { tale = null; if (!again) { s.heard = true; s.outcome = skipped ? 'skipped' : 'seen'; s.second = 0; ui.newNote(); } back(); done(); } });
    }
    function seated() { const y = world.groundAt(SEAT[0], SEAT[1], .2); S.at(lakshmi, SEAT[0], y < -90 ? 0 : 0, SEAT[1], turn(SEAT, LAMP)); lakshmi.M.carry(0, true); lakshmi.M.kneel(0, true); lakshmi.sits = S.seat(lakshmi, { h: .30, lean: 9, arm: -40, fore: -72, spread: 9 }); }
    function back() { opening = 0; if (!lakshmi.sits) seated(); S.roll('back'); hero.kneel(1, true); hero.carry(1, true, 'lap'); P.set([HIS[0], lampY(...HIS), HIS[1]], turn(HIS, LAMP)); V.behind(); }
    function returned() { dim = 0; S.roll(null); V.clearCut(); V.free = true; S.busy = false; P.busy = 0; P.face = turn(HIS, LAMP); V.behind(true); const s = me(); if (!s.heard || again) { ui.goal(); return; } if (!s.marked) mark(); }
    function mark() { V.hold = eyes(); panel.open('route', () => { V.hold = null; if (me().marked) { soon(() => { if (!talk.on && !me().told) steps(); }, .5); } else tell(SAY.clue, 5); done(); }); }
    function steps() { chat('steps', lakshmi, () => { me().told = true; done(); }, { hold: eyes() }); }

    // by the lamp, whether he turns to her or to it
    const sitting = () => { const s = me(); return !s.heard ? (s.second > 1 ? 'Go on with the story' : 'Sit down by the lamp') : !s.marked ? 'Look at the survey again' : !s.told ? 'Talk to Lakshmi Amma' : 'Hear the story again'; }, byLamp = () => { const s = me(); !s.heard ? sitDown() : !s.marked ? mark() : !s.told ? steps() : sitDown(); };

    // ---------- the well, after dark ----------
    function finish() { me().done = true; for (const p of [kavya, suri]) { p.want = S.facing(p, HILL); p.gaze = { x: HILL[0], z: HILL[1], y: 14 }; } P.look({ x: HILL[0], z: HILL[1] }); S.roll('night'); snd.memory(.05); done(); }
    const things = [
      { x: DOOR.x, y: 1.1, z: DOOR.z, r: 1.75, t: S.out(() => full() ? 'The blue door' : 'Open the blue door'), f: () => full() ? tell(SAY.keep, 4) : S.through(true) },
      { x: room.boxes[0], y: .9, z: room.boxes[2], r: 1.85, t: () => S.inside && S.fade === 1 && !S.busy && !me().found && 'Open the box marked ASK VINAY', f: find },
      { x: room.desk[0], y: .9, z: room.desk[2], r: 1.85, t: () => S.inside && S.fade === 1 && !S.busy && me().found && !me().aligned && (me().seen.laid ? 'Go back to the survey' : 'Lay the survey on the desk'), f: lay },
      S.npc(lakshmi, 2.6, () => { const s = me(); return !full() && (!s.aligned ? !over('early') && 'Show Lakshmi Amma the rubbing' : !s.asked ? 'Show Lakshmi Amma the survey' : s.lamp === 2 && sitting()); }, () => { const s = me(); !s.aligned ? chat('early', lakshmi) : !s.asked ? show() : byLamp(); }),
      { x: LAMP[0], y: .1, z: LAMP[1], r: 2.1, t: S.out(() => { const s = me(); return s.lamp === 1 ? 'Set the lamp down' : s.lamp === 2 && sitting(); }), f: () => me().lamp === 1 ? setLamp() : byLamp() },
      { x: ASIDE[0], y: .2, z: ASIDE[1], r: 1.7, t: S.out(() => me().asked && me().lamp === 0 && 'Take the brass lamp'), f: takeLamp },
      S.npc(kavya, 2.3, () => { const s = me(); return !full() && !s.done && walked > DOWN - .1 && 'Talk to Kavya'; }, () => { const s = me(); if (s.told) return chat('kavya', kavya, finish); kavya.want = S.facing(kavya, [P.pos.x, P.pos.z]); tell(SAY.kavya[s.asked ? 2 : s.aligned ? 1 : 0], 5); }),
      S.npc(suri, 1.9, () => !full() && !(me().told && !me().done) && !me().seen[me().aligned ? 'suri2' : 'suri1'] && 'Talk to Suri', () => { const n = me().aligned ? 1 : 0; me().seen['suri' + (n + 1)] = true; suri.want = S.facing(suri, [P.pos.x, P.pos.z]); tell(SAY.suri[n], 5); G.save(); }),
      { x: FORK[0] + .1, y: .3, z: FORK[1] - .5, r: 1.6, t: S.out(() => !me().aligned && !me().seen.women2 && 'Ask what they’ve seen'), f: () => { const n = me().seen.women1 ? 1 : 0; me().seen['women' + (n + 1)] = true; tell(SAY.women[n], 5); G.save(); } },
      { x: A.stall(0, 3)[0], y: .2, z: A.stall(0, 3)[1], r: 1.5, t: S.out(() => !full() && !me().seen[me().aligned ? 'tea2' : 'tea1'] && 'Ask for tea'), f: () => { const n = me().aligned ? 1 : 0; me().seen['tea' + (n + 1)] = true; tell(SAY.tea[n], 5); G.save(); } },
      ...S.common(full, ['blue', 'tea', 'women', 'desk', 'boxes']),
    ];

    // where everyone and everything is, for whatever has already happened. What he did in Level 2 stays done
    function place() {
      const s = me(), late = s.aligned; S.home(); A.feeder.position.y = 0; dug.feeder = true; A.gateAt(1); A.boardAt(true); A.rope.visible = true; damp.wet(damp.length - .3, late ? 0 : .5); cup.position.set(FORK[0] + .12, .335, FORK[1] + .50); cup.water.visible = false;
      lakshmi.sits = null; if (s.lit) seated(); else { lakshmi.M.carry(0, true); S.at(lakshmi, HER[0], world.groundAt(HER[0], HER[1], .4), HER[1], s.lamp === 2 ? turn(HER, LAMP) : turn(HER, yard(-1.2, 7))); }
      S.at(kavya, BESIDE[0], .575, BESIDE[1], late ? turn(BESIDE, [1.4, 5]) : turn(BESIDE, WELL)); late ? S.at(suri, 3.42, .575, -1.72, -1.2) : S.at(suri, 5.35, .575, -1.0, -2.2); suri.M.carry(s.done ? 0 : 1, true, 'coil'); s.done ? hang() : 0;
      if (late) { women.forEach(S.away); S.away(sit[1].p); S.away(sit[2].p); } else [[2.62, 0, -3.62], [1.02, 0, -3.70]].forEach(([x, y, z], i) => { const p = women[i]; p.stand(x, y, z, turn([x, z], FORK)); p.disc.x = x; p.disc.z = z; });
      hero.carry(full() ? 1 : s.found && !s.seen.laid ? 1 : 0, true, full() ? 'pot' : 'cup'); lit = s.lit ? 1 : 0; life.roost(late); held();
    }
    const hang = () => { hero.bones.bag.add(coil); coil.position.set(.10, .02, .02); coil.rotation.set(.1, 1.45, .1); coil.scale.setScalar(.92); }; // Suri's spare rope, over the side of the satchel
    // the lamp and the map go wherever they are held
    function held() {
      const s = me(); if (s.lamp === 1) { if (lamp.parent !== hero.root) hero.root.add(lamp); hero.under(lamp, .20, .02); lamp.rotation.set(0, 0, 0); } else { if (lamp.parent !== own) own.add(lamp); const p = s.lamp === 2 ? LAMP : ASIDE; lamp.position.set(p[0], lampY(...p), p[1]); lamp.rotation.set(0, turn(p, s.lamp === 2 ? yard(-1.0, 6) : yard(1.7, 6)), 0); } disc.x = s.lamp === 1 ? -99 : s.lamp === 2 ? LAMP[0] : ASIDE[0]; disc.z = s.lamp === 2 ? LAMP[1] : ASIDE[1];
      const a = lamp.rotation.y, wx = lamp.position.x + Math.sin(a) * WICK[2], wz = lamp.position.z + Math.cos(a) * WICK[2], wy = lamp.position.y + WICK[1]; flames.move(0, wx, wy, wz); flames.light(0, lit); glow.x = wx; glow.y = wy + .10; glow.z = wz; glow.k = s.lit ? lit * (1 - .45 * dim) : 0; const n = smooth(.42, .50, S.eve); flames.light(1, n); there.k = n; own.lantern.visible = n > .02;
      sheet.visible = !!s.seen.laid && !s.aligned; const hand = s.found && !s.seen.laid, bag = s.aligned; roll.visible = hand || bag; if (hand) { if (roll.parent !== hero.root) hero.root.add(roll); const R = hero.hands.R; if (R) { roll.position.set(R[0] - .02, R[1] - .20, R[2] + .02); roll.rotation.set(.35, 0, .12); } } else if (bag && roll.parent !== hero.bones.bag) { hero.bones.bag.add(roll); roll.position.set(.03, -.14, -.05); roll.rotation.set(-.30, 0, -.10); }
    }

    function destination() {
      const s=me();
      if (s.done || S.busy) return null;
      if (S.inside) {
        if (s.aligned) return ['Outside','Leave by the blue door.',198,1.3];
        if (!s.found) return ['Boxes','Read the labels on the boxes.',201.1,.1];
        return ['Desk','The desk is beside the window.',199.7,-.75];
      }
      if (!s.aligned) return ['House','Go to Raghava’s blue door.',4.4,4.2];
      if (s.told) return ['Well','Look for Kavya near the lantern.',2,.7];
      if (!s.asked) return ['Last house','Follow the lane to Lakshmi Amma.',17,34.9];
      if (!s.lamp) return ['Lamp','Look beside the door.',ASIDE[0]-.6,ASIDE[1]+.7];
      return ['Courtyard','Go to the centre of the courtyard.',LAMP[0]-.7,LAMP[1]+.6];
    }
    const helper=journey ? (await import('./village/discovery.js')).routeButton(G,destination) : null;
    // ---------- pictures ----------
    const FLAME = () => [[glow.x, glow.y - .10 + .072, glow.z], -.62 + .5, .015, 1.36], YARD = [[...(p => [p[0], .80, p[1]])(yard(-.98, 3.85))], -.62 + .62, .20, 4.7], NIGHT = [[.1, 2.35, -.6], .20, -.03, 8.2], HILL = [-94, -302];
    const between = (a, b, u) => a.flat().map((v, i) => lerp(v, b.flat()[i], u));
    return S.chapter({
      sun: SUN, moving: [...S.pots.own, ...S.folk.map(p => p.root), lamp, roll, cup, own.lantern], things, start: { at: AFTER, face: -1.2 }, afresh: true, own, panel, lights, get tale() { return tale; },
      showAll() { const k = room.g.visible; room.g.visible = true; sheet.visible = roll.visible = true; damp.wet(1); return () => { room.g.visible = k; place(); }; },
      reset() { helper?.hide(); panel.close(); tale?.stop(); tale = null; S.reset(); glide = null; walked = DOWN; idle = hinted = 0; bus = -1; opening = 0; dim = 0; again = false; motor.stop(); if (coil.parent !== suri.root) { suri.root.add(coil); coil.scale.setScalar(1); } }, restore() { S.eve = 0; S.eve = hour(); S.restore(); place(); S.eve = want = hour(); },
      outdoors() { if (me().aligned) { place(); if (!me().seen.dusk) { me().seen.dusk = true; bus = 0; } } }, resume(first) { if (S.inside) V.home(); if (first || !me().seen.start) { me().seen.start = true; if (Math.hypot(P.pos.x - MARKER[0], P.pos.z - MARKER[1]) < 5) { walked = 0; const [x, z, a] = down[0]; S.at(kavya, x, world.groundAt(x, z, .4), z, a); } soon(() => tell(SAY.start, 5), 1.0); } return false; },
      goal() { const s = me();
        if(journey && !s.done) {
          let text;
          if(S.inside && s.aligned) text='Take the survey outside.';
          else if(!S.inside && !s.aligned) text='Return to Raghava’s blue door.';
          else if(S.inside && s.seen.laid) text='Match the rubbing to the fork on the survey.';
          else if(s.asked && s.lamp===2 && !s.heard && s.second>1) text='Resume the story beside the lamp.';
          if(text) return {title:'A Story Nobody Remembers',text,done:false};
        }
        const g = s.done ? 'done' : s.told ? 'kavya' : s.marked ? 'tell' : s.heard ? 'mark' : s.lamp === 2 ? 'sit' : s.lamp === 1 ? 'set' : s.asked ? 'fetch' : s.aligned ? 'lakshmi' : s.found ? 'desk' : S.inside ? 'box' : 'house'; return { title: 'A Story Nobody Remembers', text: w(GOALS[g]), done: s.done }; },
      journal(add, signs, book) { S.notes(add, book); wellNotes(add, w, state.well); const s = me(), n = (k, extra) => add(w(JOURNAL[k][0]), w(JOURNAL[k][1]), extra); if (s.found) n(s.aligned ? 'hill' : 'survey', d => { const i = new Image(); i.src = panel.picture(); i.alt = 'Grandfather’s survey of Velaneri'; i.className = 'sketch'; d.prepend(i); }); if (s.heard) n('tale'); if (s.marked) n('marked'); return ''; },
      next() { const f = S.film; if (f === 'lamp' && S.fT > 2.3 && S.fT < 6.4 && !glide) S.fT = 6.4; else if (f === 'back' && S.fT > .3) S.fT = 9; else if (f === 'night' && S.fT > .5) S.fT = 9; },
      film(k) {
        const wide = v => v.flat().map((q, i) => i === 5 ? q * k * (k > 1.3 ? 1.25 : 1) : q), f = S.fT, cut = f < .05; if (S.film === 'lamp') { const u = smooth(3.3, 6.7, f); return G.calm() ? [f < 5.6 ? wide(YARD) : FLAME().flat(), cut || (f > 5.6 && f < 5.7)] : [between(wide(YARD), FLAME(), u * u * (3 - 2 * u)), cut || u > 0]; }
        if (S.film === 'back') { const u = smooth(.4, 3.4, f); return G.calm() ? [wide(eyes()), true] : [between(FLAME(), wide(eyes()), u), true]; } if (S.film === 'night') return [wide(NIGHT).map((q, i) => i === 4 && !G.calm() ? q - .035 * smooth(0, 5, f) : q), cut]; return null;
      },
      before(dt, paused) {
        if (glide && !paused) { const g = glide; g.t += dt; const u = smooth(0, 1, g.t / g.T); P.pos.x = lerp(g.x0, g.x, u); P.pos.z = lerp(g.z0, g.z, u); const y = world.groundAt(P.pos.x, P.pos.z, P.pos.y + .3); if (y > -90) P.pos.y = y; P.face = g.t < g.T * .7 && Math.hypot(g.x - g.x0, g.z - g.z0) > .5 ? turn([g.x0, g.z0], [g.x, g.z]) : g.face; if (g.t >= g.T) { glide = null; P.busy = 0; S.busy = false; P.face = g.face; g.f(); } }
        if (!S.film || paused) return; S.fT += dt; const f = S.fT;
        if (S.film === 'lamp') { S.eve = Math.max(S.eve, lerp(eve0, .95, smooth(0, 5, f))); dim = smooth(3.3, 6.4, f); if (f > 6.6 && !glide && lit > .9) begin(); }
        if (S.film === 'back') { dim = 1 - smooth(.6, 3.4, f); if (f > 4.0) returned(); }
        if (S.film === 'night') { if (f > 1.1 && coil.parent === suri.root) { suri.M.carry(0); hang(); snd.paper(); } if (f > 5.6) { if (coil.parent === suri.root) { suri.M.carry(0, true); hang(); } for (const p of [kavya, suri]) p.gaze = null; S.roll(null); V.clearCut(); V.behind(true); ui.finish(w(END.title), w(END.text)); } }
      },
      step(dt, t) {
        helper?.refresh();
        const s = me(); want = hour(); if (want > S.eve) S.eve = Math.min(want, S.eve + dt * .04); life.night = S.eve; S.step(dt, t); lit += ((s.lit ? 1 : 0) - lit) * (1 - Math.exp(-dt * 2.6)); if (dim) U.uGiT.value.multiplyScalar(1 - .88 * dim); if (!S.inside) { lights.step(S.eve, t, P.pos); damp.step(dt, true); } held();
        flames.halo.value = 1; if (hero.kneeling > .5 && !S.film && P.speed > .25) { hero.kneel(0); hero.carry(0); }
        if (!G.playing) return; if (bus >= 0) { bus += dt; const d = 16 + Math.abs(bus - 1) * 13; motor.set(4 + bus * 1.2, d); if (bus > .8 && bus - dt <= .8) life.cap('bus', { x: -26, y: 1, z: -48 }, 1); if (bus > 9) { bus = -1; motor.stop(); if (!talk.on && !S.film) tell(SAY.dusk, 4.5); } }
        if(journey && (ui.panel || S.busy)) return;
        if (journey && S.inside && !talk.on && !S.film && easy()) {
          idle+=dt;
          if(idle>20 && !s.done) { idle=-10; ui.say(destination()[1],5); }
        }
        if (S.inside || talk.on || S.film) return; if (walked < DOWN - .02) { walked = S.stroll(kavya, down, walked, true, dt, { pace: 1.35 }); if (walked >= DOWN - .02) kavya.want = S.facing(kavya, WELL); }
        if (Math.floor(t * 2) !== Math.floor((t - dt) * 2)) ui.goal();
        idle += dt; if (P.speed > 1) idle = Math.min(idle, 20); if (easy() && idle > 34 && t > hinted) { hinted = t + 30; idle = 0; const h = s.done ? null : s.told ? 'kavya' : s.marked ? null : s.heard ? 'mark' : s.lamp === 2 ? 'sit' : s.lamp === 1 ? 'set' : s.asked ? 'fetch' : s.aligned ? 'lakshmi' : 'door'; if (h) tell(SAY.hint[h], 5); }
      },
      leave() { helper?.hide(); panel.dispose(); tale?.stop(); tale = null; motor.stop(); hero.carry(0, true); hero.kneel(0, true); for (const m of [lamp, roll, cup]) if (m.parent !== own) own.add(m); if (coil.parent !== suri.root) { suri.root.add(coil); coil.scale.setScalar(1); } lakshmi.sits = null; lakshmi.M.kneel(0, true); kavya.gaze = suri.gaze = null; for (const d of [disc, ...cloth.discs]) world.discs.splice(world.discs.indexOf(d), 1); world.covers.splice(world.covers.indexOf(cloth.cover), 1); for (let i = 0; i < 4; i++) U.uLamp.value[i].w = 0; A.feeder.position.y = A.feederDown; dug.feeder = false; A.gateAt(0); A.boardAt(false); S.queue(); S.eve = -1; life.night = 0; },
      // for tests and the review pages
      jump: { find, lay, study, show, takeLamp, setLamp, sitDown, mark, steps, finish, returned, LAMP, ASIDE, HER, HIS, get lit() { return lit; }, get walked() { return walked; }, DOWN },
    });
  },
};
