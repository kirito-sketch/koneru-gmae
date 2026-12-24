// Vinay's movement. The boots decide: each one is put down on a real spot and stays there until he pushes off it.
// The body is carried between them, the legs are solved to reach them, and the authored poses in gaits.js do the rest.
// Everything is driven by how far he really moved, so when a wall stops him his feet stop too.
import * as THREE from 'three';
import { track, clamp, mix, smooth } from '../theatre/timeline.js';
import { WALK, RUN, IDLE, stride, duty } from './gaits.js';
import { Limb } from './solve.js';
import { slope } from './body.js';
const R = Math.PI / 180, V3 = THREE.Vector3, Q = THREE.Quaternion, E = new THREE.Euler(), frac = x => x - Math.floor(x), ease = (dt, k) => 1 - Math.exp(-dt * k), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const STEP = .29;                                           // seconds for a small step taken while standing
const HAUL_R = track([[0, 1.28], [.34, 1.70], [.80, 1.02], [1.06, 1.04], [1.44, 1.24], [1.7, 1.28]]), HAUL_L = track([[0, 1.06], [.34, 1.02], [.62, 1.12], [1.00, 1.70], [1.44, 1.02], [1.7, 1.06]]);
// what his hands do while he stands or walks with something. one: only the right hand. fist: how far the fingers close
const HOLDS = { pot: { at: [.226, .98, .27], fist: .62 }, rope: { at: [.035, (t, s) => s > 0 ? 1.06 : 1.28, (t, s) => s > 0 ? .32 : .40], fist: 1.25 }, board: { at: [.165, .99, .35], fist: .8 }, cup: { at: [.13, 1.13, .34], fist: 1.1, one: true }, coil: { at: [.115, 1.00, .27], fist: .9 },
  // hands on his knees while he kneels: one leg up, one down
  lap: { at: [(t, s) => s > 0 ? .115 : .15, (t, s) => s > 0 ? 1.085 : 1.00, (t, s) => s > 0 ? .37 : .23], fist: .35 } };
// arms while he works: seconds since he began, how much of the pose is in, and where the hands go (side, height, ahead)
const WORK = {
  push: { time: 1.0, w: track([[0, 0], [.22, 1], [.66, 1], [1, 0]]), both: true, hand: [.17, 1.20, .47], lean: 11, crouch: .06, ahead: .05 },
  lever: { time: 1.6, w: track([[0, 0], [.30, 1], [1.12, 1], [1.6, 0]]), both: true, hand: [.09, track([[0, 1.42], [.42, 1.44], [1.0, .98], [1.6, .98]]), track([[0, .44], [.42, .45], [1.0, .36], [1.6, .34]])], lean: track([[0, 2], [.35, 4], [.62, -7], [1.0, 13], [1.6, 2]]), crouch: track([[0, 0], [.4, .02], [.95, .12], [1.6, 0]]), ahead: 0 },
  touch: { time: 1.1, w: track([[0, 0], [.32, 1], [.72, 1], [1.1, 0]]), both: false, hand: [.10, 1.02, .50], lean: 9, crouch: .05, ahead: .03 },
  // two hands and a weight. He goes down to it, closes his hands, takes it, and only then stands. `hold` is where the thing in his hands is meanwhile
  lift: { time: 1.55, w: track([[0, 0], [.42, 1], [1.10, 1], [1.55, 0]]), both: true, hand: [track([[0, .27], [.40, .27], [.60, .230]]), track([[0, .62], [.44, .17]]), .37], hold: [.226, track([[.62, .17], [.80, .19], [1.30, .98]]), track([[.62, .37], [1.30, .27]])], lean: track([[0, 0], [.46, 40], [.78, 37], [1.30, 4], [1.55, 0]]), crouch: track([[0, 0], [.46, .40], [.66, .43], [.80, .40], [1.34, 0]]), ahead: -.04 },
  lower: { time: 1.5, w: track([[0, 0], [.10, 1], [.98, 1], [1.5, 0]]), both: true, hand: [track([[.70, .230], [.95, .28]]), track([[.72, .17], [1.1, .50]]), .37], hold: [.226, track([[0, .98], [.66, .17]]), track([[0, .27], [.66, .37]])], lean: track([[0, 0], [.62, 40], [.90, 36], [1.4, 0]]), crouch: track([[0, 0], [.66, .42], [.86, .40], [1.40, 0]]), ahead: -.04 },
  // hand over hand on a rope that comes down to him from in front: one arm reaches up while the other holds
  haul: { time: 1.7, w: track([[0, 0], [.16, 1], [1.52, 1], [1.7, 0]]), both: true, fist: 1.25, hand: [.035, (t, s) => (s > 0 ? HAUL_L : HAUL_R)(t), (t, s) => .30 + .22 * smooth(1.0, 1.7, (s > 0 ? HAUL_L : HAUL_R)(t))], lean: track([[0, 0], [.34, 7], [.80, -7], [1.06, 5], [1.44, -7], [1.7, 0]]), crouch: track([[0, 0], [.34, .02], [.80, .10], [1.06, .03], [1.44, .10], [1.7, 0]]), ahead: 0 },
  dip: { time: 1.3, w: track([[0, 0], [.34, 1], [.86, 1], [1.3, 0]]), both: false, fist: 1.1, hand: [.09, track([[0, 1.12], [.40, .99], [.62, .93], [.90, 1.10]]), .52], lean: 13, crouch: .05, ahead: .02 },
  pour: { time: 1.9, w: track([[0, 0], [.40, 1], [1.42, 1], [1.9, 0]]), both: false, fist: 1.1, hand: [.09, track([[0, 1.10], [.44, .76], [1.40, .78]]), .50], lean: 27, crouch: .20, ahead: -.02 },
  raise: { time: 1.4, w: track([[0, 0], [.32, 1], [1.05, 1], [1.4, 0]]), both: false, fist: 1.2, hand: [.06, track([[0, .95], [.36, .62], [.52, .62], [.98, .90]]), .44], lean: track([[0, 0], [.4, 30], [1.0, 12], [1.4, 0]]), crouch: track([[0, 0], [.4, .20], [1.0, .04], [1.4, 0]]), ahead: -.02 },
  press: { time: 1.4, w: track([[0, 0], [.32, 1], [1.05, 1], [1.4, 0]]), both: false, fist: 1.2, hand: [.06, track([[0, 1.0], [.36, .90], [.52, .90], [.98, .62]]), .44], lean: track([[0, 0], [.4, 12], [1.0, 30], [1.4, 0]]), crouch: track([[0, 0], [.4, .05], [1.0, .20], [1.4, 0]]), ahead: -.02 },
  brush: { time: 1.9, w: track([[0, 0], [.36, 1], [1.5, 1], [1.9, 0]]), both: true, hand: [(t, s) => .12 + .13 * Math.sin(t * 7 + (s > 0 ? 0 : 2)), (t, s) => .56 + .10 * Math.cos(t * 7 + (s > 0 ? 0 : 2)), .50], lean: 32, crouch: .30, ahead: -.05 },
  point: { time: 2.6, w: track([[0, 0], [.40, 1], [2.05, 1], [2.6, 0]]), both: false, fist: -.05, hand: [.05, 1.24, .60], lean: 5, crouch: 0, ahead: 0 },
  tie: { time: 3.2, w: track([[0, 0], [.3, 1], [2.9, 1], [3.2, 0]]), both: true, fist: 1.0, hand: [(t, s) => .07 + .05 * Math.sin(t * 4.2 + (s > 0 ? 0 : 1.6)), (t, s) => 1.06 + .05 * Math.cos(t * 4.2 + (s > 0 ? 0 : 1.6)), .30], lean: 5, crouch: 0, ahead: 0 },
  // a taper held to a wick, low in front, by someone already on her knees
  light: { time: 2.4, w: track([[0, 0], [.5, 1], [1.8, 1], [2.4, 0]]), both: false, fist: 1.0, hand: [.05, track([[0, .60], [.7, .455], [1.5, .455], [2.0, .62]]), .52], lean: 16, crouch: 0, ahead: 0 },
  pick: { time: 1.25, w: track([[0, 0], [.42, 1], [.66, 1], [1.25, 0]]), both: false, hand: [.06, .40, .42], lean: 44, crouch: .33, ahead: -.05 },
};

// style lets the villagers share this: arms = how far each arm must come in from the pose it was sculpted in, brisk = length of stride
export function makeMotion(root, bones, rest, { arms = { L: 5.5, R: 11.5 }, brisk = 1 } = {}) {
  const B = bones, at = (a, b) => new V3().subVectors(rest[b], rest[a]), side = s => (s > 0 ? 'L' : 'R');
  const HIP = rest.hips.y, ANK = rest.ftL.y, BALL = new V3().subVectors(rest.toL, rest.ftL), HEEL = new V3(0, -ANK, -.085), REACH = at('thL', 'shL').length() + at('shL', 'ftL').length();
  const mk = s => { const n = side(s), fwd = new V3(0, 0, 1); return { s, n, leg: new Limb(at('th' + n, 'sh' + n), at('sh' + n, 'ft' + n), fwd), arm: new Limb(at('ua' + n, 'fa' + n), at('fa' + n, 'ha' + n), new V3(0, 0, -1)), at: new V3(), yaw: 0, from: new V3(), e: 0, to: new V3(), want: new V3(), new: true, toYaw: 0, planted: true, rel: [0, 0], off: [0, 0, 0, 0], hold: 0, seen: [[0, 0, 0, 0], [0, 0, 0, 0]], p: 0, lifted: 0, k: 1, pitch: 0, high: 0, ankle: new V3(), hip: new V3(), contact: 0 }; };
  const L = mk(1), Rr = mk(-1), feet = [L, Rr], last = new V3(), vel = new V3(), hips = new V3(), qh = new Q(), q1 = new Q(), q2 = new Q(), q3 = new Q(), v1 = new V3(), v2 = new V3(), pole = new V3(), UP = new V3(0, 1, 0), XX = new V3(1, 0, 0);
  let standing = 0; const shown = [], still = new Q(); let ease1 = 0, last1 = '', stair = 0, phase = 0, speed = 0, acc = 0, yawRate = 0, lastYaw = 0, moving = false, fresh = true, floor = 0, drop = 0, airT = -1, wasAir = false, crouch = 0, crouchV = 0, clock = 0, look = 0, nod = 0, sw = 0, swv = 0, sx = 0, sxv = 0, lean = 0, bank = 0, work = null, workT = 0, kneel = 0, kneelTo = 0, tap = -1, wI = 1, wW = 0, wR = 0, turnLead = 0, load = 0, loadTo = 0, state = 'idle', since = 0;
  const tall = HIP / .94; let held = HOLDS.pot, bagAt = null;
  const S = { root, bones, step: null, feet, hands: { L: null, R: null }, get state() { return state; }, get speed() { return speed; }, get phase() { return phase; }, get weights() { return { idle: wI, walk: wW, run: wR }; }, get kneeling() { return kneel; } };
  const name = n => { if (n !== state) { state = n; since = 0; } };

  // where a boot would like to stand: beside him, toes a little out. ahead: metres in front of the hips
  const home = (f, ahead, wide, yaw, x, z, out) => { const c = Math.cos(yaw), s = Math.sin(yaw), w = f.s * wide; out.set(x + w * c + ahead * s, 0, z - w * s + ahead * c); return out; };
  const under = (ground, x, z, yaw) => { const s = Math.sin(yaw), c = Math.cos(yaw), a = ground(x + s * .165, z + c * .165), b = ground(x - s * .115, z - c * .115), m = ground(x, z); return [Math.max(a, b, m), Math.max(a, b, m) - Math.min(a, b, m)]; };
  // settle a foothold on the ground: if the boot would straddle a stair edge, slide it to the nearest place where it stands flat
  const OFF = [0, .03, -.03, .06, -.06, .09, -.09, .12, -.12, .15, -.15, .18, -.18]; function foothold(ground, p, yaw) { let best = null, bd = 9; for (const o of OFF) { const x = p.x + Math.sin(yaw) * o, z = p.z + Math.cos(yaw) * o, [y, d] = under(ground, x, z, yaw), cost = d + Math.abs(o) * .25; if (cost < bd) { bd = cost; best = [x, y, z]; if (d < .02 && !o) break; } } p.set(...best); return p; }
  const plant = (f, hard) => { f.planted = true; f.k = 1; f.high = 0; f.contact = clock; S.step?.(f.s > 0 ? 0 : 1, hard, f.at); };
  const lift = f => { f.planted = false; f.high = 0; f.rel = [f.at.x - root.position.x, f.at.z - root.position.z]; f.from.copy(f.at); f.e = 0; f.lifted = f.p; f.k = 0; f.hold = 1; f.new = true; };
  // a boot in the air stays above whatever is under it and just ahead of it, so it never cuts through a step
  const clear = (f, dt, h, u, ground, dx, dz) => { const top = Math.max(ground(f.at.x, f.at.z), ground(f.at.x + dx * .17, f.at.z + dz * .17), ground(f.at.x - dx * .10, f.at.z - dz * .10)) + .025 - f.at.y, want = Math.max(h, top * smooth(0, .06, u) * smooth(1, .86, u)); f.high += (want - f.high) * (want > f.high ? ease(dt, 60) : ease(dt, 26)); if (u > .97) f.high = Math.min(f.high, h + .01); };
  // it lands where it was seen to be going, on the ground that is there
  const touch = (f, ground) => { const x = f.seen[0][0], z = f.seen[0][2]; f.yaw = f.toYaw; if (Math.hypot(x - f.to.x, z - f.to.z) < .07) f.at.copy(f.to); else { f.at.set(x, 0, z); foothold(ground, f.at, f.yaw); } };
  // When he changes what he is doing (sets off, stops, lands) a boot in the air is given a new plan. The difference becomes an offset that fades, so the boot itself never jumps.
  const glide = (f, dt) => {
    const w = [f.at.x, f.at.y + f.high, f.at.z, f.pitch], o = f.off, q = f.seen; if (f.hold) { for (let i = f.hold > 1 ? 0 : 3; i < 4; i++) o[i] = q[0][i] + (i < 3 ? q[1][i] * dt : 0) - w[i]; f.hold = 0; } else for (let i = 0; i < 4; i++) o[i] *= Math.exp(-dt / (i < 3 ? .07 : .05));
    if (f.planted) o[0] = o[1] = o[2] = 0; const now = w.map((x, i) => x + o[i]); f.seen = [now, now.map((x, i) => (x - q[0][i]) / dt)];
  };
  // a boot in the air turns towards the way it will land, and never further from him than a hip allows
  const swivel = (f, yaw, e) => { const k = f.e < e ? clamp((e - f.e) / Math.max(1 - f.e, .001)) : 0; f.e = Math.min(e, .999); f.yaw += wrap(f.toYaw - f.yaw) * k; f.yaw = yaw + clamp(wrap(f.yaw - yaw), -1, 1); };
  // when he turns further than a hip allows, a standing boot turns with him on its ball
  const pivot = (f, yaw) => { const off = wrap(f.yaw - yaw), over = off - clamp(off, -.95, .95); if (!over) return; f.at.x += Math.sin(f.yaw) * .12; f.at.z += Math.cos(f.yaw) * .12; f.yaw -= over; f.at.x -= Math.sin(f.yaw) * .12; f.at.z -= Math.cos(f.yaw) * .12; };
  function reset() { const p = root.position, y = root.rotation.y; last.copy(p); lastYaw = y; vel.set(0, 0, 0); speed = acc = yawRate = 0; moving = false; floor = p.y; drop = 0; for (const f of feet) { home(f, f.s * .03, .100, y, p.x, p.z, f.at); f.at.y = p.y; f.yaw = y + f.s * .14; f.planted = true; f.k = 1; f.pitch = f.high = 0; f.off = [0, 0, 0, 0]; f.hold = 0; f.seen = [[f.at.x, f.at.y, f.at.z, 0], [0, 0, 0, 0]]; f.from.copy(f.at); } fresh = false; }

  Object.defineProperties(S, Object.getOwnPropertyDescriptors({
    reach(kind = 'push') { work = WORK[kind] ? kind : 'push'; workT = 0; }, land(v) { crouchV -= clamp(v, .2, 1) * 4.6; }, kneel(v, now) { kneelTo = v; if (now) kneel = v; }, tap() { tap = 0; }, carry(v, now, what = 'pot') { loadTo = v; if (v) held = HOLDS[what]; if (now) load = v; }, get carrying() { return load; }, get working() { return work; }, get workT() { return workT; },
    // set a thing between the two hands that hold it. low: how far its middle hangs under them
    under(m, low = .15, ahead = .11) { const h = S.hands.L, r = S.hands.R; if (!h || !r) return; m.position.set((h[0] + r[0]) / 2, (h[1] + r[1]) / 2 - low, (h[2] + r[2]) / 2 + ahead); m.rotation.set(-.10, .4, 0); }, reset() { fresh = true; },
    // o.ground(x, z): height of the floor there. o.air: he is off the ground. o.look: extra head turn in degrees
    update(dt, o = {}) {
      dt = clamp(dt, .0005, .06); clock += dt; since += dt; const p = root.position, yaw = root.rotation.y, ground = o.ground || (() => p.y); if (fresh || Math.hypot(p.x - last.x, p.z - last.z) > 1.4) reset();
      // ---------- what the body really did since the last frame ----------
      const vx = (p.x - last.x) / dt, vz = (p.z - last.z) / dt, v = Math.hypot(vx, vz), was = speed; vel.x += (vx - vel.x) * ease(dt, 26); vel.z += (vz - vel.z) * ease(dt, 26); speed = Math.hypot(vel.x, vel.z); acc += ((speed - was) / dt - acc) * ease(dt, 9); const yr = wrap(yaw - lastYaw) / dt; yawRate += (yr - yawRate) * ease(dt, 14); last.copy(p); lastYaw = yaw;
      const back = speed > .3 ? clamp(Math.cos(Math.atan2(vel.x, vel.z) - yaw) * 1.5, -1, 1) : 1; wR = smooth(2.25, 3.35, speed); wW = smooth(.12, .85, speed) * (1 - wR); wI = 1 - wW - wR;
      const g = (a, b) => mix(a, b, wR), du = duty(speed), dx = speed > .2 ? vel.x / speed : Math.sin(yaw), dz = speed > .2 ? vel.z / speed : Math.cos(yaw), steep = clamp((slope(ground, p.x, p.z, dx, dz) - .2) / .1);
      stair += (steep - stair) * ease(dt, steep > stair ? 14 : 5); const sp1 = speed / brisk, st = brisk * mix(stride(sp1), Math.min(stride(sp1), speed > 1.5 ? 1.44 : .74), stair), front = g(WALK.front, RUN.front), wide = g(WALK.wide, RUN.wide), travel = speed * dt + Math.abs(yawRate) * .16 * dt * (1 - wR);

      // ---------- feet ----------
      const air = !!o.air; if (air && !wasAir) { airT = 0; for (const f of feet) { f.from.set(f.seen[0][0], f.seen[0][1], f.seen[0][2]); f.e = 0; f.planted = false; f.high = 0; f.hold = 2; } } if (airT >= 0) airT += dt;
      if (!air && wasAir) { airT = -1; for (const f of feet) { f.at.set(f.seen[0][0], 0, f.seen[0][2]); foothold(ground, f.at, f.yaw); plant(f, 1); f.p = f.s > 0 ? .05 : .30; } phase = .05; moving = speed > .5; name('land'); } wasAir = air;
      if (air) { for (const f of feet) { const e = smooth(.03, .20, airT), a = f.s > 0 ? .16 : -.14, c = Math.cos(yaw), s = Math.sin(yaw); v1.set(p.x + f.s * .10 * c + a * s, p.y + (f.s > 0 ? .20 : .13), p.z - f.s * .10 * s + a * c); const gy = ground(v1.x, v1.z); if (gy > -50) v1.y = Math.max(gy, airT > .12 ? mix(p.y, v1.y, clamp((p.y - gy) / .55)) : v1.y); const near = airT > .12 ? smooth(.45, .05, p.y - gy) : 0; f.at.lerpVectors(f.from, v1, e); f.toYaw = yaw; swivel(f, yaw, e); f.pitch = mix(mix(-40 * smooth(0, .08, airT), f.s > 0 ? -8 : -34, e), -14, near); f.high = 0; } name('jump'); }
      else {
        if (!moving && speed > .34 && since > .02) { // first step: the trailing foot goes, the other one takes the weight
          moving = true; name('start'); const lead = feet.map(f => ((f.at.x - p.x) * vel.x + (f.at.z - p.z) * vel.z) + (f.planted ? 0 : -.2)), f = lead[0] <= lead[1] ? L : Rr; phase = (f === L ? 0 : .5) + .80; for (const q of feet) q.p = frac(phase + (q === L ? 0 : .5)); for (const q of feet) if (!q.planted) { q.from.set(...q.seen[0].slice(0, 3)); q.e = 0; q.rel = [q.from.x - p.x, q.from.z - p.z]; q.lifted = q.p; q.k = 0; q.high = 0; q.hold = 2; q.new = true; } if (f.planted) lift(f); f.lifted = Math.min(f.p, .80);
        } else if (moving && speed < .30) { moving = false; name('stop'); for (const f of feet) if (!f.planted) { f.from.set(...f.seen[0].slice(0, 3)); f.hold = 2; f.new = true; f.e = 0; f.k = 0; f.high = 0; } }
        if (moving) {
          phase = frac(phase + travel / st); for (const f of feet) {
            const pp = frac(phase + (f === L ? 0 : .5)), wrapped = pp < f.p - .5; f.p = pp; const behind = ((p.x - f.at.x) * vel.x + (p.z - f.at.z) * vel.z) / (speed || 1), other = f === L ? Rr : L;
            if (!f.planted && wrapped) { touch(f, ground); plant(f, g(.45, .9)); } else if (f.planted && pp >= du && pp > .2) lift(f); else if (f.planted && pp > .12 && (other.planted || other.k > .55) && (Math.hypot(f.at.x - p.x, f.at.z - p.z) > g(.56, .74) || Math.abs(wrap(f.yaw - yaw)) > 1.1)) lift(f);
            if (f.planted) pivot(f, yaw);
            if (f.planted) { const s = clamp(pp / du), w = WALK.stand(s), r = RUN.stand(s); f.pitch = g(w, r) * (behind < -.02 || s > .3 ? 1 : .6); f.high = 0; continue; }
            const u = clamp((pp - f.lifted) / Math.max(1 - f.lifted, .05)), T = (1 - pp) * st / Math.max(speed, .5), ty = yaw + clamp(yawRate * T * .6, -.7, .7); f.toYaw = ty + f.s * g(.11, .05);
            home(f, back * front * du * st, wide, ty, p.x + vel.x * T, p.z + vel.z * T, f.want); foothold(ground, f.want, f.toYaw); if (f.new) { f.to.copy(f.want); f.new = false; } else f.to.lerp(f.want, ease(dt, u > .85 ? 40 : 16)); const e = WALK.carry(mix(u, clamp((u - .30) / .68), smooth(.06, .20, f.to.y - f.from.y))), er = RUN.carry(u), rise = f.to.y - f.from.y; f.at.lerpVectors(f.from, f.to, e);
            if (wR > 0) { const lx = f.rel[0] + (f.to.x - p.x - vel.x * T - f.rel[0]) * er, lz = f.rel[1] + (f.to.z - p.z - vel.z * T - f.rel[1]) * er; f.at.x += (p.x + lx - f.at.x) * wR; f.at.z += (p.z + lz - f.at.z) * wR; } // a running leg swings with the body, not with the ground
            f.at.y = f.from.y + rise * (rise > .03 ? smooth(0, .46, u) : rise < -.03 ? smooth(.42, 1, u) : u); swivel(f, yaw, e);
            clear(f, dt, g(WALK.clear(u), RUN.clear(u)), u, ground, dx, dz); f.pitch = g(WALK.swing(u), RUN.swing(u)); f.k = u;
          } if (since > .35 || state !== 'start') name(speed > 2.8 ? 'run' : 'walk');
        } else {
          let busy = feet.some(f => !f.planted); for (const f of feet) { // standing: a foot only moves when it no longer fits under him
            home(f, f.s * .03 + kneel * (f.s > 0 ? .20 : -.40), .100, yaw, p.x, p.z, f.to); f.toYaw = yaw + f.s * .14;
            if (f.planted) { const off = Math.hypot(f.at.x - f.to.x, f.at.z - f.to.z), tw = (pivot(f, yaw), Math.abs(wrap(f.yaw - f.toYaw))), o2 = f === L ? Rr : L, off2 = Math.hypot(o2.at.x - o2.to.x, o2.at.z - o2.to.z) + Math.abs(wrap(o2.yaw - o2.toYaw)) * .3; f.pitch += (0 - f.pitch) * ease(dt, 16); f.high = 0; if (!busy && (off > .115 || tw > .50) && off + tw * .3 >= off2) { lift(f); busy = true; if (tw > .5) name('pivot'); } }
            else { f.k = Math.min(1, f.k + dt / (STEP * (Math.abs(yawRate) > 3 ? .72 : 1))); foothold(ground, f.to, f.toYaw); const e = smooth(0, 1, f.k), rise = f.to.y - f.from.y; f.at.lerpVectors(f.from, f.to, e); f.at.y = f.from.y + rise * (rise > 0 ? smooth(0, .6, f.k) : smooth(.4, 1, f.k)); swivel(f, yaw, e); clear(f, dt, .035 * Math.sin(Math.PI * f.k), f.k, ground, Math.sin(yaw), Math.cos(yaw)); f.pitch += (mix(-16, 6, f.k) * Math.sin(Math.PI * f.k) - f.pitch) * ease(dt, 30); if (f.k >= 1) { touch(f, ground); plant(f, .18); } }
          } if (!busy && since > .3 && state !== 'idle') name('idle');
        }
      }

      // ---------- body ----------
      const i = clock % IDLE.length, b = IDLE.body, w = WALK.body, r = RUN.body, all = (k, idle = 0) => idle * wI + w[k](phase) * wW + r[k](phase) * wR; kneel += (Math.max(0, kneelTo - (moving ? 1 : 0)) - kneel) * ease(dt, 4.2); const kn = kneel * kneel * (3 - 2 * kneel);
      const W = work && WORK[work], num = (x, t, s) => typeof x === 'function' ? x(t, s) : x; if (W) { workT += dt; if (workT >= W.time) work = null; } const ww = W && work ? W.w(workT) : 0;
      crouchV += ((-ww * num(W?.crouch || 0, workT) - crouch) * 190 - crouchV * 19) * dt; crouch += crouchV * dt; crouch = clamp(crouch, -.47, .03);
      lean += (clamp(acc * .021, -.17, .15) - lean) * ease(dt, 8); bank += (clamp(speed * yawRate * .022, -.20, .20) - bank) * ease(dt, 7);
      const low = Math.min(L.at.y, Rr.at.y), high = Math.max(L.at.y, Rr.at.y), fy = air ? p.y : mix(low, high, .30); floor += (fy - floor) * ease(dt, air ? 40 : g(10, 14)); if (Math.abs(fy - floor) > 1.2) floor = fy;
      const breath = Math.sin(clock * 1.7), cs = Math.cos(yaw), sn = Math.sin(yaw), over = moving || air ? 0 : clamp(((L.at.x + Rr.at.x) / 2 - p.x) * sn + ((L.at.z + Rr.at.z) / 2 - p.z) * cs, -.2, .2) * .6; standing += (over - standing) * ease(dt, 9);
      hips.set(all('side', b.side(i) * (1 - kn)), HIP + floor - p.y + all('up', b.up(i)) + crouch - kn * .488 + (air ? .02 : 0), standing + lean * .10 + ww * (W?.ahead || 0) - kn * .05);
      const tilt = all('tilt', 1) * R + lean * .55 + kn * .10, roll = all('roll', b.roll(i) * (1 - kn)) * R - bank * .7, hy = all('yaw', b.yaw(i)) * R; qh.setFromEuler(E.set(tilt, hy, roll, 'YXZ'));
      for (const f of feet) glide(f, dt);
      // ankles from the boots: the boot rolls over its heel when the toes are up and over its ball when the heel is up
      const local = (x, z, out) => out.set((x - p.x) * cs - (z - p.z) * sn, 0, (x - p.x) * sn + (z - p.z) * cs);
      for (const f of feet) { const fy2 = f.yaw - yaw, kneeDown = f.s < 0 ? kn : 0, o = f.off, pitch = mix(f.pitch + o[3], -62, kneeDown); f.shown = pitch; const pv = pitch > 0 ? HEEL : BALL; q1.setFromAxisAngle(UP, fy2); q2.setFromAxisAngle(XX, -pitch * R); local(f.at.x + o[0], f.at.z + o[2], f.ankle); f.ankle.y = f.at.y - p.y + ANK + f.high + o[1]; v1.set(pv.x * (pitch > 0 ? 1 : f.s), pv.y, pv.z); v2.copy(v1).applyQuaternion(q2); v1.sub(v2).applyQuaternion(q1); f.ankle.add(v1); f.turn = (f.turn || new Q()).copy(q1).multiply(q2); }
      // the pelvis can only be as high as the planted legs are long
      let need = 0; for (const f of feet) { f.hip.copy(at0[f.n]).applyQuaternion(qh).add(hips); const hx = Math.hypot(f.ankle.x - f.hip.x, f.ankle.z - f.hip.z), max = REACH * (f.planted ? .988 : .995), y = Math.sqrt(Math.max(.02, max * max - hx * hx)); if (!air) need = Math.max(need, (f.hip.y - f.ankle.y - y) * (f.planted ? 1 : Math.max((1 - wR) * smooth(.42, .98, f.k), (1 - wR) * smooth(.30, .04, f.k), smooth(.80, .99, f.k)))); }
      drop += (need - drop) * (need > drop ? ease(dt, 75) : ease(dt, 13)); hips.y -= drop; B.hips.position.copy(hips); B.hips.quaternion.copy(qh);
      for (const f of feet) { const n = f.n, ky = wrap(f.yaw - yaw) * .55 + hy * .45 + f.s * .05; f.hip.copy(at0[n]).applyQuaternion(qh).add(hips); pole.set(Math.sin(ky), 0, Math.cos(ky)); const l = f.leg.solve(f.hip, f.ankle, pole, !f.planted); B['th' + n].quaternion.copy(q1.copy(qh).invert()).multiply(l.u); B['sh' + n].quaternion.copy(q1.copy(l.u).invert()).multiply(l.l); B['ft' + n].quaternion.copy(q1.copy(l.l).invert()).multiply(f.turn); B['to' + n].rotation.set(f.shown < 0 ? clamp(f.shown * .99, -62, 0) * R : -Math.min(f.shown, 12) * .2 * R, 0, 0); }

      // ---------- spine, head and arms ----------
      const bend = all('bend', 1.5 + breath * .5), spY = all('spineYaw', -b.yaw(i) * .4), chY = all('chestYaw', -b.yaw(i) * .5), chR = all('chestRoll', b.chestRoll(i)); load += (loadTo - load) * ease(dt, 7); let wl = ww * num(W?.lean || 0, workT) + kn * 16 - load * 7;
      B.spine.rotation.set((bend * .5 + wl * .45) * R + lean * .25 - crouch * .55, spY * R, chR * .4 * R - bank * .15, 'YXZ'); B.chest.rotation.set((bend * .5 + wl * .55 + breath * .35 * wI) * R + lean * .20 - crouch * .5, chY * R, chR * .6 * R - bank * .10, 'YXZ');
      // the head keeps level and turns before the body does
      turnLead += (clamp(yawRate * .11, -.5, .5) - turnLead) * ease(dt, 9); look += (((b.look(i) * wI + (o.look || 0)) * R + turnLead) - look) * ease(dt, 7); nod += (((b.nod(i) * wI + wR * 4 + wl * .25 + (o.nod || 0)) * R) - nod) * ease(dt, 7);
      q1.copy(qh).multiply(B.spine.quaternion).multiply(B.chest.quaternion); q2.setFromEuler(E.set(nod, look, 0, 'YXZ')); q3.copy(q1).invert().multiply(q2); B.neck.quaternion.identity().slerp(q3, .42); B.head.quaternion.copy(q1.copy(B.neck.quaternion).invert()).multiply(q3);
      S.hands.L = S.hands.R = null; const airy = air ? smooth(.02, .2, airT) : 0, pulse = clamp(-crouch * 3); for (const f of feet) {
        const n = f.n, s = f.s, ph = phase + (s > 0 ? 0 : .5), aw = WALK.arm, ar = RUN.arm, A = (k, idle) => idle * wI + aw[k](ph) * wW + ar[k](ph) * wR, hang = b.hands(i) * (s > 0 ? 1 : -1);
        let sx1 = A('swing', 3 + breath * .4 + hang * 2) - airy * (s > 0 ? 16 : 2) - pulse * 8, out = A('out', 0) + airy * 24 + pulse * 12, el = A('elbow', -13 - hang * 3) - airy * 46 * (1 - wR) - pulse * 16, tw = A('twist', 4), wr = A('wrist', -3), fi = 14 * wI + mix(WALK.curl * wW, RUN.curl * wR, wR) + WALK.curl * wW * (1 - wR);
        if (kn > 0) { sx1 = mix(sx1, s > 0 ? -52 : -34, kn); el = mix(el, s > 0 ? -62 : -76, kn); tw = mix(tw, s > 0 ? 0 : -28, kn); } if (tap >= 0 && s < 0) { const hold = clamp(tap / .35) * clamp((1.75 - tap) / .5); let hit = 0; for (const q of [.55, .93, 1.31]) hit = Math.max(hit, 1 - Math.min(1, Math.abs(tap - q) / .13)); sx1 -= hold * 66; el -= hold * (56 - hit * 25); wr += hold * (14 - hit * 26); fi = mix(fi, 78, hold); }
        B['cl' + n].rotation.set(0, A('shoulder', 0) * -.5 * s * R, s * (airy * 5 + breath * .5 * wI) * R); B['ua' + n].rotation.set(sx1 * R - lean * .5, 0, s * (out - arms[n]) * R, 'ZXY'); B['fa' + n].rotation.set(el * R, s * tw * R, -s * 4 * R, 'YXZ'); B['ha' + n].rotation.set(wr * R, 0, -s * 4 * R); B['fi' + n].rotation.set(0, 0, -s * fi * R);
        const mineToo = ww > .001 && (W.both || s < 0), hold1 = held.one && s > 0 ? 0 : load, hw = Math.max(mineToo ? ww : 0, hold1); if (hw > .001) { // hands on what he is working on, or under the pot he carries
          const mine = mineToo ? ww * (1 - hold1) : 0, up = hips.y - HIP - floor + p.y, hold = held.at.map((x, k) => num(x, 0, s) * (k === 1 ? tall : 1) + (k === 1 ? up : 0)); if (mineToo && W.hold && hold1 > 0) for (let k = 0; k < 3; k++) hold[k] = mix(hold[k], num(W.hold[k], workT, s) * (k === 1 ? tall : 1), ww); else if (mineToo && hold1 > 0 && !W.hold) for (let k = 0; k < 3; k++) hold[k] = mix(hold[k], num(W.hand[k], workT, s) * (k === 1 ? tall : 1), ww);
          const mx3 = k => mix(hold[k], mine > 0 ? num(W.hand[k], workT, s) * (k === 1 ? tall : 1) : hold[k], mine / Math.max(mine + hold1, .001)), fist = mix(held.fist, W?.fist ?? .1, mine / Math.max(mine + hold1, .001));
          q1.copy(qh).multiply(B.spine.quaternion).multiply(B.chest.quaternion); v1.copy(at0['sp']).applyQuaternion(qh).add(hips); v2.copy(at0['ch']).applyQuaternion(q2.copy(qh).multiply(B.spine.quaternion)); v1.add(v2); v2.copy(at0['cl' + n]).applyQuaternion(q1); v1.add(v2); q2.copy(q1).multiply(B['cl' + n].quaternion); v2.copy(at0['ua' + n]).applyQuaternion(q2); v1.add(v2);
          v2.set(s * mx3(0), mx3(1) + floor - p.y, mx3(2)); pole.set(s * .75, -.55, -.35); const l = f.arm.solve(v1, v2, pole); S.hands[n] = [v2.x, v2.y, v2.z, hw]; q3.copy(q2).invert().multiply(l.u); B['ua' + n].quaternion.slerp(q3, hw); q3.copy(q2).multiply(B['ua' + n].quaternion).invert().multiply(l.l); B['fa' + n].quaternion.slerp(q3, hw); B['ha' + n].rotation.x -= mine * (work === 'push' ? .85 : work === 'pick' ? -.2 : .3); B['fi' + n].rotation.z = mix(B['fi' + n].rotation.z, -s * (work === 'lever' ? 1.1 : fist), hw); if (hold1 > 0 && held === HOLDS.pot) { B['ha' + n].rotation.x -= hold1 * .25; B['ha' + n].rotation.z -= s * hold1 * .30; } }
        if (B['fj' + n]) { const k = -s * B['fi' + n].rotation.z; B['fj' + n].rotation.z = -s * clamp(k * 1.05, -.05, 1.6); B['tb' + n].rotation.set(clamp(k, 0, 1.2) * -.35, 0, -s * clamp(k * .45, -.2, .6)); } // the finger ends and the thumb close with the fist
      } if (tap >= 0) { tap += dt; if (tap > 1.8) tap = -1; }
      // when he changes what he is doing, the pose he was in melts into the new one instead of snapping to it
      const plan = air ? 'air' : 'ground'; if (plan !== last1 && last1) { ease1 = 1; for (const o of shown) o.off.copy(o.was).multiply(q1.copy(o.b.quaternion).invert()); } last1 = plan;
      ease1 = Math.max(0, ease1 - dt / .24); if (ease1 > 0) { const k = ease1 * ease1 * (3 - 2 * ease1); for (const o of shown) o.b.quaternion.premultiply(q1.copy(still).slerp(o.off, k)); } for (const o of shown) o.was.copy(o.b.quaternion);
      // the satchel is heavy leather on a strap: it lags, bumps the hip and settles
      const k = Math.max(1, Math.ceil(dt / .008)), h = dt / k, tx = clamp(-acc * .006 + (hips.y - HIP - floor + p.y) * .7 * (wW + wR), -.10, .10) - tilt * .8, tz = clamp(bank * .5 + roll * -.7, -.12, .12) - .02; for (let j = 0; j < k; j++) { swv += ((tx - sw) * 150 - swv * 13) * h; sw += swv * h; sxv += ((tz - sx) * 150 - sxv * 13) * h; sx += sxv * h; } B.bag.rotation.set(clamp(sw, -.30, .20), 0, clamp(sx, -.08, .16)); bagAt ||= B.bag.position.clone(); const stoop = smooth(.12, .55, tilt); B.bag.position.set(bagAt.x - .034 * Math.sign(bagAt.x) * stoop, bagAt.y - .012 * stoop, bagAt.z + .040 * stoop); // when he bends, the strap draws it in against his hip
      if (state === 'land' && since > .28) name(moving ? (speed > 2.8 ? 'run' : 'walk') : 'idle');
    },
  }));
  for (const n in B) if (!/^(hips|th|sh|ft|to|bag)/.test(n)) shown.push({ b: B[n], was: new Q(), off: new Q() });
  const at0 = { L: at('hips', 'thL'), R: at('hips', 'thR'), sp: at('hips', 'spine'), ch: at('spine', 'chest'), clL: at('chest', 'clL'), clR: at('chest', 'clR'), uaL: at('clL', 'uaL'), uaR: at('clR', 'uaR') };
  return S;
}
