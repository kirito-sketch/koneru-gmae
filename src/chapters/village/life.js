// The village going about its day: crows, wind, a bicycle somewhere, a rope that creaks. Every sound here has something to see,
// and is put into words as well, with an arrow to where it came from, for anyone playing without sound.
import * as THREE from 'three';
import { M, Build, U, clamp, smooth } from '../../kit.js';
import { makeAmbience } from './sound.js';
import { NEEM, WELL } from './plan.js';
import { CAPS } from './words.js';
import { say } from '../../talk.js';

// Three crows from four shapes: however many there are, they cost four draw calls
function makeCrows(root, n) {
  const ball = (b, x, y, z, w, h, d, c, r = [0, 0, 0]) => b.add(new THREE.SphereGeometry(1, 8, 6), [x, y, z], r, [w, h, d], c), body = new Build(), head = new Build(), jaw = new Build(), wing = new Build();
  ball(body, 0, .105, 0, .058, .062, .115, 0x23242a, [-.35, 0, 0]); body.add(new THREE.ConeGeometry(.05, .15, 5), [0, .085, -.155], [-Math.PI / 2 - .12, 0, 0], [1, 1, .4], 0x1a1b20); for (const s of [-1, 1]) body.cyl(s * .022, 0, .01, .005, .005, .06, 4, 0x3a3634);
  ball(head, 0, .02, .01, .040, .040, .046, 0x4b4a4e); head.add(new THREE.ConeGeometry(.015, .075, 5), [0, .020, .080], [Math.PI / 2, 0, 0], undefined, 0x17171a); for (const s of [-1, 1]) ball(head, s * .030, .030, .028, .007, .007, .007, 0x08080a); jaw.add(new THREE.ConeGeometry(.010, .060, 4), [0, -.004, .030], [Math.PI / 2, 0, 0], undefined, 0x141416);
  wing.box(.11, 0, -.03, .22, .010, .11, 0x1f2026, [0, .12, 0], .004); wing.box(.26, 0, -.06, .14, .008, .085, 0x18191e, [0, .35, 0], .003);
  const mk = (b, k) => { const m = new THREE.InstancedMesh(b.geometry(), M.plain, k); m.frustumCulled = false; root.add(m); return m; }, parts = [mk(body, n), mk(head, n), mk(jaw, n), mk(wing, n * 2)];
  const birds = Array.from({ length: n }, () => { const g = new THREE.Group(), h = new THREE.Group(), j = new THREE.Group(), L = new THREE.Group(), R = new THREE.Group(); h.position.set(0, .158, .085); j.position.set(0, .012, .040); L.position.set(.042, .125, .03); R.position.set(-.042, .125, .03); h.add(j); g.add(h, L, R); g.scale.setScalar(1.25); return { g, head: h, jaw: j, L, R, call: -1, fly: -1, from: new THREE.Vector3(), to: new THREE.Vector3(), a: 0 }; });
  return { birds, place() { birds.forEach((c, i) => { c.g.updateMatrixWorld(true); [c.g, c.head, c.jaw].forEach((o, k) => parts[k].setMatrixAt(i, o.matrixWorld)); parts[3].setMatrixAt(i * 2, c.L.matrixWorld); parts[3].setMatrixAt(i * 2 + 1, c.R.matrixWorld); }); parts.forEach(p => { p.instanceMatrix.needsUpdate = true; }); } };
}

export function makeLife(G, root, A) {
  const { snd, opt, E, V, P } = G, amb = makeAmbience(snd), v = new THREE.Vector3(), T = () => U.uTime.value; let seed = 41; const rnd = (a, b) => a + (b - a) * ((seed = seed * 16807 % 2147483647) / 2147483647);
  // where each crow sits: on the wires, on a ridge, on the dry channel
  const ROOF = [7.75, 4.93, 7.6], SEATS = [[-4.0, 6.80, -9.55], [4.6, 3.60, -11.6], [-1.42, .26, .35]], flock = makeCrows(root, 3), crows = SEATS.map((p, i) => { const c = flock.birds[i]; c.g.position.set(...p); c.a = c.g.rotation.y = [2.6, .4, -2.2][i]; return c; });
  let within = false, next = {}, shown = {}, hide = 0, creak = -9; const plan = () => { const t = T(); next = { caw: t + rnd(7, 11), bell: t + rnd(24, 34), rope: t + rnd(14, 20), leaves: t + rnd(3, 5) }; };
  // where a sound is, seen from the camera: [left to right, loudness, angle on the screen]
  function where(p, reach = 9) { const c = E.cam.position; v.set(p.x - c.x, 0, p.z - c.z); const d = Math.hypot(v.x, v.z, (p.y ?? 0) - c.y), a = Math.atan2(v.x, v.z) - (V.C.yaw + Math.PI); return [-Math.sin(a) * smooth(0, 3, d) * .85, 1 / (1 + (d / reach) ** 2), a]; }
  function cap(key, p, gap = 45) { const t = T(); if (opt.captions === 'Off' || t < (shown[key] ?? -1)) return; shown[key] = t + gap; const e = G.$('cap'), i = document.createElement('i'); e.textContent = say(CAPS[key], opt); if (p) { const a = where(p)[2]; i.style.transform = `rotate(${(a * -180 / Math.PI - 90).toFixed(0)}deg)`; e.append(i); } e.className = 'on'; hide = t + 3.4; }
  const L = {
    wheel: 0, amb, crows, cap, night: 0, // night: how far the evening has come. The crows go quiet, the wind drops and the crickets begin
    roost(v) { crows.forEach((c, i) => { if (i === 2 && v) c.g.position.set(...ROOF); }); },
    clay(p, k = 1) { const [x, d] = where(p); amb.clay(x, k * Math.max(.12, d)); if (d < .8) cap('clay', p); },
    rope(p, k = 1, d) { const [x, q] = where(p); amb.rope(x, k * q, d); creak = T(); cap('rope', p, 60); },
    pour(p, d) { const [x, q] = where(p); amb.pour(x, q, d); },
    inside(v2) { within = v2; }, quiet() { L.night = 0; plan(); shown = {}; G.$('cap').className = ''; crows.forEach((c, i) => { c.fly = c.call = -1; c.g.position.set(...SEATS[i]); }); },
    step(dt, t) {
      const x = NEEM[0] - P.pos.x, z = NEEM[1] - P.pos.z, gust = .6 + .4 * Math.sin(t * .35 + NEEM[0] * .03), wind = gust * (.35 + .65 / (1 + (Math.hypot(x, z) / 8) ** 2)); amb.level((G.playing ? wind : wind * .6) * (1 - .55 * L.night), within, G.playing ? smooth(.45, .85, L.night) : 0); if (hide && t > hide) { hide = 0; G.$('cap').className = ''; } if (!next.caw) plan();
      // the rope and its pulley give a little whenever they creak
      const k = Math.max(0, 1 - (t - creak) / 1.1); A.wheel.rotation.x = L.wheel + Math.sin((t - creak) * 5) * .16 * k;
      for (const c of crows) { // calling: chest down, throat out, beak open once for each caw
        const q = c.call >= 0 ? t - c.call : 9, beat = q < 1.5 ? Math.max(0, Math.sin(q * 6.283 / .5)) : 0; if (q > 1.6) c.call = -1; c.jaw.rotation.x = beat * .55; c.head.rotation.x = -beat * .25; c.head.position.z = .085 + beat * .025; if (c.fly < 0) { c.g.rotation.x = beat * .16; c.head.rotation.y = Math.sin(Math.floor(t * .7 + c.a * 3) * 2.4) * .8 * (1 - Math.min(1, beat * 2)); c.L.rotation.set(0, 1.52, -.30); c.R.rotation.set(0, Math.PI - 1.52, .30); c.L.scale.setScalar(.62); c.R.scale.setScalar(.62); }
        else { const u = clamp((t - c.fly) / 2.6), e = smooth(0, 1, u), f = Math.sin(t * 34) * .9 * (1 - .6 * u); c.g.position.lerpVectors(c.from, c.to, e); c.g.position.y += Math.sin(Math.PI * u) * .9; c.g.rotation.set(-.25 * (1 - u), Math.atan2(c.to.x - c.from.x, c.to.z - c.from.z), 0); c.L.scale.setScalar(1); c.R.scale.setScalar(1); c.L.rotation.set(0, 0, f); c.R.rotation.set(0, Math.PI, f); if (u >= 1) c.fly = -1; } } if (!within) flock.place();
      if (within || !G.playing) return;
      if (L.night < .55 && t > next.caw) { next.caw = t + rnd(17, 34) * (1 + L.night * 2); const c = crows[Math.floor(rnd(0, 2.99))]; if (c.fly < 0) { c.call = t; const p = c.g.position, [a, d] = where(p, 14); amb.caw(a, d * .8, rnd(0, 1) > .5 ? 3 : 2); cap('crow', p, 50); } }
      if (L.night < .5 && t > next.bell) { next.bell = t + rnd(70, 110); const p = { x: -12, y: 1, z: -26 }, [a] = where(p); amb.bicycle(a, .10); cap('bicycle', p); }
      if (L.night < .7 && t > next.rope) { next.rope = t + rnd(22, 40); if (Math.hypot(P.pos.x - WELL[0], P.pos.z - WELL[1]) < 11) L.rope({ x: WELL[0], y: 2.4, z: WELL[1] }, .8); }
      if (t > next.leaves) { next.leaves = t + 200; cap('leaves', { x: NEEM[0], y: 5, z: NEEM[1] }, 190); }
      // the one on the ground does not wait for him
      const c = crows[2]; if (c.fly < 0 && c.g.position.y < 1 && Math.hypot(c.g.position.x - P.pos.x, c.g.position.z - P.pos.z) < 2.9) { c.fly = t; c.from.copy(c.g.position); c.to.set(...ROOF); const [a, d] = where(c.from); amb.wings(a, d); cap('wings', c.from); }
    },
    dispose() { amb.stop(); G.$('cap').className = ''; },
  };
  return L;
}
