// Open the game with #look. The same village, the same spot, four versions to flip between:
//   A  as released, B  fixed resolution, C  B and the ground of the walk, D  C and the art pass, piece by piece.
// It is the real game: walk about, talk, play. Progress is kept apart from the real journey (see save.js).
import { dress, PIECES } from '../look/dress.js';
import { ROAD } from '../chapters/village/plan.js';

const NAMES = { A: 'Released game', B: 'Fixed resolution', C: 'B and the ground', D: 'C and the art' };
const VIEWS = { Arrival: { v: [[0, 1.67, 7], 0, .035, 7.2], at: [-2.35, 0, 7.05], tall: 1.42 }, Channel: { v: [[.2, 1.0, 4.5], .26, .07, 4.6], at: [-2.35, 0, 7.05], tall: 1.15 }, Well: { v: [[2.7, 1.25, 1.0], -.42, .09, 5.4], at: [1.2, 0, 3.0], tall: 1.42 }, 'Suri, three-quarter': { suri: .62, at: [1.2, 0, 3.0], tall: 1.15 }, 'Suri, profile': { suri: 1.571, at: [1.2, 0, 3.0], tall: 1.15 }, 'Lamp, Level 3': { lamp: true, at: [16.2, 0, 35.6], tall: 1.42 } };

export async function look(k) {
  const { G } = k, { E, V, P } = G, st = G.state, el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  if (G.chapter.id !== 'village' && G.chapter.id !== 'well' && G.chapter.id !== 'survey') return;
  const heap = performance.getEntriesByType('resource').length, D = await dress(k), extra = performance.getEntriesByType('resource').slice(heap).filter(r => /\/look\//.test(r.name)).reduce((a, r) => a + (r.encodedBodySize || 0), 0);
  // full or thin, the new pieces follow the same switch as the old ones
  const thinner = k.A.thinner; k.A.thinner = low => { thinner(low); D.thin(low); D.refresh(); };

  const auto = E.auto, S = { build: 'A', px: 2.35e6, leaves: 'full', off: new Set(), view: null, frozen: false, stock: false };
  const ground = PIECES.filter(p => p[1] === 'C').map(p => p[0]), art = PIECES.filter(p => p[1] === 'D').map(p => p[0]);
  function apply() {
    const b = S.build, want = {}; for (const n of ground) want[n] = (b === 'C' || b === 'D') && !S.off.has(n); for (const n of art) want[n] = b === 'D' && !S.off.has(n);
    const stock = b === 'A' || S.stock; E.fixed = stock ? 0 : S.px; E.tier = stock ? null : S.leaves === 'thin'; E.auto = stock ? S.auto ?? auto : 1; E.bad = 0; E.size(); D.set(want); if (S.frozen) E.draw(); paint();
  }
  const build = b => { if (S.build === 'A' || S.stock) S.auto = E.auto; S.build = b; apply(); };

  // ---------- a still view, held while the versions change ----------
  const frame = n => { const w = VIEWS[n], tall = innerWidth < innerHeight ? w.tall : 1; let v = w.v; if (w.suri) { const s = G.chapter.folk.suri.root; v = [[s.position.x, s.position.y + 1.18, s.position.z], s.rotation.y + w.suri, .03, 2.35]; } if (w.lamp) { const L = G.chapter.jump.LAMP; v = [[L[0], .80, L[1]], -.20, .13, 4.6]; } return [v[0], v[1], v[2], v[3] * tall]; };
  const go = id => new Promise(r => { if (G.chapter.id === id) return r(); k.travel(id, () => { k.play(false); r(); }); });
  async function view(n) {
    S.view = null; walk.stop(); const w = VIEWS[n]; if (!w) { V.clearCut(); V.free = true; paint(); return; }
    if (w.lamp) { Object.assign(st.village, { opened: true, arrived: true, step: 3, note: true, called: true, done: true }); Object.assign(st.well, { opened: true, pulls: 4, cuts: true, matched: true, board: 2, gate: true, ran: true, lip: true, cleared: true, feederRubbing: true, done: true }); Object.assign(st.survey, { opened: true, found: true, aligned: true, asked: true, lamp: 2, lit: true, seen: { start: true, laid: true, dusk: true } }); st.spots.survey = w.at; await go('survey'); st.at = w.at; G.chapter.reset(); G.chapter.restore(); }
    else if (G.chapter.id !== 'village') { Object.assign(st.village, { step: 1 }); st.spots.village = w.at; await go('village'); }
    P.set(w.at, w.lamp ? 2.6 : 3.16); P.halt(); V.clearCut(); G.ui.quiet?.(); for (let i = 0; i < 20; i++) k.step(1 / 30); S.view = n; paint(); if (S.frozen) E.draw();
  }
  // placed directly: the follow camera remembers walls it has met, and two pictures would not match
  const still = ([at, yaw, pit, d]) => { const c = Math.cos(pit); V.set([at, yaw, pit, d]); k.cam.position.set(at[0] + Math.sin(yaw) * c * d, at[1] + Math.sin(pit) * d, at[2] + Math.cos(yaw) * c * d); k.cam.lookAt(...at); k.cam.updateMatrixWorld(); k.PU.focus.value = d; };
  const draw = E.draw; E.draw = () => { if (S.view) still(frame(S.view)); else walk.tick(); if (D.on.light) k.U.uGOn.value = 1 - .7 * Math.min(1, Math.max(0, G.chapter.stage?.eve ?? 0)); draw(); };

  // ---------- the same walk every time: 26 seconds from the arrival picture to the queue, with a look to the side ----------
  const PATH = [[-1.7, 5.2], [-.62, 2.75], [.55, 1.7], [.35, -.3], [.75, -2.0], [1.05, .1], [1.55, 2.55], [2.35, 3.05]];
  const walk = { on: false, t: 0, was: 0, i: 0, done: null,
    start(done) { S.view = null; S.frozen = false; G.covered = false; P.halt(); P.set([-2.35, 0, 7.05], 3.16); const v = frame('Arrival'); V.set(v); V.clearCut(); V.free = false; Object.assign(walk, { on: true, t: 0, i: 0, was: k.U.uTime.value, done }); },
    stop() { if (walk.on) { walk.on = false; P.halt(); V.clearCut(); V.free = true; } },
    tick() {
      if (!walk.on) return; const now = k.U.uTime.value, dt = Math.min(.1, Math.max(0, now - walk.was)); walk.was = now; const t = walk.t += dt, C = V.C;
      if (t > 3 && walk.i < PATH.length && (!P.path.length || Math.hypot(P.pos.x - PATH[walk.i][0], P.pos.z - PATH[walk.i][1]) < .45)) P.route(...PATH[walk.i++]);
      // the camera is laid down in advance: the arrival picture, then behind him, a slow look across the houses and the channel, then the well
      const s = (a, b) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); }, f = frame('Arrival'), in1 = s(2.5, 6), yaw = 0 + .10 * in1 - 1.15 * s(7, 11) + 1.55 * s(12.5, 17) - .92 * s(18.5, 23), px = P.pos.x, pz = P.pos.z, L = (a, b) => a + (b - a) * in1; walk.x = walk.x === undefined || t < .1 ? px : walk.x + (px - walk.x) * (1 - Math.exp(-dt * 6)); walk.z = walk.z === undefined || t < .1 ? pz : walk.z + (pz - walk.z) * (1 - Math.exp(-dt * 6));
      still([[L(f[0][0], walk.x), L(f[0][1], 1.42), L(f[0][2], walk.z)], yaw, L(f[2], .10), L(f[3], 4.7)]); if (t > 26) { const d = walk.done; walk.stop(); d?.(); }
    } };

  // ---------- numbers ----------
  const gaps = []; let seen = 0; const med = (a, p) => { const b = [...a].sort((x, y) => x - y); return b[Math.floor((b.length - 1) * p)] || 0; }; const tickT = t => { if (seen && !document.hidden) { gaps.push(t - seen); if (gaps.length > 240) gaps.shift(); } seen = t; requestAnimationFrame(tickT); }; if (!window.__still) requestAnimationFrame(tickT);
  const facts = () => { const c = k.R.domElement, i = k.R.info.render, thin = E.tier ?? (G.opt.gfx === 'Low' || E.auto < .6); return { w: c.width, h: c.height, scale: E.q, auto: E.auto, thin, calls: i.calls, tris: i.triangles, gfx: G.opt.gfx }; };
  async function measure() { // every version, the same walk three times, after one walk to warm up
    const rows = [], keep = { ...S }; box.classList.add('busy'); const once = () => new Promise(r => { gaps.length = 0; const all = []; let l = 0, on = true; const f = t => { if (l) all.push(t - l); l = t; if (on) requestAnimationFrame(f); }; requestAnimationFrame(f); walk.start(() => { on = false; r(all.slice(10)); }); });
    S.stock = false; for (const b of 'ABCD') { build(b); note.textContent = `Measuring ${b}, warming up. Leave the window in front.`; await once(); const t = []; let F = null, lo = 9, hi = 0; for (let i = 0; i < 3; i++) { note.textContent = `Measuring ${b}, walk ${i + 1} of 3`; const a = await once(); F = facts(); lo = Math.min(lo, F.scale); hi = Math.max(hi, F.scale); t.push([med(a, .5), med(a, .95), a.filter(x => x > 25).length, a.length]); } rows.push([b, F, t, lo, hi]); }
    Object.assign(S, keep); apply(); box.classList.remove('busy'); note.textContent = ''; const gl = k.R.getContext(), dbg = gl.getExtension('WEBGL_debug_renderer_info'), out = `${innerWidth} x ${innerHeight} at ${devicePixelRatio}, ${G.opt.gfx}\n${dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : ''}\nextra files for the review: ${(extra / 1048576).toFixed(2)} MB\n\n   drawn at      scale  leaves  draws  tris    walk 1 mid/95%   walk 2          walk 3        over 25 ms\n` + rows.map(([b, f, t, lo, hi]) => `${b}  ${(f.w + ' x ' + f.h).padEnd(12)}  ${f.scale.toFixed(2)}${hi - lo > .005 ? '*' : ' '}  ${f.thin ? 'thin ' : 'full '}  ${String(f.calls).padStart(4)}  ${(Math.round(f.tris / 1000) + 'k').padStart(5)}   ${t.map(x => `${x[0].toFixed(1)} / ${x[1].toFixed(1)}`.padEnd(14)).join('  ')}  ${t.map(x => x[2]).join(', ')}`).join('\n') + '\n\nmilliseconds a frame. * the scale changed during the walks'; report.textContent = window.__lookReport = out; report.hidden = false; return out;
  }

  // ---------- the panel ----------
  const css = el('style'); css.textContent = `#look{position:fixed;left:12px;top:12px;z-index:60;width:264px;max-height:calc(100vh - 24px);overflow:auto;padding:12px 14px;border-radius:10px;background:#1b1512ee;color:#f1e6d2;font:13px/1.4 system-ui,sans-serif;user-select:none}#look b{font-weight:600}#look .seg{display:flex;gap:4px;margin:8px 0 4px}#look button{font:inherit;color:inherit;background:#3a2e27;border:0;border-radius:6px;padding:7px 8px;cursor:pointer}#look button:hover{background:#4a3b31}#look button[aria-pressed=true]{background:#e0b36a;color:#1b1512}#look .seg button{flex:1;font-weight:600}#look .row{display:flex;flex-wrap:wrap;gap:4px;margin:4px 0 8px}#look label{display:flex;gap:8px;align-items:flex-start;padding:3px 0;cursor:pointer}#look select{font:inherit;color:inherit;background:#3a2e27;border:0;border-radius:6px;padding:6px;max-width:100%}#look h4{margin:10px 0 2px;font-size:12px;font-weight:600;color:#cdb893}#look small{display:block;color:#cdb893;font-size:12px;white-space:pre-line}#look pre{position:fixed;inset:auto 12px 12px 12px;margin:0;padding:14px;border-radius:10px;background:#120d0bf5;font:12px/1.5 ui-monospace,monospace;overflow:auto;max-height:60vh}#look.shut>*:not(.top):not(.seg):not(pre){display:none}#look .top{display:flex;justify-content:space-between;align-items:center}#look.busy .can{opacity:.4;pointer-events:none}.bare #look,.bare .hud,.bare #prompt,.bare #say{display:none!important}@media(max-width:700px){#look{width:auto;right:12px;font-size:12px;padding:9px 10px;max-height:46vh}}`; document.head.append(css);
  const box = el('div'); box.id = 'look'; box.addEventListener('pointerdown', e => e.stopPropagation()); box.addEventListener('keydown', e => e.stopPropagation()); document.body.append(box); const btn = (x, f, c) => { const b = el('button', c, x); b.type = 'button'; b.addEventListener('click', () => { f(); b.blur(); }); return b; };
  const top = el('div', 'top'), name = el('b'), fold = btn('Less', () => { box.classList.toggle('shut'); fold.textContent = box.classList.contains('shut') ? 'More' : 'Less'; }); top.append(name, fold); const seg = el('div', 'seg can'), four = Object.keys(NAMES).map(b => { const q = btn(b, () => build(b)); q.title = NAMES[b]; return q; }); seg.append(...four); const line = el('small'), note = el('small'), views = el('div', 'row can'), vb = Object.keys(VIEWS).map(n => btn(n, () => view(S.view === n ? null : n))); views.append(...vb); const acts = el('div', 'row can'), froze = btn('Freeze', () => { S.frozen = !S.frozen; G.covered = S.frozen; paint(); }); acts.append(btn('Walk, 26 s', () => walk.start()), froze, btn('Hide all (H)', () => document.body.classList.add('bare')), btn('Measure, 6 min', measure));
  const pick = (list, f) => { const s = el('select'); for (const [v, t] of list) { const o = el('option', '', t); o.value = v; s.append(o); } s.addEventListener('change', () => { f(s.value); apply(); s.blur(); }); return s; }, res = pick([['2.35e6', '2.35 million, High'], ['1.55e6', '1.55 million, Medium'], ['3.7e6', '3.7 million, sharper'], ['.95e6', '.95 million, Low'], ['stock', 'Stock, adapts by itself']], v => { S.stock = v === 'stock'; if (!S.stock) S.px = +v; }), lv = pick([['full', 'Full leaves and grass'], ['thin', 'Thin, as on Low']], v => { S.leaves = v; });
  const list = el('div', 'can'), checks = PIECES.map(([n, p, t]) => { const l = el('label'), c = el('input'); c.type = 'checkbox'; c.checked = true; c.addEventListener('change', () => { c.checked ? S.off.delete(n) : S.off.add(n); apply(); c.blur(); }); l.append(c, el('span', '', `${p}  ${t}`)); list.append(l); return [n, p, c, l]; }), report = el('pre'); report.hidden = true; report.addEventListener('click', () => { report.hidden = true; });
  const extraInfo = el('small'); box.append(top, seg, line, note, el('h4', '', 'Stand here'), views, el('h4', '', 'Do'), acts, el('h4', '', 'Pixels drawn, in B, C and D'), res, el('h4', '', 'Foliage, in B, C and D'), lv, el('h4', '', 'Pieces'), list, extraInfo, report); extraInfo.textContent = `Keys: 1 2 3 4 versions, F freeze, H hide, T walk. Progress here is separate from your journey.`;
  function paint() { name.textContent = `${S.build}  ${NAMES[S.build]}`; four.forEach((b, i) => b.setAttribute('aria-pressed', 'ABCD'[i] === S.build)); vb.forEach(b => b.setAttribute('aria-pressed', b.textContent === S.view)); froze.setAttribute('aria-pressed', S.frozen); for (const [, p, c, l] of checks) { const live = S.build === 'D' || (S.build === 'C' && p === 'C'); c.disabled = !live; l.style.opacity = live ? 1 : .45; } }
  setInterval(() => { const f = facts(); line.textContent = `${f.w} x ${f.h}, scale ${f.scale.toFixed(2)}, ${f.gfx}, ${f.thin ? 'thin' : 'full'} leaves\n${S.frozen ? 'frozen' : `${(1000 / (med(gaps, .5) || 1e9)).toFixed(0)} fps, 95% within ${med(gaps, .95).toFixed(1)} ms`}, ${f.calls} draws, ${Math.round(f.tris / 1000)}k triangles`; }, 500);
  addEventListener('keydown', e => { if (e.target.closest?.('input,select') || e.ctrlKey || e.metaKey) return; const n = '1234'.indexOf(e.key); if (n >= 0) build('ABCD'[n]); else if (e.code === 'KeyF') froze.click(); else if (e.code === 'KeyH') document.body.classList.toggle('bare'); else if (e.code === 'KeyT') walk.start(); });
  P.move && addEventListener('keydown', e => { if (S.view && /^(Key[WASD]|Arrow)/.test(e.code)) { S.view = null; V.free = true; paint(); } });

  // everything is made ready once, so the first change of version does not stall. Then he is standing where the bus left him
  if (!st.village.arrived) Object.assign(st.village, { opened: true, arrived: true }); D.set(Object.fromEntries(PIECES.map(p => [p[0], true]))); await k.R.compileAsync(k.scene, k.cam).catch(() => { }); draw(); D.set(Object.fromEntries(PIECES.map(p => [p[0], false]))); apply(); k.play(false);
  k.look = { S, D, build, view, walk, apply, measure, facts, PIECES, VIEWS, frame, off(...n) { S.off = new Set(n); apply(); } }; void ROAD;
}
