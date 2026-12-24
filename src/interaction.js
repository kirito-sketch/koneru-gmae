// Tests the open segment from chest to interaction anchor in the box's local frame.
// Permit the final palm's length for handles embedded in doors or stone.
export function clearReach(world, pos, target) {
  const dx = target.x - pos.x, dz = target.z - pos.z;
  const length = Math.hypot(dx, dz);
  if (length < .01) return true;
  const top = pos.y + 1.18, dy = Math.max(target.y + .35, pos.y + .42) - top;
  for (const list of [world.walls, world.blocks]) {
    if (!list) continue;
    for (const b of list) {
      const rotated = b.c !== undefined;
      const c = rotated ? b.c : 1, s = rotated ? b.s : 0;
      const x = pos.x - (rotated ? b.x : (b.x0+b.x1)/2);
      const z = pos.z - (rotated ? b.z : (b.z0+b.z1)/2);
      const w = rotated ? b.w : (b.x1-b.x0)/2, d = rotated ? b.d : (b.z1-b.z0)/2;
      let lo = 0, hi = 1 - Math.min(.32/length,.25);
      const slab = (a,v,min,max) => {
        if (Math.abs(v)<1e-8) return a >= min && a <= max;
        const p = (min-a)/v, q = (max-a)/v;
        lo = Math.max(lo,Math.min(p,q)); hi = Math.min(hi,Math.max(p,q));
        return lo < hi;
      };
      if (slab(top,dy,b.y0,b.y1) && slab(x*c-z*s,dx*c-dz*s,-w,w) &&
          slab(x*s+z*c,dx*s+dz*c,-d,d)) return false;
    }
  }
  return true;
}
export function reachable(ch, pos, o) {
  return !!o && Math.abs(o.y-pos.y)<2.6 && Math.hypot(o.x-pos.x,o.z-pos.z)<o.r &&
    !!o.t() && (!ch.stage || clearReach(ch.world,pos,o));
}
export function pickNear(ch, pos, face, previous) {
  let best = null, score = Infinity;
  for (const o of ch.things) {
    if (!reachable(ch,pos,o)) continue;
    const x = o.x-pos.x, z = o.z-pos.z, d = Math.hypot(x,z);
    const facing = (x*Math.sin(face)+z*Math.cos(face))/Math.max(.01,d);
    const value = ch.stage ? d - .10*facing - (o===previous ? .09 : 0) - (o.priority||0) : d;
    if (value<score) { best=o; score=value; }
  }
  return best;
}
