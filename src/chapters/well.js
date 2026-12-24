// Level 2, The Last Well. A rope with knots in it, three cuts in a wall, and one cup of water that has to be asked where it wants to go.
import { journey, forkResult } from '../journey.js';
import { clamp, smooth } from '../kit.js';
import stage, { BESIDE, turn } from './village/stage.js';
import { WELL, FORK, TRAY, SLOT, ARMS, MARKER, BOARD, dug, walk } from './village/plan.js';
import { cut } from './village/place.js';
import { makeDust } from './village/things.js';
import { strip, pool, slope, laneWay } from './well/water.js';
import { makeRope, makeCup, makeLeaf, makeWeeds, PULL, RIM } from './well/props.js';
import { openRub, wellNotes } from './well/rub.js';
import { TALKS, SAY, GOALS, END } from './well/words.js';

const ROPE = [WELL[0] + .02, .575, WELL[1] - 1.58], SURI = [5.35, .575, -1.0], SIDE = [3.34, 0, -2.30], ASIDE = [2.0, .575, 1.0];   // where he pulls, where Suri stands, where Kavya waits by the fork
export default {
  stage,
  async level({ G, root: own }, S) {
    const { E, V, P, ui, snd, state, hero, talk } = G, { A, lakshmi, suri, kavya, pots, room, life, w, tell, T, soon } = S, me = () => state.well, easy = () => state.mode !== 'seek', [FX, FZ] = FORK, edge = (k, r = TRAY) => [FX + SLOT[k][0] * r, FZ + SLOT[k][1] * r];
    const discovery = journey ? await import('./village/discovery.js') : null;
    const comparison = discovery?.compare;
    const rope = makeRope(own, A.bucket), cup = makeCup(own), leaf = makeLeaf(own), weeds = makeWeeds(own, A.mat.weed, cut), dust = makeDust(own, 40);
    // the way the water can go. The lane side runs on into the dry channel that serves the houses
    const way = laneWay(own), field = strip(own, slope([edge('field', .40), ...ARMS.field.slice(0, 3), [-.75, -4.55]], .155, .02), .15), lip = strip(own, slope([edge('feeder', .30), edge('feeder', .62)], .29, .20), .13), tray = pool(own, FX, FZ, .41, .165, .262);
    const up = walk([[SIDE[0], SIDE[2]], [3.75, -2.95], [4.6, -4.0], [5.6, -5.15], [7.0, -5.75], [9.0, -6.05], [10.35, -5.55]], .2), LONG = (up.length - 1) * .2, path = walk([[ASIDE[0], ASIDE[2]], [1.95, -.2], [2.35, -1.30], [2.62, -2.02], [2.95, -2.34], [SIDE[0], SIDE[2]]], .2), aside = walk([BESIDE, [2.0, -.2], [ASIDE[0], ASIDE[2]]], .2), ASIDE_L = (aside.length - 1) * .2, DOWNHILL = (path.length - 1) * .2;

    // ---------- state of the scene ----------
    let gripping = false, pulling = -1, settle = 0, gateK = 0, glide = null, moved = 0, idle = 0, hinted = 0, said = -1, outcome = null, inTray = false, feet = 0, moving = 99; const flat = () => { const s = me(); return s.cup === 1 || s.board === 1 || gripping; };
    const hauled = () => pulling >= 0 ? (me().pulls + .5 * smooth(.34, .80, pulling) + .5 * smooth(1.02, 1.44, pulling)) * PULL : me().pulls * PULL, onRim = () => me().pulls >= 4;
    // walk him the last step to where a job is done, on his own feet
    const stepTo = ([x, , z], face, f) => { glide = { x0: P.pos.x, z0: P.pos.z, x, z, face, t: 0, T: Math.max(.25, Math.hypot(x - P.pos.x, z - P.pos.z) / 1.3), f }; S.busy = true; P.halt(); P.busy = 9; };
    const chat = (key, p, does, more) => S.chat(key, p, TALKS, me().said, { does, ...more }), over = k => me().said[k]?.over, done = () => { ui.goal(); G.save(); idle = 0; };

    // ---------- the rope ----------
    function take() { stepTo(ROPE, 0, () => { gripping = true; hero.carry(1, false, 'rope'); S.busy = false; if (me().pulls === 0 && !me().seen.rope) { me().seen.rope = true; if (!over('suri')) soon(() => { if (!talk.on) chat('suri', suri, null, { hold: ropeView() }); }, .5); } G.save(); }); }
    function pull() { if (pulling >= 0 || onRim()) return; pulling = 0; S.busy = true; hero.reach('haul'); P.busy = 1.7; life.rope({ x: WELL[0], y: 2.5, z: WELL[1] }, 1, 1.3); }
    function letGo() { if (!gripping) return; gripping = false; V.hold = null; hero.carry(0); }
    const ropeView = () => [[WELL[0] - .10, 1.72, WELL[1] - .72], -Math.PI / 2 - .30, .06, 3.7];
    function pulled() { const s = me(); s.pulls++; pulling = -1; S.busy = false; if (s.pulls < 4) { tell(SAY.knots[s.pulls - 1], 3.2); if (s.pulls === 3) life.cap('drip', { x: WELL[0], y: .5, z: WELL[1] }, 20); } else { settle = .001; S.busy = true; P.busy = 1.3; hero.carry(0); hero.reach('touch'); gripping = false; V.hold = null; } done();
      // Save each knot. Steering away stops the haul at the next safe grip.
      if (journey && s.pulls<4 && gripping) {
        if (P.steered) letGo(); else pull();
      }
    }
    function landed() { S.busy = false; snd.knock(.5); life.pour({ x: WELL[0], y: 1.4, z: WELL[1] }, .7); life.cap('bucket', { x: WELL[0], y: 1.4, z: WELL[1] }, 5); tell(SAY.knots[3], 4.5); wetWall(1); soon(() => { if (me().pulls === 4 && !me().cuts && !talk.on && S.near(kavya, 3.4)) look(); }, 2.6); }
    // the wall behind the bucket. The slop from it fills the cuts, and what is cut in the stone shows dark
    const wetWall = v => { A.cuts.material.opacity = .62 + .38 * v; };
    const wallView = () => [[WELL[0] + .74, 1.20, WELL[1]], -Math.PI / 2 - .24, .40, 2.35];
    function look() { P.look({ x: WELL[0], z: WELL[1] }); chat('cuts', kavya, () => { me().cuts = true; ui.newNote(); done(); soon(() => { if (easy() && !talk.on && !me().matched) tell(SAY.hint.book, 4); }, 8); }, { hold: wallView(), at: () => S.facing(kavya, WELL), on: id => { if (id === 'look') kavya.M.reach('point'); } }); }
    function match() {
      if (comparison) { comparison(G,matched); return; }
      S.roll('match'); G.$('match').className = 'on'; snd.paper(); }
    function matched() { S.roll(null); G.$('match').className = ''; V.clearCut(); me().matched = true; tell(SAY.match, 4.5); ui.newNote(); snd.knocks(true); life.cap('knock', null, 1); done(); soon(() => { if ((!journey || (!S.busy && !me().cup && !me().pours && !P.steered)) && !talk.on && !over('cup') && S.near(suri, 4.5)) chat('cup', suri); }, 3.4); }

    // ---------- a cup of water ----------
    function dip() { hero.reach('dip'); P.busy = 1.2; S.busy = true; soon(() => { life.pour(RIMAT, .4); hero.carry(1, false, 'cup'); me().cup = 1; }, .66); soon(() => { S.busy = false; if (!me().seen.cup) { me().seen.cup = true; tell(SAY.cup, 3.6); } done(); }, 1.2); }
    const RIMAT = { x: RIM[0], y: 1.6, z: RIM[2] };
    function setCup() { me().cup = 2; hero.carry(0); hero.reach('touch'); P.busy = .9; soon(() => life.clay({ x: FX, y: .4, z: FZ }, .4), .4); }
    function takeCup() { hero.reach('touch'); P.busy = .9; S.busy = true; soon(() => { me().cup = 1; hero.carry(1, false, 'cup'); S.busy = false; done(); }, .4); }
    function pour() {
      const s = me(), kind = forkResult(s.board,s.gate); P.look({ x: FX, z: FZ }); hero.reach('pour'); P.busy = 1.9; S.busy = true; outcome = kind; s.pours++;
      if (kind === 'right') { S.roll('run'); leaf.visible = true; } else V.shot([[FX - .55, .25, FZ - .05], -1.95, .50, 3.7], journey ? 1.95 : 4.4);
      soon(() => { life.pour({ x: FX, y: .3, z: FZ }, 1.2); tray.fill(1, kind === 'shut' ? .45 : 1.6); s.cup = 0; inTray = true; }, .62);
      soon(() => { hero.carry(0); }, 1.35);
      soon(() => { if (kind !== 'shut') tray.fill(0, 1.1); if (kind === 'leak') field.pour(2.35, { speed: 1.15, tail: 1.1 }); if (kind === 'split') { field.pour(1.0, { speed: .75, wide: .55, tail: .7 }); way.pour(.95, { speed: .7, wide: .55, tail: .7 }); } if (kind === 'right') way.pour(way.length - .3, { speed: 1.0, tail: 2.2 }); if (kind === 'shut') lip.wet(.4, 1); }, 1.05);
      if (kind === 'shut') soon(() => tray.fill(0, .5), journey ? 1.6 : 3.6);
      if (kind !== 'right') soon(() => { S.busy = false;
        if (journey) { s.seen.sample=true; s.cup=2; }
        tell(SAY[kind], 4); const attempt=s.pours;
        if (easy() && s.pours > 1) soon(() => { if (!talk.on && attempt===s.pours && !s.ran && !S.film) tell(SAY.hint[kind === 'leak' && s.gate ? 'leakGate' : kind], 5); }, 4.2); done(); }, journey ? 2.0 : 2.5);
    }
    function ran() { const s = me(); S.roll(null); S.busy = false; s.ran = true; lip.wet(.4, 1); V.clearCut(); V.behind(); tell(SAY.right, 3.4); snd.memory(.05); ui.newNote(); done(); if (!journey) soon(() => { if (!s.lip && !talk.on) lipTalk(); }, 2.4); }
    // The stone's three branches can be inspected in any order. Neither outlet
    // costs a sample. Only following the inlet starts Kavya's discovery.
    const branches = [
      ['field', 'Examine the field channel', 'The bed slopes down towards the fields. This side carries water away.'],
      ['lane', 'Examine the village channel', 'The leaf went downhill to the houses. The water entered somewhere else.'],
      ['feeder', 'Examine the buried channel', ''],
    ];
    function examine([key,,text]) {
      if (key==='feeder') return lipTalk();
      const s=me(), first=!s.seen[key];
      s.seen[key]=true; hero.reach('touch'); P.busy=.85;
      if (first) ui.newNote();
      ui.say(text,5); done();
    }
    function lipTalk() { chat('lip', kavya, () => { S.roll('dust'); feet = 0; }, { hold: [[FX + .55, .72, FZ + .10], -1.95, .40, 4.8], at: () => S.facing(kavya, FORK), on: id => { if (id === 'older') kavya.M.reach('point'); } }); }
    // the old feeder comes up out of the dust
    const uncover = v => { A.feeder.position.y = A.feederDown * (1 - v); dug.feeder = v > .6; };

    // ---------- board and gate ----------
    const REST = [BOARD[0] + .12, 0, BOARD[1] + .55];
    function lift() { const s = me(); if (s.cup === 1) { setCup(); tell(SAY.set, 3); soon(lift, .95); S.busy = true; return; } hero.reach('lift'); P.busy = 1.55; S.busy = true; soon(() => { snd.wood(.8); s.board = 1; hero.carry(1, false, 'board'); }, .62); soon(() => { S.busy = false; done(); }, 1.35); }
    function slot() { const s = me(); P.look({ x: FX, z: FZ }); hero.reach('lower'); P.busy = 1.5; S.busy = true; soon(() => { s.board = 2; hero.carry(0); snd.wood(1); snd.knock(.4); }, .70); soon(() => { S.busy = false; if (!s.seen.slot) { s.seen.slot = true; tell(SAY.boardUp, 3.6); } done(); }, 1.3); }
    function layDown() { const s = me(); hero.reach('lower'); P.busy = 1.5; S.busy = true; soon(() => { s.board = 0; hero.carry(0); snd.wood(.9); }, .70); soon(() => { S.busy = false; done(); }, 1.3); }
    function gate() { const s = me(); P.look({ x: edge('lane')[0], z: edge('lane')[1] }); hero.reach(s.gate ? 'press' : 'raise'); P.busy = 1.4; S.busy = true; soon(() => { s.gate = !s.gate; snd.grind(.5, .14); snd.wood(.6); }, .5); soon(() => { S.busy = false; done(); }, 1.2); }

    // ---------- the marker stone ----------
    function clear() { hero.reach('brush'); P.busy = 1.9; S.busy = true; snd.paper(); soon(() => { me().cleared = true; }, 1.0); soon(() => { S.busy = false; done(); }, 1.9); }
    function rub() { P.look({ x: MARKER[0], z: MARKER[1] }); own.sheet = openRub(G, () => { me().feederRubbing = true; own.sheet = null; ui.newNote(); done(); soon(() => { if (!talk.on && (!journey || (G.playing && !ui.panel && !S.inside && !P.steered && S.near(kavya,2.5)))) chat('survey', kavya, finish); }, .9); }); }
    function finish() { me().done = true; S.roll('hill'); snd.memory(.05); done(); }

    const at = (p, r, t, f, y = .4) => ({ x: p[0], y, z: p[1], r, t: S.out(t), f }), hands = () => !flat(), news = k => !me().seen[k + (me().ran ? 2 : 1)], heardOf = k => { const n = me().ran ? 1 : 0; me().seen[k + (n + 1)] = true; tell(SAY[k][n], 5); G.save(); };
    const things = [
      ...(journey ? branches.map(branch => ({
        ...at(edge(branch[0],.97),1.62,()=>me().ran&&!me().lip&&branch[1],()=>examine(branch)),
        priority:.5,
      })) : []),
      { x: ROPE[0] - .1, y: 1.2, z: ROPE[2] + .25, r: 1.9, t: S.out(() => { const s = me(); return onRim() ? false : gripping ? (journey ? 'Haul the bucket' : 'Pull') : !flat() && (s.pulls ? 'Take the rope again' : 'Take the rope'); }), f: () => gripping ? pull() : take() },
      { x: WELL[0] - 1.1, y: .7, z: WELL[1] - .35, r: 1.75, t: S.out(() => { const s = me(); return onRim() && !settle && hands() && (!s.cuts ? 'Look at the wall behind the bucket' : !s.matched && 'Hold the notebook to the wall'); }), f: () => me().cuts ? match() : look() },
      { x: RIM[0] - .30, y: 1.15, z: RIM[2] - .25, r: 1.5, t: S.out(() => { const s = me(); return s.matched && !s.ran && s.cup === 0 && s.board !== 1 && 'Dip the cup'; }), f: dip },
      S.npc(suri, 2.0, () => hands() && !(onRim() && !me().matched) && (!over('suri') || (me().matched && !over('cup'))) && 'Talk to Suri', () => chat(over('suri') && me().matched ? 'cup' : 'suri', suri)),
      S.npc(kavya, 2.5, () => { const s = me(); return hands() && (!journey && s.ran && !s.lip ? 'Look at the wet lip' : s.feederRubbing && !s.done ? 'Show Kavya the rubbing' : s.done && G.following() && 'Ask about the survey'); }, () => me().done ? G.onward() : me().lip ? chat('survey', kavya, finish) : lipTalk()),
      { ...at([FX + .1, FZ + .35], 1.55, () => me().cup === 1 && 'Pour the cup', pour), priority: 1.7 },
      at(edge('field', .62), 1.35, () => { const s = me(); return s.matched && !s.ran && s.cup !== 1 && (s.board === 1 ? 'Slide the board into the field slot' : s.board === 2 && 'Lift the board out'); }, () => me().board === 1 ? slot() : lift()),
      at(edge('lane', .66), 1.3, () => { const s = me(); return s.matched && !s.ran && s.board !== 1 && (s.gate ? 'Close the lane gate' : 'Open the lane gate'); }, gate),
      at([BOARD[0], BOARD[1]], 1.45, () => { const s = me(); return s.matched && !s.ran && s.board === 0 && 'Lift the spare board'; }, lift),
      at([REST[0], REST[2]], 1.2, () => me().board === 1 && S.stood > 1.2 && Math.hypot(P.pos.x - edge('field')[0], P.pos.z - edge('field')[1]) > 1.5 && 'Put the board back', layDown),
      at([FX - .05, FZ + .30], 1.3, () => me().cup === 2 && me().board !== 1 && (journey && me().seen.sample ? 'Take the next sample' : 'Take the cup'), takeCup),
      at([MARKER[0] - .3, MARKER[1]], 1.9, () => { const s = me(); return s.lip && hands() && (!s.cleared ? 'Clear the weeds' : !s.feederRubbing && 'Take a rubbing'); }, () => me().cleared ? rub() : clear()),
      ...S.common(flat, ['tea', 'women']), { x: A.stall(0, 3)[0], y: .2, z: A.stall(0, 3)[1], r: 1.5, t: S.out(() => hands() && news('tea') && 'Ask for tea'), f: () => heardOf('tea') }, { x: 3.38, y: .3, z: 3.42, r: 1.15, t: S.out(() => hands() && news('women') && 'Ask what they make of it'), f: () => heardOf('women') },
      S.npc(lakshmi, 2.0, () => hands() && news('lakshmi') && 'Talk to Lakshmi Amma', () => { lakshmi.want = S.facing(lakshmi, [P.pos.x, P.pos.z]); heardOf('lakshmi'); }), S.npc(suri, 1.7, () => hands() && me().done && !me().seen.bye && 'Talk to Suri', () => { me().seen.bye = true; tell(SAY.suri, 4); G.save(); }),
    ];

    // where everyone is, for whatever has already happened
    function place() {
      const s = me(); S.home(); lakshmi.M.carry(0, true); const q = A.at.last(-.2, 3.4); S.at(lakshmi, q[0], S.world.groundAt(q[0], q[1], .9), q[1], turn(q, [17, 33.95])); S.at(suri, ...SURI, turn([SURI[0], SURI[2]], [ROPE[0], ROPE[2]])); suri.M.carry(1, true, 'coil');
      if (s.done || s.feederRubbing || s.cleared) s.walked = LONG; if (s.lip) { const i = Math.min(up.length - 1, Math.round(s.walked / .2)), [x, z, a] = up[i]; S.at(kavya, x, S.world.groundAt(x, z, .4), z, i > up.length - 3 ? turn([x, z], MARKER) : a); } else if (s.matched) S.at(kavya, ...SIDE, turn([SIDE[0], SIDE[2]], FORK)); else S.at(kavya, ...ASIDE, turn([ASIDE[0], ASIDE[2]], WELL));
      feet = s.matched && !s.lip ? DOWNHILL : 0; rope.set(hauled(), null, onRim() ? 1 : 0); settle = 0; wetWall(s.pulls >= 4 ? 1 : 0); hero.carry(s.cup === 1 || s.board === 1 ? 1 : 0, true, s.board === 1 ? 'board' : 'cup'); gateK = s.gate ? 1 : 0; A.gateAt(gateK); if (s.board !== 1) A.boardAt(s.board === 2); uncover(s.lip ? 1 : 0); weeds.set(s.cleared ? 1 : 0); [way, field, lip].forEach(q => q.clear()); tray.clear(); if (s.ran) { way.wet(way.length - .3, .55); lip.wet(.4, .8); } leaf.visible = s.ran; if (s.ran) rest();
    }
    function rest() { const [x, y, z, a] = way.at(way.length - .42); leaf.position.set(x + .03, y + .012, z); leaf.rotation.set(0, a + .5, 0); }

    function destination() {
      const s=me();
      if (s.done || S.busy || gripping) return null;
      if (S.inside) return ['Outside','The well is outside.',198,1.3];
      if(s.feederRubbing) {
        const p=kavya.root.position;
        return ['Kavya','Show Kavya the rubbing.',p.x,p.z];
      }
      if (s.lip) return ['Stone','The channel climbs past the neem.',10.4,-6.3];
      if (s.ran || s.cup || s.board===1) return ['Fork','Look around the round stone.',1.75,-2.4];
      if (s.matched) return ['Cup','The cup is by the bucket.',2.55,-.75];
      if (onRim()) return ['Cuts','Look behind the bucket.',2.85,.2];
      return ['Rope','Stand by the rope.',2.9,-1.1];
    }
    const helper=discovery?.routeButton(G,destination);
    const views = { hill: [[MARKER[0] - .3, 1.45, MARKER[1] - .1], -1.22, .10, 6.2], dust: [[4.6, .1, -4.7], -.46, .50, 6.6] };
    return S.chapter({
      moving: [...pots.own, ...S.folk.map(p => p.root), A.bucket, ...rope.all, cup, leaf, A.gate, A.board], things, start: { at: [1.75, .575, -.45], face: Math.PI / 2 }, afresh: true, own, parts: { rope, way, field, lip, tray, leaf, cup, weeds },
      showAll() { const k = room.g.visible; room.g.visible = true; way.wet(1); field.wet(1); lip.wet(1); tray.fill(1); leaf.visible = cup.visible = weeds.g.visible = true; dust.puff(0, 1, 3, 1, .1); return () => { room.g.visible = k; place(); }; },
      reset() { helper?.hide(); S.reset(); A.rope.visible = false; gripping = false; pulling = -1; settle = 0; glide = null; idle = hinted = moved = 0; said = -1; moving = 99; outcome = null; inTray = false; S.busy = false; own.sheet = null; G.$('match').className = G.$('rub').className = ''; }, restore() { S.restore(); place(); },
      resume(first) { if (S.inside) V.home(); if (first || (!me().seen.start && !me().pulls)) { me().seen.start = true; S.at(kavya, BESIDE[0], .575, BESIDE[1], turn(BESIDE, WELL)); moving = 0; if (!me().pulls) soon(() => tell(SAY.start, 5), 1.0); } return false; },
      goal() { const s = me();
        if(journey && !s.done) {
          let text;
          if(S.inside) text='Return outside to the well.';
          else if(s.feederRubbing) text='Show Kavya the rubbing.';
          else if(s.ran && !s.lip) text='Which branch brings water into the fork?';
          else if(!s.ran && s.board===1) text='Fit the board in the field slot.';
          else if(!s.ran && s.matched && !s.cup) text='Take a sample from the bucket.';
          if(text) return {title:'The Last Well',text,done:false};
        }
        const g = s.done ? 'done' : s.feederRubbing ? 'talk' : s.cleared ? 'rub' : s.lip ? (Math.hypot(P.pos.x - MARKER[0], P.pos.z - MARKER[1]) < 3.2 ? 'weeds' : 'feeder') : s.ran ? 'lip' : s.matched ? (over('cup') || s.pours || s.cup ? 'pour' : 'cup') : s.cuts ? 'match' : s.pulls >= 4 ? 'wall' : 'rope'; const retry = journey && s.cup===2 && s.seen.sample && !s.ran;
        return { title: 'The Last Well', text: retry ? (s.board===1 ? 'Fit the board in the field slot.' : 'Adjust the fork. Suri left another sample by the tray.') : w(GOALS[g]), done: s.done }; },
      journal(add, signs, book) { S.notes(add, book); wellNotes(add, w, me());
        if(journey && me().ran) {
          for (const [key,label,text] of branches) if(text && me().seen[key]) add(label.replace('Examine the ',''),text);
          if(me().lip) add('The old feeder','Water comes down from the hill. Follow the channel uphill to find its source.');
        }
        return ''; },
      next() { const f = S.film, t = S.fT; if (f === 'match' && t > .6) matched(); else if (f === 'run' && t > 2.4) { S.fT = 99; } else if (f === 'dust' && t > .5) S.fT = 99; else if (f === 'hill' && t > .5) S.fT = 99; },
      film(k) {
        const wide = v => v.flat().map((q, i) => i === 5 ? q * k : q), cut0 = S.fT < .05 || (G.calm() && S.fT < .1); if (S.film === 'match') return [wide(wallView()), cut0]; if (S.film === 'hill') return [wide(views.hill), cut0]; if (S.film === 'dust') { const u = smooth(.4, 4.2, S.fT), v = views.dust; return [wide(G.calm() ? v : [[3.0 + 2.6 * u, .1, -3.4 - 2.1 * u], v[1], v[2], v[3]]), cut0]; }
        if (S.film === 'run') { const d = clamp(way.head - .1, 0, way.length), p = way.at(Math.max(0, d)); return [wide([[p[0], p[1] + .12, p[2]], G.calm() ? -2.2 : -2.2 + d * .10, .55, 3.0]), cut0]; } return null;
      },
      before(dt, paused) {
        if (glide && !paused) { const g = glide; g.t += dt; const u = smooth(0, 1, g.t / g.T); P.pos.x = g.x0 + (g.x - g.x0) * u; P.pos.z = g.z0 + (g.z - g.z0) * u; const y = S.world.groundAt(P.pos.x, P.pos.z, P.pos.y + .3); if (y > -90) P.pos.y = y; P.face = g.face; if (g.t >= g.T) { glide = null; P.busy = 0; S.busy = false; g.f(); } }
        if (!S.film || paused) return; S.fT += dt; const f = S.fT;
        if (S.film === 'match' && f > 4.4) matched();
        if (S.film === 'run') { if (f > 99) { way.wet(way.length - .3, 1); rest(); } if (f > 99 || (f > 3 && way.head < 0 && !way.running)) { rest(); ran(); } }
        if (S.film === 'dust') { const k = clamp((f - .5) / 3.2); uncover(k); if (f < 3.7 && (feet += dt) > .09) { feet = 0; const [x, z] = up[Math.min(up.length - 1, Math.floor(k * up.length))] || up[0]; for (let i = 0; i < 2; i++) dust.puff(x - .3 + Math.random() * .8, .08, z - .9 + Math.random() * .5, .7, 1.5, (Math.random() - .5) * .8, (Math.random() - .5) * .8, .55); } if (f > 5) { uncover(1); S.roll(null); me().lip = true; me().walked = 0; V.clearCut(); V.behind(); done(); } }
        if (S.film === 'hill' && f > 4.2) { S.roll(null); V.clearCut(); V.behind(true); if (journey && G.following()) G.onward(); else ui.finish(w(END.title), w(END.text)); }
      },
      step(dt, t) {
        helper?.refresh();
        const s = me(); S.watch = !s.lip && (s.cup === 1 || tray.level > .03 || way.running || field.running) ? { x: FX, z: FZ, y: -.9 } : gripping || pulling >= 0 ? { x: WELL[0], z: WELL[1], y: 0 } : null; S.step(dt, t); dust.step(dt, E.H * E.q); [way, field].forEach(q => q.step(dt)); lip.step(dt, s.ran && !s.lip); tray.step(dt);
        // the rope goes where his hands take it
        if (pulling >= 0 && (!journey || (G.playing && !ui.panel))) { pulling += dt; if (pulling >= 1.7) pulled(); } if (settle) { settle += dt; if (settle > 1.0) { settle = 0; landed(); } }
        if (gripping && !S.busy && (P.speed > .4 || Math.hypot(P.pos.x - ROPE[0], P.pos.z - ROPE[2]) > .9)) letGo(); let to = null; V.hold = gripping && !talk.on ? ropeView() : gripping || talk.on ? V.hold : null; if (gripping || pulling >= 0) { const h = hero.hands, a = h.R, b = h.L; if (a && b) { const q = a[1] > b[1] ? a : b, c = Math.cos(P.face), n = Math.sin(P.face); to = [P.pos.x + q[0] * c + q[2] * n, P.pos.y + q[1], P.pos.z - q[0] * n + q[2] * c]; } } life.wheel = -hauled() / .14; rope.set(hauled(), to, onRim() ? (settle ? settle : 1) : 0);
        // the cup and the board follow the hands that hold them
        gateK += ((s.gate ? 1 : 0) - gateK) * (1 - Math.exp(-dt * 7)); A.gateAt(gateK); const R = hero.hands.R; cup.water.visible = s.cup > 0; if (s.cup === 1 || hero.working === 'pour') { // it stays in his hand until it has been emptied
          if (cup.parent !== hero.root) hero.root.add(cup); if (R) { const tip = hero.working === 'pour' ? clamp((hero.workT - .45) / .4) * clamp((1.6 - hero.workT) / .3) : 0; cup.position.set(R[0] + .01, R[1] - .035 + tip * .02, R[2] + .055); cup.rotation.set(tip * 1.75, 0, 0); cup.water.visible = tip < .5; } } else { if (cup.parent !== own) own.attach(cup); if (s.cup === 2) cup.position.set(FX + .12, .335, FZ + .50); else cup.position.set(RIM[0] + .10, 1.505, RIM[2] + .24); cup.rotation.set(0, .4, 0); } cup.visible = onRim() && !settle;
        if (s.board === 1) { if (A.board.parent !== hero.root) hero.root.add(A.board); hero.under(A.board, .30, .02); A.board.rotation.set(-.06, 0, 0); } else { if (A.board.parent !== S.root) S.root.attach(A.board); A.boardAt(s.board === 2); }
        if (inTray && tray.level < .02) inTray = false; if (S.film === 'run') { const d = Math.max(.12, way.head - .12), [x, y, z, a] = way.at(way.head > 0 ? d : .12); if (way.head > 0 || way.running) { leaf.position.set(x + Math.sin(t * 3) * .02, y + .014 + Math.sin(t * 9) * .004, z); leaf.rotation.set(0, a + .5 + Math.sin(t * 1.7) * .9, Math.sin(t * 5) * .12); } else leaf.position.set(FX - .1, .17 + .1 * tray.level, FZ + .1); }
        if (weeds.k !== (s.cleared ? 1 : 0)) { weeds.k = (weeds.k || 0) + ((s.cleared ? 1 : 0) - (weeds.k || 0)) * (1 - Math.exp(-dt * 5)); if (Math.abs(weeds.k - (s.cleared ? 1 : 0)) < .01) weeds.k = s.cleared ? 1 : 0; weeds.set(weeds.k); }
        if (!G.playing || S.inside || talk.on || S.film) return;
        if (moving < ASIDE_L - .02) { moving = S.stroll(kavya, aside, moving, true, dt, { pace: 1.0 }); if (moving >= ASIDE_L - .02) kavya.want = S.facing(kavya, WELL); } // she makes room at the rope
        // Kavya comes down to the fork once the marks match, and leads the way up the feeder. She never gets far ahead
        if (s.matched && !s.lip && feet < DOWNHILL - .02) { feet = S.stroll(kavya, path, feet, true, dt, { pace: 1.1 }); if (feet >= DOWNHILL - .02) kavya.want = S.facing(kavya, FORK); }
        if (s.lip && !s.feederRubbing) { const d = Math.hypot(kavya.root.position.x - P.pos.x, kavya.root.position.z - P.pos.z), go = s.walked < LONG - .05 && (d < 2.9 || (moved && d < 4.2) || (journey && Math.hypot(P.pos.x-MARKER[0],P.pos.z-MARKER[1]) < 3)); moved = go; s.walked = S.stroll(kavya, up, s.walked, go, dt, { pace: d < 1.5 ? 1.5 : 1.15 }); if (!go) kavya.want = s.walked >= LONG - .1 ? S.facing(kavya, MARKER) : S.facing(kavya, [P.pos.x, P.pos.z]); const k = s.walked > 6.5 ? 1 : s.walked > 2.4 ? 0 : -1; if (k > said) { said = k; tell(SAY.feeder[k], 5); } if (Math.floor(t * 2) !== Math.floor((t - dt) * 2)) ui.goal(); }
        // a Wanderer who stands still for long is told where to look. A Seeker is left alone
        if (journey && (ui.panel || S.busy)) return;
        idle += dt;
        if (journey && s.ran && !s.lip && easy() && idle>18) {
          ui.say('Look for a groove that climbs away from the fork. Water runs down it.',5);
          idle=-10;
        }
        if (easy() && idle > 34 && t > hinted) { hinted = t + 30; idle = 0; const h = s.done ? null : s.feederRubbing ? null : s.cleared ? 'rub' : s.lip ? (s.walked > LONG - 1 ? 'weeds' : 'feeder') : s.ran ? null : s.cup === 1 ? 'pour' : s.matched ? (s.cup===2 && journey ? null : s.pours ? outcome || 'dip' : 'dip') : s.cuts ? 'book' : s.pulls >= 4 ? 'wall' : 'rope'; if (h) tell(SAY.hint[h], 5); }
      },
      leave() { helper?.hide(); letGo(); hero.carry(0, true); if (cup.parent !== own) own.attach(cup); if (A.board.parent !== S.root) S.root.attach(A.board); A.boardAt(false); A.gateAt(0); A.rope.visible = true; life.wheel = 0; A.bucket.position.set(WELL[0], A.bucketY, WELL[1] + .02); A.bucket.rotation.set(0, 0, 0); uncover(0); wetWall(0); own.sheet = null; talk.stop(); G.$('match').className = G.$('rub').className = ''; },
      jump: { take, pull, look, match, matched, dip, pour, lift, slot, gate, clear, rub, finish, way: up, LONG, get gripping() { return gripping; }, get pulling() { return pulling; }, ROPE, SIDE },
    });
  },
};
