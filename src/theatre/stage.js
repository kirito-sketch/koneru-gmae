// The lamplit cloth: backdrop, soft shadows, the puppets, foreground, lamp light, and the cut-leather border.
import * as prop from './props.js';
import { mix, smooth, clamp } from './timeline.js';
const TAU = Math.PI * 2;

export function makeStage(cv, act) {
  const c = cv.getContext('2d'), fig = document.createElement('canvas'), f = fig.getContext('2d'), sh = document.createElement('canvas'), s = sh.getContext('2d'); let W = 0, H = 0, cached = [], key = '';
  const weave = document.createElement('canvas'); { weave.width = weave.height = 256; const w = weave.getContext('2d'); let q = 9; const r = () => (q = q * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 256; i += 2) { w.fillStyle = `rgba(60,20,0,${.03 + r() * .07})`; w.fillRect(i, 0, 1, 256); w.fillStyle = `rgba(60,20,0,${.03 + r() * .07})`; w.fillRect(0, i, 256, 1); } for (let i = 0; i < 500; i++) { w.fillStyle = `rgba(255,220,160,${r() * .09})`; w.fillRect(r() * 256, r() * 256, r() * 14, 1); } }
  // still scenery is painted once per screen size and then only moved
  function paint() {
    const k = Math.min(1.5, Math.max(...[0, 9, 14, 21].map(t => H / act.view(t, W, H).h))); cached = [...act.sets, act.near].map(l => { const o = document.createElement('canvas'), q = Math.min(k * (l === act.near ? .6 : 1), 2600 / l.box[2]); o.width = Math.ceil(l.box[2] * q); o.height = Math.ceil(l.box[3] * q); const x = o.getContext('2d'); x.scale(q, q); x.translate(-l.box[0], -l.box[1]); l.draw(x); return { l, o }; });
    fig.width = W; fig.height = H; sh.width = Math.ceil(W / 7); sh.height = Math.ceil(H / 7);
  }
  const S = {
    camera(t) { const v = act.view(t, W, H), k = H / v.h; return { k, x: W / 2 - v.x * k, y: H * v.ground, v }; },
    // calm: hold one framing per scene instead of moving. opt: { hide, only, bones, pins, boxes } for the review page
    draw(t, clock, { calm = false, fade = 1, opt = {} } = {}) {
      if (key !== cv.width + 'x' + cv.height) { W = cv.width; H = cv.height; key = W + 'x' + H; paint(); }
      const vt = calm ? (t < 13.35 ? 9.6 : t < 19.66 ? 16.5 : 21.8) : t, cam = S.camera(vt), layer = d => [cam.k, 0, 0, cam.k, W / 2 - (cam.v.x * d) * cam.k, cam.y];
      const fl = 1 + Math.sin(clock * 11) * .010 + Math.sin(clock * 17.3) * .008, on = smooth(0, 1.6, t), lx = W * .5, ly = cam.y - 330 * cam.k;
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.fillStyle = '#0a0402'; c.fillRect(0, 0, W, H); const col = (r, g, b) => `rgb(${r * fl * on | 0},${g * fl * on | 0},${b * fl * on | 0})`, g = c.createRadialGradient(lx, ly, 0, lx, ly, Math.max(W, H) * .66); g.addColorStop(0, col(255, 222, 146)); g.addColorStop(.45, col(243, 170, 76)); g.addColorStop(1, col(96, 34, 10)); c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalAlpha = .9; c.fillStyle = c.createPattern(weave, 'repeat'); c.fillRect(0, 0, W, H);
      c.imageSmoothingQuality = 'high'; for (const { l, o } of cached) { if (l === act.near || opt.only) continue; c.setTransform(...layer(l.depth)); c.globalAlpha = l.alpha * on * fade; c.drawImage(o, ...l.box); }
      f.setTransform(1, 0, 0, 1, 0, 0); f.clearRect(0, 0, W, H); f.setTransform(...layer(1)); if (opt.only) { const p = act.pose(t); p[opt.only].draw(f); } else { prop.floor(f, 1700); act.figures(f, t); }
      // a soft shadow on the cloth a little behind every figure
      s.globalCompositeOperation = 'source-over'; s.clearRect(0, 0, sh.width, sh.height); s.drawImage(fig, 0, 0, sh.width, sh.height); s.globalCompositeOperation = 'source-in'; s.fillStyle = '#3a1204'; s.fillRect(0, 0, sh.width, sh.height); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = .34 * on * fade; c.drawImage(sh, 9 * cam.k, 7 * cam.k, W, H);
      c.globalAlpha = on * fade; c.drawImage(fig, 0, 0);
      if (!opt.only) { for (const [i, [x, y, d]] of act.lamps.entries()) { c.setTransform(...layer(.9)); c.translate(x, y); prop.hangingLamp(c, d + 300); c.translate(0, -24); prop.flame(c, clock + i * 3.3, 1.05); }
        const nr = cached.find(q => q.l === act.near); c.setTransform(...layer(act.near.depth)); c.globalAlpha = .93 * on * fade; c.drawImage(nr.o, ...act.near.box); }
      // everything is lit by the same lamp
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'multiply'; const m = c.createRadialGradient(lx, ly, H * .18, lx, ly, Math.max(W * .62, H * .75)); m.addColorStop(0, 'rgb(255,250,236)'); m.addColorStop(.55, 'rgb(240,196,140)'); m.addColorStop(1, 'rgb(70,28,14)'); c.fillStyle = m; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over';
      if (opt.bones || opt.pins || opt.boxes) { const p = act.pose(t); c.setTransform(...layer(1)); for (const q of opt.only ? [p[opt.only]] : [p.N, p.B]) skeleton(c, q, opt); }
      return S;
    },
    get key() { return key; }, reset() { key = ''; },
  };
  return S;
}
// drawn over the puppets in the review page
export function skeleton(c, p, { bones, pins, boxes, names }) {
  if (boxes) { c.lineWidth = 2; c.strokeStyle = '#37e0ff'; c.setLineDash([8, 5]); c.strokeRect(...p.bounds()); c.setLineDash([]); }
  for (const n of p.order) { const b = p.bones[n], q = p.point(n); if (bones && b.parent) { const a = p.point(b.parent); c.lineWidth = 4; c.strokeStyle = 'rgba(20,255,170,.9)'; c.beginPath(); c.moveTo(...a); c.lineTo(...q); c.stroke(); }
    if (pins) { c.beginPath(); c.arc(q[0], q[1], 6, 0, TAU); c.fillStyle = '#ff2d6b'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); } if (names) { c.font = '15px sans-serif'; c.lineWidth = 4; c.strokeStyle = '#000'; c.strokeText(n, q[0] + 9, q[1] + 4); c.fillStyle = '#fff'; c.fillText(n, q[0] + 9, q[1] + 4); } }
}
// the row of cut-leather pennants above every scene
export function border(c, W, H, k, alpha) { c.setTransform(k, 0, 0, k, W / 2, 0); c.globalAlpha = alpha; const hw = W / k / 2; for (let i = -Math.ceil(hw / 60); i <= hw / 60; i++) { prop.hide(c, prop.P(`M${i * 60 - 30} -6L${i * 60 + 30} -6L${i * 60 + 24} 40L${i * 60} 74L${i * 60 - 24} 40Z`), i % 2 ? 'rgba(120,18,12,.96)' : 'rgba(30,60,52,.96)', 3); prop.flower(c, i * 60, 28, 9); prop.hole(c, i * 60, 56, 3); } c.globalAlpha = 1; c.resetTransform(); }
