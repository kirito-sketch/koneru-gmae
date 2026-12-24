// Where Vinay is and how he gets up to speed: weight, momentum, turning, jumping and stopping. No drawing and no feet in here.
// The game and the #animations page both use this, so what is reviewed there is what is played.
export const PACE = { walk: 1.9, run: 4.8, stairs: .95, stairsRun: 1.9 };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

// how much the ground rises or falls from just behind him to a good step ahead
export const slope = (ground, x, z, dx, dz) => { const b = ground(x - dx * .2, z - dz * .2); let m = 0; for (const k of [.3, .6, .9]) m = Math.max(m, Math.abs(ground(x + dx * k, z + dz * k) - b)); return m; };

export function makeBody(pos) {
  let vy = 0, near = 0;
  const B = {
    pos, face: 0, go: 0, speed: 0, vx: 0, vz: 0, air: false, hit: false, landed: 0,
    still() { B.speed = B.vx = B.vz = vy = 0; B.go = B.face; B.air = false; near = 0; },
    leap() { if (B.air) return false; vy = 4.7; B.air = true; return true; },
    // o: { x, z } the way he is told to go, want: how fast, ground(x, z, y), blocked(x, z, y), steer: following a path closely
    step(dt, o) { B.landed = 0; B.hit = false; for (let left = dt; left > 1e-6;) { const h = Math.min(left, 1 / 90); left -= h; tick(h, o); } },
  };
  function tick(dt, { x = 0, z = 0, want = 0, ground, blocked, airBlocked, ceilingAt, steer = false }) {
    const sp = B.speed, run = clamp((sp - 2.2) / 2.2);
    if (want > 0 && !B.air) { // a steep stair is taken slower, a tread or two at a time
      const k = slope((x, z) => { const g = ground(x, z, pos.y + .25); return g < -90 ? pos.y : g; }, pos.x, pos.z, Math.sin(B.go), Math.cos(B.go)); near += ((k > .22 ? 1 : 0) - near) * (1 - Math.exp(-dt * (k > .22 ? 12 : 5)));
      const cap = want > 3 ? PACE.stairsRun : PACE.stairs; if (want > cap) want += (cap - want) * near;
    }
    if (want > 0) {
      const to = Math.atan2(x, z); if (sp < .25) B.go = to; const d = wrap(to - B.go);
      if (Math.abs(d) > 1.9 && sp > .5) B.speed = Math.max(0, sp - (B.air ? 3 : 11 + 5 * run) * dt);              // turning right round: shed the speed first
      else {
        const rate = (steer ? 14 : 11 - 5 * run) * (B.air ? .3 : 1); B.go += clamp(d * 14 * dt, -rate * dt, rate * dt); const aim = want * (1 - .35 * run * clamp(Math.abs(d) - .3)), up = B.air ? 2 : sp < 1.2 ? 6.5 : 7.5;
        B.speed = sp < aim ? Math.min(aim, sp + up * dt) : Math.max(aim, sp - 9 * dt);
      }
      const f = wrap(to - B.face), fr = (B.air ? 4 : 10.5 - 3 * run); B.face += clamp(f * 13 * dt, -fr * dt, fr * dt);
    } else { B.speed = Math.max(0, sp - (B.air ? 2 : 7.2 + 8.5 * run) * dt); }                                       // two steps to stop from a run, half a step from a walk
    const s = B.speed * dt; B.vx = B.vz = 0;
    if (s > 1e-5) {
      const dx = Math.sin(B.go) * s, dz = Math.cos(B.go) * s, x0 = pos.x, z0 = pos.z;
      if (B.air && airBlocked) {
        if (!airBlocked(pos.x + dx, pos.z, pos.y, pos.x, pos.z)) pos.x += dx;
        if (!airBlocked(pos.x, pos.z + dz, pos.y, pos.x, pos.z)) pos.z += dz;
      } else {
        if (!blocked?.(pos.x + dx, pos.z, pos.y)) pos.x += dx;
        if (!blocked?.(pos.x, pos.z + dz, pos.y)) pos.z += dz;
      }
      B.vx = (pos.x - x0) / dt; B.vz = (pos.z - z0) / dt; const got = Math.hypot(pos.x - x0, pos.z - z0) / s;
      if (got < .98) { B.hit = true; if (got < .35) B.speed = B.speed > .6 ? B.speed * Math.exp(-dt * 14) : 0; }       // a wall takes the speed away
    }
    // Cancel groundAt's step allowance in flight. Only land on a surface
    // crossed from above. A jump near a ledge cannot snap up to its top.
    const gy = ground(pos.x, pos.z, pos.y + (B.air ? -.45 + 1e-6 : .1));
    if (!B.air && gy > -90 && pos.y - gy > .46) { B.air = true; vy = 0; }
    if (B.air) {
      vy -= 13 * dt;
      const top = vy > 0 && ceilingAt ? ceilingAt(pos.x, pos.z, pos.y) : Infinity;
      pos.y += vy * dt;
      if (pos.y > top) { pos.y = top; vy = 0; }
      if (vy < 0 && gy > -90 && pos.y <= gy) {
        pos.y = gy; B.air = false; B.landed = clamp(-vy / 7, .3, 1); vy = 0;
      }
    } else if (gy > -90) pos.y += (gy - pos.y) * (1 - Math.exp(-dt * 16));
  }
  return B;
}
