// Authored motion. A track is a list of [second, value] keys. Between keys the value eases: it slows into every turning
// point and flows through the rest, so a pose settles without being told to and nothing overshoots by accident.
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };

export function track(keys) {
  const n = keys.length, T = keys.map(k => k[0]), V = keys.map(k => k[1]), M = new Array(n).fill(0), d = i => (V[i + 1] - V[i]) / (T[i + 1] - T[i]);
  for (let i = 1; i < n - 1; i++) { const a = d(i - 1), b = d(i); if (a * b > 0) { const h0 = T[i] - T[i - 1], h1 = T[i + 1] - T[i], w0 = 2 * h1 + h0, w1 = h1 + 2 * h0; M[i] = (w0 + w1) / (w0 / a + w1 / b); } } // monotone cubic
  return t => { if (t <= T[0]) return V[0]; if (t >= T[n - 1]) return V[n - 1]; let i = 0; while (t > T[i + 1]) i++; const h = T[i + 1] - T[i], x = (t - T[i]) / h, x2 = x * x, x3 = x2 * x; return (2 * x3 - 3 * x2 + 1) * V[i] + (x3 - 2 * x2 + x) * h * M[i] + (3 * x2 - 2 * x3) * V[i + 1] + (x3 - x2) * h * M[i + 1]; };
}
// { bone: keys } -> function of time giving { bone: degrees }
export function performance(tracks) { const f = Object.entries(tracks).map(([k, v]) => [k, typeof v === 'function' ? v : track(v)]); return t => { const o = {}; for (const [k, g] of f) o[k] = g(t); return o; }; }

// Footsteps: each step lifts one foot from where it stands and puts it down again. Everything else stays planted.
// steps: [start, end, 'near' | 'far', x, height it lands on]. Returns feet, the middle between them, and how far apart they are.
export function footfalls(start, steps) {
  const at = (foot, t) => { let p = start[foot], h = start[foot + 'Y'] || 0; for (const [a, b, f, x, y = 0] of steps) { if (f !== foot || t <= a) continue; if (t >= b) { p = x; h = y; continue; } const u = (t - a) / (b - a), e = u * u * (3 - 2 * u); return { x: mix(p, x, e), y: mix(h, y, smooth(.15, .85, u)), lift: Math.sin(Math.PI * Math.pow(u, .85)), u }; } return { x: p, y: h, lift: 0, u: 0 }; };
  return t => { const near = at('near', t), far = at('far', t); return { near, far, x: (near.x + far.x) / 2, y: Math.min(near.y, far.y), gap: Math.abs(near.x - far.x) }; };
}
// Loose things (hair, shawl) answer to how the body speeds up and slows down, a moment late, and then settle.
// It is worked out from the motion itself, so any moment can be shown without playing up to it.
export function sway(x, { stiff = 7, damp = 2.6, amount = .06, span = 1.6, n = 32 } = {}) {
  const h = span / n, v = t => (x(t + .02) - x(t - .02)) / .04; return t => { let s = 0; for (let i = 1; i < n; i++) { const q = i * h; s += (v(t - q + h / 2) - v(t - q - h / 2)) * Math.exp(-damp * q) * Math.sin(stiff * q) / stiff; } return -s * amount * stiff; };
}
// the same story moment in another recording: straight lines between the cues both share
export function warp(from, to) { return t => { let i = 0; while (i < from.length - 2 && t > from[i + 1]) i++; return to[i] + (t - from[i]) * (to[i + 1] - to[i]) / (from[i + 1] - from[i]); }; }
