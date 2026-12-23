// Progress and options, kept in the browser. Version 2 adds chapters; older saves are read and converted.
const KEY = 'koneru.save', num = (v, d) => Number.isFinite(v) ? v : d;
export const storage = (() => { try { localStorage.setItem('koneru.test', '1'); localStorage.removeItem('koneru.test'); return true; } catch { return false; } })();
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, testing = /^#(record|parts)$/.test(globalThis.location?.hash || ''), write = (k, v) => { if (testing) return; try { localStorage.setItem(k, JSON.stringify(v)); } catch { } };
export const options = { get: () => read('koneru.options'), set: v => write('koneru.options', v) };
export const START_TURN = [3, 3, 1];
export const fresh = mode => ({ v: 2, mode: mode === 'seek' ? 'seek' : 'wander', chapter: 'court', at: null, court: { opened: false, leaves: [0, 0, 0], hall: false, shrine: false, turn: [...START_TURN], pulls: 0, done: false, card: 0, named: false } });

export function clean(d) { // anything odd in a save falls back to a safe value instead of breaking the court
  if (!d || typeof d !== 'object') return null;
  if (d.v === undefined) { // version 1: { mem, verse, set, done, turn, pages, seek, p }
    if (!Array.isArray(d.turn)) return null;
    d = { v: 2, mode: d.seek ? 'seek' : 'wander', chapter: 'court', at: d.p, court: { opened: true, leaves: [0, 1, 2].map(i => Array.isArray(d.pages) && d.pages.includes(i) ? 1 : 0), hall: d.mem, shrine: d.verse, turn: d.turn, pulls: 0, done: d.done, card: 0, named: false } };
  }
  const n = fresh(d.mode), c = d.court || {}, t = c.turn;
  n.chapter = 'court'; n.at = Array.isArray(d.at) && d.at.length === 3 && d.at.every(Number.isFinite) ? d.at : null;
  n.court = { opened: !!c.opened, leaves: [0, 1, 2].map(i => Array.isArray(c.leaves) && c.leaves[i] ? 1 : 0), hall: !!c.hall, shrine: !!c.shrine, turn: Array.isArray(t) && t.length === 3 && t.every(v => Number.isInteger(v) && v >= 0 && v < 4) ? [...t] : [...START_TURN], pulls: Math.max(0, num(c.pulls, 0)), done: !!c.done, card: Math.min(5, Math.max(0, num(c.card, 0) | 0)), named: !!c.named };
  if (n.court.done) n.court.turn = [0, 1, 2]; return n;
}
export const load = () => clean(read(KEY)), save = d => write(KEY, d);
