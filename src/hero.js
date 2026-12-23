// The explorer. One skinned mesh sculpted from the turnaround sheet; the artwork is projected from the front, back and side.
// How he moves is in vinay/: gaits.js holds the authored poses, motion.js plants the feet and puts it all together.
import * as THREE from 'three';
import DATA from './hero-mesh.js';
import { patch, loadTexture, M } from './kit.js';
import { curls } from './hair.js';
import { makeMotion } from './vinay/motion.js';

const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
export async function makeHero() {
  const map = await loadTexture('assets/hero.webp', { srgb: true }), g = new THREE.BufferGeometry(), n = DATA.n;
  const q = new Int16Array(bytes(DATA.pos)), pos = new Float32Array(n * 3); for (let i = 0; i < pos.length; i++) pos[i] = q[i] / 16000;
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(bytes(DATA.nor)), 3, true));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(bytes(DATA.si)), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(bytes(DATA.sw)), 4, true));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(DATA.idx)), 1));
  const m = patch(new THREE.MeshStandardMaterial({ roughness: .78, metalness: 0 }), { uniforms: { uArt: { value: map } }, vhead: 'varying vec3 vBP,vBN;\n', vbody: 'vBP=position; vBN=normal;',
    fhead: `varying vec3 vBP,vBN; uniform sampler2D uArt;\n`, fbody: `
      { vec2 p=vec2(vBP.x,-vBP.y)/${DATA.s.toFixed(8)}+vec2(190.,812.); vec3 n=normalize(vBN); float z=vBP.z/${DATA.s.toFixed(8)}+110.;
        float side=max(smoothstep(1.49,1.53,vBP.y),1.-smoothstep(.60,.68,vBP.y)); vec3 w=vec3(max(n.z,0.),max(-n.z,0.),abs(n.x)*side*.95); w=w*w*w; w+=vec3(.0001); w/=w.x+w.y+w.z;
        vec2 k=vec2(980.,820.); vec4 a=texture2D(uArt,vec2(p.x,820.-p.y)/k), b=texture2D(uArt,vec2(760.-p.x,820.-p.y)/k), c=texture2D(uArt,vec2(760.+z,820.-p.y)/k);
        diffuseColor.rgb=(a*w.x+b*w.y+c*w.z).rgb; diffuseColor.rgb*=1.5; diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1))),diffuseColor.rgb,.76); }` });
  const bones = {}, list = DATA.bones.map(b => { const o = new THREE.Bone(); o.name = b.n; o.userData = b; bones[b.n] = o; return o; });
  for (const o of list) { const b = o.userData, p = b.p && bones[b.p].userData; o.position.set(b.x - (p ? p.x : 0), b.y - (p ? p.y : 0), b.z - (p ? p.z : 0)); if (b.p) bones[b.p].add(o); }
  const mesh = new THREE.SkinnedMesh(g, m); mesh.add(bones.hips); mesh.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(list)); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
  const hair = new THREE.Mesh(curls(), M.plain); hair.userData.airy = true; // the head already casts this shadow
  hair.position.set(0, 1.69 - bones.head.userData.y, -.004 - bones.head.userData.z); bones.head.add(hair);
  const root = new THREE.Group(); root.add(mesh); const rest = Object.fromEntries(DATA.bones.map(b => [b.n, new THREE.Vector3(b.x, b.y, b.z)]));
  return Object.assign(makeMotion(root, bones, rest), { mesh });
}
