// How any level plays The Last House. Nothing is fetched until this is called, and everything is given back when it ends.
//
//   const tale = playLastHouse({ canvas, caption, snd, voice: 'English', calm: () => false, onComplete, onSkip, onCleanup, onTime });
//   await tale.ready; tale.play();
//
// It keeps to the clock of the recording. Without sound (muted, 'Off', or a failed download) the same 96.8 seconds are kept by a timer and the captions carry the words.
// onComplete({ clue })          it was heard to the end
// onSkip({ clue, at })          it was left early. The clue is the same, so the way on is never lost
// onCleanup()                   always last, once: sound stopped, listeners gone, pictures let go
import { makeHouse, LENGTH, CLUE, BEATS } from './house.js';
export { LENGTH, CLUE, BEATS };
const base = new URL('../../', import.meta.url).href;

export function readCaptions(vtt) { const s = t => { const [h, m, q] = t.split(':'); return h * 3600 + m * 60 + +q; }; return vtt.replace(/\r/g, '').split('\n\n').map(b => b.split('\n')).map(l => { const i = l.findIndex(x => x.includes('-->')); if (i < 0) return null; const [a, b] = l[i].split('-->').map(x => s(x.trim())); return { a, b, text: l.slice(i + 1).join(' ').trim() }; }).filter(Boolean); }
const picture = src => new Promise((r, e) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => e(Error(src)); i.src = base + src; });

export function playLastHouse({ canvas, caption = null, snd = null, voice = 'English', captions = true, calm = () => false, scale = 1.25, onComplete, onSkip, onCleanup, onTime } = {}) {
  let house = null, cues = [], buffer = null, node = null, gain = null, t = 0, start = 0, playing = false, ended = false, over = false, frame = 0, last = 0, now = 0, shown = null; const stop = new AbortController(), api = {};
  const heard = () => voice !== 'Off' && (snd ? snd.on : false), ctx = () => heard() ? snd.graph?.() : null;
  function silence() { if (!node) return; const n = node, g = gain, { C } = snd.graph(); node = gain = null; g.gain.setTargetAtTime(0, C.currentTime, .04); setTimeout(() => { try { n.stop(); } catch { } n.disconnect(); g.disconnect(); }, 220); }
  function speak() { silence(); const g = ctx(); if (!g?.C || !buffer || !playing) return; node = g.C.createBufferSource(); gain = g.C.createGain(); node.buffer = buffer; gain.gain.value = 1.15; node.connect(gain).connect(g.out); start = g.C.currentTime + .04 - t; node.start(g.C.currentTime + .04, Math.min(t, buffer.duration)); }
  async function sound() { const g = ctx(); if (!g?.C || buffer) return; const data = await fetch(base + 'assets/audio/last-house.mp3', { signal: stop.signal }).then(r => { if (!r.ok) throw Error('HTTP ' + r.status); return r.arrayBuffer(); }); buffer = await g.C.decodeAudioData(data); }
  function size() { const r = Math.min(scale, devicePixelRatio || 1), b = canvas.getBoundingClientRect(), w = Math.max(2, Math.round((b.width || innerWidth) * r)), h = Math.max(2, Math.round((b.height || innerHeight) * r)); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } }
  function show() { if (!house) return; size(); house.draw(t, now, { calm: calm() }); const c = captions ? cues.find(q => t >= q.a && t < q.b) : null, x = c ? c.text : ''; if (x !== shown) { shown = x; if (caption) caption.textContent = x; } onTime?.(t, BEATS.findLastIndex(b => t >= b[0])); }
  function finish(skipped) { if (ended) return; ended = true; playing = false; silence(); const at = t; skipped ? onSkip?.({ clue: CLUE, at }) : onComplete?.({ clue: CLUE }); if (!api.keep) api.dispose(); }
  function tick(ms) { frame = requestAnimationFrame(tick); const dt = Math.min(.1, (ms - last) / 1000); last = ms; api.step(dt); }
  const hidden = () => { if (document.hidden && playing) { api.pause(); api.resumeOnReturn = true; } else if (!document.hidden && api.resumeOnReturn) { api.resumeOnReturn = false; api.play(); } };
  Object.defineProperties(api, Object.getOwnPropertyDescriptors({
    duration: LENGTH, keep: false, // keep: a review page goes on showing the last picture instead of clearing up
    ready: (async () => { const [legend, cast, vtt] = await Promise.all([picture('assets/puppets/legend.webp'), picture('assets/puppets.webp'), fetch(base + 'assets/audio/last-house.vtt', { signal: stop.signal }).then(r => r.ok ? r.text() : '').catch(() => '')]); if (over) return false; cues = readCaptions(vtt); house = makeHouse(canvas, { legend, cast }); await sound().catch(e => { if (!over) console.warn('The tale goes on without its recording.', e); }); if (over) return false; show(); return true; })(),
    get time() { return t; }, get playing() { return playing; }, get audible() { return !!node; }, get cues() { return cues; }, get over() { return over; },
    play() { if (over || playing) return; if (t >= LENGTH - .01) t = 0; ended = false; playing = true; snd?.start?.(); sound().catch(() => { }).then(() => { if (playing) speak(); }); last = performance.now(); if (!frame && !globalThis.__still) frame = requestAnimationFrame(tick); },
    pause() { playing = false; silence(); }, toggle() { playing ? api.pause() : api.play(); }, seek(to) { t = Math.min(LENGTH, Math.max(0, to)); ended = false; if (playing) speak(); show(); }, replay() { api.pause(); t = 0; ended = false; api.play(); }, skip() { finish(true); },
    set(o) { if ('voice' in o) voice = o.voice; if ('captions' in o) { captions = o.captions; shown = null; } if (playing) { silence(); sound().catch(() => { }).then(() => { if (playing) speak(); }); } show(); },
    step(dt) { if (over) return; now += dt; if (playing) { const C = node && snd.graph().C; t = C ? Math.max(t, Math.min(LENGTH, C.currentTime - start)) : t + dt; if (node && !snd.on) silence(); if (t >= LENGTH) { t = LENGTH; show(); finish(false); return; } } show(); },
    draw: show, key(e) { if (/Enter|Escape/.test(e.code)) { e.preventDefault(); api.skip(); } else if (e.code === 'Space' && !e.repeat) { e.preventDefault(); api.toggle(); } },
    dispose() { if (over) return; over = true; playing = false; stop.abort(); silence(); cancelAnimationFrame(frame); document.removeEventListener('visibilitychange', hidden); removeEventListener('resize', show); if (caption) caption.textContent = ''; canvas.width = canvas.height = 1; house = buffer = null; onCleanup?.(); },
  }));
  document.addEventListener('visibilitychange', hidden); addEventListener('resize', show); return api;
}
