// Local recordings for physical sounds, Web Audio for the score and offline fallback.
import { makeFoley } from './foley.js';
// dry: a place with no water in it. No stream, no birdsong bed, no flute and no drone; it brings its own few sounds (chapters/village/sound.js)
export function makeSound(dry = false) {
  let C, out, wet, water, foley, on = true, inCourt = false, flow = 0; const S = 220 * 1.189, MOH = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2, 9 / 4, 5 / 2, 3];
  const noise = () => { const b = C.createBuffer(1, C.sampleRate * 3, C.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; };
  let nb; const nz = (f, q, g, type = 'bandpass', loop = true) => { const s = C.createBufferSource(), F = C.createBiquadFilter(), G = C.createGain(); s.buffer = nb; s.loop = loop; F.type = type; F.frequency.value = f; F.Q.value = q; G.gain.value = g; s.connect(F).connect(G).connect(out); s.start(0, Math.random() * 2); return { s, F, G }; };
  const env = (g, t, a, v, d) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
  const tone = (f, v, d, type = 'sine', t = C.currentTime, a = .005) => { const o = C.createOscillator(), g = C.createGain(); o.type = type; o.frequency.value = f; env(g, t, a, v, d); o.connect(g); g.connect(out); g.connect(wet); o.start(t); o.stop(t + a + d + .1); return o; };
  // one breath of the bamboo flute, sliding into the note the way a player would
  function blow(d, L, t, vol = .034) { const o = C.createOscillator(), o2 = C.createOscillator(), g = C.createGain(), v = C.createOscillator(), vg = C.createGain(), f = S * 2 * MOH[d]; o.type = 'sine'; o2.type = 'triangle'; o.frequency.setValueAtTime(f * .965, t); o.frequency.exponentialRampToValueAtTime(f, t + .11); o2.frequency.value = f; v.frequency.value = 5.1; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * .008, t + L * .7); v.connect(vg); vg.connect(o.frequency); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .09); g.gain.setTargetAtTime(0, t + L * .8, .16); const g2 = C.createGain(); g2.gain.value = .16; o.connect(g); o2.connect(g2).connect(g); g.connect(wet); g.connect(out); for (const x of [o, o2, v]) { x.start(t); x.stop(t + L + 1); } }
  let deg = 4, still = false, life = 0; function flute() { if (!C) return; if (!still && !document.hidden) { let t = C.currentTime + .1; const n = 3 + Math.floor(Math.random() * (life ? 4 : 2)); for (let i = 0; i < n; i++) { deg = Math.max(0, Math.min(8, deg + [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)])); if (i === n - 1) deg = [0, 3, 5][Math.floor(Math.random() * 3)]; const L = i === n - 1 ? 2.6 : [.45, .7, 1.1][Math.floor(Math.random() * 3)]; blow(deg, L, t, life ? .034 : .026); t += L; } } setTimeout(flute, (life ? 9000 : 15000) + Math.random() * 9000); }
  function bird() { if (!C) return; if (still || document.hidden) { setTimeout(bird, 1500); return; } let t = C.currentTime + .05; const f = 2200 + Math.random() * 2200, n = 2 + Math.floor(Math.random() * 5), k = Math.random() > .5; for (let i = 0; i < n; i++) { const o = C.createOscillator(), g = C.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * (k ? 1.35 : .72), t + .09); env(g, t, .012, .010, .11); o.connect(g).connect(wet); o.start(t); o.stop(t + .2); t += .13 + Math.random() * .06; } setTimeout(bird, (life ? 1100 : 5200) + Math.random() * (life ? 3200 : 9000)); }
  const burst = (f, q, v, d) => { const n = nz(f, q, 0, 'bandpass', false); env(n.G, C.currentTime, .004, v, d); n.s.stop(C.currentTime + d + .15); };
  function mixWater() {
    if (dry) return;
    const v = inCourt && !foley.ready ? flow : 0;
    water[0].G.gain.setTargetAtTime(.006 + v * .06, C.currentTime, .45);
    water[1].G.gain.setTargetAtTime(.002 + v * .026, C.currentTime, .45);
  }
  const api = { start() {
      if (C) {
        if (on && C.state !== 'running') C.resume?.().catch(() => {});
        return;
      } const K = window.AudioContext || window.webkitAudioContext; if (!K) return; C = new K(); C.resume?.().catch(() => {}); out = C.createGain(); out.gain.value = on ? .9 : 0; out.connect(C.destination); wet = C.createGain(); const ir = C.createBuffer(2, C.sampleRate * 2.6, C.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3.2); } const cv = C.createConvolver(); cv.buffer = ir; const wg = C.createGain(); wg.gain.value = .55; wet.connect(cv).connect(wg).connect(out); nb = noise(); if (!dry) { nz(420, .4, .010, 'lowpass'); water = [nz(900, .5, .006), nz(2600, .4, .002)]; }
      foley = makeFoley(C, out, wet, mixWater);
      foley.court(inCourt && !dry);
      foley.water(flow);
      if (on) foley.load();
      if (dry) return;
      for (const [m, v] of [[.5, .012], [.75, .007], [1, .006]]) { const o = C.createOscillator(), g = C.createGain(), l = C.createOscillator(), lg = C.createGain(), F = C.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = S * m; F.type = 'lowpass'; F.frequency.value = 520; g.gain.value = v; l.frequency.value = .11 + m * .07; lg.gain.value = v * .5; l.connect(lg).connect(g.gain); o.connect(F).connect(g); g.connect(wet); o.start(); l.start(); } setTimeout(flute, 2500); setTimeout(bird, 800); },
    graph() { return { C, out, wet }; },
    // silence a place before the next one is built
    leave() { api.court(false); api.hush(false); api.life(0); api.flow(0); },
    court(active) { inCourt = active; foley?.court(active && !dry); if (C) mixWater(); },
    // three knocks. The river's come through heavy wood from far off; Vinay's are close and dry.
    knocks(mine) { if (!C || !on) return; for (let i = 0; i < 3; i++) { const w = i * .38; if (!foley.hit('wood', mine ? .36 : .5, mine ? 1.10 : .70, mine ? .12 : .6, w + .001)) setTimeout(() => api.wood(.9), w * 1000); if (!mine) { const o = tone(78, .20, .34, 'sine', C.currentTime + w); o.frequency.exponentialRampToValueAtTime(48, C.currentTime + w + .2); } } },
    // everything holds its breath: no flute, no birds, no leaves
    hush(v) { still = !!v; foley?.hush(v ? 1 : 0); }, life(v) { life = v; },
    creak() { if (!C || !on) return; foley.hit('gate', .34, .46, .3); const t = C.currentTime, o = C.createOscillator(), g = C.createGain(), F = C.createBiquadFilter(); o.type = 'sawtooth'; F.type = 'bandpass'; F.frequency.value = 520; F.Q.value = 5; o.frequency.setValueAtTime(58, t); for (let i = 1; i < 14; i++) o.frequency.linearRampToValueAtTime(52 + Math.random() * 38 + i * 2, t + i * .2); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.075, t + .3); g.gain.linearRampToValueAtTime(.05, t + 2.1); g.gain.linearRampToValueAtTime(0, t + 2.9); o.connect(F).connect(g); g.connect(out); g.connect(wet); o.start(t); o.stop(t + 3); },
    rumble(d = 3) { if (!C || !on) return; const n = nz(74, .7, 0, 'lowpass'), t = C.currentTime; n.G.gain.setValueAtTime(0, t); n.G.gain.linearRampToValueAtTime(.34, t + .5); n.G.gain.setValueAtTime(.30, t + d - .8); n.G.gain.linearRampToValueAtTime(0, t + d); n.s.stop(t + d + .1); },
    patter(n = 10, d = 2) { if (!C || !on) return; for (let i = 0; i < n; i++) setTimeout(() => C && burst(1800 + Math.random() * 2600, 2, .012 + Math.random() * .022, .05), Math.random() * d * 1000); },
    // the resolution: rises with her name, settles home, and stops
    resolve() { if (!C || !on) return; let t = C.currentTime + .1; for (const [d, L, v] of [[3, .9, .030], [5, .7, .034], [6, .5, .034], [7, 1.5, .040], [6, .6, .032], [5, 3.2, .038]]) { blow(d, L, t, v); t += L; } for (const [m, v] of [[.5, .05], [1, .035], [1.5, .026], [2, .016]]) { const o = C.createOscillator(), g = C.createGain(), t0 = C.currentTime; o.type = 'triangle'; o.frequency.value = S * m; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + 2.6); g.gain.setTargetAtTime(0, t0 + 6.4, 1.3); o.connect(g); g.connect(wet); g.connect(out); o.start(t0); o.stop(t0 + 13); } },
    home() { if (!C || !on) return; let t = C.currentTime + .2; for (const [d, L] of [[3, .8], [2, .6], [1, .6], [0, 3.4]]) { blow(d, L, t, .028); t += L; } api.note(0, .04); },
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
    // charcoal over paper
    rub() { if (!C || !on) return; const n = nz(2600 + Math.random() * 900, .7, 0, 'bandpass', false); env(n.G, C.currentTime, .03, .05, .12); n.s.stop(C.currentTime + .3); },
    clay(v = 1) { if (!C) return; tone(620 + Math.random() * 260, .05 * v, .12, 'triangle'); tone(1500 + Math.random() * 500, .02 * v, .06); }, wood(v = 1) { if (!C || !on || foley.hit('wood', .35 * v, .86 + Math.random() * .12)) return; tone(170 + Math.random() * 60, .13 * v, .11, 'triangle'); burst(520, 1.2, .10 * v, .06); }, knock(v = 1) { if (!C) return; tone(110 + Math.random() * 40, .15 * v, .12); burst(900, .8, .10 * v, .07); },
    smash() { if (!C || !on || foley.hit('pot', .43, .91 + Math.random() * .14, .19)) return; for (let i = 0; i < 9; i++) tone(900 + Math.random() * 2600, .035, .10 + Math.random() * .16, 'triangle', C.currentTime + Math.random() * .16); burst(2600, .5, .22, .16); burst(420, .8, .2, .12); }, splash(k = 1) { if (!C || !on || foley.hit('water', .23 + .44 * k, 1.12 - .37 * k, .15)) return; burst(700, .5, .22 * k + .03, .30); burst(2400, .4, .10 * k + .02, .45); const o = tone(300, .06 * k + .02, .16); o.frequency.exponentialRampToValueAtTime(760, C.currentTime + .13); },
    bell(i = 0) { if (!C || !on || foley.hit('bell', .17, [.84, 1, 1.26][i] ?? 1, .38)) return; const f = S * [2, 9 / 4, 3][i]; for (const [m, v, d] of [[1, .06, 3.4], [2.01, .035, 2.4], [2.74, .03, 1.8], [4.1, .016, 1.1], [5.4, .010, .7]]) tone(f * m, v, d); }, tick() { if (!C) return; tone(1180, .016, .06, 'triangle'); }, pick() { if (!C) return; api.note(3, .05); }, jump() { if (!C) return; burst(700, .7, .05, .1); },
    drum(low, v = .3) { if (!C) return; const o = tone(low ? 98 : 212, v, low ? .34 : .14); o.frequency.exponentialRampToValueAtTime(low ? 70 : 188, C.currentTime + .14); if (!low) burst(1500, 1.2, v * .25, .04); }, clink(k = 1) { if (!C) return; tone(2900, .03 * k, .2, 'triangle'); burst(3800, 1, .06 * k, .05); },
    memory(v = .07) { if (!C) return;[0, 2, 3, 5, 7].forEach((d, i) => setTimeout(() => api.note(d, v), i * 170)); }, set(v) {
      on = v;
      if (!C) return;
      if (on) { api.start(); foley.load(); }
      out.gain.setTargetAtTime(on ? .9 : 0, C.currentTime, .05);
    },
    toggle() { api.set(!on); return on; }, get on() { return on; } };
  document.addEventListener('visibilitychange', () => { if (!C) return; document.hidden ? C.suspend?.().catch(() => { }) : on && C.resume?.().catch(() => { }); });
  return api;
}
