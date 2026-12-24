// Sun shadows in two layers. Walls and leaves never move, so their shadow is drawn once and kept.
// Only what moves (the explorer, pots, pillars, bells) is redrawn each frame, into a small map that follows the view.
import * as THREE from 'three';
import { U } from './kit.js';
export const MOVES = 2, STILL = 3;
const target = n => { const t = new THREE.WebGLRenderTarget(n, n), d = t.depthTexture = new THREE.DepthTexture(n, n, THREE.UnsignedIntType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; return t; };
export function makeShadows(R, scene) {
  const bias = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1), mk = (w, h, layer) => { const c = new THREE.OrthographicCamera(-w, w, h, -h, 5, 115); c.layers.set(layer); return c; };
  const cs = mk(27, 24, STILL), cd = mk(13, 13, MOVES), S = target(2048), D = target(1024), solid = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.6, polygonOffsetUnits: 3 }), cut = new Map(), v = new THREE.Vector3(), r = new THREE.Vector3(), up = new THREE.Vector3();
  U.uShS.value = S.depthTexture; U.uShD.value = D.depthTexture; const aim = (c, x, y, z, m) => { v.set(x, y, z); c.position.copy(U.uSun.value).multiplyScalar(60).add(v); c.lookAt(v); c.updateMatrixWorld(); m.copy(bias).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse); };
  return { moving(o) { o.traverse(q => { if (!q.userData.airy) q.layers.enable(MOVES); q.castShadow = false; }); },
    // where: the ground this chapter's walls can shade, as a centre and half sizes
    still({ x, y, z, w, h }) { Object.assign(cs, { left: -w, right: w, top: h, bottom: -h }).updateProjectionMatrix(); const swap = [], back = []; scene.traverse(o => { if (o.userData.whole && !o.visible) { o.visible = true; back.push(o); } if (!o.isMesh || !o.castShadow) return; o.layers.enable(STILL); const m = o.material; let q = solid; if (m.alphaTest) { q = cut.get(m.map.uuid); if (!q) cut.set(m.map.uuid, q = new THREE.MeshBasicMaterial({ map: m.map, alphaTest: .45, side: THREE.DoubleSide, colorWrite: false })); } swap.push([o, m]); o.material = q; }); aim(cs, x, y, z, U.mShS.value); const t = R.getRenderTarget(); R.setRenderTarget(S); R.clear(); R.render(scene, cs); R.setRenderTarget(t); swap.forEach(([o, m]) => { o.material = m; }); back.forEach(o => { o.visible = false; }); },
    clear() { cut.forEach(m => m.dispose()); cut.clear(); },
    step(x, y, z) { // move in whole texels so edges do not crawl
      const q = 26 / 1024; r.setFromMatrixColumn(cd.matrixWorld, 0); up.setFromMatrixColumn(cd.matrixWorld, 1); v.set(x, y, z); const a = v.dot(r), b = v.dot(up); v.addScaledVector(r, Math.round(a / q) * q - a).addScaledVector(up, Math.round(b / q) * q - b); aim(cd, v.x, v.y, v.z, U.mShD.value); scene.overrideMaterial = solid; R.setRenderTarget(D); R.clear(); R.render(scene, cd); scene.overrideMaterial = null; } };
}
