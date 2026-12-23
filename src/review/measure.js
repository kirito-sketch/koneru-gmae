// Measures what the eye complains about: boots that skate, sink or float. It uses the real skinned soles, for either version.
import * as THREE from 'three';
export function measure(actor, F, world, fps = 60) {
  const m = actor.hero.mesh, P = m.geometry.attributes.position, soles = [[], []], v = new THREE.Vector3(), prev = [null, null]; for (let i = 0; i < P.count; i++) if (P.getY(i) < .022) soles[P.getX(i) > 0 ? 0 : 1].push(i);
  const R = { slid: 0, moved: 0, worst: 0, sink: 0, held: 0, frames: F.length, both: 0, none: 0, float: 0, edge: 0, inside: 0 };
  F.forEach((f, n) => {
    actor.show(F, n / fps); let down = 0; if (n) R.moved += Math.hypot(f.p.x - F[n - 1].p.x, f.p.z - F[n - 1].p.z);
    soles.forEach((list, s) => {
      const pts = list.map(i => { v.fromBufferAttribute(P, i); m.applyBoneTransform(i, v); m.localToWorld(v); return [v.x, v.y, v.z, world.groundAt(v.x, v.z, v.y - .30), world.groundAt(v.x, v.z, f.p.y + .3) - v.y]; }), low = Math.min(...pts.map(p => p[1] - p[3])), on = low < .012, was = prev[s]; let deep = 0; const inn = pts.filter(p => p[4] > .02).length / pts.length; if (inn > R.inside) { R.inside = inn; R.inAt = n / fps; } for (const p of pts) deep = Math.min(deep, p[1] - p[3]); 
      if (on) { down++; R.held++; const under = pts.map((p, i) => i).filter(i => pts[i][1] - pts[i][3] < low + .008); R.sink = Math.min(R.sink, median(under.map(i => pts[i][1] - pts[i][3]))); if (was) { const d = median(under.map(i => Math.hypot(pts[i][0] - was[i][0], pts[i][2] - was[i][2]))); R.slid += d; if (d * fps > R.worst) { R.worst = d * fps; R.at = n / fps; } } } R.edge = Math.min(R.edge, deep); prev[s] = on ? pts : null;
    }); if (down === 2) R.both++; if (!down) R.none++;
  }); return { slidePerMetre: R.slid / Math.max(R.moved, .001), slid: R.slid, moved: R.moved, worstSpeed: R.worst, worstAt: R.at, sink: R.sink, deepest: R.edge, inside: R.inside, insideAt: R.inAt, bothDown: R.both / F.length, airborne: R.none / F.length };
}
const median = a => a.length ? a.sort((x, y) => x - y)[a.length >> 1] : 0;
