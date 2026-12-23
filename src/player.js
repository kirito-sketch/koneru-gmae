// Vinay in the world: walking, running, jumping, and noticing what he can use.
import * as THREE from 'three';
import { U, lerp, clamp } from './kit.js';

export function makePlayer(G) {
  const { hero, snd } = G, pos = new THREE.Vector3(), vel = new THREE.Vector3(), old = new THREE.Vector3(), v3 = new THREE.Vector3();
  let vy = 0, air = false, turn = 0, stuck = 0, shown = '';
  // the ring where he was told to go
  const mark = new THREE.Mesh(new THREE.RingGeometry(.2, .27, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.7, .7), transparent: true, depthWrite: false })); mark.visible = false; mark.layers.set(1); mark.userData.t = 0; G.E.scene.add(mark);
  const KEYS = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];

  const P = {
    pos, vel, key: {}, stick: null, jump: 0, busy: 0, face: 0, speed: 0, path: [], after: null, near: null, mark,
    get air() { return air; }, get steered() { return P.stick || P.path.length || KEYS.some(k => P.key[k]); },
    halt() { P.path = []; }, look(t) { P.face = Math.atan2(t.x - pos.x, t.z - pos.z); },
    route(x, z) { P.path = G.chapter.world.route(pos, x, z); },
    // put him somewhere at once
    set([x, y, z], face) { pos.set(x, y, z); P.face = face; }, 
    stand(x, y, z, a) { pos.set(x, y, z); P.face = a; P.speed = 0; P.path = []; P.after = null; hero.root.rotation.y = a; },
    calm() { P.path = []; P.after = P.near = null; P.speed = vy = 0; air = false; P.busy = 0; mark.userData.t = 0; for (const k in P.key) P.key[k] = false; },
    point(l, y) { mark.position.set(l[0], G.chapter.world.groundAt(l[0], l[1], y + .2) + .05, l[1]); mark.userData.t = 1; },

    move(dt, t, live) {
      const { V, chapter: { world, phys } } = G, { groundAt, blocked } = world, key = P.key; let mx = 0, mz = 0, want = 0;
      if (live && P.busy <= 0) {
        let x = (key.KeyD || key.ArrowRight ? 1 : 0) - (key.KeyA || key.ArrowLeft ? 1 : 0), y = (key.KeyS || key.ArrowDown ? 1 : 0) - (key.KeyW || key.ArrowUp ? 1 : 0); if (P.stick) [x, y] = P.stick; const l = Math.hypot(x, y);
        if (l > .15) { P.path = []; P.after = null; const c = Math.cos(V.C.yaw), s = Math.sin(V.C.yaw); mx = (x * c + y * s) / l; mz = (-x * s + y * c) / l; want = (key.ShiftLeft || key.ShiftRight || (P.stick && l > .9) ? 6.2 : 3.9) * Math.min(1, l); }
        else if (P.path.length) {
          const path = P.path, p = path[0], dx = p[0] - pos.x, dz = p[1] - pos.z, d = Math.hypot(dx, dz); let L = d; for (let i = 1; i < path.length; i++) L += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
          if (d < .14) path.shift(); else { mx = dx / d; mz = dz / d; want = Math.min(L > 4.5 ? 6.0 : 3.9, 1.0 + L * 4.5); } if (P.after && Math.hypot(P.after.x - pos.x, P.after.z - pos.z) < P.after.r * .8) P.path = [];
        }
        if (P.after && !P.path.length) { const a = P.after; P.after = null; if (Math.hypot(a.x - pos.x, a.z - pos.z) < a.r + .25) { P.look(a); a.f(); } }
        if (P.jump && !air) { P.jump = 0; vy = 4.7; air = true; snd.jump(); }
      }
      const ps = P.speed, speed = P.speed = lerp(ps, want, 1 - Math.exp(-dt * (air ? 2.5 : want ? 16 : 18))); turn = 0;
      if (want) { let d = Math.atan2(mx, mz) - P.face; d = Math.atan2(Math.sin(d), Math.cos(d)); turn = -d * 3; P.face += d * (1 - Math.exp(-dt * 18)); } const face = P.face;
      if (speed > .05) {
        const dx = want ? mx : Math.sin(face), dz = want ? mz : Math.cos(face), s = speed * dt, gy0 = air ? groundAt(pos.x, pos.z, pos.y) : pos.y; if (!blocked(pos.x + dx * s, pos.z, gy0)) pos.x += dx * s; if (!blocked(pos.x, pos.z + dz * s, gy0)) pos.z += dz * s;
        if (P.path.length && Math.hypot(pos.x - old.x, pos.z - old.z) < s * .15) { stuck += dt; if (stuck > .6) { P.path = []; stuck = 0; } } else stuck = 0;
      }
      const gy = groundAt(pos.x, pos.z, pos.y + .1);
      if (air) { vy -= 13 * dt; pos.y += vy * dt; if (vy < 0 && pos.y <= gy) { pos.y = gy; air = false; hero.land(clamp(-vy / 7, .3, 1)); snd.step(true); phys.puff(pos.x, pos.y + .05, pos.z, 8, 0xcbb59a, .8, .25, .1); } } else if (gy > -90) pos.y = lerp(pos.y, gy, 1 - Math.exp(-dt * 16));
      vel.copy(pos).sub(old).divideScalar(Math.max(dt, .001)); if (vel.length() > 12) vel.set(0, 0, 0);
      const root = hero.root; root.position.copy(pos); const ry = root.rotation.y; root.rotation.y = lerp(ry + Math.round((face - ry) / 6.28318) * 6.28318, face, 1 - Math.exp(-dt * 22)); root.updateMatrixWorld();
      hero.update(dt, speed, t, { air, turn, acc: (speed - ps) / Math.max(dt, .001), ground: (x, z) => { const g = groundAt(x, z, pos.y + .1); return g < -90 ? pos.y : g; } }); U.uFeet.value.copy(pos);
    },
    before(dt) { P.busy = Math.max(0, P.busy - dt); P.jump = Math.max(0, P.jump - dt); old.copy(pos); },
    fadeMark(dt) { const m = mark.userData; m.t = Math.max(0, (m.t || 0) - dt * (P.path.length ? .5 : 2.5)); mark.visible = m.t > 0; mark.material.opacity = m.t; mark.scale.setScalar(1.5 - m.t * .5); },
    // the closest thing within reach, and its prompt
    notice(live) {
      let near = null, bd = 9; if (live) for (const o of G.chapter.things) { const d = Math.hypot(o.x - pos.x, o.z - pos.z); if (d < o.r && d < bd && Math.abs(o.y - pos.y) < 2.6 && o.t()) { bd = d; near = o; } } P.near = near;
      const e = G.$('prompt'), tx = near ? near.t() : ''; if (tx !== shown) { shown = tx; e.className = tx ? 'on' : ''; if (tx) G.$('ptext').textContent = tx; }
    },
    movePrompt() { const o = P.near; if (!o) return; const { W, H, cam } = G.E; v3.set(o.x, o.y + 1.45, o.z).project(cam); G.$('prompt').style.transform = `translate(-50%,-50%) translate(${clamp((v3.x + 1) / 2 * W, 110, W - 110)}px,${clamp((1 - v3.y) / 2 * H, 130, H - 90)}px)`; },
  };
  hero.step = () => { const run = P.speed > 3.4; snd.step(run); if (run) G.chapter.phys.puff(pos.x, pos.y + .05, pos.z, 3, 0xcbb59a, .25, .3, .1); };
  return P;
}
