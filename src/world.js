// Where Vinay can stand, what stops him, and how he gets from here to there. Every chapter makes its own.
import { lerp } from './kit.js';

// a small heap: the nearest open cell is always on top
const push = (a, v) => { let i = a.push(v) - 1; while (i) { const p = (i - 1) >> 1; if (a[p][0] <= v[0]) break; a[i] = a[p]; i = p; } a[i] = v; };
const pop = a => { const top = a[0][1], v = a.pop(), n = a.length; if (n) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && a[c + 1][0] < a[c][0]) c++; if (a[c][0] >= v[0]) break; a[i] = a[c]; i = c; } a[i] = v; } return top; };

export function makeWorld({ grid, rooms = [], floors = [5, -10], levels = null, water = null, shade = { x: 0, y: 0, z: 0, w: 27, h: 24 }, terrain = null, outside = null } = {}) {
  const pads = [], walls = [], discs = [], blocks = [], covers = [];

  function groundAt(x, z, y) { let g = -99; if (terrain) { const t = terrain(x, z); if (t <= y + .45) g = t; } for (const b of pads) if (b.t <= y + .45 && b.t > g && x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1 && (!b.turn || turned(b.turn, x, z, 0))) g = b.t; return g; }
  // is a point inside a box that is turned about its own middle?
  const turned = (b, x, z, R) => { const dx = x - b.x, dz = z - b.z; return Math.abs(dx * b.c - dz * b.s) < b.w + R && Math.abs(dx * b.s + dz * b.c) < b.d + R; };
  function blocked(x, z, y, R = .3) {
    for (const b of walls) if (y + 1.4 > b.y0 && y + .2 < b.y1 && x > b.x0 - R && x < b.x1 + R && z > b.z0 - R && z < b.z1 + R) return true;
    for (const b of blocks) if (y + 1.4 > b.y0 && y + .2 < b.y1 && turned(b, x, z, R)) return true;
    // a raised floor is a wall until he is high enough to step on it, unless a lower stair is there to help
    for (const b of pads) if (b.turn && b.t > y + .45 && b.t < y + 1.7 && turned(b.turn, x, z, R * .5) && groundAt(x, z, y) < y + .1) return true;
    if (outside?.(x, z)) return true;
    for (const d of discs) if ((x - d.x) ** 2 + (z - d.z) ** 2 < (d.r + R) ** 2) return true;
    return groundAt(x, z, y) < y - .62;
  }

  // Decks are solid steps, while the court's plain floor pads can overlap on
  // different storeys. Keep route planning's step and cliff rules on the ground.
  const height = 1.65, radius = .3;
  const overlaps = (b, x, z) => b.c === undefined
    ? x > b.x0 - radius && x < b.x1 + radius && z > b.z0 - radius && z < b.z1 + radius
    : turned(b, x, z, radius);
  function ceilingAt(x, z, feet) {
    let limit = Infinity;
    for (const list of [walls, blocks]) for (const b of list) {
      if (b.y0 >= feet + height - .001 && b.y0 - height < limit && overlaps(b, x, z)) limit = b.y0 - height;
    }
    return limit;
  }
  function airBlocked(x, z, feet, fromX = x, fromZ = z) {
    if (outside?.(x, z)) return true;
    for (const list of [walls, blocks]) for (const b of list) {
      if (feet + height > b.y0 && feet < b.y1 && overlaps(b, x, z)) return true;
    }
    for (const d of discs) if ((x - d.x) ** 2 + (z - d.z) ** 2 < (d.r + radius) ** 2) return true;
    for (const b of pads) {
      // A jump starting mid-step can begin a few centimetres below its support.
      if (b.turn && b.t > feet && turned(b.turn, x, z, 0) && !turned(b.turn, fromX, fromZ, 0)) return true;
    }
    // No passage into unmodelled space or through the side of raised terrain.
    return groundAt(x, z, feet - .45 + 1e-6) < -90;
  }

  // the nearest open spot, for when he has come to stand too close to something: he stepped off a ledge, or somebody walked up to him
  function out(x, z, y) { for (let r = .05; r < .75; r += .05) for (let i = 0; i < 16; i++) { const a = i * .3927, q = x + Math.sin(a) * r, w = z + Math.cos(a) * r; if (!blocked(q, w, y, .32)) return [q, w]; } return null; }

  // the shortest walkable path on a grid, or as close as he can get, with needless corners removed
  // rooms: smaller grids for places that stand apart from the main one
  function route(from, tx, tz) {
    const free = blocked(from.x, from.z, from.y, .34) && out(from.x, from.z, from.y), pos = free ? { x: free[0], z: free[1], y: from.y } : from;
    const { cell: CELL, nx: NX, nz: NZ, ox: OX, oz: OZ } = rooms.find(r => pos.x > r.ox && pos.z > r.oz && pos.x < r.ox + r.nx * r.cell && pos.z < r.oz + r.nz * r.cell) || grid;
    const id = (x, z) => Math.round((x - OX) / CELL) + Math.round((z - OZ) / CELL) * NX, X = i => OX + (i % NX) * CELL, Z = i => OZ + Math.floor(i / NX) * CELL, h = i => Math.hypot(X(i) - tx, Z(i) - tz);
    // can he walk straight from a to b? Looked at in long strides first, then closely, because a stair can be narrower than a stride
    const walk = (a, b, stride) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / stride); let y = a[2]; for (let i = 1; i <= n; i++) { const x = lerp(a[0], b[0], i / n), z = lerp(a[1], b[1], i / n); if (blocked(x, z, y, .34)) return false; y = groundAt(x, z, y); } return true; }, clear = (a, b) => walk(a, b, .15) && walk(a, b, .04);
    const s = id(pos.x, pos.z), g = new Float32Array(NX * NZ).fill(1e9), prev = new Int32Array(NX * NZ).fill(-1), hy = new Float32Array(NX * NZ), open = [[0, s]], seen = new Uint8Array(NX * NZ);
    g[s] = 0; hy[s] = pos.y; let best = s, bh = h(s);
    while (open.length) {
      const c = pop(open); if (seen[c]) continue; seen[c] = 1;
      if (h(c) < bh) { bh = h(c); best = c; } if (bh < CELL * .8) break;
      const cx = c % NX, cz = Math.floor(c / NX);
      for (let dx = -1; dx < 2; dx++) for (let dz = -1; dz < 2; dz++) {
        if (!dx && !dz) continue; const nx = cx + dx, nz = cz + dz; if (nx < 0 || nz < 0 || nx >= NX || nz >= NZ) continue; const n = nx + nz * NX;
        if (seen[n] || blocked(X(n), Z(n), hy[c], .34) || (dx && dz && (blocked(X(c) + dx * CELL, Z(c), hy[c]) || blocked(X(c), Z(c) + dz * CELL, hy[c])))) continue;
        const q = g[c] + Math.hypot(dx, dz) * CELL, y = groundAt(X(n), Z(n), hy[c]); if (q < g[n]) { if (Math.abs(y - hy[c]) > .2 && !walk([X(c), Z(c), hy[c]], [X(n), Z(n)], .04)) continue; g[n] = q; prev[n] = c; hy[n] = y; push(open, [q + h(n), n]); }
      }
    }
    const p = []; for (let i = best; i !== s && i >= 0; i = prev[i]) p.unshift([X(i), Z(i), hy[i]]);
    const path = []; let a = [pos.x, pos.z, pos.y], i = 0; if (p.length && !clear(a, p[0]) && !blocked(X(s), Z(s), pos.y, .34)) { a = [X(s), Z(s), pos.y]; path.push(a); } // he stands off the grid, beside a corner: onto it first
    while (i < p.length) { let j = Math.min(i + 40, p.length - 1); while (j > i && !clear(a, p[j])) j--; path.push(p[j]); a = p[j]; i = j + 1; }
    if (free) path.unshift([pos.x, pos.z, pos.y]); return path;
  }

  // the floor under a ray from the camera, nearest first. levels: the heights there are; without them, every stair from floors[0] down to floors[1]
  const heights = levels || Array.from({ length: floors[0] - floors[1] + 1 }, (_, i) => (floors[0] - i) * .3);
  function floorUnder({ origin: o, direction: d }) {
    let best = null, bd = 1e9;
    for (const y of heights) { const k = (y - o.y) / d.y; if (k < 0) continue; const x = o.x + d.x * k, z = o.z + d.z * k; if (Math.abs(groundAt(x, z, y) - y) < .02 && k < bd) { bd = k; best = [x, z, y]; } }
    return best;
  }
  // open water, or its dry bed, under the same ray
  function waterUnder({ origin: o, direction: d }) { if (!water) return null; const k = (Math.max(water.level.y, water.bed) - o.y) / d.y, x = o.x + d.x * k, z = o.z + d.z * k; return k > 0 && water.open(x, z) ? [x, z, k] : null; }

  return {
    pads, walls, discs, blocks, covers, water, shade, groundAt, blocked, airBlocked, ceilingAt, out, route, floorUnder, waterUnder,
    pad(x0, x1, z0, z1, t) { pads.push({ x0, x1, z0, z1, t }); },
    wall(x0, x1, z0, z1, y0 = -9, y1 = 9) { const w = { x0, x1, z0, z1, y0, y1 }; walls.push(w); return w; },
    // a wall, or a floor, turned by `ry` about its middle. w and d are full sizes
    block(x, z, w, d, ry, y0 = -9, y1 = 9) { const b = { x, z, w: w / 2, d: d / 2, c: Math.cos(ry), s: Math.sin(ry), y0, y1 }; blocks.push(b); return b; },
    deck(x, z, w, d, ry, t) { const b = { x, z, w: w / 2, d: d / 2, c: Math.cos(ry), s: Math.sin(ry) }, e = Math.abs(b.c), f = Math.abs(b.s), X = b.w * e + b.d * f, Z = b.w * f + b.d * e; pads.push({ x0: x - X, x1: x + X, z0: z - Z, z1: z + Z, t, turn: b }); },
    disc(x, z, r) { const d = { x, z, r }; discs.push(d); return d; },
    // something overhead that nobody walks into but the camera must stay out of: a palm roof, the crown of a tree
    cover(x, z, w, d, ry, y0, y1) { const b = { x, z, w: w / 2, d: d / 2, c: Math.cos(ry), s: Math.sin(ry), y0, y1 }; covers.push(b); return b; },
    // is this point in the air inside a wall? The camera asks, so it can move in front of it
    solid(x, y, z) { for (const b of blocks) if (y > b.y0 && y < b.y1 && turned(b, x, z, .22)) return true; for (const b of covers) if (y > b.y0 && y < b.y1 && turned(b, x, z, .1)) return true; return false; },
  };
}
