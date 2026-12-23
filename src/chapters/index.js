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
  fresh: () => ({ opened: false }), clean: c => ({ opened: !!c.opened }), status: () => 'Not finished.', finished: () => false,
};

// A bare yard for testing chapter changes. It only exists when the address ends in #rooms, and it is not part of the story.
const yard = { id: 'yard', name: 'Test yard', test: true, load: () => import('./yard.js'), files: {}, fresh: () => ({ opened: false, visits: 0 }), clean: c => ({ opened: !!c.opened, visits: c.visits | 0 }), status: () => 'For testing only.', finished: () => false };

// The first prototype, the Stepwell Court on its own, stays playable at #court with the save it always had.
export const classic = /^#(court|rooms|record|parts)\b/.test(globalThis.location?.hash || '') || !!globalThis.__classic || !!globalThis.__rooms;
export const CHAPTERS = [...(classic ? [court] : [village]), ...(/^#rooms\b/.test(globalThis.location?.hash || '') || globalThis.__rooms ? [yard] : [])];
export const chapter = id => CHAPTERS.find(c => c.id === id) || CHAPTERS[0];
