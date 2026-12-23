// The transport bar and switches shared by #intro and #animations. Nothing here is loaded in normal play.
const CSS = `
.rv{position:fixed;inset:0;z-index:20;display:grid;grid-template-rows:minmax(0,1fr) auto;background:#15100c;color:#f3e6cf;font:15px/1.35 "Noto Sans Local",system-ui,sans-serif}
.rv .stage{position:relative;min-height:0;overflow:hidden}.rv .stage canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
.rv .cap{position:absolute;left:0;right:0;bottom:3.2%;text-align:center;font:clamp(17px,2.3vw,30px)/1.3 var(--hand,Macondo),serif;padding:0 5%;pointer-events:none;text-shadow:0 2px 8px #000;text-wrap:balance}
.rv .read{position:absolute;left:12px;top:12px;margin:0;padding:8px 11px;background:#100b08d9;border-radius:6px;font:13px/1.5 ui-monospace,Menlo,monospace;white-space:pre;pointer-events:none}.rv .read:empty{display:none}
.rv .bar{background:#1f1813;border-top:1px solid #46362a;padding:10px 14px 12px;display:grid;gap:9px;max-height:46vh;overflow:auto}
.rv .line{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center}.rv .set{display:flex;flex-wrap:wrap;gap:4px;align-items:center}.rv .set>b{font-weight:600;color:#cdb691;margin-right:4px;font-size:13px}
.rv button{font:inherit;color:inherit;background:#32271f;border:1px solid #57432f;border-radius:6px;padding:5px 10px;min-height:34px;cursor:pointer}.rv button:hover{background:#46372b}.rv button:focus-visible{outline:2px solid #f2b84b;outline-offset:1px}.rv button[aria-pressed=true]{background:#f2b84b;color:#20150b;border-color:#f2b84b}
.rv .time{position:relative;flex:1 1 320px;min-width:200px;height:34px;display:grid;align-items:center}.rv input[type=range]{width:100%;margin:0;accent-color:#f2b84b;height:34px;background:none;position:relative;z-index:1}.rv .marks{position:absolute;inset:0 8px;pointer-events:none}.rv .marks i{position:absolute;top:0;bottom:0;width:2px;background:#7fd0c8;opacity:.85}.rv .marks i.b{background:#f2b84b;top:62%}.rv .marks i.c{background:#e2604a;top:0;bottom:62%}
.rv output{font:14px ui-monospace,Menlo,monospace;min-width:9.5em;text-align:right}@media(max-width:700px){.rv .bar{padding:8px 9px;gap:6px}.rv button{padding:4px 8px}}`;
const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };

export function makePanel(title, canvas) {
  document.head.append(el('style', { textContent: CSS })); const stage = el('div', { className: 'stage' }), cap = el('div', { className: 'cap' }), read = el('pre', { className: 'read' }), bar = el('div', { className: 'bar' }), root = el('main', { className: 'rv' }, stage, bar); root.setAttribute('aria-label', title);
  stage.append(canvas, cap, read); document.body.append(root); document.title = title; const keys = {};
  const button = (text, f, key, hint) => { const b = el('button', { type: 'button', textContent: text, title: hint || (key ? `Key: ${key}` : '') }); b.onclick = () => { f(b); b.blur(); }; if (key) keys[key] = b; return b; };
  addEventListener('keydown', e => { const b = keys[e.key === ' ' ? 'Space' : e.key]; if (b && !e.metaKey && !e.ctrlKey) { e.preventDefault(); b.click(); } });
  const line = () => { const l = el('div', { className: 'line' }); bar.append(l); return l; };
  const P = {
    root, stage, cap, read, bar, line, button,
    // one of several. Returns { set, value }
    choice(into, label, items, value, f) { const s = el('div', { className: 'set' }, el('b', { textContent: label })), bs = items.map(([v, t, key]) => { const b = button(t, () => o.set(v), key); b.dataset.v = v; s.append(b); return b; }), o = { value, set(v, quiet) { o.value = v; bs.forEach((b, i) => b.setAttribute('aria-pressed', items[i][0] === v)); if (!quiet) f(v); } }; into.append(s); o.set(value, true); return o; },
    toggles(into, label, items) { const s = el('div', { className: 'set' }, el('b', { textContent: label })), o = {}; for (const [k, t, on = false, f] of items) { o[k] = on; const b = button(t, () => { o[k] = !o[k]; b.setAttribute('aria-pressed', o[k]); f?.(o[k]); o.changed?.(); }); b.setAttribute('aria-pressed', on); s.append(b); } into.append(s); return o; },
    // play, pause, restart, loop, frame steps, scrubbing and speed over a clip of some length
    transport({ fps = 30, draw, onPlay, onStop }) {
      const l = line(), gaps = [], pace = el('output'), out = el('output'), range = el('input', { type: 'range', min: 0, step: 'any' }), marks = el('div', { className: 'marks' }); range.setAttribute('aria-label', 'Time');
      const T = { t: 0, a: 0, b: 1, playing: false, loop: true, speed: 1, length: 1, clock: null,
        clip(a, b, length = b) { T.a = a; T.b = b; T.length = length; range.min = a; range.max = b; T.seek(a); }, seek(t, keep) { T.t = Math.min(T.b, Math.max(T.a, t)); if (T.playing && !keep) onPlay?.(T); T.show(); },
        show() { range.value = T.t; out.textContent = `${(T.t - T.a).toFixed(2)} / ${(T.b - T.a).toFixed(2)} s   ${Math.round((T.t - T.a) * fps)}`; draw(T.t, T); },
        play(on = !T.playing) { T.playing = on; pp.textContent = on ? 'Pause' : 'Play'; pp.setAttribute('aria-pressed', on); if (on) { if (T.t >= T.b - .001) T.t = T.a; onPlay?.(T); } else onStop?.(T); T.show(); },
        step(n) { if (T.playing) T.play(false); T.seek((Math.round(T.t * fps) + n) / fps); }, marks(list) { marks.replaceChildren(...list.map(([t, c, name]) => { const i = el('i', { className: c, title: name || '' }); i.style.left = (t - T.a) / (T.b - T.a) * 100 + '%'; return i; })); },
        tick(dt) { if (!T.playing) { gaps.length = 0; pace.textContent = ''; return; } gaps.push(dt * 1000); if (gaps.length >= 90) { const g = gaps.slice().sort((a, b) => a - b); pace.textContent = `${Math.round(90000 / gaps.reduce((a, b) => a + b))} fps, slowest ${Math.round(g[89])} ms`; pace.title = 'Measured over the last 90 frames on this device'; gaps.length = 0; } const c = T.clock?.(); T.t = c >= 0 && T.speed === 1 ? c : T.t + dt * T.speed; if (T.t >= T.b) { if (T.loop) { T.t = T.a; onPlay?.(T); } else { T.t = T.b; T.play(false); return; } } T.show(); } };
      const pp = button('Play', () => T.play(), 'Space'); l.append(pp, button('Restart', () => T.seek(T.a), 'r'), button('◀ Frame', () => T.step(-1), 'ArrowLeft'), button('Frame ▶', () => T.step(1), 'ArrowRight')); const time = el('div', { className: 'time' }, marks, range); l.append(time, out); range.oninput = () => { if (T.playing) T.play(false); T.seek(+range.value); };
      P.choice(l, 'Speed', [[.25, '0.25x'], [.5, '0.5x'], [1, '1x'], [2, '2x']], 1, v => { T.speed = v; if (T.playing) onPlay?.(T); }); const lp = button('Loop', () => { T.loop = !T.loop; lp.setAttribute('aria-pressed', T.loop); }, 'l'); lp.setAttribute('aria-pressed', true); l.append(lp, pace);
      let last = 0; const f = now => { requestAnimationFrame(f); const dt = Math.min(.1, (now - last) / 1000); last = now; T.tick(dt); }; requestAnimationFrame(f); return T;
    },
  };
  return P;
}
