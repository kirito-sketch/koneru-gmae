// Scenes 1 and 2, played as one continuous act: she arrives, and a boy climbs down from a throne to give her his word.
// Times are seconds in the English recording. The Telugu recording is mapped onto them through the shared cues.
import DEF from './puppets.js';
import { makePuppet } from './rig.js';
import { performance, track, footfalls, sway, smooth, clamp, mix } from './timeline.js';
import * as prop from './props.js';

export const CUES = { en: [0, .85, 4.35, 11.34, 13.35, 13.9, 17.23, 19.66, 21.38, 22.33], te: [0, .85, 3.53, 11.22, 13.35, 13.9, 16.99, 19.97, 21.38, 22.33] };
export const SPLIT = 13.35, END = 22.33;
const SEAT = 230, SIT = [SEAT + 45, -345], HANG = -47;     // front of the throne; where his waist rests; what makes his painted upper arm hang straight

// ---------- Nerali ----------
const her = { near: -985, far: -925 }, HERSTEPS = [
  [4.45, 5.15, 'near', -850], [5.05, 5.75, 'far', -760], [5.65, 6.35, 'near', -672], [6.25, 6.95, 'far', -584], [6.85, 7.55, 'near', -498], [7.45, 8.2, 'far', -418], [8.1, 8.95, 'near', -372], [8.85, 9.6, 'far', -318],
  [13.75, 14.35, 'near', -335], [14.2, 14.85, 'far', -278]];
const HER = performance({
  //              walks in ........................ stops ........ still, listening        speaks, hand open     steps, one below the other          "and I will stay"          reaches down to him
  torso: [[4.4, 3], [7.5, 3], [9.3, 1.5], [9.75, 3.2], [10.4, 0], [13.6, 0], [14.0, -1.2], [14.8, 3], [16.9, 2.6], [17.5, -.6], [18.6, .4], [19.8, 3], [21.0, 8.5], [22.4, 8.8]],
  head: [[4.4, -2], [8.6, -2], [9.7, 3], [10.8, 1], [13.6, 1], [14.7, 5], [16.0, 9], [17.1, 4], [18.4, 5], [19.4, 9], [21.1, 13], [22.4, 13]],
  armUpper: [[4.4, -16], [9.4, -18], [10.3, -14], [13.7, -14], [14.02, -8], [14.75, -72], [15.05, -76], [15.35, -66], [15.65, -66], [15.92, -55], [16.2, -55], [16.5, -44], [17.0, -42], [17.6, -30], [18.7, -32], [19.4, -34], [21.1, -44], [22.4, -44]],
  armLower: [[4.4, -10], [9.4, -14], [10.4, -10], [13.8, -10], [14.8, -58], [15.1, -66], [15.38, -60], [15.68, -62], [15.95, -58], [16.25, -61], [16.6, -58], [17.05, -60], [17.7, -104], [18.6, -106], [19.5, -84], [21.1, -40], [22.4, -40]],
  farUpper: [[4.4, 0], [14.0, 0], [14.8, 3], [17.0, 2], [21.2, 6], [22.4, 6]], farLower: [[4.4, 0], [14.0, 0], [14.8, -3], [21.2, -5], [22.4, -5]],
}), HERBLINK = [6.7, 10.9, 13.55, 17.15, 20.35];

// ---------- the boy ----------
const him = { near: SEAT - 88, far: SEAT - 112, nearY: -54, farY: -54 }, HISSTEPS = [ // first the footstool, then the floor, then to her
  [18.72, 19.12, 'near', SEAT - 176, 0], [19.02, 19.42, 'far', SEAT - 206, 0], [19.4, 19.82, 'near', SEAT - 238, 0], [19.72, 20.14, 'far', SEAT - 268, 0], [20.04, 20.5, 'near', SEAT - 278, 0], [20.4, 20.85, 'far', SEAT - 296, 0]];
const HIS = performance({
  //         looks at his feet ... hears her ... leans to see ............ sits up ............ follows her hand down the steps .... slides off ...... lands ....... walks ............ gives his hand
  torso: [[0, 6], [2.2, 7.5], [4.9, 6], [5.6, 1], [6.6, 2.5], [9.5, 6], [11.0, 5], [13.3, 4], [14.8, 4], [15.8, 9], [16.9, 9.5], [17.35, 5], [17.8, 14], [18.28, 13], [18.52, 19], [18.8, 6], [19.6, 3], [20.6, 2], [20.85, -1.5], [21.35, 3.5], [22.4, 3]],
  head: [[0, 30], [1.6, 35], [2.5, 20], [3.4, 31], [4.75, 34], [5.45, -7], [6.4, -9], [8.8, -8], [9.8, -10], [11.6, -12], [13.3, -11], [14.7, -13], [15.3, -8], [16.4, 5], [17.0, 7], [17.35, -12], [18.0, 10], [18.6, 14], [19.0, -6], [20.5, -13], [21.4, -16], [22.4, -16]],
  armUpper: [[0, HANG - 14], [4.9, HANG - 14], [5.6, HANG - 18], [9.8, HANG - 13], [17.2, HANG - 13], [17.75, HANG + 12], [18.3, HANG + 24], [18.6, HANG - 16], [19.4, HANG + 4], [20.4, HANG + 2], [20.7, HANG + 8], [21.25, HANG - 62], [22.4, HANG - 62]],
  armLower: [[0, 18], [5.6, 14], [9.8, 20], [17.2, 20], [17.8, 34], [18.3, 24], [18.65, 2], [19.4, 14], [20.6, 12], [21.25, 4], [22.4, 4]],
  armUpperFar: [[0, HANG - 26], [5.6, HANG - 30], [9.8, HANG - 26], [17.2, HANG - 26], [17.8, HANG - 6], [18.3, HANG + 6], [18.62, HANG - 34], [19.5, HANG - 8], [22.4, HANG - 4]],
  armLowerFar: [[0, 22], [17.2, 22], [17.8, 34], [18.6, 6], [19.5, 12], [22.4, 16]],
  wrap: [[17.6, -30], [18.5, -12], [18.9, 0]],
  // while he sits: feet swing gently, slow when he notices her, and stop
  thighNear: [[17.7, -80], [18.3, -40]], thighFar: [[17.7, -74], [18.3, -44]],
}), HISBLINK = [1.9, 4.2, 6.1, 9.2, 12.4, 15.0, 17.1, 19.2, 21.6];
const swing = t => (1 - smooth(4.9, 7.0, t)) * (.35 + .65 * smooth(.2, 1.2, t)), PEND = 3.05; // a real pendulum's pace, not a wobble
const seatLeg = (t, k) => { const a = Math.sin(t * PEND + (k ? 1.9 : 0)) * 15 * swing(t); return [(k ? 76 : 84) - (k ? 3 : 0) + a, (k ? 6 : 2) - a * .45 + Math.cos(t * PEND + (k ? 1.9 : 0)) * 5 * swing(t)]; };
const waistX = track([[0, SIT[0]], [17.55, SIT[0]], [17.8, SIT[0] + 5], [18.42, SEAT - 82], [18.75, SEAT - 98]]), waistY = track([[0, SIT[1]], [17.55, SIT[1]], [17.82, SIT[1] - 5], [18.4, -272], [18.56, -249], [18.82, -266]]);

// ---------- camera: what the middle of the picture is, and how many stage units tall it is ----------
const VIEW = { x: track([[0, 95], [4.2, 85], [9.6, -10], [13.3, -25], [17.3, -30], [18.8, -20], [21.2, -92], [22.4, -98]]), h: track([[0, 960], [4.3, 930], [10.8, 890], [13.3, 836], [16.8, 812], [18.7, 812], [21.2, 776], [22.4, 768]]) };
const TALL = { x: track([[0, 280], [4.4, 275], [6.6, 120], [9.8, -70], [13.4, -90], [15.6, -110], [17.6, 60], [19.4, 20], [21.2, -130], [22.4, -135]]), w: track([[0, 720], [5.2, 740], [9.8, 940], [13.4, 860], [15.6, 780], [18, 800], [21.2, 600], [22.4, 590]]) };

export const EVENTS = [...HERSTEPS.map(s => [s[1] - .04, 'anklet']), [18.4, 'land'], ...HISSTEPS.map(s => [s[1] - .03, 'shoe']), [21.2, 'touch'], [6.2, 'drip'], [8.4, 'drip'], [10.6, 'drip'], [12.6, 'drip']].sort((a, b) => a[0] - b[0]);
export const POSES = { 'Nerali standing': ['nerali', 10.9], 'Nerali asking': ['nerali', 14.9], 'Nerali, last step': ['nerali', 16.6], 'Boy, looking down': ['boy', 1.6], 'Boy, noticing': ['boy', 5.5], 'Boy, sliding down': ['boy', 18.2], 'Boy, landing': ['boy', 18.56], 'The promise': ['both', 21.6] };

export function makePromise(images) {
  const N = makePuppet(DEF.nerali, images.nerali, { scale: .72, limits: { torso: [-8, 14], head: [-16, 18], hair: [-16, 16], hairBack: [-20, 20], armUpper: [-125, 25], armLower: [-125, 12], farUpper: [-12, 14], farLower: [-16, 12], handPot: [-20, 20] } });
  const B = makePuppet(DEF.boy, images.boy, { scale: .48, flip: true, limits: { torso: [-10, 24], head: [-22, 38], shawl: [-22, 26], armUpper: [-150, 30], armUpperFar: [-150, 30], armLower: [-95, 45], armLowerFar: [-95, 45], thighNear: [-100, 40], thighFar: [-100, 40], calfNear: [-4, 130], calfFar: [-4, 130], wrap: [-40, 12] } });
  const hf = footfalls(her, HERSTEPS), bf = footfalls(him, HISSTEPS), herX = t => hf(t).x + 62, hisX = t => t < 18.75 ? waistX(t) : mix(SEAT - 98, bf(t).x + 4, smooth(18.75, 19.25, t));
  const hairSway = sway(herX, { amount: .030, stiff: 6.2, damp: 2.0 }), backSway = sway(herX, { amount: .036, stiff: 5.2, damp: 1.7, span: 2 }), shawl = sway(hisX, { amount: .05, stiff: 7.5, damp: 2.4 });
  const blink = (list, t) => list.some(b => t > b && t < b + .13);

  function nerali(t) {
    const f = hf(t), p = HER(t), step = f.near.lift - f.far.lift, walk = smooth(4.4, 5, t) * (1 - smooth(9.2, 9.8, t)); N.root.x = f.x + 62; N.root.y = -(790 - 322) * .72 + 3 + f.gap * f.gap * .00075; // legs apart means hips lower
    N.pose({ skirt: step * 1.6, shin: 0, shinFar: 0, ...p, torso: p.torso - step * 1.3 }); N.bones.armUpper.rot += step * 5 * walk; N.bones.armLower.rot -= Math.max(0, step) * 4 * walk;
    const still = 1 - walk, h = hairSway(t) * 57, b = backSway(t) * 57; N.bones.hair.rot = clamp(h, -13, 13) - N.bones.head.rot * .5; N.bones.hairBack.rot = clamp(b, -16, 16) - N.bones.head.rot * .75; N.bones.torso.rot += Math.sin(t * 1.55) * .35 * still; N.bones.lid.show = blink(HERBLINK, t); N.solve();
    N.level('handPot', 1.5 + N.bones.torso.world * .25); // the pot stays upright, so nothing spills
    for (const [k, sh, ft] of [['near', 'shin', 'foot'], ['far', 'shinFar', 'footFar']]) { const q = f[k], m = N.bones.skirt.m, at = N.bones[sh].at, kx = m[0] * at[0] + m[2] * at[1] + m[4], ky = m[1] * at[0] + m[3] * at[1] + m[5], ax = q.x, ay = -(790 - 734) * .72 + q.y - q.lift * 15, s = N.bones[sh]; // the knee is hidden in the skirt; the ankle goes exactly where the foot is
      const want = Math.atan2(ay - ky, ax - kx) * 57.2958, rest = Math.atan2(112, -32) * 57.2958; s.dx = s.dy = 0; s.rot = want - rest - N.bones.skirt.world; N.solve(); N.level('handPot', 1.5 + N.bones.torso.world * .25); const [tx, ty] = N.point(ft), c = N.bones.skirt.m, det = c[0] * c[3] - c[1] * c[2], ex = ax - tx, ey = ay - ty; s.dx = (c[3] * ex - c[2] * ey) / det; s.dy = (c[0] * ey - c[1] * ex) / det; N.solve(); N.level('handPot', 1.5 + N.bones.torso.world * .25); N.level(ft, q.lift * (q.u < .5 ? 16 : -7)); if (k === 'near') N.level('footFar', N.bones.footFar.world); }
    for (const [k, ft] of [['near', 'foot'], ['far', 'footFar']]) N.level(ft, f[k].lift * (f[k].u < .5 ? 16 : -7));
    return N;
  }
  function boy(t) {
    const p = HIS(t), down = smooth(17.95, 18.4, t), f = bf(t), [cn, fn] = seatLeg(t, 0), [cf, ff] = seatLeg(t, 1), walking = smooth(18.8, 19.1, t); B.root.x = hisX(t); B.root.y = t < 18.82 ? waistY(t) : -212 + mix(-54, 0, smooth(18.9, 19.36, t)) + f.gap * f.gap * .0016 + 2;
    B.pose({ hips: 0, calfNear: cn, calfFar: cf, footNear: fn, footFar: ff, ...p }); B.bones.shawl.rot = clamp(shawl(t) * -57, -16, 16) + (1 - down) * 9 - B.bones.torso.rot * .7; B.bones.torso.rot += Math.sin(t * 1.9 + 1) * .5 * (1 - down) ; B.bones.lid.show = blink(HISBLINK, t); B.solve();
    if (down > 0) for (const [q, a, b, c] of [[f.near, 'thighNear', 'calfNear', 'footNear'], [f.far, 'thighFar', 'calfFar', 'footFar']]) { const at = B.bones[c].at; B.reach(a, b, at, q.x + 6, q.y - 56 * .48 - q.lift * 13, 1, down); B.level(c, mix(B.bones[c].world, q.lift * (q.u < .5 ? 14 : -8), down)); }
    const rest = (1 - smooth(17.3, 17.75, t)) * (.9 - .35 * smooth(15, 16, t) * (1 - smooth(16.6, 17.2, t))); B.solve(); // while he sits, his hands lie on his lap
    if (rest > 0) { const [kx, ky] = B.point('calfFar', 0, -34), [lx, ly] = B.point('thighNear', -34, 92); B.reach('armUpperFar', 'armLowerFar', [62, 128], kx + 26, ky - 8, -1, rest); B.reach('armUpper', 'armLower', [62, 128], lx - 4, ly - 26, -1, rest); }
    B.solve(); if (down > 0) for (const [q, c] of [[f.near, 'footNear'], [f.far, 'footFar']]) B.level(c, mix(B.bones[c].world, q.lift * (q.u < .5 ? 14 : -8), down));
    return B;
  }
  function pose(t) {
    nerali(t); boy(t); const w = smooth(20.75, 21.25, t); // their hands go to the same place, palm on palm
    if (w > 0) { const [ax, ay] = N.point('armUpper'), [bx, by] = B.point('armUpper'), mx = mix(ax, bx, .60), my = mix(ay, by, .72) + 44; N.reach('armUpper', 'armLower', [-113, 158], mx + 12, my + 3, -1, w); B.reach('armUpper', 'armLower', [70, 150], mx - 8, my - 5, -1, w); }
    return { N, B };
  }

  const drops = []; for (let i = 0; i < 26; i++) { const t0 = 4.9 + i * .50 + ((i * 7) % 5) * .06; if (t0 > 21) break; drops.push([t0, herX(t0) - 112 - ((i * 37) % 60), -285 - ((i * 53) % 70)]); }
  function puddles(c, t) { // where she stands the floor keeps the water; on "she was a river" it spreads
    for (const [t0, x, y] of drops) { const land = t0 + Math.sqrt(-y / 900), a = t - land; if (a < 0) continue; const k = smooth(0, .5, a); c.beginPath(); c.ellipse(x, 5, 11 * k + 3, 3.2 * k + 1, 0, 0, 7); c.fillStyle = 'rgba(70,150,160,.55)'; c.fill(); if (a < .9) { c.beginPath(); c.ellipse(x, 5, 10 + a * 34, 2.6 + a * 6, 0, 0, 7); c.lineWidth = 2; c.strokeStyle = `rgba(214,244,236,${.75 * (1 - a / .9)})`; c.stroke(); } }
    const s = smooth(10.9, 13.2, t); if (s > 0) { const x = herX(t) - 60, w = 210 * s; c.save(); c.beginPath(); c.ellipse(x, 8, w, 11 * s, 0, 0, 7); c.fillStyle = 'rgba(38,124,140,.72)'; c.fill(); c.clip(); for (let i = 0; i < 4; i++) { const r = ((t * .22 + i / 4) % 1); c.beginPath(); c.ellipse(x, 8, r * 240, r * 13, 0, 0, 7); c.lineWidth = 2.2; c.strokeStyle = `rgba(206,244,240,${.75 * (1 - r)})`; c.stroke(); } c.restore(); }
  }
  function falling(c, t) { for (const [t0, x, y] of drops) { const a = t - t0, py = y + 900 * a * a; if (a < 0 || py > 0) continue; prop.hide(c, prop.P(`M${x} ${py - 13}C${x + 7} ${py - 1} ${x + 6} ${py + 7} ${x} ${py + 7}C${x - 6} ${py + 7} ${x - 7} ${py - 1} ${x} ${py - 13}Z`), '#bfe6e0', 1.8); } }
  const rods = (c, p, list) => { c.lineWidth = 4; c.strokeStyle = 'rgba(52,24,8,.34)'; for (const [b, x, y, dx] of list) { const q = p.point(b, x, y); c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[0] + dx, 420); c.stroke(); } };

  return {
    N, B, pose, CUES, view: (t, w, h) => w / h > 1.15 ? { x: VIEW.x(t), h: Math.max(VIEW.h(t), 1250 * h / w * (VIEW.h(t) / 930)), ground: .80 } : { x: TALL.x(t), h: TALL.w(t) * h / w, ground: w / h < .75 ? .64 : .76 },
    // picture layers, far to near. depth: how much of the camera's movement each one follows
    sets: [
      { depth: .45, alpha: .40, box: [-1100, -780, 2200, 800], draw(c) { c.save(); c.translate(40, 0); prop.arcade(c, 9, 250, 620); c.restore(); } },
      { depth: .86, alpha: 1, box: [-1150, -900, 2300, 920], draw(c) { for (const x of [-690, 620]) { c.save(); c.translate(x, 0); prop.column(c, 800); c.restore(); } c.save(); c.translate(-35, -806); c.scale(1, .9); prop.swag(c, 1310, 5); c.restore(); } }],
    lamps: [[-330, -545, 200], [40, -590, 160]],
    figures(c, t) { const { N, B } = pose(t); rods(c, N, [['armLower', -110, 150, -30], ['handPot', 50, 18, 10], ['skirt', -20, 200, -8]]); rods(c, B, [['armLower', 66, 140, -14], ['wrap', 0, 60, 10]]); c.save(); c.translate(SEAT, 0); prop.throne(c); c.restore(); c.save(); c.translate(SEAT - 100, 0); prop.stool(c); c.restore(); puddles(c, t);
      const front = t > 18.42, cushion = () => { c.save(); c.translate(SEAT, 0); prop.cushion(c); c.restore(); }; if (front) cushion(); else { c.save(); c.beginPath(); c.rect(-2000, -2000, 4000, 4000); c.clip(); cushion(); c.restore(); } B.draw(c); N.draw(c); falling(c, t); },
    near: { depth: 1.35, box: [-1500, -1000, 3000, 1100], draw(c) { for (const s of [-1, 1]) { c.save(); c.translate(s * 985, 60); c.scale(1.35, 1.35); prop.column(c, 800, prop.DYE.dark); c.restore(); } } },
  };
}
