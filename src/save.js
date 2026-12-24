// Progress and options, kept in the browser. Version 2 has one entry per chapter; older saves are read and converted.
import { arrival, journey } from './journey.js';
import { CHAPTERS, classic } from './chapters/index.js';
// The campaign has its own slot. The save of the first Stepwell Court prototype is never read or written by it, only by #court.
// #look, the picture review, keeps its own progress and options, so nothing done there can reach a real journey.
const look = /^#look\b/.test(globalThis.location?.hash || ''), KEY = arrival ? 'koneru.diary' : journey ? 'koneru.journey' : look ? 'koneru.look' : classic ? 'koneru.save' : 'koneru.campaign', CHOICES = arrival ? 'koneru.diary.options' : journey ? 'koneru.journey.options' : look ? 'koneru.look.options' : 'koneru.options';
export const storage = (() => { try { localStorage.setItem('koneru.test', '1'); localStorage.removeItem('koneru.test'); return true; } catch { return false; } })();
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
// timing, test and review pages must never touch a player's progress
const testing = /^#(record|parts|rooms|intro|animations|legend|measure)\b/.test(globalThis.location?.hash || ''), write = (k, v) => { if (testing) return; try { localStorage.setItem(k, JSON.stringify(v)); } catch { } };
export const options = { get: () => read(CHOICES), set: v => write(CHOICES, v) };

// { v, mode, chapter: where he is, at: his position there, spots: his position in every chapter he has entered, <chapter id>: its progress }
export const fresh = mode => ({ v: 2, mode: mode === 'seek' ? 'seek' : 'wander', chapter: CHAPTERS[0].id, at: null, spots: {}, ...Object.fromEntries(CHAPTERS.map(c => [c.id, c.fresh()])) });
const spot = p => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite) ? p : null, plain = v => v && typeof v === 'object' && !Array.isArray(v);

export function clean(d) { // anything odd in a save falls back to a safe value instead of breaking a chapter
  if (!plain(d)) return null;
  if (d.v === undefined) { // version 1: { mem, verse, set, done, turn, pages, seek, p }
    if (!Array.isArray(d.turn)) return null;
    d = { v: 2, mode: d.seek ? 'seek' : 'wander', chapter: 'court', at: d.p, court: { opened: true, leaves: [0, 1, 2].map(i => Array.isArray(d.pages) && d.pages.includes(i) ? 1 : 0), hall: d.mem, shrine: d.verse, turn: d.turn, pulls: 0, done: d.done, card: 0, named: false } };
  }
  const n = fresh(d.mode), known = CHAPTERS.some(c => c.id === d.chapter); if (known) { n.chapter = d.chapter; n.at = spot(d.at); }
  for (const c of CHAPTERS) { if (plain(d[c.id])) n[c.id] = c.clean(d[c.id]); const s = plain(d.spots) && spot(d.spots[c.id]); if (s) n.spots[c.id] = s; }
  if (n.at) n.spots[n.chapter] = n.at; // saves made before spots existed only have this one
  // progress in a chapter this version does not know is carried along untouched
  for (const k in d) if (!(k in n) && plain(d[k])) n[k] = d[k]; return n;
}
export const older = () => !classic && !!read('koneru.save');
export const load = () => clean(read(KEY)), save = d => write(KEY, d);
