// #legend: a preview of The Last House, the puppet performance Lakshmi Amma gives at the lamp in Level 3. It never reads or writes the player's save or options.
// The picture, voice and captions come from src/theatre/last-house.js, the same entry point a level will call.
import { playLastHouse, LENGTH, BEATS } from '../theatre/last-house.js';
import { makeSound } from '../sound.js';
import { makePanel } from './panel.js';
const cv = document.getElementById('puppets'), P = makePanel('KONERU: The Last House, preview', cv), snd = makeSound(true); await document.fonts?.load('30px Macondo').catch(() => { });
let trial = null, from = 0;
const tale = playLastHouse({ canvas: cv, caption: P.cap, snd, calm: () => see?.calm, onTime: read }); tale.keep = true; let see = null;
const T = P.transport({ draw: t => { if (!T.playing || T.speed !== 1) tale.seek(t); }, onPlay: () => { if (T.speed !== 1) return tale.pause(); if (Math.abs(tale.time - T.t) > .1 || !tale.playing) { tale.pause(); tale.seek(T.t); } tale.play(); }, onStop: () => tale.pause() }); T.clock = () => tale.playing ? tale.time : -1;
const l1 = P.line(), scene = P.choice(l1, 'Beat', [['all', 'All', '0'], ...BEATS.map((b, i) => [i, `${i + 1} ${b[2]}`, i < 9 ? String(i + 1) : ''])], 'all', cut), l2 = P.line(), say = P.choice(l2, 'Narration', [['English', 'English'], ['Off', 'Off']], 'English', v => tale.set({ voice: v }));
see = P.toggles(l2, 'Show', [['caps', 'Captions', true, on => tale.set({ captions: on })], ['sync', 'Timing marks', false, () => { marks(); T.show(); }], ['calm', 'Reduced Motion', matchMedia('(prefers-reduced-motion: reduce)').matches]]); see.changed = () => T.show();
l2.append(P.button('Play as in the game', inGame, 'g', 'Runs the performance as a level would call it, then shows which callback came back')); const note = document.createElement('span'); note.setAttribute('role', 'status'); l2.append(note);
function cut(s) { s === 'all' ? T.clip(0, LENGTH) : T.clip(BEATS[s][0], BEATS[s][1] - .001); marks(); if (T.playing) { tale.seek(T.t); tale.play(); } }
function marks() { T.marks([...BEATS.map(b => [b[0], 'b', b[2]]), ...(see?.sync ? tale.cues.map(c => [c.a, 'a', c.text]) : [])].filter(([t]) => t >= T.a && t <= T.b)); }
function read(t, i) { P.read.textContent = see?.sync ? `beat ${i + 1}  ${BEATS[i][2]}\nrecording ${t.toFixed(2)} s\n${tale.audible ? 'following the recording' : tale.playing ? 'following a timer, no sound' : 'held'}` : ''; }
// a level hands over a canvas and a caption line and waits for an answer; this stands in for that level
function inGame() {
  if (trial) return; T.play(false); const box = document.createElement('div'), c = document.createElement('canvas'), cap = document.createElement('div'), skip = document.createElement('button'), hold = document.createElement('button'), log = []; box.style.cssText = 'position:fixed;inset:0;z-index:40;background:#0a0402'; c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; cap.className = 'cap'; cap.style.bottom = '9%'; cap.setAttribute('aria-live', 'off');
  skip.textContent = 'Skip'; hold.textContent = 'Pause'; const row = document.createElement('div'); row.style.cssText = 'position:absolute;right:14px;top:14px;display:flex;gap:8px'; row.append(hold, skip); box.append(c, cap, row); P.root.append(box); note.textContent = '';
  const keys = e => { e.stopImmediatePropagation(); trial.key(e); label(); }, label = () => hold.textContent = trial?.playing ? 'Pause' : 'Continue';
  trial = playLastHouse({ canvas: c, caption: cap, snd, voice: say.value, captions: see.caps, calm: () => see.calm, onComplete: r => log.push(`onComplete. Journal: ${r.clue}`), onSkip: r => log.push(`onSkip at ${r.at.toFixed(1)} s. Journal: ${r.clue}`), onCleanup: () => { log.push('onCleanup'); removeEventListener('keydown', keys, true); box.remove(); trial = null; note.textContent = log.join('  Then '); window.review.log = log; } });
  window.review.trial = trial; addEventListener('keydown', keys, true); skip.onclick = () => trial?.skip(); hold.onclick = () => { trial.toggle(); label(); }; trial.ready.then(ok => { if (ok) { trial.play(); label(); } }); skip.focus();
}
window.review = { T, tale, scene, say, see, P, log: null }; cut('all'); await tale.ready; marks(); if (!T.playing) { tale.seek(3); from = T.t; } document.body.classList.add('loaded'); // the lamp is still being lit at 0, so show the first picture until Play
