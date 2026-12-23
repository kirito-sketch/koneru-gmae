// Local recordings for physical sounds, Web Audio for the score and offline fallback.
import { makeFoley } from './foley.js';
export function makeSound() {
  let C, out, wet, water, foley, on = true, inCourt = false, flow = 0; const S = 220 * 1.189, MOH = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2, 9 / 4, 5 / 2, 3];
  const noise = () => { const b = C.createBuffer(1, C.sampleRate * 3, C.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; };
  let nb; const nz = (f, q, g, type = 'bandpass', loop = true) => { const s = C.createBufferSource(), F = C.createBiquadFilter(), G = C.createGain(); s.buffer = nb; s.loop = loop; F.type = type; F.frequency.value = f; F.Q.value = q; G.gain.value = g; s.connect(F).connect(G).connect(out); s.start(0, Math.random() * 2); return { s, F, G }; };
  const env = (g, t, a, v, d) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
  const tone = (f, v, d, type = 'sine', t = C.currentTime, a = .005) => { const o = C.createOscillator(), g = C.createGain(); o.type = type; o.frequency.value = f; env(g, t, a, v, d); o.connect(g); g.connect(out); g.connect(wet); o.start(t); o.stop(t + a + d + .1); return o; };
  let deg = 4; function flute() { if (!C) return; let t = C.currentTime + .1; const n = 3 + Math.floor(Math.random() * 4); for (let i = 0; i < n; i++) { deg = Math.max(0, Math.min(8, deg + [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)])); if (i === n - 1) deg = [0, 3, 5][Math.floor(Math.random() * 3)]; const L = i === n - 1 ? 2.6 : [.45, .7, 1.1][Math.floor(Math.random() * 3)], o = C.createOscillator(), o2 = C.createOscillator(), g = C.createGain(), v = C.createOscillator(), vg = C.createGain(), f = S * 2 * MOH[deg] / 1; o.type = 'sine'; o2.type = 'triangle'; o.frequency.setValueAtTime(f * .965, t); o.frequency.exponentialRampToValueAtTime(f, t + .11); o2.frequency.value = f; v.frequency.value = 5.1; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * .008, t + L * .7); v.connect(vg); vg.connect(o.frequency); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.034, t + .09); g.gain.setTargetAtTime(0, t + L * .8, .16); const g2 = C.createGain(); g2.gain.value = .16; o.connect(g); o2.connect(g2).connect(g); g.connect(wet); g.connect(out); for (const x of [o, o2, v]) { x.start(t); x.stop(t + L + 1); } t += L; } setTimeout(flute, 9000 + Math.random() * 9000); }
  function bird() { if (!C) return; let t = C.currentTime + .05; const f = 2200 + Math.random() * 2200, n = 2 + Math.floor(Math.random() * 5), k = Math.random() > .5; for (let i = 0; i < n; i++) { const o = C.createOscillator(), g = C.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * (k ? 1.35 : .72), t + .09); env(g, t, .012, .010, .11); o.connect(g).connect(wet); o.start(t); o.stop(t + .2); t += .13 + Math.random() * .06; } setTimeout(bird, 1400 + Math.random() * 4200); }
  const burst = (f, q, v, d) => { const n = nz(f, q, 0, 'bandpass', false); env(n.G, C.currentTime, .004, v, d); n.s.stop(C.currentTime + d + .15); };
  function mixWater() {
    const v = inCourt && !foley.ready ? flow : 0;
    water[0].G.gain.setTargetAtTime(.006 + v * .06, C.currentTime, .45);
    water[1].G.gain.setTargetAtTime(.002 + v * .026, C.currentTime, .45);
  }
  const api = { start() {
      if (C) {
        if (on && C.state !== 'running') C.resume?.().catch(() => {});
        return;
      } const K = window.AudioContext || window.webkitAudioContext; if (!K) return; C = new K(); C.resume?.().catch(() => {}); out = C.createGain(); out.gain.value = on ? .9 : 0; out.connect(C.destination); wet = C.createGain(); const ir = C.createBuffer(2, C.sampleRate * 2.6, C.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3.2); } const cv = C.createConvolver(); cv.buffer = ir; const wg = C.createGain(); wg.gain.value = .55; wet.connect(cv).connect(wg).connect(out); nb = noise(); nz(420, .4, .010, 'lowpass'); water = [nz(900, .5, .006), nz(2600, .4, .002)];
      foley = makeFoley(C, out, wet, mixWater);
      foley.court(inCourt);
      foley.water(flow);
      if (on) foley.load();
      for (const [m, v] of [[.5, .012], [.75, .007], [1, .006]]) { const o = C.createOscillator(), g = C.createGain(), l = C.createOscillator(), lg = C.createGain(), F = C.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = S * m; F.type = 'lowpass'; F.frequency.value = 520; g.gain.value = v; l.frequency.value = .11 + m * .07; lg.gain.value = v * .5; l.connect(lg).connect(g.gain); o.connect(F).connect(g); g.connect(wet); o.start(); l.start(); } setTimeout(flute, 2500); setTimeout(bird, 800); },
    court(active) { inCourt = active; foley?.court(active); if (C) mixWater(); },
    returnTaps(before, now) {
      if (!C || !on) return;
      for (const t of [6.5, 6.82, 7.14, 8.6, 8.92, 9.24]) {
        if (before >= t || now < t) continue;
        const far = t < 8;
        if (!foley.hit('wood', far ? .38 : .32, far ? .76 : 1.12, far ? .55 : .11)) api.wood(.8);
      }
    },
    pool() { if (C && on) foley.hit('echo', .28, .9, .58); api.memory(); },
    flow(v) {
      if (v === flow || (Math.abs(v - flow) < .01 && v !== 0 && v !== 1)) return;
      flow = v;
      foley?.water(v);
      if (C) mixWater();
    },
    step(run) { if (!C || !on || foley.step(run)) return; const n = nz(320 + Math.random() * 160, .9, 0, 'bandpass', false); env(n.G, C.currentTime, .004, run ? .13 : .08, .08); n.s.stop(C.currentTime + .2); },
    grind(d = .7, v = .2) { if (!C || !on || foley.hit(d < 1 ? 'pillar' : 'gate', v * 1.08, (d < 1 ? .49 : 1.79) / d, .2)) return; const n = nz(170, 1.1, 0, 'bandpass', true), t = C.currentTime; n.G.gain.setValueAtTime(0, t); n.G.gain.linearRampToValueAtTime(v, t + .08); n.G.gain.setValueAtTime(v, t + d - .1); n.G.gain.linearRampToValueAtTime(0, t + d); n.s.stop(t + d + .1); },
    thud() { if (!C) return; const o = tone(95, .3, .28); o.frequency.exponentialRampToValueAtTime(46, C.currentTime + .2); }, note(i, v = .09) { if (!C) return; const f = S * MOH[i]; tone(f, v, 1.9); tone(f * 2.76, v * .28, .7); tone(f * 5.4, v * .1, .3); }, paper() { if (!C || !on) return; if (foley.hit('leaf', .22, 1.14, .04)) { api.note(5, .05); return; } const n = nz(4200, .6, 0, 'bandpass', false); env(n.G, C.currentTime, .02, .05, .16); n.s.stop(C.currentTime + .4); api.note(5, .05); },
    clay(v = 1) { if (!C) return; tone(620 + Math.random() * 260, .05 * v, .12, 'triangle'); tone(1500 + Math.random() * 500, .02 * v, .06); }, wood(v = 1) { if (!C || !on || foley.hit('wood', .35 * v, .86 + Math.random() * .12)) return; tone(170 + Math.random() * 60, .13 * v, .11, 'triangle'); burst(520, 1.2, .10 * v, .06); }, knock(v = 1) { if (!C) return; tone(110 + Math.random() * 40, .15 * v, .12); burst(900, .8, .10 * v, .07); },
    smash() { if (!C || !on || foley.hit('pot', .43, .91 + Math.random() * .14, .19)) return; for (let i = 0; i < 9; i++) tone(900 + Math.random() * 2600, .035, .10 + Math.random() * .16, 'triangle', C.currentTime + Math.random() * .16); burst(2600, .5, .22, .16); burst(420, .8, .2, .12); }, splash(k = 1) { if (!C || !on || foley.hit('water', .23 + .44 * k, 1.12 - .37 * k, .15)) return; burst(700, .5, .22 * k + .03, .30); burst(2400, .4, .10 * k + .02, .45); const o = tone(300, .06 * k + .02, .16); o.frequency.exponentialRampToValueAtTime(760, C.currentTime + .13); },
    bell(i = 0) { if (!C || !on || foley.hit('bell', .17, [.84, 1, 1.26][i] ?? 1, .38)) return; const f = S * [2, 9 / 4, 3][i]; for (const [m, v, d] of [[1, .06, 3.4], [2.01, .035, 2.4], [2.74, .03, 1.8], [4.1, .016, 1.1], [5.4, .010, .7]]) tone(f * m, v, d); }, tick() { if (!C) return; tone(1180, .016, .06, 'triangle'); }, pick() { if (!C) return; api.note(3, .05); }, jump() { if (!C) return; burst(700, .7, .05, .1); },
    drum(low, v = .3) { if (!C) return; const o = tone(low ? 98 : 212, v, low ? .34 : .14); o.frequency.exponentialRampToValueAtTime(low ? 70 : 188, C.currentTime + .14); if (!low) burst(1500, 1.2, v * .25, .04); }, clink() { if (!C) return; tone(2900, .03, .2, 'triangle'); burst(3800, 1, .06, .05); },
    memory() { if (!C) return;[0, 2, 3, 5, 7].forEach((d, i) => setTimeout(() => api.note(d, .07), i * 170)); }, set(v) {
      on = v;
      if (!C) return;
      if (on) { api.start(); foley.load(); }
      out.gain.setTargetAtTime(on ? .9 : 0, C.currentTime, .05);
    },
    toggle() { api.set(!on); return on; }, get on() { return on; } };
  return api;
}
