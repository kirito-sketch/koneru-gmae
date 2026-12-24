// The survey held flat on grandfather's desk: slide the rubbing over it, pin it, turn it, and later mark the place the tale speaks of.
// It is ordinary page content over the live desk, so it works with a mouse, a finger or the keyboard and can be read aloud.
import { move, pin, turn, trace, FORK, BASE, TREES } from './rules.js';
import { W, H, MARK, surveyCanvas, drawFound, drawRoute } from './map.js';
import { picture } from '../well/rub.js';
import { say } from '../../talk.js';
import { MAP } from './words.js';
const CSS = `
#survey{outline:none;position:fixed;inset:0;z-index:6;display:grid;align-content:center;justify-items:center;gap:12px;padding:14px;background:radial-gradient(ellipse at 50% 46%,rgba(11,8,6,.30),rgba(11,8,6,.80));opacity:0;visibility:hidden;transition:opacity .3s,visibility 0s .3s}#survey.on{opacity:1;visibility:visible;transition:opacity .3s}
#svSay{font:clamp(21px,2.3vw,29px)/1.25 var(--brush);letter-spacing:.02em;text-shadow:0 2px 10px #000b;text-align:center;text-wrap:balance;min-height:2.5em;max-width:44ch;display:grid;align-items:end}
#svSheet{position:relative;width:min(94vw,980px,calc((100vh - 196px)*1.617));aspect-ratio:${W}/${H};touch-action:none;filter:drop-shadow(0 18px 26px #000a);isolation:isolate}#svSheet>canvas{position:absolute;inset:0;width:100%;height:100%}
#svRub,#svUnder{position:absolute;left:0;top:0;width:${MARK / W * 100}%;aspect-ratio:1.5;transform-origin:50% 80%;cursor:grab;touch-action:none;transition:transform .16s;clip-path:polygon(1% 5%,14% 1%,33% 4%,52% 0,74% 3%,99% 1%,98% 32%,100% 58%,97.5% 97%,71% 99%,50% 96.5%,28% 100%,2% 97%,3% 66%,0 36%)}#svUnder{background:rgba(255,250,234,.55);pointer-events:none}#svRub.held{cursor:grabbing}#svRub.held,#svUnder.held{transition:none}
#svRub canvas{position:absolute;inset:0;width:100%;height:100%}#svRub{mix-blend-mode:multiply;filter:brightness(1.12)}#svSheet.fits #svRub{cursor:default;opacity:.62;transition:opacity 1.2s}#svSheet.fits #svUnder{opacity:.2;transition:opacity 1.2s}
#svPin{position:absolute;width:26px;height:26px;margin:-13px;border-radius:50%;background:radial-gradient(circle at 36% 30%,#fff3c4,#e9b84c 38%,#8a5718 78%);box-shadow:0 0 0 2px #3b2410,2px 4px 5px #0008;pointer-events:none}#svSheet.fits #svPin{opacity:0;transition:opacity 1.2s}
#svSheet .tree{position:absolute;width:14%;min-width:48px;aspect-ratio:1.1;min-height:0;transform:translate(-50%,-56%);border-radius:50%;border:2px dashed #7a2a1000}#svSheet .tree:hover,#svSheet .tree:focus{border-color:#7a2a10;background:#f2b84b2e}
#svKeys{display:flex;flex-wrap:wrap;gap:4px 22px;justify-content:center;width:min(94vw,900px)}#svKeys .main{font-size:21px;color:var(--gold)}
@media(max-height:560px){#survey{gap:4px;padding:6px}#svSay{min-height:1.3em;font-size:19px}#svSheet{width:min(94vw,calc((100vh - 112px)*1.617))}#svKeys .key{min-height:38px}}`;

export function makePanel(G, me, { fits, marked, save }) {
  const { snd, talk, opt } = G, w = o => say(o, opt), el = (tag, id, cls) => { const e = document.createElement(tag); if (id) e.id = id; if (cls) e.className = cls; return e; }, easy = () => G.state.mode !== 'seek';
  const style = el('style'), box = el('section', 'survey'), line = el('p', 'svSay'), sheet = el('div', 'svSheet'), keys = el('div', 'svKeys'), rub = el('div', 'svRub'), under = el('div', 'svUnder'), brass = el('i', 'svPin'); style.textContent = CSS; line.setAttribute('role', 'status'); box.tabIndex = -1; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Grandfather’s survey');
  const base = surveyCanvas(2), art = document.createElement('canvas'), c = art.getContext('2d'); art.width = base.width; art.height = base.height; art.setAttribute('role', 'img'); art.setAttribute('aria-label', w(MAP.alt)); { const p = picture(); p.setAttribute('aria-hidden', 'true'); rub.append(p); } sheet.append(art, under, rub, brass); box.append(line, sheet, keys); document.head.append(style); document.body.append(box);
  let angle = null, page = null, k = 0, ring = 0, frame = 0, last = 0, drag = null, timer = 0;
  const tell = o => { line.textContent = w(o); };
  function draw() { c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(base, 0, 0); c.scale(2, 2); if (k > 0) drawFound(c, k); if (ring > 0) drawRoute(c, ring); }
  function lay() { const s = me(), a = s.turn * 45; angle = angle === null ? a : angle + Math.round(Math.atan2(Math.sin((a - angle) * Math.PI / 180), Math.cos((a - angle) * Math.PI / 180)) * 180 / Math.PI); rub.style.transform = `translate(${(s.x / W * 100) / (MARK / W)}%,${(s.y / H * 100) / (MARK / 1.5 / H)}%) translate(-50%,-80%) rotate(${angle + BASE}deg)`; under.style.transform = rub.style.transform; brass.style.left = s.x / W * 100 + '%'; brass.style.top = s.y / H * 100 + '%'; sheet.classList.toggle('fits', s.aligned); rub.hidden = under.hidden = brass.hidden = page === 'route'; }
  // the line that inks itself, and the ring he draws, take a moment. With Reduced Motion they are simply there
  function ink(ms) { cancelAnimationFrame(frame); const s = me(), step = t => { const d = last ? Math.min(.05, (t - last) / 1000) : 0; last = t; if (s.aligned) k = Math.min(1, k + d / 2.6); if (s.marked) ring = Math.min(1, ring + d / .9); draw(); if ((s.aligned && k < 1) || (s.marked && ring < 1)) frame = requestAnimationFrame(step); }; last = 0; if (ms && !G.calm() && !window.__still) frame = requestAnimationFrame(step); else { k = s.aligned ? 1 : 0; ring = s.marked ? 1 : 0; draw(); } }
  const button = (label, key, f, main) => { const b = el('button', '', 'key' + (main ? ' main' : '')), q = el('kbd'), t = el('span'); q.textContent = key; t.textContent = w(label); b.append(q, t); b.onclick = f; keys.append(b); return b; };
  function show(what) {
    page = what; const s = me(); keys.replaceChildren(); sheet.querySelectorAll('.tree').forEach(b => b.remove()); lay(); let first;
    if (page === 'fit' && !s.aligned) { tell(s.pin ? MAP.turn : MAP.slide); button(MAP.away, 'Esc', close); if (s.pin) { button(MAP.left, '←', () => spin(-1)); button(MAP.right, '→', () => spin(1)); } if (easy()) button(MAP.hint, 'H', hint); first = button(s.pin ? MAP.trace : MAP.pin, 'E', go, true); }
    else if (page === 'route' && !s.marked) { tell(s.outcome === 'seen' ? MAP.which : MAP.told); button(MAP.away, 'Esc', close); if (easy()) button(MAP.hint, 'H', hint); for (const n in TREES) { const b = el('button', '', 'tree'); b.dataset.tree = n; b.setAttribute('aria-label', w(MAP.trees[n])); b.style.left = TREES[n][0] / W * 100 + '%'; b.style.top = TREES[n][1] / H * 100 + '%'; b.onclick = () => choose(n); sheet.append(b); } first = box; }
    else { tell(s.marked ? MAP.done : MAP.found); first = button(s.marked ? MAP.roll : MAP.take, 'E', close, true); }
    first.focus({ preventScroll: true });
  }
  const spin = d => { const s = me(); if (s.aligned) return; turn(s, d); snd.tick(); lay(); save(); }, hint = () => tell(page === 'route' ? MAP.hints.route : me().pin ? MAP.hints.turn : MAP.hints.slide);
  function go() { const s = me(); if (page !== 'fit' || s.aligned) return close();
    if (!s.pin) { if (!pin(s)) { tell(MAP.missed); snd.knock(.25); return; } snd.note?.(1, .05); snd.knock(.4); save(); lay(); return show('fit'); }
    if (!trace(s)) { tell(MAP.wrong); snd.knock(.25); return; } snd.memory(.05); snd.paper(); lay(); show('fit'); ink(1); fits(); }
  function choose(n) { if (page !== 'route' || me().marked || !Object.hasOwn(TREES,n)) return; if (n !== 'rock') { tell(MAP.no[n]); snd.knock(.2); return; } const s = me(); s.marked = true; snd.memory(.05); show('route'); ink(1); marked(); }
  function nudge(x, y) { const s = me(); if (s.aligned || page !== 'fit') return false; if (s.pin) spin(x + y > 0 ? 1 : -1); else { move(s, s.x + x * 14, s.y + y * 14); lay(); save(); } return true; }
  // dragging: take hold of the paper anywhere on it, or press the map and it comes there
  const at = e => { const r = sheet.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
  sheet.onpointerdown = e => { const s = me(); if (page !== 'fit' || s.pin || drag) return; const p = at(e), on = rub.contains(e.target); drag = { id: e.pointerId, x: on ? p[0] - s.x : 0, y: on ? p[1] - s.y : 0 }; sheet.setPointerCapture?.(e.pointerId); rub.classList.add('held'); under.classList.add('held'); snd.paper?.(); sheet.onpointermove(e); };
  sheet.onpointermove = e => { if (drag?.id !== e.pointerId) return; const p = at(e); move(me(), p[0] - drag.x, p[1] - drag.y); lay(); }; sheet.onpointerup = sheet.onpointercancel = e => { if (drag?.id !== e.pointerId) return; drag = null; rub.classList.remove('held'); under.classList.remove('held'); save(); };
  function key(e) {
    const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.code]; if (e.code === 'Escape') { e.preventDefault(); return close(); } if (e.code === 'KeyR' && page==='fit' && !me().aligned) { e.preventDefault(); if (me().pin) spin(e.shiftKey ? -1 : 1); else tell(MAP.first); return; } if (e.code === 'KeyH' && easy() && !(page==='fit' ? me().aligned : me().marked)) return hint();
    if (d) { e.preventDefault(); if (page === 'route') { const l = [...box.querySelectorAll('.tree')], i = l.indexOf(document.activeElement); l[(i + (d[0] + d[1] > 0 ? 1 : l.length - 1)) % l.length]?.focus(); return; } nudge(...d); return; }
    if (/Enter|Space|KeyE/.test(e.code) && !e.repeat) { const f = document.activeElement; if (box.contains(f) && f.tagName === 'BUTTON') { if (e.code === 'KeyE') { e.preventDefault(); f.click(); } return; } e.preventDefault(); page === 'route' && !me().marked ? 0 : go(); }
  }
  let after = null; function hide() { cancelAnimationFrame(frame); clearTimeout(timer); page = null; drag = null; box.classList.remove('on'); }
  function close() { if (!page) return; const f = after; after = null; hide(); talk.endSheet(); snd.paper(); save(); f?.(); }
  const api = { open(what, then) { angle = null; after = then || null; k = me().aligned ? 1 : 0; ring = me().marked ? 1 : 0; draw(); box.classList.add('on'); snd.paper(); talk.sheet({ next: () => { }, close, key, gone: () => { after = null; hide(); } }); show(what); }, close, base, picture() { draw(); return art.toDataURL('image/webp', .7); }, get page() { return page; }, go, spin, choose, nudge, hint, dispose() { hide(); box.remove(); style.remove(); base.width = art.width = 1; } }; return api;
}
