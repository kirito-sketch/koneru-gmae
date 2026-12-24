// Vinay in the world: walking, running, jumping, and noticing what he can use.
import { pickNear, reachable } from './interaction.js';
import * as THREE from 'three';
import { U, clamp } from './kit.js';
import { makeBody, PACE } from './vinay/body.js';

export function makePlayer(G) {
  const { hero, snd } = G, pos = new THREE.Vector3(), vel = new THREE.Vector3(), old = new THREE.Vector3(), v3 = new THREE.Vector3();
  const body = makeBody(pos); let stuck = 0, again = 0, shown = '', half = 110;
  // the ring where he was told to go
  const mark = new THREE.Mesh(new THREE.RingGeometry(.2, .27, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.7, .7), transparent: true, depthWrite: false })); mark.visible = false; mark.layers.set(1); mark.userData.t = 0; G.E.scene.add(mark);
  const KEYS = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];

  const P = {
    pos, vel, key: {}, stick: null, jump: 0, busy: 0, path: [], after: null, near: null, mark, cap: 0, // cap: the fastest he can go with his hands full
    get face() { return body.face; }, set face(a) { body.face = a; }, get speed() { return body.speed; }, get air() { return body.air; }, get steered() { return P.stick || P.path.length || KEYS.some(k => P.key[k]); },
    halt() { P.path = []; P.after = null; mark.userData.t = 0; }, look(t) { P.face = Math.atan2(t.x - pos.x, t.z - pos.z); },
    route(x, z) { again = 2; P.goal = [x, z]; P.path = G.chapter.world.route(pos, x, z); },
    // put him somewhere at once
    set([x, y, z], face) { pos.set(x, y, z); P.face = face; body.still(); hero.reset(); },
    stand(x, y, z, a) { pos.set(x, y, z); P.face = a; body.still(); P.path = []; P.after = null; hero.root.rotation.y = a; hero.root.position.copy(pos); hero.reset(); },
    calm() { P.path = []; P.after = P.near = null; body.still(); P.busy = P.cap = 0; mark.userData.t = 0; for (const k in P.key) P.key[k] = false; },
    point(l, y) { mark.position.set(l[0], G.chapter.world.groundAt(l[0], l[1], y + .2) + .05, l[1]); mark.userData.t = 1; },

    move(dt, t, live) {
      const { V, chapter: { world, phys } } = G, { groundAt, blocked, airBlocked, ceilingAt } = world, key = P.key; let mx = 0, mz = 0, want = 0, steer = false;
      if (live && P.busy <= 0) {
        let x = (key.KeyD || key.ArrowRight ? 1 : 0) - (key.KeyA || key.ArrowLeft ? 1 : 0), y = (key.KeyS || key.ArrowDown ? 1 : 0) - (key.KeyW || key.ArrowUp ? 1 : 0); if (P.stick) [x, y] = P.stick; const l = Math.hypot(x, y);
        if (l > .15) { P.path = []; P.after = null; const c = Math.cos(V.C.yaw), s = Math.sin(V.C.yaw); mx = (x * c + y * s) / l; mz = (-x * s + y * c) / l; want = P.stick ? (l > .9 ? PACE.run : PACE.walk * clamp(l / .75, .5, 1)) : key.ShiftLeft || key.ShiftRight ? PACE.run : PACE.walk; }
        else if (P.path.length) {
          const path = P.path, p = path[0], dx = p[0] - pos.x, dz = p[1] - pos.z, d = Math.hypot(dx, dz); let L = d; for (let i = 1; i < path.length; i++) L += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
          if (d < (path.length > 1 && Math.abs(path[1][2] - p[2]) > .2 ? .07 : .14 + (path.length > 1 ? P.speed * .05 : 0))) path.shift(); else { mx = dx / d; mz = dz / d; steer = true; want = Math.min(L > 4.5 || (P.speed > 2.6 && L > 1.4) ? PACE.run : PACE.walk, .5 + L * 3.2); if (path.length > 1) { const q = path[1], bend = 1 - (dx * (q[0] - p[0]) + dz * (q[1] - p[1])) / (d * Math.hypot(q[0] - p[0], q[1] - p[1]) || 1); want = Math.min(want, 1.7 + d * 3 + 3.4 * Math.max(0, 1 - bend * 1.4)); } } if (P.after && Math.hypot(P.after.x - pos.x, P.after.z - pos.z) < P.after.r * .8 && reachable(G.chapter,pos,P.after)) P.path = [];
        }
        if (P.after && !P.path.length) { const a = P.after; P.after = null; if (!P.air && reachable(G.chapter,pos,a)) { P.look(a); a.f(); want = 0; } else if (G.chapter.stage && a.t()) G.ui.say('Move closer to the open side.', 2); }
        if (P.cap) { want = Math.min(want, P.cap); P.jump = 0; } if (P.jump && body.leap()) { P.jump = 0; snd.jump(); }
      }
      const exitGround = G.chapter.exitGround;
      if (!exitGround) body.step(dt, { x: mx, z: mz, want, steer, ground: groundAt, blocked, airBlocked, ceilingAt });
      if (want && !P.air && blocked(pos.x, pos.z, pos.y)) { const o = world.out(pos.x, pos.z, pos.y); if (o) { const d = Math.hypot(o[0] - pos.x, o[1] - pos.z), k = Math.min(1, 1.1 * dt / (d || 1)); pos.x += (o[0] - pos.x) * k; pos.z += (o[1] - pos.z) * k; } } // never held fast by something he has come too close to
      if (P.path.length && want && Math.hypot(pos.x - old.x, pos.z - old.z) < P.speed * dt * .15 + .0004) { stuck += dt; if (stuck > .6) { stuck = 0; P.path = again-- > 0 && P.goal ? world.route(pos, ...P.goal) : []; } } // held up by a corner: look for the way once more
      else stuck = 0;
      if (body.landed) { hero.land(body.landed); phys.puff(pos.x, pos.y + .05, pos.z, 8, 0xcbb59a, .8, .25, .1); }
      vel.copy(pos).sub(old).divideScalar(Math.max(dt, .001)); if (vel.length() > 12) vel.set(0, 0, 0);
      const root = hero.root; root.position.copy(pos); root.rotation.y = P.face; root.updateMatrixWorld();
      hero.update(dt, { air: P.air, look: P.glance || 0, ground: exitGround || ((x, z) => { const g = groundAt(x, z, pos.y + .25); return g < -90 ? pos.y : g; }) }); U.uFeet.value.copy(pos);
    },
    before(dt) { P.busy = Math.max(0, P.busy - dt); P.jump = Math.max(0, P.jump - dt); old.copy(pos); },
    fadeMark(dt) { const m = mark.userData; m.t = Math.max(0, (m.t || 0) - dt * (P.path.length ? .5 : 2.5)); mark.visible = m.t > 0; mark.material.opacity = m.t; mark.scale.setScalar(1.5 - m.t * .5); },
    // the closest thing within reach, and its prompt
    notice(live) {
      const near = live && !P.air && P.busy <= 0 ? pickNear(G.chapter,pos,P.face,P.near) : null; P.near = near;
      const e = G.$('prompt'), tx = near ? near.t() : ''; if (tx !== shown) { shown = tx; e.className = tx ? 'on' : ''; if (tx) G.$('ptext').textContent = tx; }
    },
    movePrompt() { const o = P.near; if (!o) return; const { W, H, cam } = G.E; v3.set(o.x, o.y + 1.45, o.z).project(cam); const el = G.$('prompt'); if (el.dataset.for !== shown + W) { el.dataset.for = shown + W; half = el.offsetWidth / 2; } el.style.transform = `translate(-50%,-50%) translate(${clamp((v3.x + 1) / 2 * W, half + 8, Math.max(half + 8, W - half - 8))}px,${clamp((1 - v3.y) / 2 * H, 130, H - 90)}px)`; },
  };
  // called by a boot at the moment it touches the ground, so the sound is never early or late
  hero.step = (side, hard, at) => { if (hard < .12) return; snd.step(hard > .7); if (hard > .7) G.chapter.phys.puff(at.x, at.y + .05, at.z, 3, 0xcbb59a, .25, .3, .1); };
  return P;
}
