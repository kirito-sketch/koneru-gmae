// What Level 2 is about, standing in the village from the start: the rope and pulley, the three cuts inside the well, the stone fork, and the old feeder in the dust.
import * as THREE from 'three';
import { M, Build, rnd } from '../../kit.js';
import { FORK, TRAY, SLOT, ARMS, MARKER, BOARD, WELL, LEDGE, walk } from './plan.js';
import { cutsTexture, stoneTexture } from './mark.js';

const OLD = [0x9b9084, 0x8d8377, 0xa79b8c, 0x857c72], NEW = [0xe2dbd0, 0xd3ccc2, 0xc4bdb4];
export const WHEEL = [WELL[0], 2.685, WELL[1]], GROOVE = .14, PIPE = .17;                                    // middle of the pulley and how far out the rope lies on it. PIPE: half width of a small channel's bed
export function buildFork({ A, kit, mat, add, world, rock, hue }) {
  const st = kit.of('stone'), wd = kit.of('log'), [X, Z] = FORK, pick = l => l[Math.floor(rnd(0, l.length))];
  // ---------- the tray: a round floor, a ring of stones with three ways out, and slotted posts where a board can stand ----------
  { const g = new THREE.CylinderGeometry(TRAY + .10, TRAY + .16, .20, 18); g.translate(0, .06, 0); st.add(g, [X, 0, Z], undefined, undefined, 0xb9aea0); } const way = Object.values(SLOT).map(([x, z]) => Math.atan2(z, x)), gap = a => Math.min(...way.map(w => Math.abs(Math.atan2(Math.sin(a - w), Math.cos(a - w)))));
  for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; if (gap(a) < .38) continue; rock(st, X + Math.cos(a) * TRAY, .06, Z + Math.sin(a) * TRAY, .17, .30, .19, -a, pick(NEW)); }
  for (const k of ['field', 'lane']) { const [x, z] = SLOT[k], a = Math.atan2(z, x); for (const s of [-1, 1]) { const px = X + x * TRAY - z * s * .215, pz = Z + z * TRAY + x * s * .215; st.box(px, 0, pz, .20, .46, .12, hue(0xcfc6b8), [0, -a, 0], .02); st.box(px, .46, pz, .22, .04, .14, hue(0xbab0a2), [0, -a, 0], .015); } }
  { const [x, z] = [2.62, -2.02]; st.box(x, -.05, z, .95, .35, .46, hue(0xe2d8ca), [0, .32, 0], .05); world.deck(x, z, .95, .5, .32, .3); } // a step down from the platform on this side
  // ---------- the two channels in use, and the feeder nobody uses, kept apart so the dust can come off it ----------
  const old = new Build(), arm = (b, line, cols, far) => { for (const s of [-1, 1]) for (const [x, z, a] of walk(line, far ? .42 : .34)) rock(b, x + Math.cos(a) * s * .265 + rnd(-.012, .012), -.06, z - Math.sin(a) * s * .265, .17, .20 + rnd(-.02, .015), far ? .40 : .32, a, pick(cols)); };
  arm(st, ARMS.field.slice(0, 3), NEW); arm(st, ARMS.lane, NEW); arm(old, ARMS.feeder, OLD, true);
  const floor = (line, y0 = .13) => { const P = [], K = [], I = [], w = walk(line, .3); w.forEach(([x, z, a], i) => { for (const s of [-1, 1]) { P.push(x + Math.cos(a) * s * .24, Math.max(.022, y0 - i * .035), z - Math.sin(a) * s * .24); K.push(0, 0, .9); } if (i) { const e = i * 2; I.push(e - 2, e, e - 1, e - 1, e, e + 1); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
  const beds = [floor(ARMS.field), floor(ARMS.lane)]; A.beds = beds.map(g => { const m = add(new THREE.Mesh(g, mat.earth)); m.receiveShadow = true; return m; }); { const m = new THREE.Mesh(floor(ARMS.feeder), mat.earth); m.receiveShadow = true; A.feeder = add(old.mesh(mat.rubble)); A.feeder.add(m); A.feeder.name = 'feeder'; A.feederDown = -.115; A.feeder.position.y = A.feederDown; }
  // ---------- the marker stone at the far end, leaning a little, with the same three cuts under the weeds, and below them the channel dividing ----------
  { const [x, z] = MARKER; rock(st, x, -.1, z, .26, .98, .74, .28, 0x9b9084); rock(st, x + .06, -.05, z - .52, .30, .30, .30, .5, 0x8d8377); world.block(x, z, .34, .8, .28, -1, 1.2); }
  A.cutsMap = cutsTexture(); const sign = (x, y, z, ry, w, o, map = A.cutsMap) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 1.5), new THREE.MeshLambertMaterial({ map, transparent: true, opacity: o, polygonOffset: true, polygonOffsetFactor: -3, depthWrite: false })); m.position.set(x, y, z); m.rotation.y = ry; return add(m); };
  st.box(WELL[0] + .755, .98, WELL[1], .10, .42, .66, 0xe6dccd, [0, 0, 0], .02); A.cuts = sign(WELL[0] + .702, 1.19, WELL[1], -Math.PI / 2, .56, .62); A.mark = sign(MARKER[0] - .175, .56, MARKER[1] - .03, -Math.PI / 2 + .28, .80, .95, stoneTexture());
  { const b = new Build(); b.add(new THREE.TorusGeometry(.158, .007, 5, 14, Math.PI), [0, .27, 0], undefined, undefined, 0x4c443c); A.bucket.add(b.mesh(M.plain, false)); } // the bucket's handle
  // ---------- boards, the pulley and Suri's rope ----------
  const plank = (w, h, grip) => { const b = new Build(); for (let i = 0; i < 2; i++) b.box((i - .5) * w * .5, 0, 0, w * .49, h, .035, i ? 0x9a7350 : 0xa98260, [0, 0, 0], .006); for (const y of [.18, .72]) b.box(0, h * y, .024, w * .96, .035, .016, 0x7a5a3c, [0, 0, 0], .004); if (grip) { b.box(0, h, 0, .05, .17, .04, 0x7a5a3c, [0, 0, 0], .01); b.box(0, h + .15, 0, .22, .045, .05, 0x8a6846, [0, 0, 0], .012); } const m = b.mesh(mat.log); m.castShadow = m.receiveShadow = true; return add(m); }, stand = (m, k, y) => { const [x, z] = SLOT[k]; m.position.set(X + x * TRAY, y, Z + z * TRAY); m.rotation.set(0, Math.atan2(x, z), 0); };
  A.gate = plank(.33, .34, true); A.board = plank(.33, .40, false); A.gateAt = up => stand(A.gate, 'lane', .10 + up * .27); A.gateAt(0); A.boardAt = v => { if (v) stand(A.board, 'field', .10); else { A.board.position.set(BOARD[0], .02, BOARD[1]); A.board.rotation.set(-.30, -.36, 0, 'YXZ'); } }; A.boardAt(false);
  { const b = new Build(), [x, y, z] = WHEEL; b.tube([[x, y, z - GROOVE], [x + .04, 2.2, z - .42], [x + .12, 1.80, z - .86], [x + .16, 1.66, z - 1.02], [x + .20, 1.2, z - 1.12]], .013, 0xb79c6c, 12, 5, 1); b.tube([[x, y, z + GROOVE], [x, 2.2, z + .10], [x, A.bucketY + .43, z + .02]], .013, 0xb79c6c, 6, 5, 1); b.add(new THREE.TorusGeometry(GROOVE, .013, 5, 12, Math.PI), [x, y, z], [0, Math.PI / 2, 0], undefined, 0xb79c6c); A.rope = add(b.mesh(M.plain)); }
  for (const q of [-1, 1]) world.cover(WELL[0] + q * .87 * Math.cos(.12), WELL[1] - q * .87 * Math.sin(.12), .24, .24, 0, 0, 2.9); world.cover(WELL[0], WELL[1], 1.9, 1.9, .4, 0, 1.62); // the camera keeps clear of the posts and the wall
  // the stone ring by the last door
  { const g = new THREE.TorusGeometry(.215, .045, 8, 24).rotateX(Math.PI / 2); st.add(g, [LEDGE[0], .03, LEDGE[1]], undefined, undefined, 0x8c8c8c); }
}
