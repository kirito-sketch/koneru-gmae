// Water: ripples are simulated on the graphics card, reflections are traced through the depth buffer.
import * as THREE from 'three';
import { U, SKY } from './kit.js';

export const W = { tScene: { value: null }, tDepth: { value: null }, uAsp: { value: new THREE.Vector2() }, uRip: { value: null }, uRes: { value: new THREE.Vector2() }, uProj: { value: new THREE.Matrix4() }, tHer: { value: new THREE.DataTexture(new Uint8Array(4), 1, 1) }, uHer: { value: 0 }, uHerP: { value: new THREE.Vector4(10, 9, 4, .5) }, uRipA: { value: new THREE.Vector4(0, 0, 1, 1) }, uEdge: { value: new THREE.Vector3() }, uCut: { value: new THREE.Vector2(-99, -99) } }; export const NOBODY = W.tHer.value; W.tHer.value.needsUpdate = true;

// Where ripples live. rip: area simulated (x0, z0, width, depth). edge: shore (x0, x1, z1). cut: a corner of land (x below, z below)
export function setPool({ rip, edge, cut }) { W.uRipA.value.set(...rip); W.uEdge.value.set(...edge); W.uCut.value.set(...cut); }

export function makeRipples(R) {
  const N = [320, 272], o = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }; let a = new THREE.WebGLRenderTarget(...N, o), b = new THREE.WebGLRenderTarget(...N, o);
  const drops = Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, 1, 0)), queue = [], u = { t: { value: null }, px: { value: new THREE.Vector2(1 / N[0], 1 / N[1]) }, d: { value: drops }, ext: W.uRipA, uEdge: W.uEdge, uCut: W.uCut };
  const m = new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `varying vec2 v; uniform sampler2D t; uniform vec2 px; uniform vec4 d[8]; uniform vec4 ext; uniform vec3 uEdge; uniform vec2 uCut;
    void main(){ vec2 w=ext.xy+v*ext.zw; if((w.x<uCut.x&&w.y<uCut.y)||w.y>uEdge.z||w.x>uEdge.y||w.x<uEdge.x){ gl_FragColor=vec4(0.); return; }
      vec2 c=texture2D(t,v).rg; float s=texture2D(t,v+vec2(px.x,0.)).r+texture2D(t,v-vec2(px.x,0.)).r+texture2D(t,v+vec2(0.,px.y)).r+texture2D(t,v-vec2(0.,px.y)).r;
      float n=(s*.5-c.g)*.984; for(int i=0;i<8;i++) if(d[i].w!=0.){ float r=length(w-d[i].xy)/d[i].z; n+=d[i].w*(exp(-r*r*3.)-.25*exp(-r*r*.8)); } gl_FragColor=vec4(clamp(n,-1.,1.),c.r,0.,1.); }` });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m), s = new THREE.Scene(), c = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); q.frustumCulled = false; s.add(q); let acc = 0;
  const api = { on: false, drop(x, z, r = .35, k = .25) { if (queue.length < 40) queue.push([x, z, r, k]); }, step(dt) { if (!api.on) { queue.length = 0; return; } acc = Math.min(acc + dt, .05); while (acc > .0166) { acc -= .0166; for (const d of drops) { const e = queue.shift(); if (e) d.set(...e); else d.w = 0; } u.t.value = a.texture; R.setRenderTarget(b); R.render(s, c);[a, b] = [b, a]; } W.uRip.value = a.texture; },
    // still water for the next place
    clear() { queue.length = 0; acc = 0; api.on = false; drops.forEach(d => d.set(0, 0, 1, 0)); const t = R.getRenderTarget(); for (const o of [a, b]) { R.setRenderTarget(o); R.clear(); } R.setRenderTarget(t); } }; return api;
}

// kind 0: open tank, 1: narrow channel, 2: distant. path: GLSL for how far along the channel a point p lies
export const waterMat = (falls, gate, up, path = '0.') => new THREE.ShaderMaterial({ uniforms: { ...U, ...W, uF: { value: falls }, uUp: { value: up }, uGate: { value: gate } },
  vertexShader: 'varying vec3 vWP; void main(){ vec4 w=modelMatrix*vec4(position,1.); vWP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
  fragmentShader: SKY + `varying vec3 vWP; uniform vec3 uF[4]; uniform vec3 uGate; uniform float uUp,uFlow,uFogD,uFront,uSpread,uHer; uniform vec4 uFl,uHerP,uRipA; uniform sampler2D tHer; uniform sampler2D tScene,uRip; uniform highp sampler2D tDepth; uniform vec2 uAsp,uRes; uniform mat4 uProj;
    float lin(vec2 u){ return .5*900./(900.-texture2D(tDepth,u).x*(900.-.5)); }
    vec4 trace(vec3 o,vec3 d){ // march the reflected ray through what is already on screen
      float t=.12; float st=.16; vec2 last=vec2(0.); for(int i=0;i<20;i++){ t+=st; st*=1.24; vec3 p=o+d*t; vec4 v=viewMatrix*vec4(p,1.); if(-v.z<.6) break; vec4 c=uProj*v; vec2 u=c.xy/c.w*.5+.5; if(u.x<0.||u.x>1.||u.y<0.||u.y>1.) break; float z=lin(u), dz=-v.z-z; if(dz>.0&&dz<.35+st*1.3){ float lo=t-st/1.24,hi=t; for(int j=0;j<5;j++){ float m=(lo+hi)*.5; v=viewMatrix*vec4(o+d*m,1.); c=uProj*v; u=c.xy/c.w*.5+.5; if(-v.z>lin(u)) hi=m; else lo=m; } vec2 e=smoothstep(vec2(0.),vec2(.08),u)*smoothstep(vec2(0.),vec2(.08),1.-u); return vec4(min(texture2D(tScene,u).rgb,vec3(4.)),e.x*e.y); } } return vec4(0.); }
    void main(){ vec3 v=normalize(vWP-cameraPosition); vec2 p=vWP.xz; vec4 a=texture2D(uNoise,p*.07+uTime*vec2(.010,.006)), b=texture2D(uNoise,p*.15-uTime*vec2(.009,.012)), c=texture2D(uNoise,p*.42+uTime*.02);
      vec2 n=(vec2(a.r+b.a-1.,a.a+b.r-1.)*.8+(c.rg-.5)*.4)*.55; float foam=0., crest=0., rim=0.;
      if(uUp<.5){ float md=99.; for(int i=0;i<4;i++) if(uFl[i]>.02) md=min(md,length(p-uF[i].xz)); md+=(a.r-.5)*4.+(c.g-.5)*1.2; if(md>uSpread) discard; rim=smoothstep(.9,.0,uSpread-md); }
      else if(uUp<1.5){ float D=${path}; D+=(c.r-.5)*1.3+(b.r-.5)*.8; if(D>uFront) discard; rim=smoothstep(1.1,.0,uFront-D); }
      if(uUp<.5){ vec2 q=(p-uRipA.xy)/uRipA.zw; vec2 e=vec2(1./320.,1./272.); if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){ float h=texture2D(uRip,q).r; vec2 g=vec2(texture2D(uRip,q+vec2(e.x,0.)).r-texture2D(uRip,q-vec2(e.x,0.)).r,texture2D(uRip,q+vec2(0.,e.y)).r-texture2D(uRip,q-vec2(0.,e.y)).r); n-=clamp(g*6.,-1.1,1.1); crest=smoothstep(.015,.10,h); }
        for(int i=0;i<4;i++){ float l=length(p-uF[i].xz); foam+=smoothstep(1.15,.1,l+c.g*.8)*uFl[i]; } }
      else if(uUp<1.5){ vec2 d=p-uGate.xz; float l=abs(d.y)+max(abs(d.x)-1.6,0.)*2.; foam+=smoothstep(1.3,.0,l+c.g*.8)*1.3*uFlow; n+=vec2(0.,sin(d.y*7.-uTime*6.))*exp(-l*.5)*uFlow*.8; }
      vec3 N=normalize(vec3(n.x*.24,1.,n.y*.24)); vec2 uv=gl_FragCoord.xy*uRes; float my=length(vWP-cameraPosition)*dot(v,normalize(-vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2])));
      vec2 ru=uv+N.xz*.045*clamp(8./my,.2,1.5)*clamp(lin(uv)-my,0.,1.); float z=lin(ru); if(z<my) { ru=uv; z=lin(uv); } float th=max(z-my,0.); float deep=th*abs(v.y)*1.15; if(z>400.) deep=6.;
      vec3 bed=texture2D(tScene,ru).rgb; vec3 ab=exp(-deep*vec3(1.25,.27,.30)); vec3 sc=mix(vec3(.02,.27,.25),vec3(.006,.15,.18),smoothstep(0.,3.,deep)); vec3 col=bed*ab+sc*(1.-exp(-deep*.75))*(.85+.3*a.r);
      vec3 r=reflect(v,N); r.y=abs(r.y); float fr=.025+.975*pow(1.-max(dot(-v,N),0.),4.2); vec4 h=trace(vWP,normalize(r)); vec3 sk=skyBase(r)*.95; vec3 rf=mix(sk,h.rgb,h.a); col=mix(col,rf,clamp(fr*1.15+.05,0.,1.));
      if(uUp<.5&&uHer>.001){ vec2 q=p-uHerP.xy; float s=sin(uHerP.w), k=cos(uHerP.w); vec2 u=vec2(dot(q,vec2(k,-s)),dot(q,vec2(-s,-k)))/vec2(uHerP.z,uHerP.z*.80); u=u*.5+.5+N.xz*.085+(c.rg-.5)*.012; if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){ vec4 h=texture2D(tHer,u); float dz=smoothstep(b.g*.75,b.g*.75+.25,uHer); col=mix(col,h.rgb*mix(vec3(1.3,2.0,2.1),vec3(2.55,1.72,1.66),dz),h.a*dz*.93); col+=vec3(.15,.75,.85)*h.a*dz*(1.-dz)*2.2; } }
      float g=max(dot(r,uSun),0.); col+=uSunCol*(pow(g,420.)*3.+pow(g,60.)*.12); col+=vec3(.35,.7,.62)*crest*.35;
      float shore=smoothstep(.10,.0,deep)*smoothstep(.45,.75,c.g+.15*sin(uTime*1.3+p.x)); foam+=shore*.22+rim*.55; foam=clamp(foam*(.55+.9*c.r),0.,1.); col=mix(col,mix(vec3(.95,1.05,1.02),vec3(.45,1.5,1.65),uUp*.55),foam*.85);
      gl_FragColor=vec4(min(col,vec3(12.)),1.); }` });
