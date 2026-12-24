// Sky and clouds, birds far off, and seeds drifting close by.
import * as THREE from 'three';
import { U, SKY } from './kit.js';

export function makeAir(root, motes = 46) {
  const birds = [], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .22, 0, 0, -.2, 1, .05, -.12], 3)); g.computeVertexNormals();
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(.9, .9, .86), side: THREE.DoubleSide });
  for (let i = 0; i < 13; i++) { const b = new THREE.Group(), l = new THREE.Mesh(g, m), r = new THREE.Mesh(g, m); r.scale.x = -1; b.add(l, r); b.userData = { l, r }; b.scale.setScalar(.75); birds.push(b); }
  const all = new THREE.InstancedMesh(g, m, birds.length * 2); all.frustumCulled = false; root.add(all);                   // the whole flock is one thing to draw
  const n = 170, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) p.set([Math.random() * 40 - 18, Math.random() * 9 - 2, Math.random() * 28 - 12], i * 3);
  const s = new THREE.BufferGeometry(); s.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const seeds = new THREE.Points(s, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: `uniform float uTime; varying float vA; void main(){ vec3 p=position; p.x+=sin(uTime*.2+position.z)*1.6; p.y+=sin(uTime*.33+position.x*2.)*.7; p.z+=cos(uTime*.17+position.y)*1.4; vA=.5+.5*sin(uTime*.9+position.x*5.); vec4 m=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; gl_PointSize=${motes.toFixed(1)}/-m.z; }`, fragmentShader: 'varying float vA; void main(){ gl_FragColor=vec4(1.6,1.35,.8,smoothstep(.5,.0,length(gl_PointCoord-.5))*.55*vA); }' })); seeds.frustumCulled = false; seeds.renderOrder = 6; seeds.layers.set(1); root.add(seeds);
  return { flock: all, step(t) { if (all.visible) birds.forEach((b, i) => { const a = t * .055 + 1.2; b.position.set(24 + Math.cos(a) * 46 + (i % 4) * 2.3 - i * .7, 9 + Math.sin(t * .4 + i) * 1.2 + (i % 3), -78 + Math.sin(a) * 26 + i * 1.5); b.rotation.y = -a; const f = Math.sin(t * 7 + i * 1.7) * .55; b.userData.l.rotation.z = f; b.userData.r.rotation.z = -f; b.updateMatrixWorld(true); all.setMatrixAt(i * 2, b.userData.l.matrixWorld); all.setMatrixAt(i * 2 + 1, b.userData.r.matrixWorld); }); all.instanceMatrix.needsUpdate = true; } };
}

export function makeSky() {
  const m = new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, depthWrite: false, vertexShader: 'varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }', fragmentShader: SKY + 'varying vec3 vD; uniform float uDusk; void main(){ vec3 d=normalize(vD); vec3 c=skyBase(d); vec2 u=vec2(atan(d.x,-d.z)*1.1,d.y*2.6); float a=texture2D(uNoise,u*.33+uTime*.0006).r*.6+texture2D(uNoise,u*.95+uTime*.0009).a*.4; float cl=smoothstep(.46,.66,a)*smoothstep(-.02,.06,d.y)*(1.-smoothstep(.35,.8,d.y)); float sh=smoothstep(.45,.8,texture2D(uNoise,u*.33+vec2(-.02,.05)).r); vec3 lit=mix(vec3(1.25,1.2,1.12),uHor*1.05+uSunCol*.12,uDusk), dim=mix(vec3(.72,.82,.95),mix(uZen,uHor,.45),uDusk); c=mix(c,mix(lit,dim,sh*.7),cl*(.85-.35*uDusk)); float dark=smoothstep(.09,.03,uZen.r)*uDusk; if(dark>.01&&d.y>.02){ vec3 q=d*170., i=floor(q), f=fract(q)-.5; float h=fract(sin(dot(i,vec3(12.99,78.23,37.72)))*43758.5); c+=step(.9935,h)*smoothstep(.34,.0,length(f))*dark*(1.-cl)*(.5+.5*sin(uTime*(1.+h*3.)+h*90.))*vec3(.85,.9,1.); } gl_FragColor=vec4(mix(uHaze,c,smoothstep(-.06,.05,d.y)),1.); }' }); const s = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), m); s.frustumCulled = false; s.renderOrder = -1;
  return s;
}
