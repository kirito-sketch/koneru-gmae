// A jointed leather puppet. Every bone turns about its own pin and carries everything pinned to it.
const D = Math.PI / 180, clamp = (x, a, b) => Math.min(b, Math.max(a, x));

export function makePuppet(def, image, { scale = 1, flip = false, limits = {} } = {}) {
  const names = Object.keys(def.bones), B = {}; for (const n of names) B[n] = { name: n, ...def.bones[n], rot: 0, dx: 0, dy: 0, show: true, m: [1, 0, 0, 1, 0, 0], world: 0 };
  const order = [...names].sort((a, b) => B[a].z - B[b].z), chain = []; { const done = new Set(), add = n => { if (done.has(n)) return; if (B[n].parent) add(B[n].parent); done.add(n); chain.push(n); }; names.forEach(add); }
  const root = { x: 0, y: 0, rot: 0 }, fx = flip ? -1 : 1;
  const place = b => { const p = b.parent && B[b.parent], a = (b.rot + (p ? 0 : root.rot)) * D, k = b.size, cs = Math.cos(a) * k, sn = Math.sin(a) * k; b.world = b.rot + (p ? p.world : root.rot);
    if (!p) { b.m = [scale * fx * cs, scale * sn, -scale * fx * sn, scale * cs, root.x, root.y]; return; } const m = p.m, x = b.at[0] + b.dx, y = b.at[1] + b.dy; b.m = [m[0] * cs + m[2] * sn, m[1] * cs + m[3] * sn, -m[0] * sn + m[2] * cs, -m[1] * sn + m[3] * cs, m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; };
  const P = {
    def, bones: B, root, scale, flip, order, limits,
    pose(o) { for (const k in o) if (B[k]) { const L = limits[k]; B[k].rot = L ? clamp(o[k], L[0], L[1]) : o[k]; } return P; },
    solve() { for (const n of chain) place(B[n]); return P; },
    // where a point of a bone (measured from its pin, in the painting's pixels) is on the stage
    point(n, x = 0, y = 0) { const m = B[n].m; return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; },
    // turn two bones so that a point of the second reaches a place on the stage. bend: which way the joint folds. w: how much of it to take
    reach(upper, lower, tip, x, y, bend = 1, w = 1) {
      const u = B[upper], l = B[lower], p = B[u.parent], m = p.m, det = m[0] * m[3] - m[1] * m[2], ox = x - (m[0] * u.at[0] + m[2] * u.at[1] + m[4]), oy = y - (m[1] * u.at[0] + m[3] * u.at[1] + m[5]);
      const tx = (m[3] * ox - m[2] * oy) / det, ty = (m[0] * oy - m[1] * ox) / det, a = Math.hypot(l.at[0], l.at[1]) * u.size, b = Math.hypot(tip[0], tip[1]) * u.size * l.size, d = clamp(Math.hypot(tx, ty), Math.abs(a - b) + .5, (a + b) * .999), to = Math.atan2(ty, tx);
      const A = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)), first = to - bend * A, ex = tx / Math.hypot(tx, ty) * d - Math.cos(first) * a, ey = ty / Math.hypot(tx, ty) * d - Math.sin(first) * a, second = Math.atan2(ey, ex), near = (v, r) => { while (v - r > 180) v -= 360; while (v - r < -180) v += 360; return v; };
      const ru = near((first - Math.atan2(l.at[1], l.at[0])) / D, u.rot), rl = near((second - Math.atan2(tip[1], tip[0])) / D - ru, l.rot); u.rot += (ru - u.rot) * w; l.rot += (rl - l.rot) * w; place(u); place(l);
    },
    level(n, angle = 0) { const b = B[n]; b.rot = angle - B[b.parent].world; place(b); }, // keep a foot or a pot at its own angle whatever carries it
    draw(c, only) { for (const n of order) { const b = B[n]; if (!b.art || !b.show || (only && !only(n))) continue; const [u, v, w, h, px, py] = def.pieces[b.art], m = b.m; c.save(); c.transform(m[0], m[1], m[2], m[3], m[4], m[5]); c.drawImage(image, u, v, w, h, -px, -py, w, h); c.restore(); } },
    bounds() { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const n of order) { const b = B[n]; if (!b.art || !b.show) continue; const [, , w, h, px, py] = def.pieces[b.art]; for (const [x, y] of [[-px, -py], [w - px, -py], [-px, h - py], [w - px, h - py]]) { const [a, d] = P.point(n, x, y); x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, d); y1 = Math.max(y1, d); } } return [x0, y0, x1 - x0, y1 - y0]; },
  };
  return P;
}
