// One cup of water. A strip lies in each channel. The water runs along it as a bright front with a tail behind, and leaves the stone dark where it has been.
import * as THREE from 'three';
import { U, clamp, smooth } from '../../kit.js';
import { FORK, SLOT, ARMS, RILL_LINE, BED_Y, walk } from '../village/plan.js';
// a channel as points, falling from one height to another
export const slope = (line, y0, y1) => walk(line, .16).map(([x, z], i, a) => [x, y0 + (y1 - y0) * i / (a.length - 1), z]);
// from the tray down the lane side and on into the dry channel that serves the houses
export function laneWay(root) { const lane = slope([[FORK[0] + SLOT.lane[0] * .40, FORK[1] + SLOT.lane[1] * .40], ...ARMS.lane], .155, .045), last = lane.at(-1), k0 = RILL_LINE.findIndex(p => p[1] > last[2] + .25), rill = walk([[last[0], last[2]], ...RILL_LINE.slice(k0, k0 + 5)], .16).slice(1).map(([x, z], i) => [x, Math.max(BED_Y + .035, .02 - i * .07), z]); return strip(root, [...lane, ...rill], .15); }
export function strip(root, line, half = .15) { // line: [x, y, z] points. The strip knows how far along it each point is, in metres
  const P = [], V = [], I = []; let L = 0; line.forEach(([x, y, z], i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], h = Math.atan2(b[0] - a[0], b[2] - a[2]); if (i) L += Math.hypot(x - line[i - 1][0], z - line[i - 1][2]); for (const s of [-1, 1]) { P.push(x + Math.cos(h) * s * half, y, z - Math.sin(h) * s * half); V.push(L, s); } if (i) { const e = i * 2; I.push(e - 2, e, e - 1, e - 1, e, e + 1); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(V, 2)); g.setIndex(I);
  const u = { uHead: { value: -1 }, uTail: { value: -1 }, uFar: { value: 0 }, uWet: { value: 0 }, uWide: { value: 1 } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...U, ...u }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vU; varying vec3 vP; void main(){ vU=uv; vP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }',
    fragmentShader: `uniform sampler2D uNoise; uniform float uTime,uHead,uTail,uFar,uWet,uWide; uniform vec3 uSunCol,uZen,uHor,uSun; varying vec2 vU; varying vec3 vP;
      void main(){ float n=texture2D(uNoise,vP.xz*1.3).r, e=texture2D(uNoise,vec2(vU.x*.7,vU.y*.2)).g; float across=abs(vU.y+(e-.5)*.5);
        float tip=vU.x+(n-.5)*.18+vU.y*vU.y*.16; float run=smoothstep(uHead,uHead-.10,tip)*smoothstep(uTail-.25,uTail,tip)*smoothstep(.92*uWide,.70*uWide,across);
        float damp=smoothstep(uFar+.03,uFar-.05,tip)*smoothstep(1.02*max(uWide,.5),.70*max(uWide,.5),across)*uWet;
        vec2 q=vec2(vU.x*2.2-uTime*1.5,vU.y*.55); float a=texture2D(uNoise,q*.31).r, b=texture2D(uNoise,q*.77+.4).g; vec3 view=normalize(cameraPosition-vP), nr=normalize(vec3((a-.5)*.9,1.,(b-.5)*.9)); float f=.06+.94*pow(1.-max(dot(view,nr),0.),4.); vec3 r=reflect(-view,nr);
        vec3 sky=mix(uHor,uZen,clamp(r.y,0.,1.)); float gl=pow(max(dot(r,uSun),0.),60.)*5.+smoothstep(.62,.80,a)*.35; vec3 water=mix(vec3(.10,.075,.055),sky,f*.85+.16)+uSunCol*gl*.55; vec3 c=mix(vec3(.055,.030,.020),water,run); gl_FragColor=vec4(c,max(run*.92,damp*.62)); }` }));
  m.frustumCulled = false; m.renderOrder = 4; m.layers.set(1); m.visible = false; root.add(m);
  const at = d => { let k = 0; for (let i = 1; i < line.length; i++) { const a = line[i - 1], b = line[i], l = Math.hypot(b[0] - a[0], b[2] - a[2]); if (k + l >= d || i === line.length - 1) { const t = clamp((d - k) / l); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, Math.atan2(b[0] - a[0], b[2] - a[2])]; } k += l; } };
  let t = -1, plan = null, dry = 0; const W = {
    mesh: m, length: L, at, get running() { return t >= 0; }, get head() { return u.uHead.value; },
    // reach: how far it gets. speed in metres a second. wide: how much of the channel it fills
    pour(reach, { speed = 1.1, wide = 1, tail = .9, delay = 0 } = {}) { plan = { reach: Math.min(reach, L), speed, tail }; t = -delay; u.uWide.value = wide; u.uFar.value = Math.max(0, dry > .05 ? u.uFar.value : 0); u.uWet.value = 1; dry = 1; m.visible = true; },
    wet(far, k = 1) { u.uFar.value = far; u.uWet.value = dry = k; u.uHead.value = -1; u.uTail.value = 99; m.visible = k > 0; }, clear() { t = -1; plan = null; dry = 0; u.uWet.value = 0; u.uHead.value = -1; u.uTail.value = 99; u.uFar.value = 0; m.visible = false; },
    step(dt, keep) {
      if (plan) { t += dt; if (t < 0) return; const { reach, speed, tail } = plan, T = reach / speed, q = clamp(t / (T * 1.35)), h = reach * (1 - (1 - q) ** 1.7); u.uHead.value = h; u.uTail.value = Math.max(-.3, reach * 1.15 * smooth(tail, tail + T * 1.9, t)) ; u.uFar.value = Math.max(u.uFar.value, h); if (u.uTail.value > reach + .12) { plan = null; t = -1; u.uHead.value = -1; u.uTail.value = 99; } }
      else if (dry > 0 && !keep) { dry = Math.max(0, dry - dt / 26); u.uWet.value = smooth(0, .5, dry); if (!dry) W.clear(); }
    } };
  return W;
}
// the water standing in the round tray: it rises, trembles and is gone
export function pool(root, x, z, r, y0, y1) {
  const u = { uK: { value: 0 }, uWet: { value: 0 } }, m = new THREE.Mesh(new THREE.CircleGeometry(r, 28).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: { ...U, ...u }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: 'varying vec3 vP; varying vec2 vU; void main(){ vU=uv*2.-1.; vP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }',
    fragmentShader: `uniform sampler2D uNoise; uniform float uTime,uK,uWet; uniform vec3 uSunCol,uZen,uHor,uSun; varying vec3 vP; varying vec2 vU; void main(){ float d=length(vU), n=texture2D(uNoise,vP.xz*.9).r; float in_=smoothstep(uK*1.15,uK*1.15-.12,d+(n-.5)*.3)*step(.01,uK); float a=sin(d*26.-uTime*7.)*.5+.5, b=texture2D(uNoise,vP.xz*1.4+uTime*.09).r; vec3 view=normalize(cameraPosition-vP), nr=normalize(vec3((b-.5)*.5+vU.x*a*.10,1.,(b-.5)*.4+vU.y*a*.10)), r=reflect(-view,nr); float f=.05+.95*pow(1.-max(dot(view,nr),0.),4.); vec3 c=mix(vec3(.09,.07,.05),mix(uHor,uZen,clamp(r.y,0.,1.)),f*.8+.14)+uSunCol*pow(max(dot(r,uSun),0.),90.)*3.; gl_FragColor=vec4(mix(vec3(.05,.03,.02),c,in_),max(in_*.94,uWet*.5*smoothstep(1.,.85,d))); }` }));
  m.position.set(x, y0, z); m.renderOrder = 4; m.layers.set(1); m.visible = false; root.add(m); let k = 0, to = 0, wet = 0, slow = 1;
  return { get level() { return k; }, fill(v, s = 1) { to = v; slow = s; wet = 1; m.visible = true; }, clear() { k = to = wet = 0; m.visible = false; }, step(dt) { if (!m.visible) return; k += (to - k) * (1 - Math.exp(-dt * (to > k ? 5 : slow))); if (to === 0 && k < .02) k = 0; if (!k && !to) wet = Math.max(0, wet - dt / 24); u.uK.value = Math.min(1, k * 1.3); u.uWet.value = wet; m.position.y = y0 + (y1 - y0) * k; if (!wet && !k) m.visible = false; } };
}
