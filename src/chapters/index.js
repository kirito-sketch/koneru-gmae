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

const V = 'assets/village/', village = {
  id: 'village', name: 'Velaneri', load: () => import('./village.js'),
  files: { tile: [V + 'tile.webp', { srgb: true, repeat: true }], tile_n: [V + 'tile_n.webp', { repeat: true }], wash: [V + 'wash.webp', { repeat: true }], wash_n: [V + 'wash_n.webp', { repeat: true }], leaves: [V + 'leaves.webp', { srgb: true }], trees: [V + 'trees.webp', { srgb: true }] },
  // step: 0 has not met her, 1 carrying, 2 set the pot down on the way, 3 it stands by the last door. walked: how far along the lane she has got
  fresh: () => ({ opened: false, arrived: false, step: 0, pot: null, walked: 0, note: false, called: false, done: false, seen: {}, said: {} }),
  clean(c) {
    const n = v => Number.isFinite(v) ? v : 0, map = o => o && typeof o === 'object' && !Array.isArray(o) ? o : {}, pot = Array.isArray(c.pot) && c.pot.length === 3 && c.pot.every(Number.isFinite) ? [...c.pot] : null;
    const o = { opened: !!c.opened, arrived: !!c.arrived, step: Math.min(3, Math.max(0, n(c.step) | 0)), pot, walked: Math.max(0, n(c.walked)), note: !!c.note, called: !!c.called, done: !!c.done, seen: {}, said: {} };
    for (const k in map(c.seen)) if (c.seen[k]) o.seen[k] = true; for (const k in map(c.said)) { const s = c.said[k]; if (s && typeof s === 'object') o.said[k] = { at: typeof s.at === 'string' ? s.at : null, asked: Array.isArray(s.asked) ? s.asked.filter(q => typeof q === 'string') : [], over: !!s.over }; }
    if (o.step === 2 && !o.pot) o.step = 1; if (o.done) { o.step = 3; o.note = o.called = true; } return o;
  },
  status: c => c.done ? 'Finished.' : c.arrived ? 'Not finished.' : 'Not started.', finished: c => c.done,
  card: ['Level 1', 'Homecoming', 'The last bus of the day, and a village waiting beside a dry well.'], picture: V + 'load.webp',
};

// A bare yard for testing chapter changes. It only exists when the address ends in #rooms, and it is not part of the story.
const yard = { id: 'yard', name: 'Test yard', test: true, load: () => import('./yard.js'), files: {}, fresh: () => ({ opened: false, visits: 0 }), clean: c => ({ opened: !!c.opened, visits: c.visits | 0 }), status: () => 'For testing only.', finished: () => false };

// The first prototype, the Stepwell Court on its own, stays playable at #court with the save it always had.
export const classic = /^#(court|rooms|record|parts)\b/.test(globalThis.location?.hash || '') || !!globalThis.__classic || !!globalThis.__rooms;
// Review only. Register the survey separately until The Last Well has a real exit.
export const surveyReview = globalThis.location?.hash === '#survey';
export const CHAPTERS = surveyReview ? [(await import('./survey/state.js')).definition(village)] : [...(classic ? [court] : [village]), ...(/^#rooms\b/.test(globalThis.location?.hash || '') || globalThis.__rooms ? [yard] : [])];
export const chapter = id => CHAPTERS.find(c => c.id === id) || CHAPTERS[0];
