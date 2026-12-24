// The chapters, in order. Code and files for a chapter are only fetched when it is entered.
// `fresh` and `clean` describe what a chapter keeps in the save, so an old or damaged save can be read without loading it.
const flag = v => v ? 1 : 0, START_TURN = [3, 3, 1];

const court = {
  id: 'court', name: 'The Stepwell Court', load: () => import('./court.js'),
  files: { name: ['assets/inscription.webp'], light: ['assets/light_a.png', 'assets/light_d.png', 'assets/light.json'], seen: 'assets/seen.json' },
  fresh: () => ({ opened: false, leaves: [0, 0, 0], hall: false, shrine: false, turn: [...START_TURN], pulls: 0, done: false, card: 0, named: false }),
  clean(c) {
    const t = c.turn, n = v => Number.isFinite(v) ? v : 0;
    const o = { opened: !!c.opened, leaves: [0, 1, 2].map(i => flag(Array.isArray(c.leaves) && c.leaves[i])), hall: !!c.hall, shrine: !!c.shrine, turn: Array.isArray(t) && t.length === 3 && t.every(v => Number.isInteger(v) && v >= 0 && v < 4) ? [...t] : [...START_TURN], pulls: Math.max(0, n(c.pulls)), done: !!c.done, card: Math.min(5, Math.max(0, n(c.card) | 0)), named: !!c.named };
    if (o.done) o.turn = [0, 1, 2]; return o;
  },
  status: c => c.named ? 'The river is home.' : c.done ? 'The river has returned.' : 'Not finished.',
  finished: c => c.named,
};

// Levels that share a `place` stand on one stage (village/stage.js). Going from one to the next keeps the place and swaps the events.
//   files: what the place needs. extra: what only this level needs. card: level, name, one line. beside: is he already standing where it begins?
//   ready: may it be offered yet? Registering a level after the last one here is enough for the game to offer it.
const V = 'assets/village/', num = v => Number.isFinite(v) ? v : 0, map = o => o && typeof o === 'object' && !Array.isArray(o) ? o : {}, talks = o => { const out = {}; for (const k in map(o)) { const s = o[k]; if (s && typeof s === 'object') out[k] = { at: typeof s.at === 'string' ? s.at : null, asked: Array.isArray(s.asked) ? s.asked.filter(q => typeof q === 'string') : [], over: !!s.over }; } return out; }, flags = o => { const out = {}; for (const k in map(o)) if (o[k]) out[k] = true; return out; };
export const VELANERI = { tile: [V + 'tile.webp', { srgb: true, repeat: true }], tile_n: [V + 'tile_n.webp', { repeat: true }], wash: [V + 'wash.webp', { repeat: true }], wash_n: [V + 'wash_n.webp', { repeat: true }], leaves: [V + 'leaves.webp', { srgb: true }], trees: [V + 'trees.webp', { srgb: true }] };
const village = {
  id: 'village', name: 'Homecoming', place: 'velaneri', load: n => import(n ? './village.js?again=' + n : './village.js'), files: VELANERI,
  // step: 0 has not met her, 1 carrying, 2 set the pot down on the way, 3 it stands by the last door. walked: how far along the lane she has got
  fresh: () => ({ opened: false, arrived: false, step: 0, pot: null, walked: 0, note: false, called: false, done: false, seen: {}, said: {} }),
  clean(c) {
    const pot = Array.isArray(c.pot) && c.pot.length === 3 && c.pot.every(Number.isFinite) ? [...c.pot] : null;
    const o = { opened: !!c.opened, arrived: !!c.arrived, step: Math.min(3, Math.max(0, num(c.step) | 0)), pot, walked: Math.max(0, num(c.walked)), note: !!c.note, called: !!c.called, done: !!c.done, seen: flags(c.seen), said: talks(c.said) };
    if (o.step === 2 && !o.pot) o.step = 1; if (o.done) { o.step = 3; o.note = o.called = true; } return o;
  },
  status: c => c.done ? 'Finished.' : c.arrived ? 'Not finished.' : 'Not started.', finished: c => c.done,
  card: ['Level 1', 'Homecoming', 'The last bus in, and a village waiting beside a dry well.'], picture: V + 'load.webp',
};
const well = {
  id: 'well', name: 'The Last Well', place: 'velaneri', load: n => import(n ? './well.js?again=' + n : './well.js'), files: VELANERI,
  // pulls: arm's lengths of rope hauled so far (4 is all of it). cup: 0 none, 1 in his hand, 2 standing on the tray. board: 0 lying by the porch, 1 in his hands, 2 in the field slot.
  // gate: the lane gate is up. ran: the cup of water went the right way. lip: the old feeder has been noticed. walked: how far up the feeder Kavya has gone. feederRubbing: what Level 3 needs
  fresh: () => ({ opened: false, pulls: 0, cuts: false, matched: false, cup: 0, board: 0, gate: false, pours: 0, ran: false, lip: false, walked: 0, cleared: false, feederRubbing: false, done: false, seen: {}, said: {} }),
  clean(c) {
    const int = (v, hi) => Math.min(hi, Math.max(0, num(v) | 0)), o = { opened: !!c.opened, pulls: int(c.pulls, 4), cuts: !!c.cuts, matched: !!c.matched, cup: int(c.cup, 2), board: int(c.board, 2), gate: !!c.gate, pours: int(c.pours, 9999), ran: !!c.ran, lip: !!c.lip, walked: Math.max(0, num(c.walked)), cleared: !!c.cleared, feederRubbing: !!c.feederRubbing, done: !!c.done, seen: flags(c.seen), said: talks(c.said) };
    // later steps cannot be true without the earlier ones, whatever a damaged save says
    if (o.done) o.feederRubbing = true; if (o.feederRubbing) o.cleared = true; if (o.cleared) o.lip = true; if (o.lip) o.ran = true; if (o.ran) { o.matched = o.gate = true; o.board = 2; } if (o.matched) o.cuts = true; if (o.cuts) o.pulls = 4; if (!o.matched) o.cup = 0; return o;
  },
  ready: s => s.village.done, beside: ([x, , z]) => Math.hypot(x - 3.95, z - .55) < 4.4,
  status: c => c.done ? 'Finished.' : c.opened ? 'Not finished.' : 'Not started.', finished: c => c.done,
  card: ['Level 2', 'The Last Well', 'Velaneri • Fields'], picture: V + 'load.webp',
};

// Level 3. The puzzle's rules are in survey/rules.js; what is kept of it is here, so a save can be read without fetching the level.
//   found: he has grandfather's survey. x, y, turn, pin: where the rubbing lies on it. aligned: it fits. asked: Lakshmi Amma has seen the map. lamp: 0 on her step, 1 in his hands, 2 in the courtyard.
//   lit: the lamp burns and the tale has begun. second: how far it was heard. heard: it is over, to the end ('seen') or left early ('skipped'). told: she has said the rest. marked: the split rock is marked on the survey
export const SURVEY_FORK = [410, 275];
const survey = {
  id: 'survey', name: 'A Story Nobody Remembers', place: 'velaneri', load: n => import(n ? './survey.js?again=' + n : './survey.js'), files: VELANERI,
  fresh: () => ({ opened: false, found: false, x: 153, y: 280, turn: 3, pin: false, aligned: false, asked: false, lamp: 0, lit: false, second: 0, heard: false, outcome: '', marked: false, told: false, done: false, seen: {}, said: {} }),
  clean(c) {
    const o = survey.fresh(); for (const k of ['opened', 'found', 'pin', 'aligned', 'asked', 'lit', 'heard', 'marked', 'told', 'done']) o[k] = !!c[k]; o.lamp = Math.min(2, Math.max(0, num(c.lamp) | 0)); o.seen = flags(c.seen); o.said = talks(c.said);
    // later steps cannot be true without the earlier ones
    if (o.done) o.told = true; if (o.told) o.marked = true; if (o.marked) o.heard = true; if (o.heard) o.lit = true; if (o.lit) o.lamp = 2; if (o.lamp) o.asked = true; if (o.asked) o.aligned = true; if (o.aligned) o.pin = o.found = true; if (o.pin) o.found = true;
    if (o.found) { if (Number.isInteger(c.turn) && c.turn >= 0 && c.turn < 8) o.turn = c.turn; if (Number.isFinite(c.x) && Number.isFinite(c.y)) { o.x = Math.max(100, Math.min(660, c.x)); o.y = Math.max(96, Math.min(374, c.y)); } } if (o.pin) [o.x, o.y] = SURVEY_FORK; if (o.aligned) o.turn = 0;
    o.outcome = o.heard ? (c.outcome === 'seen' ? 'seen' : 'skipped') : ''; o.second = o.lit && !o.heard && Number.isFinite(c.second) && c.second > 0 && c.second < 96 ? c.second : 0; return o;
  },
  ready: s => s.well.done && s.well.feederRubbing,
  status: c => c.done ? 'Finished.' : c.opened ? 'Not finished.' : 'Not started.', finished: c => c.done,
  card: ['Level 3', 'A Story Nobody Remembers', 'Velaneri • Late afternoon'], picture: V + 'load.webp',
};

// A bare yard for testing chapter changes. It only exists when the address ends in #rooms, and it is not part of the story.
const yard = { id: 'yard', name: 'Test yard', test: true, load: () => import('./yard.js'), files: {}, fresh: () => ({ opened: false, visits: 0 }), clean: c => ({ opened: !!c.opened, visits: c.visits | 0 }), status: () => 'For testing only.', finished: () => false };

// The first prototype, the Stepwell Court on its own, stays playable at #court with the save it always had.
export const classic = /^#(court|rooms|record|parts)\b/.test(globalThis.location?.hash || '') || !!globalThis.__classic || !!globalThis.__rooms;
export const CHAPTERS = [...(classic ? [court] : [village, well, survey]), ...(/^#rooms\b/.test(globalThis.location?.hash || '') || globalThis.__rooms ? [yard] : [])];
export const chapter = id => CHAPTERS.find(c => c.id === id) || CHAPTERS[0];
