// The bus engine, made in the browser: a low uneven growl that rises with speed and fades with distance.
export function makeEngineSound(snd) {
  let n = null; const stop = () => { if (!n) return; const { G, C, s } = n; n = null; G.gain.setTargetAtTime(0, C.currentTime, .15); setTimeout(() => s.forEach(o => { try { o.stop(); } catch { } }), 700); };
  return { stop, set(v, d) {
    const g = snd.on && snd.graph?.(); if (!g?.C) return; if (!n) { const { C, out } = g, G = C.createGain(), F = C.createBiquadFilter(), a = C.createOscillator(), b = C.createOscillator(), L = C.createOscillator(), Lg = C.createGain(); F.type = 'lowpass'; F.frequency.value = 220; a.type = 'sawtooth'; b.type = 'square'; a.frequency.value = 42; b.frequency.value = 21.3; L.frequency.value = 11; Lg.gain.value = 5; L.connect(Lg).connect(a.frequency); a.connect(F); b.connect(F); F.connect(G).connect(out); G.gain.value = 0; [a, b, L].forEach(o => o.start()); n = { C, G, F, a, b, s: [a, b, L] }; }
    const t = n.C.currentTime, f = 36 + v * 4.2; n.a.frequency.setTargetAtTime(f, t, .12); n.b.frequency.setTargetAtTime(f * .507, t, .12); n.F.frequency.setTargetAtTime(150 + v * 26, t, .1); n.G.gain.setTargetAtTime(Math.min(.20, 1.5 / (6 + d * d * .10)) * (.55 + v * .05), t, .1); } };
}
