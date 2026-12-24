// What fills the village besides houses: the bus, the pots, and the inside of Raghava's house.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { M, Build, U, patch, rnd, setSeed, base } from '../../kit.js';
import { doorZ } from './arrival.js';
import { IN } from './plan.js';
import { door } from './place.js';

const CREAM = 0xf3e6c4, RED = 0xb5382c, DARK = 0x2a2623, box = (b, x, y, z, w, h, d, c, r = [0, 0, 0], v = 0) => b.box(x, y, z, w, h, d, c, r, v);
// ---------- the district bus, 8.6 m long. The front looks towards +z of its own space ----------
export function makeBus(mat) {
  const body = new Build(), dark = new Build(), glass = new Build(), g = new THREE.Group(), L = 8.6, W = 2.34, wheels = [];
  // Split the panels at both jambs. Keep the step well empty all the way to the roof.
  const shell = (y,h,c,w=W,l=L,v=.05) => {
    const a=doorZ-.56,b=doorZ+.56;
    box(body,0,y,(a-l/2)/2,w,h,a+l/2,c,[0,0,0],v);
    box(body,0,y,(b+l/2)/2,w,h,l/2-b,c,[0,0,0],v);
    box(body,w/2-.13,y,doorZ,.26,h,1.12,c);
  };
  shell(.58,.84,RED); shell(1.42,.09,CREAM); shell(1.51,1.16,CREAM,W-.06,L-.06);
  box(body,0,2.64,0,W,.24,L,CREAM,[0,0,0],.12);
  box(body,0,2.84,0,W-.29,.10,L-.36,0xe1ceac,[0,0,0],.05);
  shell(.48,.14,DARK,W-.2,L-.3);
  for(const s of [-1,1]){
    for(let i=0;i<7;i++){
      const z=3-i*1.02; if(s<0 && i===0)continue;
      box(glass,s*1.147,1.69,z,.045,.82,.87,0x335965,[0,0,0],.012);
      box(body,s*1.18,2.12,z,.025,.025,.86,0xdbcfac);
      box(glass,s*1.173,2.32,z,.012,.14,.83,0x719799);
    }
    for(const [y,h,tint] of [[1.1,.052,CREAM],[.75,.032,0xffb340]])
      box(body,s*1.174,y,s<0?-.72:0,.022,h,s<0?6.91:8.28,tint);
  }
  box(dark,.28,.38,doorZ,.08,2.28,1.12,0x1c1a18);
  for(const s of [-1,1]){
    box(dark,-.46,.25,doorZ+s*.555,1.45,2.41,.04,0x362926);
    box(body,-1.185,.50,doorZ+s*.51,.045,1.69,.045,0xe6b646);
  }
  for(const [x,y,w] of [[-.25,.54,1.06],[-1,.27,.44]]){
    box(dark,x,y-.08,doorZ,w,.08,1.06,0x474445);
    box(body,x-w/2,y-.05,doorZ,.022,.045,1.055,0xffc449);
  }
  for (const x of [-.56, .56]) box(glass, x, 1.62, L / 2 - .035, .96, .92, .06, 0x3a5358, [0, 0, 0], .01); box(glass, 0, 1.74, -L / 2 + .035, 1.7, .72, .06, 0x31474c, [0, 0, 0], .01); for (const x of [-.29, .29]) box(body, x, 1.74, -L / 2 + .012, .05, .72, .03, 0xd8cba8);
  for (let i = 0; i < 6; i++) box(dark, 0, .82 + i * .08, L / 2 + .01, 1.15, .035, .05, 0x5b2019); box(dark, 0, .50, L / 2 + .06, W, .17, .12, 0x57504a, [0, 0, 0], .03); box(dark, 0, .50, -L / 2 - .06, W, .17, .12, 0x57504a, [0, 0, 0], .03); box(body, 0, .56, L / 2 + .13, .52, .12, .02, 0xe2b13a); box(body, .55, .74, -L / 2 - .02, .46, .11, .02, 0xe2b13a);
  for (const x of [-.86, .86]) { dark.add(new THREE.CylinderGeometry(.12, .12, .06, 14), [x, .92, L / 2 + .02], [Math.PI / 2, 0, 0], undefined, 0xfff0c8); for (const y of [.86, 1.06]) box(body, x * 1.1, y, -L / 2 - .02, .16, .13, .03, y < 1 ? 0xd2301c : 0xe08a1e, [0, 0, 0], .02); }
  for (const s of [-1, 1]) { box(dark, s * .80, 3.10, -.5, .04, .04, 5.6, 0x3d3833); for (let i = 0; i < 6; i++) box(dark, s * .80, 2.94, -3.2 + i * 1.08, .04, .18, .04, 0x3d3833); } for (let i = 0; i < 8; i++) box(dark, 0, 3.08, -3.2 + i * .78, 1.62, .03, .05, 0x3d3833); // roof rack, bundles and a ladder
  box(body, -.2, 3.10, -1.9, .95, .42, .8, 0x8a7a5a, [0, .2, 0], .10); box(body, .34, 3.10, -.7, .6, .34, 1.0, 0x5d6b72, [0, -.15, 0], .08); box(body, -.3, 3.10, .5, .7, .28, .6, 0xa5643c, [0, .1, 0], .06); for (const x of [-.98, -.62]) box(dark, x, .8, -L / 2 - .1, .04, 2.35, .04, 0x3d3833); for (let i = 0; i < 7; i++) box(dark, -.8, .95 + i * .33, -L / 2 - .1, .36, .03, .03, 0x3d3833);
  for (const z of [2.13, -2.55]) for (const s of [-1, 1]) { const b = new Build(), q = [0, 0, Math.PI / 2]; b.add(new THREE.CylinderGeometry(.47, .47, .27, 20), [0, 0, 0], q, undefined, 0x1d1b1a); b.add(new THREE.CylinderGeometry(.27, .27, .29, 14), [0, 0, 0], q, undefined, 0x9b8d78); b.add(new THREE.CylinderGeometry(.10, .10, .33, 10), [0, 0, 0], q, undefined, 0x5b5348); for (let i = 0; i < 6; i++) box(b, 0, -.02, 0, .30, .04, .5, 0x74685a, [i * Math.PI / 3, 0, 0]); box(dark, s * (W / 2 - .06), .50, z, .16, .72, 1.12, 0x171513, [0, 0, 0], .2); const w = b.mesh(M.plain); w.position.set(s * (W / 2 - .10), .47, z); g.add(w); wheels.push(w); }
  // One moving panel masks the passenger until the bus has fully stopped.
  const panel=new Build();
  box(panel,0,.29,0,.058,2.35,1.16,RED,[0,0,0],.015);
  box(panel,-.04,1.31,0,.036,1.22,1.08,CREAM);
  box(panel,-.063,1.44,0,.02,.97,.87,0x304858);
  box(panel,-.05,.65,0,.055,.55,.86,0x9b312a);
  box(panel,-.09,.95,.45,.035,.42,.04,0xe8ba52);
  const sliding=panel.mesh(mat.paint);g.add(sliding);
  const slide=k=>{sliding.position.set(-1.213,.0,doorZ-1.17*k);};
  slide(0);
  g.add(body.mesh(mat.paint), dark.mesh(M.plain), glass.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .14, metalness: .5 }))); let spun = 0; return { g, slide, roll(d) { spun += d / .47; for (const w of wheels) w.rotation.x = spun; } };
}

// soft dust: a few dozen discs that swell and fade. One draw call
export function makeDust(root, n = 60) {
  const g = new THREE.BufferGeometry(), P = new Float32Array(n * 3), D = new Float32Array(n * 2), v = Array.from({ length: n }, () => [0, 0, 0, 0, 1]); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aD', new THREE.BufferAttribute(D, 2)); let at = 0, alive = 0;
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { ...U, uPx: { value: 900 } }, transparent: true, depthWrite: false, vertexShader: 'attribute vec2 aD; uniform float uPx; varying float vA; varying vec2 vS; void main(){ vA=aD.y; vS=fract(position.xz*.37); vec4 m=viewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; gl_PointSize=min(uPx*aD.x/max(-m.z,.6),uPx*.9); }', fragmentShader: 'uniform sampler2D uNoise; varying float vA; varying vec2 vS; void main(){ vec2 q=gl_PointCoord-.5; float a=smoothstep(.5,.05,length(q)); a*=.45+.9*texture2D(uNoise,gl_PointCoord*.35+vS).r; gl_FragColor=vec4(vec3(.86,.62,.40),a*vA); }' })); m.frustumCulled = false; m.renderOrder = 5; m.layers.set(1); m.visible = false; root.add(m);
  return { puff(x, y, z, size = 1.6, life = 2.6, vx = 0, vz = 0, strong = .5) { const i = at++ % n; P.set([x, y, z], i * 3); v[i] = [vx, .28, vz, life, life, size, strong]; alive = Math.max(alive, life); m.visible = true; }, step(dt, H) { if (alive <= 0) return; alive -= dt; for (let i = 0; i < n; i++) { const q = v[i]; if (q[3] <= 0) { D[i * 2 + 1] = 0; continue; } q[3] -= dt; const k = 1 - Math.max(0, q[3]) / q[4]; P[i * 3] += q[0] * dt; P[i * 3 + 1] += q[1] * dt; P[i * 3 + 2] += q[2] * dt; q[0] *= 1 - dt; q[2] *= 1 - dt; D[i * 2] = q[5] * (.5 + 1.5 * k); D[i * 2 + 1] = q[6] * Math.min(1, k * 8) * (1 - k) * (1 - k); } m.material.uniforms.uPx.value = H * 1.6; g.attributes.position.needsUpdate = g.attributes.aD.needsUpdate = true; if (alive <= 0) m.visible = false; }, get busy() { return alive > 0; } };
}

// ---------- pots ----------
// The supplied pot's own outline and colours, turned smooth on a wheel. Lakshmi Amma's two have a crack that was filled long ago.
const TURN = [[0, .012, 0], [.115, 0, 0], [.150, .035, 0], [.180, .072, 0], [.206, .122, 0], [.2205, .178, 1], [.2225, .212, 1], [.2205, .236, 2], [.2145, .260, 1], [.2090, .272, 2], [.1870, .308, 1], [.1490, .344, 1], [.1110, .366, 1], [.0980, .382, 1], [.1160, .394, 1], [.1450, .402, 3], [.1480, .413, 3], [.1400, .420, 3], [.1180, .414, 3], [.0900, .394, 4], [.0860, .372, 5], [.1300, .330, 5]];
export function potGeometry(model, { tint = [1, 1, 1], seam = false, s = 1, seg = 20 } = {}) {
  const CLAY = [[.30, .070, .036], [.44, .120, .058], [.72, .56, .36], [.50, .150, .075], [.16, .05, .03], [.035, .016, .012]], P = [], K = [], I = [], n = TURN.length; for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2; for (const [r, y, c] of TURN) { P.push(Math.sin(a) * r, y, Math.cos(a) * r); const m = .86 + .28 * Math.abs(Math.sin(a * 3 + y * 19) * Math.sin(y * 31 + a * 2)); K.push(...CLAY[c].map((v, k) => v * tint[k] * m)); } } for (let i = 0; i < seg; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, b = a + n; I.push(a, b, a + 1, a + 1, b, b + 1); }
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals(); { const N = g.attributes.normal; for (let j = 0; j < n; j++) { const e = seg * n + j, x = N.getX(j) + N.getX(e), y = N.getY(j) + N.getY(e), z = N.getZ(j) + N.getZ(e), l = Math.hypot(x, y, z) || 1; N.setXYZ(j, x / l, y / l, z / l); N.setXYZ(e, x / l, y / l, z / l); } }
  if (seam) { const at = y => { let k = 1; while (TURN[k + 1][1] < y) k++; const [r0, y0] = TURN[k], [r1, y1] = TURN[k + 1]; return r0 + (r1 - r0) * (y - y0) / (y1 - y0); }, line = (a0, y0, d, w, c) => { const b = new Build(), pts = []; for (let i = 0; i <= 7; i++) { const y = y0 + d * i / 7, a = a0 + [0, .10, .03, .16, .08, .20, .13, .22][i], r = at(y) + .0006; pts.push([Math.sin(a) * r, y, Math.cos(a) * r]); } b.tube(pts, w, c, 12, 4); return b.geometry(); }; const q = [g, line(.45, .405 - .03, -.20, .0042, 0xb59a78), line(.452, .374, -.198, .0022, 0x2a1510), line(.66, .24, -.09, .0030, 0xb59a78)]; g = mergeGeometries(q.map(o => { for (const k in o.attributes) if (!/^(position|normal|color)$/.test(k)) o.deleteAttribute(k); return o; })); }
  g.scale(s, s, s); return g;
}
export function makePots(root, model) {
  const spots = [[2.55, 2.12, 1, 0], [3.02, 2.50, .92, 1], [3.50, 2.72, .80, 2], [3.94, 2.78, .78, 1], [4.38, 2.72, .74, 3], [5.35, 2.15, .70, 1]], tints = [[1, .92, .86], [.92, .80, .74], [1.1, .95, .85], [1.0, .86, .70]], b = []; for (const [x, z, s, t] of spots) { const g = potGeometry(model, { s: s * .95, tint: tints[t], seg: 16 }); g.rotateY(x * 7); g.translate(x, .575, z); b.push(g); }
  const can = new Build(); for (const [x, z, s] of [[4.92, 2.42, 1], [1.85, -.55, .8]]) { can.lathe([[0, 0], [.13, 0], [.14, .03], [.14, .26], [.09, .33], [.085, .38], [.10, .40], [.075, .40], [.07, .30], [0, .30]], [x, .575, z], 0xb9bab4, 14, s); for (const k of [-1, 1]) can.tube([[x + k * .10 * s, .575 + .34 * s, z], [x + k * .18 * s, .575 + .31 * s, z], [x + k * .15 * s, .575 + .24 * s, z]], .009, 0x9a9a94, 6, 5); }
  const merged = b.map(g => new THREE.Mesh(g, M.plain)); merged.forEach(m => { m.castShadow = m.receiveShadow = true; root.add(m); }); const c = can.mesh(M.clay); root.add(c);
  const own = [0, 1].map(i => { const m = new THREE.Mesh(potGeometry(model, { seam: true, tint: i ? [.92, .82, .76] : [1.04, .92, .84] }), M.plain); m.castShadow = m.receiveShadow = true; root.add(m); return m; }); return { own, queue: [...merged, c] };
}

// ---------- inside Raghava's house. The near wall faces away from the camera, so it is never in the way ----------
export async function makeRoom(root, mat, model, world, art) {
  setSeed(5); const g = new THREE.Group(); g.position.set(...IN); root.add(g); const X = 3.1, Z = 2.5, H = 2.9, w = new Build(), pl = new Build(), dr = new Build(), st = new Build(), br = new Build(), lg = new Build();
  const wall = (x, y, z, W, h, ry, c) => { const p = new THREE.PlaneGeometry(W, h); p.rotateY(ry); w.add(p, [x, y + h / 2, z], undefined, undefined, c); };
  const win = { x: .75, y: 1.02, w: 1.25, h: 1.05 }; // window over the desk, in the far wall
  const back = (x0, x1, y0, y1, c) => wall((x0 + x1) / 2, y0, -Z, x1 - x0, y1 - y0, 0, c); for (const [y0, y1, c] of [[0, .72, 0xa9503c], [.72, H, 0xf4efe2]]) { const lo = Math.max(y0, 0), a = win.x - win.w / 2, b = win.x + win.w / 2; back(-X, a, lo, y1, c); back(b, X, lo, y1, c); back(a, b, lo, Math.min(y1, win.y), c); if (y1 > win.y + win.h) back(a, b, win.y + win.h, y1, c); }
  for (const s of [-1, 1]) { wall(s * X, 0, 0, Z * 2, .72, -s * Math.PI / 2, 0xa9503c); wall(s * X, .72, 0, Z * 2, H - .72, -s * Math.PI / 2, 0xf4efe2); } for (let i = 0; i < 9; i++) lg.box(-X + .35 + i * .68, H - .05, 0, .10, .12, Z * 2, 0x8a6a4a, [0, 0, 0], .02); { const p = new THREE.PlaneGeometry(X * 2, Z * 2); p.rotateX(Math.PI / 2); pl.add(p, [0, H + .06, 0], undefined, undefined, 0x8f4326); }
  for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) st.box(-X + (i + .5) * .69, -.10, -Z + (j + .5) * .72, .68, .10, .71, [0xa8583f, 0x9d4f38, 0xb06247][(i * 5 + j * 3) % 3], [0, 0, 0], .008);
  for (const s of [-1, 1]) { dr.box(win.x + s * (win.w / 2 + .04), win.y - .05, -Z + .02, .09, win.h + .1, .16, 0x426f84, [0, 0, 0], .015); dr.box(win.x + s * (win.w / 2 + .30), win.y, -Z + .24, .05, win.h, .55, 0x4d8299, [0, -s * .55, 0], .01); } dr.box(win.x, win.y - .09, -Z + .08, win.w + .24, .08, .30, 0x426f84, [0, 0, 0], .015); dr.box(win.x, win.y + win.h, -Z + .02, win.w + .2, .09, .16, 0x426f84, [0, 0, 0], .015);
  { const k = new Build(); door(k, 0, 0, 0); for (const p of k.parts) { p.rotateY(Math.PI / 2); p.translate(-X + .02, 0, 1.35); dr.parts.push(p); } dr.box(-X + .03, 0, .72, .12, 2.14, .10, 0x426f84); dr.box(-X + .03, 0, 1.98, .12, 2.14, .10, 0x426f84); dr.box(-X + .03, 2.06, 1.35, .12, .11, 1.36, 0x426f84); }
  // the desk under the window
  const D = { x: .75, z: -1.78, y: .78 }; lg.box(D.x, D.y - .05, D.z, 2.3, .06, .92, 0x7d5336, [0, 0, 0], .015); for (const s of [-1, 1]) { lg.box(D.x + s * .80, 0, D.z, .52, .73, .80, 0x6f4830, [0, 0, 0], .01); for (let i = 0; i < 3; i++) { lg.box(D.x + s * .80, .06 + i * .22, D.z + .41, .44, .19, .02, 0x82583a, [0, 0, 0], .006); br.cyl(D.x + s * .80, .14 + i * .22, D.z + .43, .016, .016, .03, 8, 0xc9a050, [Math.PI / 2, 0, 0]); } }
  { const b = model('journal'); b.rotateY(.12); b.translate(D.x - .12, D.y + .01, D.z + .16); const m = new THREE.Mesh(b, M.plain); m.castShadow = true; g.add(m); } // open notebook, and beside it his glasses, maps and leaf books
  lg.box(D.x + .62, D.y + .01, D.z + .10, .52, .05, .38, 0xd9c7a0, [0, -.12, 0], .01); lg.box(D.x + .60, D.y + .06, D.z + .10, .50, .02, .36, 0xe4d4b0, [0, .05, 0], .004); for (const [a, c] of [[.52, .02], [.02, .38]]) lg.box(D.x + .60, D.y + .081, D.z + .10, a, .006, c, 0x8a6a44, [0, .05, 0]); for (let i = 0; i < 6; i++) lg.box(D.x + .55, D.y + .01 + i * .014, D.z + .37, .56, .011, .07, i % 2 ? 0xc9a669 : 0xb8935a, [0, .10, 0]);
  for (const s of [-1, 1]) br.add(new THREE.TorusGeometry(.032, .004, 5, 16), [D.x - .52 + s * .038, D.y + .016, D.z + .02], [Math.PI / 2, 0, 0], undefined, 0x6a5a3a); pl.cyl(D.x - .28, D.y + .016, D.z - .06, .007, .007, .20, 6, 0xd8962c, [0, 0, 1.45]);
  br.lathe([[0, 0], [.10, 0], [.11, .012], [.04, .03], [.03, .05], [.075, .08], [.08, .12], [.05, .15], [.035, .17], [.04, .19], [0, .19]], [D.x - .78, D.y + .01, D.z - .12], 0xc08a3a, 16); br.lathe([[0, 0], [.07, 0], [.075, .08], [.05, .10], [.012, .115], [.014, .13], [0, .135]], [D.x + .36, D.y + .01, D.z - .22], 0xc08a3a, 14);
  const glass = new THREE.Mesh(new THREE.LatheGeometry([[.036, 0], [.055, .06], [.045, .13], [.028, .22], [.030, .27]].map(p => new THREE.Vector2(...p)), 14), new THREE.MeshStandardMaterial({ color: 0xffe9c0, transparent: true, opacity: .28, roughness: .08, depthWrite: false })); glass.position.set(D.x - .78, D.y + .19, D.z - .12); glass.layers.set(1); g.add(glass); const flame = new THREE.Mesh(new THREE.SphereGeometry(.012, 8, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 3.0, .9) })); flame.scale.y = 2.4; flame.position.set(D.x - .78, D.y + .26, D.z - .12); g.add(flame);
  const T = u => new Promise(r => new THREE.TextureLoader().load(base + u, t => { t.colorSpace = THREE.SRGBColorSpace; r(t); }, undefined, () => r(null))), photo = await T('assets/village/raghava.webp'); // the photograph the whole house is arranged around
  { const f = new THREE.Group(); f.position.set(D.x - .12, D.y + .01, D.z - .20); f.rotation.set(-.16, .06, 0); const q = new Build(); q.box(0, 0, 0, .30, .37, .025, 0x5b3420, [0, 0, 0], .008); f.add(q.mesh(mat.log)); const p = new THREE.Mesh(new THREE.PlaneGeometry(.235, .30), patch(new THREE.MeshStandardMaterial({ map: photo, roughness: .5 }), {})); p.position.set(0, .185, .0135); f.add(p); g.add(f); }
  // bookcase, cartons ready to go, his chair with the towel still on it, a trunk
  const bk = { x: -1.55, z: -Z + .24 }; lg.box(bk.x, 0, bk.z, 1.5, .10, .42, 0x4a3324); for (const s of [-1, 0, 1]) lg.box(bk.x + s * .73, 0, bk.z, .05, 2.25, .42, 0x5a3f2c); lg.box(bk.x, 2.22, bk.z, 1.62, .08, .48, 0x5a3f2c, [0, 0, 0], .015); lg.box(bk.x, .05, bk.z - .19, 1.48, 2.2, .03, 0x3b2a1e); for (let r = 0; r < 4; r++) { const y = .12 + r * .53; lg.box(bk.x, y - .03, bk.z, 1.46, .035, .40, 0x4f3727); for (const s of [-1, 1]) { let x = bk.x + s * .365 - .32; const end = x + (r === 0 ? .25 : rnd(.30, .62)); while (x < end) { const t = rnd(.03, .055), h = rnd(.22, .32); pl.box(x + t / 2, y, bk.z + .02, t * .92, h, .22, [0x8c3a26, 0x4f5a3c, 0x6b4a2c, 0x35505a, 0xa87a3c, 0x7a2f28][Math.floor(rnd(0, 6))], [0, 0, rnd(-.03, .03)], .004); x += t; } if (rnd() > .4) { for (let i = 0; i < 3; i++) pl.cyl(end + .10, y + .02 + i * .045, bk.z, .024, .024, .30, 7, 0xd8c08e, [Math.PI / 2, 0, 0]); } } }
  for (const [x, y, z, a, h, d, r] of [[2.35, 0, -1.0, .72, .52, .62, .05], [2.42, .52, -1.02, .62, .44, .54, -.10], [2.30, .96, -.98, .50, .34, .46, .12], [2.45, 0, -.22, .66, .50, .60, -.06], [2.40, .50, -.24, .54, .38, .50, .09], [2.36, 0, .56, .60, .42, .54, .04]]) { pl.box(x, y, z, a, h, d, [0xb98a58, 0xad7d4c, 0xc2945f][Math.floor(rnd(0, 3))], [0, r, 0], .008); pl.box(x, y + h * .5, z, a + .01, .02, d + .01, 0x8f7148, [0, r, 0]); pl.box(x, y - .002, z, .02, h + .008, d + .01, 0x8f7148, [0, r, 0]); }
  lg.box(-2.35, 0, -.55, .56, .42, .92, 0x3f5148, [0, .03, 0], .02); for (const s of [-1, 1]) br.box(-2.35, .0, -.55 + s * .28, .58, .435, .05, 0x8a6a3a, [0, .03, 0]);
  { const cx = .62, cz = -.82; for (const s of [-1, 1]) { lg.box(cx + s * .25, 0, cz - .22, .05, .46, .05, 0x5a3826); lg.box(cx + s * .25, 0, cz + .24, .05, .98, .05, 0x5a3826, [.06, 0, 0]); lg.box(cx + s * .27, .66, cz, .05, .045, .50, 0x6b4530, [0, 0, 0], .012); } lg.box(cx, .43, cz, .54, .05, .50, 0xc8a468, [0, 0, 0], .01); lg.box(cx, .60, cz + .26, .46, .34, .02, 0xd0ae72, [.08, 0, 0]); lg.box(cx, .94, cz + .28, .56, .08, .05, 0x5a3826, [.06, 0, 0], .015); pl.box(cx - .10, .56, cz + .30, .26, .46, .05, 0xe9dcc4, [.06, 0, 0], .015); for (const y of [.62, .68]) pl.box(cx - .10, y, cz + .31, .262, .02, .052, 0xa33f36, [.06, 0, 0]); }
  // light: no sun gets in here except the patch from the window
  const patchy = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.7).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: U, vertexShader: 'varying vec2 vU; void main(){ vU=uv; vec3 p=position; p.x+=(uv.y-.5)*-.9; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }', fragmentShader: 'uniform sampler2D uNoise; uniform float uTime; varying vec2 vU; void main(){ vec2 e=smoothstep(vec2(0.),vec2(.06),vU)*smoothstep(vec2(0.),vec2(.06),1.-vU); float bars=smoothstep(.02,.05,abs(vU.x-.5)); float l=smoothstep(.40,.56,texture2D(uNoise,vU*.32+vec2(uTime*.003,0.)).r); gl_FragColor=vec4(vec3(1.5,.92,.46)*e.x*e.y*bars*l*.34,1.); }' })); patchy.position.set(-.35, .012, -.25); patchy.layers.set(1); patchy.renderOrder = 3; g.add(patchy);
  const view = new THREE.WebGLRenderTarget(512, 432, { type: THREE.HalfFloatType }), pane = new THREE.Mesh(new THREE.PlaneGeometry(win.w, win.h), new THREE.MeshBasicMaterial({ map: view.texture })); pane.position.set(win.x, win.y + win.h / 2, -Z - .12); g.add(pane); const shell = new THREE.Mesh(new THREE.BoxGeometry(60, 40, 60), new THREE.MeshBasicMaterial({ color: new THREE.Color(.020, .013, .009), side: THREE.BackSide })); g.add(shell);
  const inside = patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 }), { fbody: '{ float g=texture2D(uNoise,vWP.xz*.5+vWP.y*.7).r; diffuseColor.rgb*=.8+.4*g; }' }); for (const [b, m] of [[w, mat.wash], [lg, mat.log], [pl, inside], [dr, mat.door], [st, inside], [br, M.brass]]) if (b.parts.length) g.add(b.mesh(m, false));
  const [ox, , oz] = IN, blk = (x, z, a, d) => world.block(ox + x, oz + z, a, d, 0, -1, 3); blk(0, -Z - .2, 9, .5); blk(0, Z + .2, 9, .5); blk(-X - .2, 0, .5, 9); blk(X + .2, 0, .5, 9); world.block(ox+D.x, oz+D.z, 2.3, .92, 0, -1, .78); blk(bk.x, bk.z, 1.6, .5); blk(2.4, -.3, .8, 2.2); blk(-2.35, -.55, .6, .95); world.block(ox+.62,oz-.75,.55,.62,0,-1,.95);
  g.visible = false; return { g, view, desk: [ox + D.x - .12, D.y, oz + D.z + .1], photo: [ox + D.x - .1, 1.0, oz + D.z - .2], window: [ox + win.x, 1.5, oz - Z], boxes: [ox + 2.0, .9, oz - .2], door: [ox - X + .1, 1, oz + 1.35], stand: [ox - 2.2, 0, oz + 1.35], flame,
    // what he sees through the window is the village itself, drawn once from where the window is
    look(R, scene, sky) { const c = new THREE.PerspectiveCamera(46, win.w / win.h, .3, 900); c.position.set(4.6, 1.9, 8.8); c.lookAt(-2.4, 1.9, -6); c.updateMatrixWorld(); g.visible = false; const t = R.getRenderTarget(); R.setRenderTarget(view); R.clear(); R.render(scene, c); R.setRenderTarget(t); g.visible = true; }, dispose() { view.dispose(); photo?.dispose(); } };
}

// Suri's rope, looped in his hands, with a tail that has a knot in it
export function makeCoil() { const b = new Build(); for (let i = 0; i < 5; i++) b.add(new THREE.TorusGeometry(.098 + (i % 2) * .010, .0105, 5, 18), [(i % 3 - 1) * .006, -.075 - i * .002, (i - 2) * .017], [.10 * (i - 2), .12 * (i % 2 ? 1 : -1), 0], [1, 1.16, 1], [0xb79c6c, 0xc4a977, 0xa98e60][i % 3]); b.tube([[.03, -.17, .03], [.045, -.30, .045], [.03, -.44, .04], [.05, -.56, .05]], .0105, 0xb79c6c, 10, 5); b.add(new THREE.TorusKnotGeometry(.016, .009, 24, 5, 2, 3), [.036, -.38, .043], undefined, undefined, 0xc9ae7c); b.add(new THREE.TorusGeometry(.022, .009, 5, 10), [0, .04, 0], [Math.PI / 2, 0, 0], undefined, 0xa98e60); return b.mesh(M.plain); }
