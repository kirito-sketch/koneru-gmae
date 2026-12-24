// The three cuts, and the forked channel below them. One drawing serves the wall of the well, the marker stone, the rubbing Vinay takes from it
// and the mark in grandfather's survey, so they always match each other and the three dots in the notebook.
import * as THREE from 'three';
const CUTS = [[-.285, -.11, -.30], [.02, .135, -.10], [.29, -.17, -.22]];           // middle of each cut across and down, and its lean
// The marker stone carries the same cuts, smaller, above the place where its channel divides. Measured in widths of the paper from its middle
export const STONE = { cuts: .62, at: [.03, -.10], fork: [0, .20], arms: [[[-.37, .10], [-.17, .125], [0, .20]], [[.39, .055], [.18, .175], [0, .20]], [[.045, .318], [.03, .26], [0, .20]]] };
// a chisel cut: deep at the middle, pinched at both ends. how: 'stone' shows shade and a lit lower edge, 'paper' is what charcoal leaves around it, 'ink' is a brush of red
function blade(c, s, how, depth) {
  const one = (x, y, l, b) => { c.beginPath(); c.moveTo(x, y - l); c.bezierCurveTo(x + b, y - l * .4, x + b * .9, y + l * .5, x, y + l); c.bezierCurveTo(x - b * .8, y + l * .4, x - b, y - l * .5, x, y - l); c.fill(); };
  if (how === 'stone') { c.globalAlpha = .55 * depth; c.fillStyle = '#f3e6cf'; one(s * .012, s * .014, s * .165, s * .056); c.globalAlpha = depth; c.fillStyle = '#2c2119'; one(0, 0, s * .160, s * .050); c.globalAlpha = .7 * depth; c.fillStyle = '#0f0a07'; one(-s * .010, -s * .006, s * .125, s * .024); }
  else { c.fillStyle = how === 'ink' ? '#9c3218' : '#e9ddc2'; c.globalAlpha = depth; one(0, 0, s * .160, s * .052); }
}
function cuts(c, s, how, depth) { for (const [u, v, a] of CUTS) { c.save(); c.translate(u * s, v * s * .9); c.rotate(a); blade(c, s, how, depth); c.restore(); } }
export function drawCuts(c, w, h, how = 'stone', depth = 1) { c.save(); c.translate(w / 2, h / 2); cuts(c, Math.min(w, h * 1.5), how, depth); c.restore(); }
// the groove that forks: drawn from the middle of the paper, s: the paper's width
function groove(c, s, how, depth) {
  const go = (dx, dy, w, col, a) => { c.save(); c.translate(dx * s, dy * s); c.globalAlpha = a * depth; c.strokeStyle = col; c.lineWidth = w * s; c.lineCap = c.lineJoin = 'round'; for (const [p, q, r] of STONE.arms) { c.beginPath(); c.moveTo(p[0] * s, p[1] * s); c.quadraticCurveTo(q[0] * s, q[1] * s, r[0] * s, r[1] * s); c.stroke(); } c.restore(); };
  if (how === 'stone') { go(.006, .008, .042, '#f3e6cf', .5); go(0, 0, .036, '#2c2119', 1); go(-.004, -.004, .016, '#0f0a07', .7); } else go(0, 0, .036, how === 'ink' ? '#2f6662' : '#e9ddc2', 1);
}
// what is on the marker stone, from the middle of a sheet of paper s wide. only: 'cuts' or 'groove' when they are inked in different colours
export function drawStone(c, s, how = 'stone', depth = 1, only) { if (only !== 'cuts') groove(c, s, how, depth); if (only !== 'groove') { c.save(); c.translate(STONE.at[0] * s, STONE.at[1] * s); cuts(c, s * STONE.cuts, how, depth); c.restore(); } }
const texture = draw => { const v = document.createElement('canvas'); v.width = 384; v.height = 256; draw(v.getContext('2d')); const t = new THREE.CanvasTexture(v); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
export const cutsTexture = () => texture(c => drawCuts(c, 384, 256)), stoneTexture = () => texture(c => { c.translate(192, 128); drawStone(c, 384); });
