// Keys, pointer, stick and buttons. Listeners are added once and always speak to the current chapter.
import { reachable } from './interaction.js';
import * as THREE from 'three';

export function makeInput(G) {
  const { $, P, V, ui, opening } = G, view = $('view'), key = P.key;
  const film = () => G.chapter?.filming, ready = () => G.chapter && !G.moving;

  addEventListener('keydown', e => {
    const tag = e.target.closest?.('button'); if (/Arrow|Space/.test(e.code) && !(tag && e.code === 'Space')) e.preventDefault(); if (!ready()) return;
    if (opening.telling) { if (e.code === 'Escape' || e.code === 'Enter') { e.preventDefault(); opening.end(); } return; }
    if (opening.reading) { if (e.code === 'Escape' || e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); opening.arrive(); } return; }
    if (G.talk?.on) { G.talk.key(e); return; }
    if (film() && !ui.panel) { if (/Enter|Escape|Space|KeyE/.test(e.code) && !e.repeat) { e.preventDefault(); G.chapter.next(); } return; }
    if (ui.panel || !G.playing) { if (e.code === 'ArrowDown' || e.code === 'KeyS') ui.pick(1); if (e.code === 'ArrowUp' || e.code === 'KeyW') ui.pick(-1); if ((e.code === 'Escape' || (e.code === 'KeyI' && ui.panel === 'journal')) && ui.panel) ui.shut(); return; }
    if (tag && e.code === 'Enter') return; key[e.code] = true; if (e.repeat) return;
    if (e.code === 'KeyI') ui.open('journal'); if (e.code === 'Escape' || e.code === 'KeyP') ui.open('pause'); if (e.code === 'Space') P.jump = .14;
    if ((e.code === 'KeyE' || e.code === 'Enter') && P.near && !V.cut) { P.halt(); use(P.near); }
  });
  addEventListener('keyup', e => key[e.code] = false); addEventListener('blur', () => { for (const k in key) key[k] = false; });
  const use = t => {
    if (!ready() || !G.playing || G.talk?.on || film() || ui.panel || P.busy > 0 || P.air || !reachable(G.chapter,P.pos,t)) return;
    P.halt(); P.look(t); t.f();
  };

  const ptr = new Map(); let moved = 0, pinch = 0, hovT = 0;
  view.addEventListener('pointerdown', e => { view.setPointerCapture?.(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); if (ptr.size === 1) moved = 0; });
  view.addEventListener('pointermove', e => {
    if (!ready()) return; const p = ptr.get(e.pointerId); if (!p) { hover(e); return; }
    const dx = e.clientX - p[0], dy = e.clientY - p[1]; moved += Math.abs(dx) + Math.abs(dy); p[0] = e.clientX; p[1] = e.clientY;
    if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) V.zoom(pinch / d); pinch = d; moved = 99; } else if (moved > 8) V.turn(dx, dy);
  });
  const up = e => {
    const had = ptr.delete(e.pointerId); pinch = 0; if (!had || e.type !== 'pointerup' || moved >= 8 || ui.panel || !ready()) return;
    if (G.talk?.on) { G.talk.next(); return; } if (film()) { G.chapter.next(); return; } if (G.playing && (!V.cut || V.free)) { V.clearCut(); go(e); }
  };
  view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up); view.addEventListener('wheel', e => { e.preventDefault(); V.zoom(Math.exp(e.deltaY * .001)); }, { passive: false });

  const ray = new THREE.Raycaster(), nd = new THREE.Vector2(), sp = new THREE.Sphere(), hit = new THREE.Vector3();
  const aim = e => { nd.set(e.clientX / G.E.W * 2 - 1, 1 - e.clientY / G.E.H * 2); ray.setFromCamera(nd, G.E.cam); let best, score = Infinity;
    for (const t of G.chapter.things) {
      if (t.fallback || !t.t()) continue;
      sp.center.set(t.x, t.y, t.z); sp.radius = 1.05;
      if (!ray.ray.intersectSphere(sp, hit)) continue;
      const value = ray.ray.distanceToPoint(sp.center) + .06*hit.distanceTo(ray.ray.origin) - (t.priority||0)*.1;
      if (value < score) { best = t; score = value; }
    }
    return best; };
  function hover(e) { if (!G.playing || performance.now() - hovT < 60) return; hovT = performance.now(); const w = G.chapter.world; view.style.cursor = aim(e) || (!w.floorUnder(ray.ray) && w.waterUnder(ray.ray)) ? 'pointer' : 'default'; }
  function go(e) {
    const t = aim(e), { world, phys } = G.chapter, { pos } = P; if (t) { P.after = t; P.route(t.x, t.z); if (reachable(G.chapter,pos,t)) { P.halt(); P.after = null; use(t); } return; }
    const s = world.floorUnder(ray.ray);
    if (!s) { const w = world.waterUnder(ray.ray); if (w && phys.count('pebble') < 6) { P.halt(); P.look({ x: w[0], z: w[1] }); G.hero.reach('touch'); G.chapter.later(() => phys.toss(new THREE.Vector3(pos.x + Math.sin(P.face) * .5, pos.y + 1.5, pos.z + Math.cos(P.face) * .5), new THREE.Vector3(w[0], Math.max(world.water.level.y, world.water.bed), w[1])), 180); } return; }
    P.after = null; P.route(s[0], s[1]); const l = P.path[P.path.length - 1]; if (l) P.point(l, s[2]);
  }

  { // the on-screen stick
    const s = $('stick'), k = $('knob'); let id = null;
    const mv = e => { if (e.pointerId !== id) return; const r = s.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } P.stick = [x, y]; k.style.transform = `translate(${x * 34}px,${y * 34}px)`; }, end = e => { if (e.pointerId === id) { id = null; P.stick = null; k.style.transform = ''; } };
    s.addEventListener('pointerdown', e => { id = e.pointerId; s.setPointerCapture(id); mv(e); }); s.addEventListener('pointermove', mv); s.addEventListener('pointerup', end); s.addEventListener('pointercancel', end); if (G.touch) G.body.add('touch');
  }
  $('prompt').onclick = () => P.near && !V.cut && use(P.near); $('bag').onclick = () => ui.open('journal'); $('pauseB').onclick = () => ui.open('pause');
}
