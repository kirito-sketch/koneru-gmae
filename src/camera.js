// The camera: it follows Vinay, holds staged shots, and hands over to a chapter's own film when there is one.
import { lerp, clamp } from './kit.js';

export function makeCamera(G) {
  const { cam, PU } = G.E, C = { x: 0, y: 0, z: 0, yaw: 0, pit: 0, d: 20 };
  let cut = null, cutT = 0, cutEnd = null, t = 0, jolt = 0;
  const V = {
    C, yaw: .44, pit: .49, dist: 19.5, free: false, shake: 0,
    get cut() { return cut; }, clearCut() { cut = null; },
    // hold on a view for d seconds, then run f. Moving ends it early once V.free is set
    shot(s, d, f) { V.free = false; cut = s; cutT = d; cutEnd = f; G.P.halt(); },
    set([at, yaw, pit, d]) { Object.assign(C, { x: at[0], y: at[1], z: at[2], yaw, pit, d }); },
    turn(dx, dy) { const v = G.chapter.view; V.yaw = clamp(V.yaw - dx * .005, v.yaw - v.left, v.yaw + v.right); V.pit = clamp(V.pit + dy * .004, .20, 1.0); },
    zoom(k) { V.dist = clamp(V.dist * k, 8, 30); },
    home() { const v = G.chapter.view; V.yaw = v.yaw; V.pit = v.pit; V.dist = v.dist; cut = cutEnd = null; V.shake = 0; V.free = false; },
    place() { const c = Math.cos(C.pit), j = jolt; cam.position.set(C.x + Math.sin(C.yaw) * c * C.d + Math.sin(t * 61) * j, C.y + Math.sin(C.pit) * C.d + Math.sin(t * 73) * j, C.z + Math.cos(C.yaw) * c * C.d); cam.lookAt(C.x, C.y, C.z); cam.updateMatrixWorld(); },
    step(dt, time) {
      const { P, E, chapter: ch } = G, { W, H } = E, T = ch.title, calm = G.calm(); t = time;
      const film = ch.film?.(W < H ? 1.42 : W / H < 1.4 ? 1.15 : 1);
      if (film) { const [v, jump] = film, k = jump ? 1 : 1 - Math.exp(-dt * 5);['x', 'y', 'z', 'yaw', 'pit', 'd'].forEach((n, i) => C[n] = lerp(C[n], v[i], k)); }
      else {
        let g;
        if (!G.playing) g = { x: T[0][0], y: T[0][1], z: T[0][2], yaw: T[1] + (calm ? 0 : Math.sin(t * .13) * .09), pit: T[2] + (calm ? 0 : Math.sin(t * .1) * .025), d: T[3] };
        else if (cut) { g = { x: cut[0][0], y: cut[0][1], z: cut[0][2], yaw: cut[1], pit: cut[2], d: cut[3] }; cutT -= dt; if (cutT <= 0) { const f = cutEnd; cut = cutEnd = null; f?.(); } }
        else { const [lx, ly, lz] = ch.view.look; g = { x: P.pos.x + lx + Math.sin(P.face) * P.speed * .22, y: P.pos.y + ly, z: P.pos.z + lz + Math.cos(P.face) * P.speed * .22, yaw: V.yaw, pit: V.pit, d: V.dist * (W < H ? 1.25 : 1) }; }
        const k = 1 - Math.exp(-dt * (cut || !G.playing ? 1.9 : 7)); for (const i in g) C[i] = lerp(C[i], g[i], k);
      }
      V.shake = Math.max(0, V.shake - dt * .5); jolt = calm ? 0 : V.shake * V.shake * 3; V.place(); PU.focus.value = C.d;
      const fg = ch.near; if (fg) { fg.visible = !film && W / H > 1.25; const hw = PU.asp.value.x * 2.4, hh = PU.asp.value.y * 2.4; fg.position.set(-hw + hh * 1.0, -hh * .06, -2.4); fg.scale.setScalar(hh); cam.updateMatrixWorld(); }
    },
  };
  return V;
}
