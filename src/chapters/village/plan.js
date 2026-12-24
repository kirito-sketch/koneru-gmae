// Velaneri, measured in metres. x runs right, z runs towards the arrival marker, north is -z.
// The numbers come from the perspective of docs/koneru/new/home.png: Vinay is 1.8 m tall there, which fixes the eye height, the distances and everything else.
export const MARK = { at: [0, 1.92, 14.2], look: [0, 1.67, 7], fov: 35 };            // the arrival view. Level 15 must use the same one
export const ROAD = [[-44, -84], [-34, -66], [-25.5, -47], [-18.4, -32], [-12.4, -20], [-8.1, -10], [-5.4, -4], [-3.6, 2], [-2.5, 7], [-2.5, 13], [-3.8, 22], [-7.4, 34], [-13, 48], [-20, 62]], WIDE = 4.7;
export const RILL = [[-39, -84], [-29.5, -66], [-21, -47], [-13.6, -31], [-8.0, -19], [-4.45, -10], [-2.5, -5], [-1.25, -1], [-.6, 2.8], [.05, 5.6], [.95, 8.5], [1.95, 12.5], [3.1, 18], [5.0, 24.5], [8.2, 30.6], [12.4, 35], [17.4, 37.4]];
export const BED = .42, CURB = .78, CURB_H = .26, BED_Y = -.18;                       // half widths of the dry bed and of bed plus kerb
export const SLABS = [[-2.6, -5.3, 1.7], [-.62, 2.7, 1.5], [1.5, 10.7, 1.5], [4.1, 21.6, 1.4], [15.0, 36.5, 1.6]];     // x, z, length along the rill
export const LANE = [[2.5, 3.9], [2.85, 6.4], [3.1, 9.4], [4.2, 12.8], [5.4, 18.4], [7.2, 23.8], [10.0, 28.6], [13.4, 32.1], [16.0, 33.2]];
export const WELL = [3.95, .55], NEEM = [6.5, -2.9];
// w along the front, d deep, h to the eaves. ry turns the front (local +z). base: height of the plinth
export const HOUSES = [
  { id: 'raghava', x: 7.75, z: 6.0, ry: -Math.PI / 2, w: 7.2, d: 5.0, h: 2.6, base: .9, door: -1.8, win: [[-2.98, .42], 1.3], steps: 3, near: 1 },
  { id: 'stall', x: 2.5, z: -9.9, ry: -.36, w: 5.0, d: 4.4, h: 2.7, base: .3, door: null, win: [], near: 1 },
  { id: 'behind', x: 9.6, z: -11.2, ry: -.30, w: 7.6, d: 4.8, h: 2.9, base: .3, door: 1.4, win: [-1.6], near: 1 },
  { id: 'basket', x: -2.0, z: -18.2, ry: -.44, w: 6.4, d: 4.8, h: 2.7, base: .3, door: 1.5, win: [-1.5], near: 1 },
  { id: 'fourth', x: -7.6, z: -28.6, ry: -.46, w: 6.2, d: 4.6, h: 2.6, base: .3, door: .9, win: [-1.6] },
  { id: 'fifth', x: -14.0, z: -40.4, ry: -.48, w: 6.6, d: 4.6, h: 2.6, base: .3, door: -.8, win: [1.6] },
  { id: 'far', x: -22.4, z: -57, ry: -.46, w: 6.4, d: 4.6, h: 2.6, base: .3, door: .6, win: [] },
  { id: 'lane1', x: 10.7, z: 17.4, ry: -1.32, w: 6.6, d: 4.6, h: 2.6, base: .3, door: 1.0, win: [-1.5], near: 1 },
  { id: 'lane2', x: 1.6, z: 29.6, ry: 2.1, w: 6.0, d: 4.4, h: 2.6, base: .3, door: -.8, win: [1.5], near: 1 },
  { id: 'last', x: 20.4, z: 32.6, ry: -.62, w: 6.0, d: 4.4, h: 2.5, base: .3, door: .9, win: [-1.5], near: 1 },
];
export const POLES = [[-4.75, -9.4], [-13.4, -30.5], [-22.6, -50], [-.9, 16.6], [-5.6, 36]];
export const PALMS = [[-15.2, -17.5, 10.6, .3], [-13.6, -18.8, 9.2, 1.3], [-22, -26, 8, 2], [-19, -34, 7, 4], [-27, -40, 8.4, 5], [-31, -30, 7.6, 3], [-14, 25, 9, 2.4], [-19, 12, 9.8, .8], [12.5, -26, 10, 1.6], [4, -34, 8.6, 3.3], [25, 26, 9.2, 2.1], [28, 8, 10, 4.1]];
// where he may walk: inside this outline
export const EDGE = [[-13.2, -26], [-7.6, -13], [-6.6, -6], [-5.9, 1], [-5.1, 8], [-5.2, 14], [-6.6, 22.5], [-10.6, 34], [-6.4, 36], [-1.6, 26.4], [1.0, 21.2], [2.2, 24], [4.6, 29], [9, 34.6], [14, 38.6], [19.5, 39.6], [24, 36.2], [25.5, 30], [16.5, 27], [14.6, 21], [14.5, 12], [13.6, 2], [12.8, -6], [5, -13.4], [-1.6, -13.4], [-6.6, -26]];
export const LEDGE = [17.0, 33.95];                                                 // the ring by the last door where the pot is set down. Level 15 needs this exact place
export const START = [-2.35, 0, 7.05], FACE = Math.PI + .02, IN = [200, 0, 0];           // IN: the inside of Raghava's house stands far off to the side

// The stone fork by the well, where water used to be shared out. Three small channels meet in a round tray:
//   field: towards the fields, broken off in the weeds. lane: to the channel that serves the houses. feeder: older and better cut, uphill, half buried until Level 2
export const FORK = [1.75, -2.95], TRAY = .50, SLOT = { field: [-.85, -.53], lane: [-.77, .64], feeder: [.93, -.37] };
export const ARMS = { field: [[1.32, -3.22], [.70, -3.60], [.0, -4.02], [-.55, -4.40]], lane: [[1.36, -2.63], [.62, -2.10], [-.16, -1.52], [-.98, -1.0]], feeder: [[2.22, -3.13], [3.0, -3.46], [3.9, -4.15], [5.0, -5.35], [6.7, -6.5], [9.0, -6.9], [11.0, -6.45]] };
export const MARKER = [11.45, -6.3], BOARD = [2.62, -3.42];                         // the marker stone where the feeder leaves the village, and the spare board
export const dug = { feeder: false };                                             // whether the old feeder stands clear of the dust

const seg = (p, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz))); return [Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t), t]; };
export const off = (line, x, z) => { let m = 1e9; for (let i = 1; i < line.length; i++) { const a = line[i - 1], b = line[i]; if (m < 1e8 && Math.abs(z - (a[1] + b[1]) / 2) - Math.abs(b[1] - a[1]) / 2 > m) continue; m = Math.min(m, seg([x, z], a, b)[0]); } return m; };
// a smooth line through the points, one place every `step` metres: [x, z, direction]
export function walk(line, step) { const out = [], P = i => line[Math.max(0, Math.min(line.length - 1, i))]; let left = 0; for (let i = 0; i < line.length - 1; i++) { const [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)], at = t => [0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)); let q = at(0); for (let j = 1; j <= 24; j++) { const p = at(j / 24), L = Math.hypot(p[0] - q[0], p[1] - q[1]); while (left <= L) { const k = left / L; out.push([q[0] + (p[0] - q[0]) * k, q[1] + (p[1] - q[1]) * k, Math.atan2(p[0] - q[0], p[1] - q[1])]); left += step; } left -= L; q = p; } } return out; }
export const RILL_LINE = walk(RILL, .5).map(p => [p[0], p[1]]);
const inside = (x, z) => { let c = false; for (let i = 0, j = EDGE.length - 1; i < EDGE.length; j = i++) { const [a, b] = EDGE[i], [d, e] = EDGE[j]; if ((b > z) !== (e > z) && x < (d - a) * (z - b) / (e - b) + a) c = !c; } return c; };
export const outside = (x, z) => x < 100 && !inside(x, z);
// the ground: level, with the kerbs and the dry bed of the rill
const CH = .17, KB = .36, small = Object.entries(ARMS).map(([k, l]) => ({ k, l, x0: Math.min(...l.map(p => p[0])) - KB, x1: Math.max(...l.map(p => p[0])) + KB, z0: Math.min(...l.map(p => p[1])) - KB, z1: Math.max(...l.map(p => p[1])) + KB }));
function little(x, z) { for (const a of small) if (x > a.x0 && x < a.x1 && z > a.z0 && z < a.z1 && (a.k !== 'feeder' || dug.feeder)) { const d = off(a.l, x, z); if (d < CH) return .03; if (d < KB) return .13; } return 0; }
export function terrain(x, z) { if (x > 100) return 0; if (z > 38.2 || z < -70) return 0; const d = off(RILL_LINE, x, z); if (d > CURB) return z < -.6 && z > -7.4 ? little(x, z) : 0; for (const [a, b, l] of SLABS) if (Math.hypot(x - a, z - b) < l / 2 + .12) return CURB_H; return d < BED ? BED_Y : CURB_H; }
