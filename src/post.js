// The final picture, kept lean: soft effects are worked out small and blurred, and only colour runs at full size.
import * as THREE from 'three';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { U } from './kit.js';
import { W } from './water.js';

export function makePost(R, scene, cam) {
  const HF = { type: THREE.HalfFloatType, depthBuffer: false }, T = (o = { depthBuffer: false }) => new THREE.WebGLRenderTarget(4, 4, o), rt = T({ type: THREE.HalfFloatType }); rt.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
  const rtA = T(), rtA2 = T(), rtS = T(HF), rtS2 = T(HF), rtC = T({ type: THREE.HalfFloatType }), rtL = T(), bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .30, .65, 1.0);
  const fq = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), fs = new THREE.Scene(), fc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); fq.frustumCulled = false; fs.add(fq);
  const P = { tC: { value: null }, tB: { value: null }, bx: { value: new THREE.Vector2() }, tL: { value: rtL.texture }, tD: { value: rt.depthTexture }, tA: { value: rtA2.texture }, tS: { value: rtS2.texture }, px: { value: new THREE.Vector2() }, asp: { value: new THREE.Vector2() }, focus: { value: 20 }, uT: { value: 0 }, fade: { value: 0 }, blur: { value: 1 }, shaft: { value: 1 }, sharp: { value: .3 }, sat: { value: 1 }, dry: { value: 1 }, eve: { value: 0 }, uShS: U.uShS, mShS: U.mShS, mW: { value: cam.matrixWorld }, uSun: U.uSun, uNoise: U.uNoise, uTime: U.uTime };
  const VS = 'varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }', LIN = 'uniform highp sampler2D tD; float lin(vec2 u){ float d=texture2D(tD,u).x; return .5*900./(900.-d*(900.-.5)); }\n', mk = (f, o = {}) => new THREE.ShaderMaterial({ uniforms: P, vertexShader: VS, fragmentShader: f, depthTest: false, depthWrite: false, ...o });
  const aoM = mk(LIN + `varying vec2 vU; uniform vec2 px,asp; vec3 P(vec2 u){ float z=lin(u); return vec3((u*2.-1.)*asp*z,-z); }
    void main(){ vec2 vU=(floor(vU/px+.25)+.5)*px; // the middle of a real pixel: this pass is half size, and landing between two rows drew faint lines on near ground
    vec3 p=P(vU); if(-p.z>70.){ gl_FragColor=vec4(1.); return; } vec3 a=P(vU+vec2(px.x,0.))-p,b=p-P(vU-vec2(px.x,0.)),c=P(vU+vec2(0.,px.y))-p,d=p-P(vU-vec2(0.,px.y)); vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
    vec2 g=mod(floor(gl_FragCoord.xy),4.); float r0=(g.x+g.y*4.)/16.; float o=0.; float rad=.62; for(int i=0;i<8;i++){ float f=(float(i)+.5+r0*.5)/8.; float t=(float(i)+r0)*2.4; vec2 q=vU+vec2(cos(t),sin(t))/asp*.5*rad*f/-p.z; vec3 v=P(q)-p; float l=length(v); o+=max(dot(v/max(l,.001),n)-.09,0.)*smoothstep(rad*1.5,rad*.35,l); }
    gl_FragColor=vec4(vec3(clamp(1.-o/8.*2.5,0.,1.)),1.); }`);
  const blurM = mk('varying vec2 vU; uniform sampler2D tB; uniform vec2 bx; void main(){ vec4 a=vec4(0.); for(int i=0;i<2;i++) for(int j=0;j<2;j++) a+=texture2D(tB,vU+(vec2(float(i),float(j))*2.-1.)*bx); gl_FragColor=a*.25; }');
  const copyM = mk(`varying vec2 vU; uniform sampler2D tC,tA; uniform highp sampler2D tD; void main(){ gl_FragColor=vec4(texture2D(tC,vU).rgb*mix(vec3(.34,.24,.20),vec3(1.),texture2D(tA,vU).r),1.); gl_FragDepth=texture2D(tD,vU).x; }`, { depthTest: true, depthWrite: true, depthFunc: THREE.AlwaysDepth });
  const shM = mk(LIN + `varying vec2 vU; uniform vec2 asp; uniform highp sampler2DShadow uShS; uniform sampler2D uNoise; uniform mat4 mShS,mW; uniform vec3 uSun; uniform float uTime,shaft;
    void main(){ float z=min(lin(vU),58.); vec3 d=vec3((vU*2.-1.)*asp,-1.); vec3 o=mW[3].xyz, w=(mW*vec4(d,0.)).xyz; float L=length(w)*z; vec2 g=mod(floor(gl_FragCoord.xy),4.); float j=fract((g.x*5.+g.y*3.+g.x*g.y*7.)/16.+.03); float s=0.; float t0=z*.22;
      for(int i=0;i<14;i++){ float t=t0+(z-t0)*(float(i)+j)/14.; vec3 p=o+w*t; vec3 q=(mShS*vec4(p,1.)).xyz; float lit=1.; if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.) lit=texture(uShS,q-vec3(0.,0.,.001)); float h=exp(-max(p.y+1.,0.)*.10); s+=lit*h; }
      float n=.6+.8*texture2D(uNoise,(o+w*z).xz*.045+uTime*.006).r; float c=max(dot(normalize(w),uSun),0.); gl_FragColor=vec4(vec3(s/14.*n*(1.-exp(-L*.022))*(.55+1.6*c*c*c)*shaft),1.); }`);
  const fiM = mk(LIN + `varying vec2 vU; uniform sampler2D tC,tS; uniform vec2 px,asp; uniform float focus,blur,sat,dry,eve;
    float coc(float d){ return max(smoothstep(focus*.5,focus*.12,d)*1.5,smoothstep(focus*2.6,focus*8.,d)*.20); }
    vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
    void main(){ vec2 ar=vec2(1.,asp.x/asp.y); float k=coc(lin(vU)); if(vU.x<.30||vU.y<.1) for(int i=0;i<4;i++){ float t=float(i)*1.57+.4; float d=lin(vU+vec2(cos(t),sin(t))*ar*.007); if(d<focus*.3) k=max(k,coc(d)*.75); }
     vec3 c=texture2D(tC,vU).rgb; k*=blur; if(k>.04){ vec3 s=c; float w=1.; for(int i=0;i<12;i++){ float t=float(i)*2.4, r=sqrt((float(i)+.5)/12.); vec2 q=vU+vec2(cos(t),sin(t))*ar*r*k*.0085; float d=lin(q); float ww=(d<focus*.4||k<.4)?1.:.35; if(k<.4&&d<focus*1.3) ww=.03; s+=min(texture2D(tC,q).rgb,vec3(3.))*ww; w+=ww; } c=s/w; }
     c+=mix(vec3(1.,.82,.58),vec3(1.,.55,.28),eve)*texture2D(tS,vU).r*.17;
     c=aces(c*.80); float l=dot(c,vec3(.3,.6,.1)); c=mix(vec3(l),c,1.17*sat); c=mix(c,c*vec3(1.012,1.0,.975),smoothstep(.3,.9,l)); c=mix(c,c*vec3(.90,.98,1.09),(1.-smoothstep(0.,.35,l))*.5); c=mix(c,c*c*(3.-2.*c),.22); { float g=dot(c,vec3(.3,.6,.1)); vec3 d=mix(vec3(g),c,.80)*vec3(1.05,1.005,.90); c=mix(c,mix(d,d*.94+.028,.6),dry); }
     vec2 v=vU-.5; c*=1.-dot(v,v)*.46; c=mix(12.92*c,1.055*pow(max(c,vec3(.0001)),vec3(1./2.4))-.055,step(.0031308,c)); gl_FragColor=vec4(c,dot(c,vec3(.299,.587,.114))); }`);
  // smooth stair-stepped edges along their direction, then sharpen a little to win back detail
  const aaM = mk(`varying vec2 vU; uniform sampler2D tL; uniform vec2 px; uniform float uT,fade,sharp; float h(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5); }
    void main(){ vec4 m=texture2D(tL,vU); float a=texture2D(tL,vU+vec2(-px.x,-px.y)).a,b=texture2D(tL,vU+vec2(px.x,-px.y)).a,c=texture2D(tL,vU+vec2(-px.x,px.y)).a,d=texture2D(tL,vU+px).a; float lo=min(m.a,min(min(a,b),min(c,d))),hi=max(m.a,max(max(a,b),max(c,d))); vec3 col=m.rgb;
      if(hi-lo>max(.045,hi*.11)){ vec2 g=vec2(-((a+b)-(c+d)),(a+c)-(b+d)); float r=max((a+b+c+d)*.03,.0078), k=1./(min(abs(g.x),abs(g.y))+r); g=clamp(g*k,-6.,6.)*px; vec4 A=.5*(texture2D(tL,vU+g*(1./3.-.5))+texture2D(tL,vU+g*(2./3.-.5))), B=A*.5+.25*(texture2D(tL,vU-g*.5)+texture2D(tL,vU+g*.5)); col=(B.a<lo||B.a>hi)?A.rgb:B.rgb; }
      else { vec3 s=texture2D(tL,vU+vec2(px.x,0.)).rgb+texture2D(tL,vU-vec2(px.x,0.)).rgb+texture2D(tL,vU+vec2(0.,px.y)).rgb+texture2D(tL,vU-vec2(0.,px.y)).rgb; col=clamp(col+(col-s*.25)*sharp,0.,1.); }
      col+=(h(gl_FragCoord.xy+uT)-.5)*.010; gl_FragColor=vec4(col*fade,1.); }`);
  const pass = (m, t) => { fq.material = m; R.setRenderTarget(t); R.render(fs, fc); }, soft = (a, b) => { P.tB.value = a.texture; P.bx.value.set(1 / a.width, 1 / a.height); pass(blurM, b); };
  const skip = new Set(); return { P, rt, skip, size(w, h) { R.setSize(w, h, false); rt.setSize(w, h); rtC.setSize(w, h); rtL.setSize(w, h); rtA.setSize(w >> 1, h >> 1); rtA2.setSize(w >> 1, h >> 1); rtS.setSize(w >> 2, h >> 2); rtS2.setSize(w >> 2, h >> 2); bloom.setSize(w >> 1, h >> 1); P.px.value.set(1 / w, 1 / h); W.uRes.value.set(1 / w, 1 / h); const t = Math.tan(cam.fov * Math.PI / 360); P.asp.value.set(t * cam.aspect, t); W.uAsp.value.copy(P.asp.value); },
    draw() { P.uT.value = U.uTime.value % 7; R.info.reset(); cam.layers.set(0); R.setRenderTarget(rt); R.render(scene, cam); if (!skip.has('ao')) { pass(aoM, rtA); soft(rtA, rtA2); } P.tC.value = rt.texture; pass(copyM, rtC);
      W.tScene.value = rt.texture; W.tDepth.value = rt.depthTexture; W.uProj.value.copy(cam.projectionMatrix); R.autoClear = false; cam.layers.set(1); R.setRenderTarget(rtC); skip.has('water') || R.render(scene, cam); R.autoClear = true; cam.layers.set(0);
      if (!skip.has('shafts') && P.shaft.value > 0) { pass(shM, rtS); soft(rtS, rtS2); } skip.has('bloom') || bloom.render(R, null, rtC, 0, false); P.tC.value = rtC.texture; pass(fiM, rtL); pass(aaM, null); } };
}
