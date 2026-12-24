// The camera: it follows Vinay, holds staged shots, and hands over to a chapter's own film when there is one.
import { lerp, clamp } from './kit.js';

export function makeCamera(G) {
  const { cam, PU } = G.E, C = { x: 0, y: 0, z: 0, yaw: 0, pit: 0, d: 20 };
  let cut = null, cutT = 0, cutEnd = null, t = 0, jolt = 0, hand = -9, room = 99; const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const V = {
    C, yaw: .44, pit: .49, dist: 19.5, free: false, shake: 0, hold: null, // hold: a framing a conversation asks for, kept until it lets go
    get cut() { return cut; }, clearCut() { cut = null; },
    // hold on a view for d seconds, then run f. Moving ends it early once V.free is set
    shot(s, d, f) { V.free = false; cut = s; cutT = d; cutEnd = f; G.P.halt(); },
    set([at, yaw, pit, d]) { Object.assign(C, { x: at[0], y: at[1], z: at[2], yaw, pit, d }); },
    turn(dx, dy) { const v = G.chapter.view, [lo, hi] = v.pits || [.20, 1.0]; hand = t; V.yaw = v.round ? V.yaw - dx * .005 : clamp(V.yaw - dx * .005, v.yaw - v.left, v.yaw + v.right); V.pit = clamp(V.pit + dy * .004, lo, hi); },
    zoom(k) { const [lo, hi] = G.chapter.view.range || [8, 30]; V.dist = clamp(V.dist * k, lo, hi); },
    // how much free air there is from him towards a camera at this angle
    air(yaw, most = 5) { const w = G.chapter.world, p = G.P.pos, y = p.y + (G.chapter.view.look?.[1] ?? 1.4); let k = .5; for (; k < most; k += .25) if (w.solid?.(p.x + Math.sin(yaw) * k, y + Math.sin(V.pit) * k, p.z + Math.cos(yaw) * k)) break; return k; },
    // look the way he looks, from behind him. With a wall at his back, from the nearest side that has room
    behind(now) { V.yaw = G.P.face + Math.PI; if (G.chapter.view.bump) { const want = Math.min(3.4, V.dist); let best = V.yaw, most = 0; for (const o of [0, .45, -.45, .9, -.9, 1.35, -1.35, 1.8, -1.8]) { const k = V.air(V.yaw + o, want); if (k > most + .3) { most = k; best = V.yaw + o; } if (most >= want) break; } V.yaw = best; } if (now) { const v = G.chapter.view, p = G.P.pos; Object.assign(C, { x: p.x + v.look[0], y: p.y + v.look[1], z: p.z + v.look[2], yaw: V.yaw, pit: V.pit, d: V.dist }); } },
    home() { const v = G.chapter.view; V.yaw = v.yaw; V.pit = v.pit; V.dist = v.dist; V.hold = null; hand = -9; room = 99; cut = cutEnd = null; V.shake = 0; V.free = false; },
    place() { const c = Math.cos(C.pit), j = jolt, D = Math.min(C.d, room); cam.position.set(C.x + Math.sin(C.yaw) * c * D + Math.sin(t * 61) * j, C.y + Math.sin(C.pit) * D + Math.sin(t * 73) * j, C.z + Math.cos(C.yaw) * c * D); cam.lookAt(C.x, C.y, C.z); cam.updateMatrixWorld(); },
    step(dt, time) {
      const { P, E, chapter: ch } = G, { W, H } = E, T = ch.title, calm = G.calm(); t = time;
      const film = ch.film?.(W < H ? 1.42 : W / H < 1.4 ? 1.15 : 1);
      if (film) { const [v, jump] = film, k = jump ? 1 : 1 - Math.exp(-dt * 5);['x', 'y', 'z', 'yaw', 'pit', 'd'].forEach((n, i) => C[n] = lerp(C[n], v[i], k)); }
      else {
        let g;
        if (!G.playing) g = { x: T[0][0], y: T[0][1], z: T[0][2], yaw: T[1] + (calm ? 0 : Math.sin(t * .13) * .09), pit: T[2] + (calm ? 0 : Math.sin(t * .1) * .025), d: T[3] };
        else if (cut) { g = { x: cut[0][0], y: cut[0][1], z: cut[0][2], yaw: cut[1], pit: cut[2], d: cut[3] }; cutT -= dt; if (cutT <= 0) { const f = cutEnd; cut = cutEnd = null; f?.(); } }
        else if (V.hold) { const h = V.hold; h.live?.(); g = { x: h[0][0], y: h[0][1], z: h[0][2], yaw: C.yaw + wrap(h[1] - C.yaw), pit: h[2], d: h[3] * (W < H ? 1.65 : 1) }; }
        else { if (ch.view.round) C.yaw = V.yaw + wrap(C.yaw - V.yaw); // Only routed travel may steer yaw. Manual input is relative to this camera.
        if (P.path.length && ch.view.follow && !calm && t - hand > 1.4 && P.speed > .5) { const a = wrap(P.face + Math.PI - V.yaw); if (Math.abs(a) < 2.3) V.yaw += a * (1 - Math.exp(-dt * ch.view.follow * Math.min(1, P.speed / 1.9))); }
        const [lx, ly, lz] = ch.view.look; g = { x: P.pos.x + lx + Math.sin(P.face) * P.speed * .22, y: P.pos.y + ly, z: P.pos.z + lz + Math.cos(P.face) * P.speed * .22, yaw: V.yaw, pit: V.pit, d: V.dist * (W < H ? 1.25 : 1) }; }
        const k = 1 - Math.exp(-dt * (V.hold && !cut ? 3.2 : cut || !G.playing ? 1.9 : 7)); for (const i in g) C[i] = lerp(C[i], g[i], k);
      }
      V.shake = Math.max(0, V.shake - dt * .5); jolt = calm ? 0 : V.shake * V.shake * 3; 
      let far = 99; if (ch.view.bump && G.playing && !film) { const c = Math.cos(C.pit), ux = Math.sin(C.yaw) * c, uy = Math.sin(C.pit), uz = Math.cos(C.yaw) * c; for (let k = .5; k < C.d + .3; k += .2) if (ch.world.solid(C.x + ux * k, C.y + uy * k, C.z + uz * k)) { far = Math.max(1.1, k - .35); break; } } room = far < room ? far : lerp(Math.min(room, C.d), far, 1 - Math.exp(-dt * 3)); // in at once, out slowly
      V.place(); PU.focus.value = Math.min(C.d, room);
      const fg = ch.near; if (fg) { fg.visible = !film && W / H > 1.25; const hw = PU.asp.value.x * 2.4, hh = PU.asp.value.y * 2.4; fg.position.set(-hw + hh * 1.0, -hh * .06, -2.4); fg.scale.setScalar(hh); cam.updateMatrixWorld(); }
    },
  };
  return V;
}
