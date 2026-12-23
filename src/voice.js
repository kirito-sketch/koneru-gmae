// The storyteller. One recording per language, fetched only when a new journey is about to begin.
import { base } from './kit.js';
const FILE = { English: 'story-en', 'తెలుగు': 'story-te' };
export function makeVoice(snd) {
  let buf = {}, src = null, gain = null, t0 = 0, busy = null;
  return {
    names: ['English', 'తెలుగు', 'Off'],
    // resolves true when the recording is ready, false if it cannot be used; the captions carry the story either way
    ready(name) { const { C } = snd.graph(); if (!C || !FILE[name]) return Promise.resolve(false); if (buf[name]) return Promise.resolve(true); return busy?.n === name ? busy.p : (busy = { n: name, p: fetch(`${base}assets/audio/${FILE[name]}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => C.decodeAudioData(b)).then(b => { buf[name] = b; return true; }).catch(() => { busy = null; return false; }) }).p; },
    play(name, from = 0) { this.stop(); const { C, out } = snd.graph(); if (!C || !buf[name]) return false; src = C.createBufferSource(); gain = C.createGain(); src.buffer = buf[name]; gain.gain.value = 1.15; src.connect(gain).connect(out); t0 = C.currentTime + .05 - from; src.start(C.currentTime + .05, from); return true; },
    get time() { const { C } = snd.graph(); return src && C ? C.currentTime - t0 : -1; },
    stop() { if (!src) return; const { C } = snd.graph(), s = src; gain.gain.setTargetAtTime(0, C.currentTime, .12); setTimeout(() => { try { s.stop(); } catch { } }, 700); src = null; }
  };
}
