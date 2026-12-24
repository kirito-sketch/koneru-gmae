// The renderer and everything that outlives a chapter: camera, sun, shadows, effects, picture quality.
import * as THREE from 'three';
import { U, M, clamp } from './kit.js';
import { makePost } from './post.js';
import { makeRipples } from './water.js';
import { makeShadows } from './shadow.js';

// Quality is a budget of pixels, not a multiple of the screen, so a huge monitor costs no more than a laptop.
const GFX = { Low: [.95e6, 0], Medium: [1.55e6, 1], High: [2.35e6, 1] };

export function makeEngine(G) {
  const R = new THREE.WebGLRenderer({ canvas: G.$('view'), antialias: false, powerPreference: 'high-performance' });
  R.toneMapping = THREE.NoToneMapping; R.outputColorSpace = THREE.LinearSRGBColorSpace; R.info.autoReset = false; R.setPixelRatio(1);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, .5, 900); scene.add(cam);
  U.uSun.value.set(.60, .60, .32).normalize();
  const sun = new THREE.DirectionalLight(new THREE.Color(1, .85, .66), 4.5); sun.position.copy(U.uSun.value).multiplyScalar(60); scene.add(sun, sun.target);
  const rip = makeRipples(R), shade = makeShadows(R, scene), post = makePost(R, scene, cam);
  const px = new Uint8Array(4), sync = () => { const gl = R.getContext(); R.setRenderTarget(null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };

  // where the sun stands; every place has its own hour
  const sunAt = (x = .60, y = .60, z = .32) => { U.uSun.value.set(x, y, z).normalize(); sun.position.copy(U.uSun.value).multiplyScalar(60); };

  const E = {
    sunAt, R, scene, cam, sun, rip, shade, post, PU: post.P, W: 0, H: 0, q: 1, auto: 1, shafts: 1, bad: 0,
    fixed: 0, tier: null, // only #look sets these: a pixel budget that nothing may lower, and full or thin leaves regardless of it
    size() {
      const W = E.W = innerWidth, H = E.H = innerHeight, gfx = GFX[G.opt.gfx], q = E.q = E.fixed ? Math.min(devicePixelRatio || 1, Math.sqrt(E.fixed / (W * H))) : Math.min(devicePixelRatio || 1, 1.6, Math.sqrt(gfx[0] / (W * H))) * E.auto;
      cam.aspect = W / H; cam.updateProjectionMatrix(); post.size(Math.max(2, Math.round(W * q)), Math.max(2, Math.round(H * q)));
      E.shafts = E.auto > .62 ? gfx[1] : 0; E.auto > .55 ? post.skip.delete('bloom') : post.skip.add('bloom'); post.P.sharp.value = q < 1.2 ? .42 : .28;
      const thin = E.tier ?? (G.opt.gfx === 'Low' || E.auto < .6); G.chapter?.thin(thin, thin ? .5 : G.opt.gfx === 'Medium' ? .8 : 1);
    },
    draw() { const C = G.V.C; shade.step(C.x, C.y, C.z); post.draw(); },

    // Everything a chapter can ever show is prepared behind the loading screen, never in the middle of a scene.
    // only: the part that is new, when a level starts in a place that is already standing
    async prepare(ch, breathe, bar, only) {
      const hid = []; (only || scene).traverse(o => { if (!o.visible && !o.userData.whole) { hid.push(o); o.visible = true; } });
      cam.layers.enableAll(); await R.compileAsync(only || scene, cam, scene).catch(() => { }); cam.layers.set(0); G.mark('compiled');
      const C = G.V.C, keep = { ...C }, undo = ch.showAll?.(), culled = []; (only || scene).traverse(o => { if (o.frustumCulled) { culled.push(o); o.frustumCulled = false; } }); E.draw(); await breathe(); culled.forEach(o => o.frustumCulled = true);
      if (!only) for (const v of ch.looks) { ['x', 'y', 'z', 'yaw', 'pit', 'd'].forEach((k, i) => C[k] = v[i]); G.V.place(); E.draw(); bar(.94 + .01 * C.d / 16); await breathe(); }
      undo?.(); hid.forEach(o => o.visible = false); Object.assign(C, keep);
    },
    // Time a few real frames and lower the resolution until they fit. Each place has its own cost.
    async measure(breathe) {
      E.auto = 1; E.bad = 0; E.size();
      for (let tries = 0; tries < 4; tries++) {
        const a = []; for (let i = 0; i < 6; i++) { G.step(.001); E.draw(); sync(); const t = performance.now(); E.draw(); E.draw(); sync(); if (i > 1) a.push((performance.now() - t) / 2); }
        const ms = a.sort((x, y) => x - y)[1]; window.__cost = ms; if (ms < 11 || E.auto < .5) break; E.auto = Math.max(.45, E.auto * clamp(Math.sqrt(9.5 / ms), .6, .92)); E.size(); await breathe();
      }
    },
    // The released rule takes a slow beat for a slow machine: a browser that saves battery shows 30 frames a second however little is asked of it,
    // so the picture is cut down for nothing, and never comes back. `wise` (only #look sets it, until it is approved) drops, looks whether that helped, and takes it back if not.
    wise: null, mind(raw) {
      if (raw > 300) return; const w = E.wise, top = w.top ??= E.auto; w.beat ??= 16.7; w.gaps.push(raw); w.calm += raw; if (raw > Math.max(21, w.beat * 1.3)) { E.bad = E.bad * .97 + 1; w.calm = 0; } else E.bad *= .97;
      const mid = () => [...w.gaps].sort((a, b) => a - b)[w.gaps.length >> 1]; if (w.gaps.length > 90) w.gaps.shift();
      if (w.trial && w.gaps.length >= 45) { // three steps down before judging: one alone seldom gains a whole beat of the screen
        if (mid() < w.trial.mid * .8) { w.trial = null; } else if (++w.trial.n < 4) E.auto = Math.max(.5, E.auto * .86); else { E.auto = w.trial.auto; w.beat = mid(); w.trial = null; } // no better for it: that is the screen's own beat
        E.bad = 0; w.gaps.length = 0; E.size(); return; }
      if (w.trial) return; if (E.bad > 5 && w.gaps.length >= 60 && E.auto > .5) { w.trial = { auto: E.auto, mid: mid(), n: 1 }; E.auto *= .86; E.bad = 0; w.calm = 0; w.wait = Math.min(120e3, (w.wait || 10e3) * 2); w.gaps.length = 0; E.size(); }
      else if (E.auto < top && w.calm > (w.wait || 20e3)) { E.auto = Math.min(top, E.auto / .86); w.calm = 0; w.gaps.length = 0; E.size(); } // a quiet stretch: try the better picture again
    },
    watch(raw) { if (E.wise && !E.fixed) return E.mind(raw); if (raw < 300 && !E.fixed) { E.bad = E.bad * .97 + (raw > 21 ? 1 : 0); if (E.bad > 5 && E.auto > .5) { E.auto *= .86; E.bad = 0; E.size(); } } },
  };
  addEventListener('resize', E.size); return E;
}

// Give back everything a chapter put on the graphics chip. Shared materials and pictures stay.
const MAPS = ['map', 'bumpMap', 'emissiveMap', 'alphaMap', 'normalMap'];
export function discard(root, keep) {
  const shared = new Set(Object.values(M));
  root.traverse(o => {
    o.geometry?.dispose(); if (o.isInstancedMesh) o.dispose(); o.skeleton?.dispose(); // people keep their bones in a small picture
    for (const m of [o.material].flat()) { if (!m || shared.has(m)) continue; for (const k of MAPS) if (m[k] && !keep.has(m[k])) m[k].dispose(); m.dispose(); }
  });
  root.removeFromParent();
}
