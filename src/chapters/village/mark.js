// The three cuts. One drawing serves the wall of the well, the marker stone and the rubbing, so they always match the three dots in the notebook.
import * as THREE from 'three';
const CUTS = [[-.285, -.11, -.30], [.02, .135, -.10], [.29, -.17, -.22]];           // middle of each cut across and down, and its lean
// a chisel cut: deep at the middle, pinched at both ends. how: 'stone' shows shade and a lit lower edge, 'paper' is what charcoal leaves around it
export function drawCuts(c, w, h, how = 'stone', depth = 1) {
  const s = Math.min(w, h * 1.5), blade = (x, y, l, b) => { c.beginPath(); c.moveTo(x, y - l); c.bezierCurveTo(x + b, y - l * .4, x + b * .9, y + l * .5, x, y + l); c.bezierCurveTo(x - b * .8, y + l * .4, x - b, y - l * .5, x, y - l); c.fill(); };
  for (const [u, v, a] of CUTS) { c.save(); c.translate(w / 2 + u * s, h / 2 + v * s * .9); c.rotate(a);
    if (how === 'stone') { c.globalAlpha = .55 * depth; c.fillStyle = '#f3e6cf'; blade(s * .012, s * .014, s * .165, s * .056); c.globalAlpha = depth; c.fillStyle = '#2c2119'; blade(0, 0, s * .160, s * .050); c.globalAlpha = .7 * depth; c.fillStyle = '#0f0a07'; blade(-s * .010, -s * .006, s * .125, s * .024); }
    else { c.fillStyle = '#e9ddc2'; c.globalAlpha = depth; blade(0, 0, s * .160, s * .052); }
    c.restore(); }
}
export function cutsTexture() { const v = document.createElement('canvas'); v.width = 384; v.height = 256; drawCuts(v.getContext('2d'), 384, 256); const t = new THREE.CanvasTexture(v); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
