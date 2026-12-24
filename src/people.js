import { softenNormals } from './paint-normal.js';
// The villagers. Each one is a skinned shape sculpted from the supplied character sheets by tools/village/people.py.
// They share Vinay's skeleton, so they stand, look, walk and carry with the same planted feet.
import * as THREE from 'three';
import { patch, loadTexture, base, clamp, M as MAT } from './kit.js';
import { braid, bun } from './hair.js';
import { makeMotion } from './vinay/motion.js';
import { skinShape, shadowOf, paint } from './hero.js';

const FILES = 'assets/village/', R = Math.PI / 180, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// fetch one villager's shape and picture. far: the full version (or a promise of it), whose picture the lighter shape shares. Several people can wear one shape in other colours
export async function loadPerson(name, far) {
  const [d, map] = await Promise.all([fetch(base + FILES + name + (far ? '_far' : '') + '.json').then(r => { if (!r.ok) throw Error(name); return r.json(); }), far ? Promise.resolve(far).then(f => f.map) : loadTexture(FILES + name + '_skin.webp', { srgb: true })]);
  const buf = Uint8Array.from(atob(d.data), c => c.charCodeAt(0)).buffer, n = d.n; let at = 0; delete d.data; const take = (T, k) => { const a = new T(buf.slice(at, at + k * T.BYTES_PER_ELEMENT)); at += k * T.BYTES_PER_ELEMENT; return a; };
  const p = Float32Array.from(take(Int16Array, n * 3), v => v / 16000), ix = take(Uint16Array, d.t * 3), si = take(Uint8Array, n * 4), sw = take(Uint8Array, n * 4), nn = take(Int8Array, n * 3), g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nn, 3, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true)); g.setIndex(new THREE.BufferAttribute(ix, 1)); if (!far) softenNormals(g); g.computeBoundingSphere(); const head = d.head && await Promise.all([fetch(base + FILES + name + '_head.json').then(r => r.json()), loadTexture(FILES + name + '_head.webp', { srgb: true, flip: false })]); return { d, g, map, head: head && { g: skinShape(head[0]), m: paint(head[1]) } };
}
const f = x => x.toFixed(6), rgb = c => { const k = new THREE.Color(c); return new THREE.Vector4(k.r, k.g, k.b, 1); };
// cloth, hair: another colour for the parts of the picture marked as cloth or hair
function skin({ d, map }, { cloth, hair } = {}) {
  const v = d.view, t = v.turn * R, none = new THREE.Vector4(0, 0, 0, 0);
  return patch(new THREE.MeshStandardMaterial({ roughness: .8 }), { uniforms: { uArt: { value: map }, uCloth: { value: cloth ? rgb(cloth) : none }, uHair: { value: hair ? rgb(hair) : none } }, vhead: 'varying vec3 vBP,vBN;\n', vbody: 'vBP=position; vBN=normal;', fhead: 'varying vec3 vBP,vBN; uniform sampler2D uArt; uniform vec4 uCloth,uHair;\n',
    fbody: `{ // the picture is laid on along the line it was drawn from
      float up=smoothstep(${f(d.bones[4][3] - .03)},${f(d.bones[4][3] + .01)},vBP.y); vec3 bp=vBP, n=normalize(vBN); ${v.face !== null ? `if(up>.5&&bp.x>${f(v.face)}){ bp.x=${f(2 * v.face)}-bp.x; n.x=-n.x; } // the far cheek was never drawn: it mirrors the near one` : ''}
      vec3 q=vec3(bp.x*${f(Math.cos(t))}+bp.z*${f(Math.sin(t))},bp.y,-bp.x*${f(Math.sin(t))}+bp.z*${f(Math.cos(t))}); float nz=-n.x*${f(Math.sin(t))}+n.z*${f(Math.cos(t))};
      vec2 p=vec2(q.x/${f(v.s)}+${f(v.mid)},q.y/${f(v.s)}+${f(v.h - v.floor)}); vec2 k=vec2(${f(v.all)},${f(v.h)}); vec4 a=texture2D(uArt,p/k), b=texture2D(uArt,vec2(p.x+${f(v.w)},p.y)/k); vec4 c=mix(b,a,smoothstep(mix(-.20,.16,up),mix(.12,.40,up),max(nz,n.z*mix(0.,1.05,up))));
      ${v.side ? `c=mix(c,texture2D(uArt,vec2(${f(v.side)}+bp.z/${f(v.s)},p.y)/k),up*smoothstep(.62,.84,abs(n.x)));` : ''} vec3 o=c.rgb; float l=dot(o,vec3(.3,.6,.1));
      float cl=(1.-smoothstep(.55,.68,c.a))*uCloth.a, hr=smoothstep(.66,.74,c.a)*(1.-smoothstep(.76,.90,c.a))*uHair.a; o=mix(o,uCloth.rgb*(.25+l*3.2),cl); o=mix(o,uHair.rgb*(.35+l*2.2),hr); diffuseColor.rgb=mix(vec3(dot(o,vec3(.3,.6,.1))),o,.86)*1.5; }` });
}

export function makePerson(form, look = {}) {
  const { d, g } = form, bones = {}, list = d.bones.map(([n, , x, y, z]) => { const o = new THREE.Bone(); o.name = n; o.userData = { x, y, z }; bones[n] = o; return o; }); d.bones.forEach(([n, p, x, y, z], i) => { const q = p ? bones[p].userData : { x: 0, y: 0, z: 0 }; list[i].position.set(x - q.x, y - q.y, z - q.z); if (p) bones[p].add(list[i]); });
  const mesh = new THREE.SkinnedMesh(g, skin(form, look)); mesh.add(bones.hips); mesh.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(list)); mesh.castShadow = mesh.receiveShadow = true; const root = new THREE.Group(); root.add(mesh); if (form.head) { const h = new THREE.SkinnedMesh(form.head.g, form.head.m); h.bind(mesh.skeleton, mesh.bindMatrix); h.receiveShadow = true; root.add(h); } if (form.shade) { root.add(shadowOf(mesh, form.shade)); } root.scale.setScalar(look.scale || 1);
  const rest = Object.fromEntries(d.bones.map(([n, , x, y, z]) => [n, new THREE.Vector3(x, y, z)])), arm = s => Math.atan2(Math.abs(rest['fa' + s].x - rest['ua' + s].x), rest['ua' + s].y - rest['fa' + s].y) / R;
  const M = makeMotion(root, bones, rest, { arms: { L: arm('L') - 7, R: arm('R') - 7 }, ...look.style });
  if (look.wear) { const q = new THREE.Mesh(look.wear === 'braid' ? braid() : bun(), MAT.plain), on = look.wear === 'braid' ? 'neck' : 'head'; q.position.copy(rest.head).sub(rest[on]); q.userData.airy = true; bones[on].add(q); }
  const P = { root, mesh, bones, rest, M, look: 0, nod: 0, face: 0, want: null, gaze: null, near: false,
    // put someone down somewhere, facing a way
    stand(x, y, z, a) { root.position.set(x, y, z); root.rotation.y = P.face = a; P.want = null; M.reset(); },
    // head first, then shoulders, then the feet follow when the turn is too wide for a neck
    step(dt, ground, eye) {
      let turn = 0, nod = 0; const at = P.gaze || eye; if (at) { const a = wrap(Math.atan2(at.x - root.position.x, at.z - root.position.z) - root.rotation.y); if (Math.abs(a) < 1.9 || P.want !== null) { turn = clamp(a / R, -62, 62); nod = clamp(((root.position.y + rest.head.y) - (at.y + (at.head ?? 1.55))) * 14, -14, 20); } }
      P.look += (turn - P.look) * (1 - Math.exp(-dt * 3)); P.nod += (nod - P.nod) * (1 - Math.exp(-dt * 3)); if (P.want !== null) { const a = wrap(P.want - root.rotation.y); root.rotation.y += clamp(a * 4, -2.4, 2.4) * dt; } M.update(dt, { ground, look: P.look, nod: P.nod }); } };
  return P;
}
// someone sitting on a bench: a fixed pose with breath in it, and nothing more to work out
export function seat(P, { h = .46, lean = 6, arm = -48, fore = -62, spread = 7 } = {}) { const { bones: B, rest } = P, e = (b, x, y = 0, z = 0) => B[b].rotation.set(x * R, y * R, z * R); B.hips.position.y = h + .10; e('hips', lean * .4); e('spine', lean); e('chest', lean); e('neck', -lean); e('head', -lean); const a = Math.asin(clamp((h + .10 - (rest.shL.y + .02)) / (rest.thL.y - rest.shL.y), -1, 1)) / R; for (const [s, k] of [['L', 1], ['R', -1]]) { e('th' + s, -88 + a, k * spread); e('sh' + s, 86 - a); e('ft' + s, 2); e('ua' + s, arm + (k > 0 ? 0 : 9), 0, -k * 8); e('fa' + s, fore, -k * 24); e('fi' + s, 0, 0, -k * 30); }
  return (t, look = 0) => { const b = Math.sin(t * 1.5); B.chest.rotation.x = (lean + b * .7) * R; B.head.rotation.set((-lean - b * .5) * R, look * R, 0); }; }
