// The rubbing: paper over the stone, charcoal over the paper. Drag across it, or press the key again and again. There is no way to do it badly.
import { drawStone } from '../village/mark.js';
import { say } from '../../talk.js';
import { RUB, JOURNAL } from './words.js';
const W = 540, H = 360, NX = 18, NY = 12;
export function picture() { // what the charcoal will show, painted once. Level 3 lays this same paper over the survey
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); let q = 7; const r = () => (q = q * 16807 % 2147483647) / 2147483647; x.fillStyle = '#e9ddc2'; x.fillRect(0, 0, W, H); for (let i = 0; i < 9500; i++) { x.fillStyle = `rgba(26,22,20,${.10 + r() * .22})`; const l = 5 + r() * 26; x.save(); x.translate(r() * W, r() * H); x.rotate(-.55 + r() * .12); x.fillRect(-l / 2, -1, l, 1 + r() * 2.6); x.restore(); } for (let i = 0; i < 1500; i++) { x.fillStyle = `rgba(233,221,194,${.1 + r() * .35})`; x.beginPath(); x.arc(r() * W, r() * H, r() * 2.6, 0, 7); x.fill(); }
  x.translate(W / 2, H / 2); drawStone(x, W, 'paper', .95); return c;
}
// the finished rubbing as a picture, for the journal
export function rubbing() { return picture().toDataURL('image/webp', .8); }
// Level 2's pages in the journal. Later levels show them too
export function wellNotes(add, w, s) { const n = (k, extra) => add(w(JOURNAL[k][0]), w(JOURNAL[k][1]), extra); if (s.cuts) n('cuts'); if (s.ran) n('fork'); if (s.feederRubbing) n('rubbing', d => { const i = new Image(); i.src = rubbing(); i.alt = 'A charcoal rubbing of three slanting cuts above a channel that forks'; i.className = 'sketch'; d.prepend(i); }); }
export function openRub(G, done) {
  const { $, snd, opt, talk } = G, w = o => say(o, opt), cv = $('rubArt'), c = cv.getContext('2d'), art = picture(), mask = document.createElement('canvas'); mask.width = cv.width = W; mask.height = cv.height = H; const m = mask.getContext('2d'), cells = new Uint8Array(NX * NY); let last = null, auto = 0, over = false, hush = 0;
  const share = () => cells.reduce((a, b) => a + b, 0) / cells.length;
  function show() { c.globalCompositeOperation = 'source-over'; c.fillStyle = '#e9ddc2'; c.fillRect(0, 0, W, H); c.save(); c.drawImage(mask, 0, 0); c.globalCompositeOperation = 'source-in'; c.drawImage(art, 0, 0); c.restore(); c.globalCompositeOperation = 'destination-over'; c.fillStyle = '#e9ddc2'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; }
  function stroke(a, b) { if (over) return; m.lineCap = 'round'; for (let i = 0; i < 5; i++) { m.strokeStyle = 'rgba(0,0,0,.42)'; m.lineWidth = 46 - i * 5; const o = (i - 2) * 9; m.beginPath(); m.moveTo(a[0] + o, a[1] - o * .6); m.lineTo(b[0] + o, b[1] - o * .6); m.stroke(); } const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 12) + 1; for (let i = 0; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, y = a[1] + (b[1] - a[1]) * i / n; for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const u = Math.floor((x + j * 18) / W * NX), v = Math.floor((y + k * 18) / H * NY); if (u >= 0 && v >= 0 && u < NX && v < NY) cells[v * NX + u] = 1; } } if (performance.now() > hush) { snd.rub?.(); hush = performance.now() + 150; } show(); if (share() > .80) finish(); }
  // one press of the key: a zigzag band a little further down the page
  function band() { if (over) return; const y0 = H * (auto + .15) / 5, y1 = H * (auto + .95) / 5; auto = (auto + 1) % 5; let p = [10, y0]; for (let i = 1; i <= 8; i++) { const q = [i / 8 * (W - 20) + 10, i % 2 ? y1 : y0]; stroke(p, q); p = q; } }
  function finish() { over = true; m.fillStyle = '#000'; m.fillRect(0, 0, W, H); show(); $('rubSay').textContent = w(RUB.done); $('rubGo').querySelector('span').textContent = 'Fold it away'; $('rub').classList.add('over'); snd.memory(.04); }
  const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
  cv.onpointerdown = e => { cv.setPointerCapture?.(e.pointerId); last = at(e); stroke(last, last); }; cv.onpointermove = e => { if (!last) return; const p = at(e); stroke(last, p); last = p; }; cv.onpointerup = cv.onpointercancel = () => { last = null; };
  const go = () => { if (!over) band(); else close(true); }, close = ok => { cv.onpointerdown = cv.onpointermove = cv.onpointerup = cv.onpointercancel = null; $('rub').className = ''; talk.endSheet(); if (ok) done(); };
  $('rubSay').textContent = w(RUB.title); $('rubGo').querySelector('span').textContent = 'Rub'; $('rub').className = 'on'; show(); $('rubGo').focus({ preventScroll: true });
  talk.sheet({ next: go, close: () => close(false), key(e) { if (/Enter|Space|KeyE/.test(e.code)) { e.preventDefault(); if (!e.repeat) go(); } else if (e.code === 'Escape') { e.preventDefault(); close(over); } } });
  return { band, stroke, get share() { return share(); }, get over() { return over; } };
}
