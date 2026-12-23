// Vinay's movement before the rebuild, kept only so #animations can show both side by side.
// The explorer. One skinned mesh sculpted from the turnaround sheet; the artwork is projected from the front, back and side.
import * as THREE from 'three';
import SHAPE from '../hero-mesh.js';
import SKIN from './first-skin.js';
import { patch, lerp, clamp, loadTexture } from '../kit.js';

const DATA = { ...SHAPE, ...SKIN };
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
export async function makeFirstHero() {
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
        diffuseColor.rgb=(a*w.x+b*w.y+c*w.z).rgb; diffuseColor.rgb*=1.5; }` });
  const bones = {}, list = DATA.bones.map(b => { const o = new THREE.Bone(); o.name = b.n; o.userData = b; bones[b.n] = o; return o; });
  for (const o of list) { const b = o.userData, p = b.p && bones[b.p].userData; o.position.set(b.x - (p ? p.x : 0), b.y - (p ? p.y : 0), b.z - (p ? p.z : 0)); if (b.p) bones[b.p].add(o); }
  const mesh = new THREE.SkinnedMesh(g, m); mesh.add(bones.hips); mesh.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(list)); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
  const root = new THREE.Group(); root.add(mesh); const B = bones, HY = B.hips.position.y, LEG = 1.0;
  let ph = 0, amt = 0, run = 0, reach = 0, air = 0, land = 0, lift = [0, 0], drop = 0, sw = 0, swv = 0, lean = 0, kind = 'push', kn = 0, knT = 0, tap = -1;
  const api = { root, mesh, bones, reach(k = 'push') { reach = 1; kind = k; }, land(v) { land = Math.min(1, v); }, kneel(v, now) { knT = v; if (now) kn = v; }, tap() { tap = 0; }, step: null, gait: () => ph,
    // ground(x,z): height under each foot, so he stands properly on stairs
    update(dt, speed, t, o = {}) {
      const old = ph; ph += speed * dt * lerp(2.85, 2.15, run); amt = lerp(amt, o.air ? 0 : clamp(speed / 1.6), 1 - Math.exp(-dt * 10)); run = lerp(run, clamp((speed - 2.7) / 1.7), 1 - Math.exp(-dt * 7)); air = lerp(air, o.air ? 1 : 0, 1 - Math.exp(-dt * 14)); reach = Math.max(0, reach - dt * (kind === 'lever' ? .62 : 1.1)); land = Math.max(0, land - dt * 3.4); lean = lerp(lean, clamp((o.turn || 0) * .05 * speed, -.22, .22), 1 - Math.exp(-dt * 6));
      if (amt > .4 && Math.floor(old / Math.PI) !== Math.floor(ph / Math.PI)) api.step?.(Math.floor(ph / Math.PI) % 2);
      const s = Math.sin(ph), c = Math.cos(ph), A = amt * lerp(.50, .82, run), br = Math.sin(t * 1.8) * (1 - amt), R = Math.sin(clamp(reach) * Math.PI), sq = Math.sin(land * Math.PI) * .16;
      // feet
      const cy = Math.cos(root.rotation.y), sy = Math.sin(root.rotation.y); for (let i = 0; i < 2; i++) { const fx = i ? -.15 : .15, fz = -.02 + (i ? 1 : -1) * -s * A * .7, y = o.ground ? clamp(o.ground(root.position.x + fx * cy + fz * sy, root.position.z - fx * sy + fz * cy) - root.position.y, -.32, .32) : 0; lift[i] = lerp(lift[i], air > .3 ? 0 : y, 1 - Math.exp(-dt * 13)); } const lo = Math.min(0, lift[0], lift[1]); drop = lerp(drop, lo, 1 - Math.exp(-dt * 12));
      const leg = (T, K, F, f, sg) => { const up = Math.max(0, lift[f] - drop) + sq, a = Math.acos(clamp((LEG - up) / LEG, .35, 1)), sw2 = sg * s, lead = Math.max(0, sg * c), knee = amt * (.10 + lead * lerp(.80, 1.62, run)); T.rotation.set(-sw2 * A - .05 * run - a - air * (f ? .95 : .35), 0, (f ? -1 : 1) * .012 * amt - lean * .3); K.rotation.x = knee + a * 2 + air * (f ? 1.35 : .7); F.rotation.x = -a * .9 + amt * (Math.max(0, sw2) * .22 - lead * .1 + Math.max(0, -sw2) * .28) + air * .35; };
      leg(B.thL, B.shL, B.ftL, 0, 1); leg(B.thR, B.shR, B.ftR, 1, -1);
      B.hips.position.y = HY + Math.abs(c) * .034 * amt - .024 * amt - run * .035 + drop - sq; B.hips.rotation.set(run * .06, s * .10 * amt, c * .028 * amt + lean * .5);
      B.spine.rotation.set(.02 + run * .10 + amt * .015 + sq * .8 + R * .07, -s * .08 * amt, -c * .02 * amt + lean * .3); B.chest.rotation.set(run * .10 + br * .010 + R * .05, -s * .13 * amt, lean * .2); B.neck.rotation.set(-run * .16 - sq * .4 + (o.nod || 0), s * .10 * amt + (o.look || 0) + Math.sin(t * .47) * .20 * (1 - amt) * Math.max(0, Math.sin(t * .19)), 0);
      const dn = .20 - run * .10; B.uaL.rotation.set(s * A * .82 + run * .1 - air * .4, 0, -dn + air * .55 + br * .008); B.uaR.rotation.set(-s * A * .82 + run * .1 - air * .4, 0, dn - air * .55 - br * .008);
      const el = .10 + amt * .22 + run * 1.05 + air * .4; B.faL.rotation.set(-el, 0, -.06); B.faR.rotation.set(-el, 0, .06); B.haL.rotation.set(-.08, 0, .10); B.haR.rotation.set(-.08, 0, -.10);
      if (R > .001) { const both = kind !== 'touch'; B.uaR.rotation.x -= R * (kind === 'lever' ? 1.9 - reach * .9 : 1.25); B.uaR.rotation.z -= R * .12; B.faR.rotation.x -= R * (kind === 'pick' ? .1 : .35); B.haR.rotation.x -= R * .5; if (both) { B.uaL.rotation.x -= R * (kind === 'lever' ? 1.7 - reach * .9 : 1.25); B.uaL.rotation.z += R * .12; B.faL.rotation.x -= R * .35; B.haL.rotation.x -= R * .5; } if (kind === 'pick') { B.spine.rotation.x += R * .55; B.chest.rotation.x += R * .3; } }
      kn = lerp(kn, amt > .2 ? 0 : knT, 1 - Math.exp(-dt * 3.2)); if (kn > .002) { const e = kn * kn * (3 - 2 * kn), to = (b, x, y = 0, z = 0) => { b.rotation.x = lerp(b.rotation.x, x, e); b.rotation.y = lerp(b.rotation.y, y, e); b.rotation.z = lerp(b.rotation.z, z, e); }; // down on one knee, one arm across the other
        B.hips.position.y = lerp(B.hips.position.y, HY - .47, e); to(B.hips, .10); to(B.thL, -1.62); to(B.shL, 1.52); to(B.ftL, .02); to(B.thR, -.02); to(B.shR, 1.62); to(B.ftR, .62); to(B.spine, .22); to(B.chest, .14); to(B.neck, .20, .08); to(B.uaL, -.92, 0, -.12); to(B.faL, -1.05); to(B.uaR, -.60, 0, .10); to(B.faR, -1.35, .5); }
      if (tap >= 0) { tap += dt; const hold = clamp(tap / .35) * clamp((1.75 - tap) / .5); let hit = 0; for (const q of [.55, .93, 1.31]) hit = Math.max(hit, 1 - Math.min(1, Math.abs(tap - q) / .13)); B.uaR.rotation.x -= hold * 1.18; B.faR.rotation.x -= hold * (.95 - hit * .42); B.haR.rotation.x += hold * (.25 - hit * .45); B.neck.rotation.x += hold * .10; if (tap > 1.8) tap = -1; }
      // satchel hangs on a damped spring
      const k = Math.max(1, Math.ceil(dt / .012)), h = dt / k, tgt = -(o.acc || 0) * .035 + s * .11 * amt + air * .3; for (let i = 0; i < k; i++) { swv += ((tgt - sw) * 130 - swv * 7) * h; sw += swv * h; } B.bag.rotation.set(clamp(sw, -.5, .5), 0, Math.abs(sw) * .25);
    } }; return api;
}
