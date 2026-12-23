// Where Vinay can stand, what stops him, and how he gets from here to there. Every chapter makes its own.
import { lerp } from './kit.js';

export function makeWorld({ grid, floors = [5, -10], water = null, shade = { x: 0, y: 0, z: 0, w: 27, h: 24 } } = {}) {
  const pads = [], walls = [], discs = [];
  const { cell: CELL, nx: NX, nz: NZ, ox: OX, oz: OZ } = grid;

  function groundAt(x, z, y) { let g = -99; for (const b of pads) if (b.t <= y + .45 && b.t > g && x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1) g = b.t; return g; }
  function blocked(x, z, y, R = .3) {
    for (const b of walls) if (y + 1.4 > b.y0 && y + .2 < b.y1 && x > b.x0 - R && x < b.x1 + R && z > b.z0 - R && z < b.z1 + R) return true;
    for (const d of discs) if ((x - d.x) ** 2 + (z - d.z) ** 2 < (d.r + R) ** 2) return true;
    return groundAt(x, z, y) < y - .62;
  }

  // the shortest walkable path on a grid, or as close as he can get, with needless corners removed
  function route(pos, tx, tz) {
    const id = (x, z) => Math.round((x - OX) / CELL) + Math.round((z - OZ) / CELL) * NX, X = i => OX + (i % NX) * CELL, Z = i => OZ + Math.floor(i / NX) * CELL, h = i => Math.hypot(X(i) - tx, Z(i) - tz);
    const s = id(pos.x, pos.z), g = new Float32Array(NX * NZ).fill(1e9), prev = new Int32Array(NX * NZ).fill(-1), hy = new Float32Array(NX * NZ), open = [[0, s]], seen = new Uint8Array(NX * NZ);
    g[s] = 0; hy[s] = pos.y; let best = s, bh = h(s);
    while (open.length) {
      let m = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[m][0]) m = i;
      const [, c] = open[m]; open[m] = open[open.length - 1]; open.pop(); if (seen[c]) continue; seen[c] = 1;
      if (h(c) < bh) { bh = h(c); best = c; } if (bh < CELL * .8) break;
      const cx = c % NX, cz = Math.floor(c / NX);
      for (let dx = -1; dx < 2; dx++) for (let dz = -1; dz < 2; dz++) {
        if (!dx && !dz) continue; const nx = cx + dx, nz = cz + dz; if (nx < 0 || nz < 0 || nx >= NX || nz >= NZ) continue; const n = nx + nz * NX;
        if (seen[n] || blocked(X(n), Z(n), hy[c], .34) || (dx && dz && (blocked(X(c) + dx * CELL, Z(c), hy[c]) || blocked(X(c), Z(c) + dz * CELL, hy[c])))) continue;
        const q = g[c] + Math.hypot(dx, dz) * CELL; if (q < g[n]) { g[n] = q; prev[n] = c; hy[n] = groundAt(X(n), Z(n), hy[c]); open.push([q + h(n), n]); }
      }
    }
    const p = []; for (let i = best; i !== s && i >= 0; i = prev[i]) p.unshift([X(i), Z(i), hy[i]]);
    const clear = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .15); let y = a[2]; for (let i = 1; i <= n; i++) { const x = lerp(a[0], b[0], i / n), z = lerp(a[1], b[1], i / n); if (blocked(x, z, y, .34)) return false; y = groundAt(x, z, y); } return true; };
    const path = []; let a = [pos.x, pos.z, pos.y], i = 0;
    while (i < p.length) { let j = Math.min(i + 40, p.length - 1); while (j > i && !clear(a, p[j])) j--; path.push(p[j]); a = p[j]; i = j + 1; }
    return path;
  }

  // the floor under a ray from the camera, nearest first
  function floorUnder({ origin: o, direction: d }) {
    let best = null, bd = 1e9;
    for (let i = floors[0]; i >= floors[1]; i--) { const y = i * .3, k = (y - o.y) / d.y; if (k < 0) continue; const x = o.x + d.x * k, z = o.z + d.z * k; if (Math.abs(groundAt(x, z, y) - y) < .02 && k < bd) { bd = k; best = [x, z, y]; } }
    return best;
  }
  // open water, or its dry bed, under the same ray
  function waterUnder({ origin: o, direction: d }) { if (!water) return null; const k = (Math.max(water.level.y, water.bed) - o.y) / d.y, x = o.x + d.x * k, z = o.z + d.z * k; return k > 0 && water.open(x, z) ? [x, z, k] : null; }

  return {
    pads, walls, discs, water, shade, groundAt, blocked, route, floorUnder, waterUnder,
    pad(x0, x1, z0, z1, t) { pads.push({ x0, x1, z0, z1, t }); },
    wall(x0, x1, z0, z1, y0 = -9, y1 = 9) { const w = { x0, x1, z0, z1, y0, y1 }; walls.push(w); return w; },
    disc(x, z, r) { discs.push({ x, z, r }); },
  };
}
