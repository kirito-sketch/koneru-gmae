// The Last House as Level 3 shows it: the theatre fills the window, with the player's own controls under it.
// The picture, the recording and the captions are src/theatre/last-house.js, and none of it is fetched before this file is.
import { playLastHouse, LENGTH, CLUE } from '../../theatre/last-house.js';
import { say } from '../../talk.js';
import { TALE } from './words.js';
export { CLUE, LENGTH };
const CSS = `
#lh{outline:none;position:fixed;inset:0;z-index:7;background:#050201;opacity:0;visibility:hidden;transition:opacity .9s,visibility 0s .9s}#lh.on{opacity:1;visibility:visible;transition:opacity .7s}#lh canvas{position:absolute;inset:0;width:100%;height:100%}
#lhLine{position:absolute;left:50%;bottom:clamp(66px,11.5vh,112px);transform:translateX(-50%);width:min(860px,calc(100vw - 32px));text-align:center;font:clamp(22px,2.7vw,34px)/1.28 var(--brush);letter-spacing:.02em;text-wrap:balance;text-shadow:0 2px 10px #000c,0 0 3px #000}
#lhKeys{position:absolute;left:50%;bottom:clamp(8px,2vh,22px);transform:translateX(-50%);display:flex;flex-wrap:wrap;justify-content:center;gap:0 18px;width:max-content;max-width:calc(100vw - 16px);transition:opacity .5s}#lhKeys .key{font-size:16px;opacity:.86}#lhKeys .key[aria-pressed=false]{text-decoration:line-through;opacity:.62}#lh.idle #lhKeys{opacity:.28}#lh.idle #lhKeys:focus-within{opacity:.7}
#lhBar{position:absolute;left:0;bottom:0;height:3px;width:100%;transform-origin:0 50%;transform:scaleX(0);background:#e9a23b99}
#lhLost{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:14px;text-align:center;padding:24px;font:clamp(21px,2.4vw,29px)/1.3 var(--brush)}#lhLost p{max-width:32em;text-wrap:balance}#lhLost .item{width:auto}
@media(max-width:640px){#lhKeys kbd{display:none}#lhKeys{gap:0 14px}#lhKeys .key{font-size:15px;min-height:38px}#lhLine{bottom:104px}}
@media(max-height:480px){#lhKeys{flex-wrap:nowrap;gap:0 17px;bottom:6px}#lhKeys kbd{display:none}#lhKeys .key{font-size:14px;min-height:34px;padding:2px 4px;white-space:nowrap}#lhLine{bottom:44px;font-size:21px}}`;

// opt.at: where to go on from. on.keep(t): remember this second. on.end({ skipped }): it is over. on.leave(t): he got up and will come back to it. on.shown(): the theatre covers the window
export function openTale(G, { at = 0, keep, end, leave, shown }) {
  const { snd, opt, talk } = G, w = o => say(o, opt), el = (tag, id) => { const e = document.createElement(tag); if (id) e.id = id; return e; }, box = el('section', 'lh'), cv = el('canvas'), line = el('p', 'lhLine'), keys = el('div', 'lhKeys'), bar = el('i', 'lhBar'), style = el('style'); style.textContent = CSS; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'The Last House, told by Lakshmi Amma'); line.setAttribute('aria-live', 'off'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'A shadow play on a lit cloth'); box.append(cv, line, bar, keys); document.head.append(style); document.body.append(box);
  let tale = null, gone = false, saved = at, idle = 0, mute = false, caps = true, lost = null; const stay = new Set(), after = (f, ms) => { const id = setTimeout(() => { stay.delete(id); f(); }, ms); stay.add(id); };
  // the campaign tells this in English, or in silence with the words on the cloth
  const voice = () => mute || opt.voice === 'Off' || !opt.sound ? 'Off' : 'English';
  const button = (label, key, f) => { const b = el('button'), k = el('kbd'), t = el('span'); b.className = 'key'; k.textContent = key; t.textContent = w(label); b.append(k, t); b.onclick = () => { wake(); f(); }; keys.append(b); b.say = o => { t.textContent = w(o); }; return b; };
  const wake = () => { idle = 0; box.classList.remove('idle'); };
  const bPlay = button(TALE.pause, 'Space', toggle), bMute = button(voice() === 'Off' ? TALE.unmute : TALE.sound, 'M', sound), bCap = button(TALE.captions, 'C', words); button(TALE.replay, 'R', again); button(TALE.skip, 'Enter', () => tale?.skip()); button(TALE.leave, 'Esc', rise); bCap.setAttribute('aria-pressed', 'true');
  function label() { bPlay.say(tale?.playing ? TALE.pause : TALE.resume); bMute.say(voice() === 'Off' ? TALE.unmute : TALE.sound); bCap.setAttribute('aria-pressed', caps); }
  function toggle() { if (!tale) return; tale.toggle(); if (!tale.playing) keep(tale.time); label(); }
  function sound() { if (voice() === 'Off') { mute = false; if (!opt.sound) { opt.sound = true; snd.set(true); G.ui.options(); } if (opt.voice === 'Off') { opt.voice = 'English'; G.ui.options(); } } else mute = true; tale?.set({ voice: voice() }); label(); }
  function words() { caps = !caps; tale?.set({ captions: caps }); label(); }
  function again() { tale?.replay(); keep(0); label(); }
  function rise() { const t = tale?.time ?? at; keep(t); shut(() => leave(t)); }
  function shut(then, wait = 0) { if (gone) return; gone = true; stay.forEach(clearTimeout); stay.clear(); G.covered = false; talk.endSheet(); keys.inert = true; box.classList.remove('on'); then?.(); const clear = () => { tale?.dispose(); box.remove(); style.remove(); }; window.__still ? clear() : setTimeout(clear, 950 + wait); if (tale?.playing) tale.pause(); }
  function start() {
    lost?.remove(); lost = null; keys.hidden = false; line.textContent = w(TALE.wait);
    const t = tale = playLastHouse({ canvas: cv, caption: line, snd, voice: voice(), captions: caps, calm: G.calm, onTime: now => { bar.style.transform = `scaleX(${now / LENGTH})`; if (Math.abs(now - saved) > 3) { saved = now; keep(now); } if (t.playing && ++idle === 260) box.classList.add('idle'); }, onComplete: () => shut(() => end({ skipped: false })), onSkip: () => shut(() => end({ skipped: true })) }); t.keep = true;
    t.ready.then(ok => { if (!ok || gone || tale !== t) return; line.textContent = ''; if (at > 0) t.seek(at); t.play(); label(); }).catch(e => { if (gone || tale !== t) return; console.warn('The shadow play could not be fetched.', e); t.dispose(); tale = null; line.textContent = ''; keys.hidden = true; // nothing is lost: he can try again, or have the story in a few words
      lost = el('div', 'lhLost'); const p = el('p'), go = el('button'), read = el('button'); p.textContent = w(TALE.lost); for (const [b, l, f] of [[go, TALE.again, start], [read, TALE.read, () => shut(() => end({ skipped: true }))]]) { b.className = 'item'; b.textContent = w(l); b.onclick = f; } lost.append(p, go, read); box.append(lost); go.focus(); });
  }
  function key(e) {
    wake(); if (lost) { if (e.code === 'Escape') { e.preventDefault(); rise(); } if (/Arrow/.test(e.code)) { e.preventDefault(); const l = [...lost.querySelectorAll('button')]; l[(l.indexOf(document.activeElement) + 1) % 2].focus(); } return; }
    const on = document.activeElement?.parentElement === keys; if (e.repeat) return; if (e.code === 'Escape') { e.preventDefault(); return rise(); } if (e.code === 'Enter') { if (on) return; e.preventDefault(); return tale?.skip(); } if (e.code === 'Space') { if (on && document.activeElement !== bPlay) return; e.preventDefault(); return toggle(); }
    const f = { KeyM: sound, KeyC: words, KeyR: again }[e.code]; if (f) { e.preventDefault(); f(); } if (/ArrowLeft|ArrowRight/.test(e.code)) { e.preventDefault(); const l = [...keys.children], i = l.indexOf(document.activeElement); l[(i + (e.code === 'ArrowRight' ? 1 : l.length - 1)) % l.length].focus(); }
  }
  box.onpointermove = wake; cv.onclick = () => { wake(); toggle(); }; box.classList.add('on'); talk.sheet({ next: () => { }, close: rise, key, gone: () => shut(null) }); start(); if (window.__still) { shown(); G.covered = true; } else after(() => { shown(); G.covered = true; }, 720); box.tabIndex = -1; box.focus({ preventScroll: true });
  return { get tale() { return tale; }, get lost() { return !!lost; }, get gone() { return gone; }, toggle, sound, words, again, rise, skip: () => tale?.skip(), stop: () => shut(null) };
}
