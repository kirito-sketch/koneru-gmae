// The final picture: contact shade, light shafts traced through the shadow map, bloom, soft focus and colour.
import * as THREE from 'three';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { U } from './kit.js';
import { W } from './water.js';

export function makePost(R, scene, cam, sun) {
  const HF = { type: THREE.HalfFloatType }, rt = new THREE.WebGLRenderTarget(4, 4, { ...HF, samples: 4 }); rt.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
  const rtA = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }), rtS = new THREE.WebGLRenderTarget(4, 4, { ...HF, depthBuffer: false }), rtC = new THREE.WebGLRenderTarget(4, 4, { ...HF, depthBuffer: true }), bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .30, .65, 1.0);
  const fq = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), fs = new THREE.Scene(), fc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); fq.frustumCulled = false; fs.add(fq);
  const P = { tC: { value: null }, tD: { value: rt.depthTexture }, tA: { value: rtA.texture }, tS: { value: rtS.texture }, px: { value: new THREE.Vector2() }, asp: { value: new THREE.Vector2() }, focus: { value: 20 }, uT: { value: 0 }, fade: { value: 0 }, blur: { value: 1 }, shaft: { value: 1 }, sat: { value: 1 }, tSh: { value: null }, mSh: { value: new THREE.Matrix4() }, mW: { value: cam.matrixWorld }, uSun: U.uSun, uNoise: U.uNoise, uTime: U.uTime };
  const VS = 'varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }', LIN = 'uniform sampler2D tD; float lin(vec2 u){ float d=texture2D(tD,u).x; return .5*900./(900.-d*(900.-.5)); }\n', mk = (f, o = {}) => new THREE.ShaderMaterial({ uniforms: P, vertexShader: VS, fragmentShader: f, depthTest: false, depthWrite: false, ...o });
  const aoM = mk(LIN + `varying vec2 vU; uniform vec2 px,asp; vec3 P(vec2 u){ float z=lin(u); return vec3((u*2.-1.)*asp*z,-z); }
    void main(){ vec3 p=P(vU); if(-p.z>90.){ gl_FragColor=vec4(1.); return; } vec3 a=P(vU+vec2(px.x,0.))-p,b=p-P(vU-vec2(px.x,0.)),c=P(vU+vec2(0.,px.y))-p,d=p-P(vU-vec2(0.,px.y)); vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
    vec2 g=mod(floor(gl_FragCoord.xy),4.); float r0=(g.x+g.y*4.)/16.; float o=0.; float rad=.62; for(int i=0;i<14;i++){ float f=(float(i)+.5+r0*.5)/14.; float t=(float(i)+r0)*2.4; vec2 q=vU+vec2(cos(t),sin(t))/asp*.5*rad*f/-p.z; vec3 v=P(q)-p; float l=length(v); o+=max(dot(v/max(l,.001),n)-.09,0.)*smoothstep(rad*1.5,rad*.35,l); }
    gl_FragColor=vec4(vec3(clamp(1.-o/14.*2.5,0.,1.)),1.); }`);
  const copyM = mk(`varying vec2 vU; uniform sampler2D tC,tA,tD; uniform vec2 px; void main(){ float a=0.; for(int i=0;i<4;i++) for(int j=0;j<4;j++) a+=texture2D(tA,vU+(vec2(float(i),float(j))-1.5)*px*2.).r; a/=16.; gl_FragColor=vec4(texture2D(tC,vU).rgb*mix(vec3(.34,.24,.20),vec3(1.),a),1.); gl_FragDepth=texture2D(tD,vU).x; }`, { depthTest: true, depthWrite: true, depthFunc: THREE.AlwaysDepth });
  // walk from the eye to the surface, asking the sun's shadow map at each step whether the dust there is lit
  const shM = mk(LIN + `varying vec2 vU; uniform vec2 asp; uniform sampler2D tSh,uNoise; uniform mat4 mSh,mW; uniform vec3 uSun; uniform float uTime,shaft;
    float un(vec4 v){ return dot(v,vec4(1.,1./256.,1./65536.,1./16777216.)*(255./256.)); }
    void main(){ float z=min(lin(vU),58.); vec3 d=vec3((vU*2.-1.)*asp,-1.); vec3 o=mW[3].xyz, w=(mW*vec4(d,0.)).xyz; float L=length(w)*z; vec2 g=mod(floor(gl_FragCoord.xy),4.); float j=fract((g.x*5.+g.y*3.+g.x*g.y*7.)/16.+.03); float s=0.; float t0=z*.22;
      for(int i=0;i<22;i++){ float t=t0+(z-t0)*(float(i)+j)/22.; vec3 p=o+w*t; vec4 q=mSh*vec4(p,1.); q.xyz/=q.w; float lit=1.; if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.) lit=step(q.z-.0012,un(texture2D(tSh,q.xy))); float h=exp(-max(p.y+1.,0.)*.10); float n=.55+.9*texture2D(uNoise,p.xz*.045+vec2(p.y*.05+uTime*.006,uTime*.004)).r; s+=lit*h*n; }
      float c=max(dot(normalize(w),uSun),0.); float ph=.55+1.6*c*c*c; gl_FragColor=vec4(vec3(s/22.*(1.-exp(-L*.022))*ph*shaft),1.); }`);
  const fiM = mk(LIN + `varying vec2 vU; uniform sampler2D tC,tS; uniform vec2 px,asp; uniform float focus,uT,fade,blur,sat; float h(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5); }
    float coc(float d){ return max(smoothstep(focus*.5,focus*.12,d)*1.5,smoothstep(focus*2.2,focus*7.,d)*.22); }
    vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
    void main(){ vec2 ar=vec2(1.,asp.x/asp.y); float k=coc(lin(vU)); for(int i=0;i<8;i++){ float t=float(i)*.785; vec2 q=vU+vec2(cos(t),sin(t))*ar*.007; float d=lin(q); if(d<focus*.3) k=max(k,coc(d)*.75); }
     vec3 c=texture2D(tC,vU).rgb; k*=blur; if(k>.02){ vec3 s=c; float w=1.; float r0=h(gl_FragCoord.xy)*6.28; for(int i=0;i<22;i++){ float t=float(i)*2.4+r0, r=sqrt((float(i)+.5)/22.); vec2 q=vU+vec2(cos(t),sin(t))*ar*r*k*.0085; float d=lin(q); float ww=(d<focus*.4||k<.4)?1.:.35; if(k<.4&&d<focus*1.3) ww=.03; s+=min(texture2D(tC,q).rgb,vec3(3.))*ww; w+=ww; } c=s/w; }
     float v0=0.; for(int i=0;i<4;i++) for(int j=0;j<4;j++) v0+=texture2D(tS,vU+(vec2(float(i),float(j))-1.5)*px*2.).r; c+=vec3(1.,.82,.58)*v0/16.*.17;
     c=aces(c*.80); float l=dot(c,vec3(.3,.6,.1)); c=mix(vec3(l),c,1.17*sat); c=mix(c,c*vec3(1.012,1.0,.975),smoothstep(.3,.9,l)); c=mix(c,c*vec3(.90,.98,1.09),(1.-smoothstep(0.,.35,l))*.5); c=mix(c,c*c*(3.-2.*c),.22);
     vec2 v=vU-.5; c*=1.-dot(v,v)*.46; c=mix(12.92*c,1.055*pow(max(c,vec3(.0001)),vec3(1./2.4))-.055,step(.0031308,c)); c+=(h(gl_FragCoord.xy+uT)-.5)*.012; gl_FragColor=vec4(c*fade,1.); }`);
  const pass = (m, t) => { fq.material = m; R.setRenderTarget(t); R.render(fs, fc); };
  return { P, rt, size(w, h) { R.setSize(w, h, false); rt.setSize(w, h); rtC.setSize(w, h); rtA.setSize(w >> 1, h >> 1); rtS.setSize(w >> 1, h >> 1); bloom.setSize(w, h); P.px.value.set(1 / w, 1 / h); W.uRes.value.set(1 / w, 1 / h); const t = Math.tan(cam.fov * Math.PI / 360); P.asp.value.set(t * cam.aspect, t); W.uAsp.value.copy(P.asp.value); },
    draw() { P.uT.value = U.uTime.value % 7; R.info.reset(); cam.layers.set(0); R.setRenderTarget(rt); R.render(scene, cam); P.tC.value = rt.texture; pass(aoM, rtA); pass(copyM, rtC);
      W.tScene.value = rt.texture; W.tDepth.value = rt.depthTexture; W.uProj.value.copy(cam.projectionMatrix); R.autoClear = false; cam.layers.set(1); R.setRenderTarget(rtC); R.render(scene, cam); R.autoClear = true; cam.layers.set(0);
      if (P.shaft.value > 0 && sun.shadow.map) { P.tSh.value = sun.shadow.map.texture; P.mSh.value.copy(sun.shadow.matrix); pass(shM, rtS); } bloom.render(R, null, rtC, 0, false); P.tC.value = rtC.texture; pass(fiM, null); } };
}
