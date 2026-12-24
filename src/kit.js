// Shared look: noise, haze, stone and foliage shading, and a small builder that merges shapes into one mesh.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

let seed = 7;
export const setSeed = s => { seed = s; };
export const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * (seed / 2147483647); };
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const lerp = (a, b, t) => a + (b - a) * t;

const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export function vnoise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j;
  const u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v);
}
export const fbm = (x, y) => vnoise(x, y) * .55 + vnoise(x * 2.1 + 9, y * 2.1) * .28 + vnoise(x * 4.3, y * 4.3 + 5) * .17;

function noiseTexture(N = 256) {
  const d = new Uint8Array(N * N * 4);
  for (let c = 0; c < 4; c++) {
    const base = [4, 6, 32, 5][c], oct = [5, 4, 3, 5][c], acc = new Float32Array(N * N);
    let amp = .5, tot = 0;
    for (let o = 0; o < oct; o++, amp *= .52) {
      const P = base << o, g = new Float32Array(P * P);
      for (let i = 0; i < P * P; i++) g[i] = Math.random();
      tot += amp;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const fx = x / N * P, fy = y / N * P, i = fx | 0, j = fy | 0, a = fx - i, b = fy - j;
        const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), i1 = (i + 1) % P, j1 = (j + 1) % P;
        let n = lerp(lerp(g[i + j * P], g[i1 + j * P], u), lerp(g[i + j1 * P], g[i1 + j1 * P], u), v);
        if (c === 1) n = 1 - Math.abs(n * 2 - 1);
        acc[x + y * N] += n * amp;
      }
    }
    let lo = 9, hi = -9; for (const v of acc) { if (v < lo) lo = v; if (v > hi) hi = v; }
    for (let i = 0; i < N * N; i++) d[i * 4 + c] = 255 * (acc[i] - lo) / (hi - lo);
  }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}

// One set of uniforms, shared by every material, so the whole world changes light together.
export const U = {
  uTime: { value: 0 }, uDusk: { value: 0 }, uNoise: { value: noiseTexture() },
  uSun: { value: new THREE.Vector3(.5, .2, -.8).normalize() }, uSunCol: { value: new THREE.Color() },
  uZen: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uHaze: { value: new THREE.Color() },
  uFogD: { value: .0031 }, uWY: { value: -6 }, uFlow: { value: 0 }, uFl: { value: new THREE.Vector4() }, uFront: { value: -9 }, uSpread: { value: 0 }, uLife: { value: 0 }, uName: { value: new THREE.Vector3() }, uGiT: { value: new THREE.Color(1, 1, 1) }, uFeet: { value: new THREE.Vector3(0, -99, 0) },
  // each chapter sets these: the tank's area (x0,z0,x1,z1), its rim and bed height, and where green spreads from (x, z, stretch)
  uTank: { value: new THREE.Vector4() }, uTankY: { value: new THREE.Vector2() }, uLifeAt: { value: new THREE.Vector3(0, 0, 1) },
  uStoneA: { value: null }, uStoneN: { value: null }, uGrassA: { value: null }, uGrassN: { value: null }, uEarthA: { value: null }, uEarthN: { value: null }, uWoodA: { value: null }, uWoodN: { value: null }, uBarkA: { value: null }, uBarkN: { value: null },
  uShS: { value: null }, uShD: { value: null }, mShS: { value: new THREE.Matrix4() }, mShD: { value: new THREE.Matrix4() }, uLamp: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, -99, 0, 0)) }, uLampC: { value: [0, 1, 2, 3].map(() => new THREE.Color(1, .50, .18)) },
  uGA: { value: null }, uGD: { value: null }, uG0: { value: new THREE.Vector3(-20, -5, -12) }, uG1: { value: new THREE.Vector3(29, 10, 19) }, uGOn: { value: 0 },
};

export const SKY = /* glsl */`
uniform float uTime; uniform sampler2D uNoise; uniform vec3 uSun,uSunCol,uZen,uHor,uHaze;
vec3 skyBase(vec3 d){
  float y=max(d.y,0.);
  float s=max(dot(d,uSun),0.);
  vec3 c=mix(uHor,uZen,pow(clamp(y*1.55,0.,1.),.62));
  float s4=s*s*s*s;
  c+=uSunCol*(s4*.10+s4*s4*s4*.16);
  return c;
}`;

const HAZE = /* glsl */`
{ vec3 rd=vWP-cameraPosition; float dist=length(rd); rd/=max(dist,.001);
  #ifdef LEAF
    float thru=max(dot(rd,uSun),0.); gl_FragColor.rgb+=diffuseColor.rgb*uSunCol*thru*thru*thru*.7*(.15+.85*sunShade);
  #endif
  float q=dist*uFogD; float f=1.-exp(-q*sqrt(q)); f=min(f,.9);
  float s=max(dot(rd,uSun),0.); s=s*s*s; s*=s;
  vec3 hz=mix(uHaze,uHor+uSunCol*.10,s*.85);
  gl_FragColor.rgb=min(mix(gl_FragColor.rgb,hz,f),vec3(14.)); }`;

// Bounce light. tools/bake traces rays through the finished court and stores, for a grid of points,
// how much light arrives and from where. Every material reads that grid instead of a flat ambient light.
const SUN = /* glsl */`
uniform highp sampler2DShadow uShS,uShD; uniform mat4 mShS,mShD; uniform vec4 uLamp[4]; uniform vec3 uLampC[4];
float sunlit(vec3 p,vec3 n){ p+=n*.03; vec3 q=(mShS*vec4(p,1.)).xyz; q.z-=.0007; float s=1.; const float e=1.15/2048.;
  if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.) s=(texture(uShS,q)*2.+texture(uShS,q+vec3(e,e*.4,0.))+texture(uShS,q+vec3(-e*.4,e,0.))+texture(uShS,q+vec3(-e,-e*.4,0.))+texture(uShS,q+vec3(e*.4,-e,0.)))/6.;
  if(s>0.){ q=(mShD*vec4(p,1.)).xyz; q.z-=.0009; const float d=1.1/1024.; if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.) s*=(texture(uShD,q)*2.+texture(uShD,q+vec3(d,d*.4,0.))+texture(uShD,q+vec3(-d*.4,d,0.))+texture(uShD,q+vec3(-d,-d*.4,0.))+texture(uShD,q+vec3(d*.4,-d,0.)))/6.; }
  return s; }
vec3 lamps(vec3 p,vec3 n){ vec3 s=vec3(0.); for(int i=0;i<4;i++){ vec3 d=uLamp[i].xyz-p; float l2=dot(d,d); s+=uLampC[i]*uLamp[i].w*max(dot(n,d)/sqrt(l2+.01)*.8+.2,0.)/(1.+l2*(1.2+l2*.12)); } return s; }`;
const GI = /* glsl */`
uniform sampler3D uGA,uGD; uniform vec3 uG0,uG1,uGiT,uName; uniform vec3 uLifeAt; uniform float uGOn,uLife;
// green spreads outwards from the water as a place comes back to life
float alive(vec3 p){ float d=min(length((p.xz-uLifeAt.xy)*vec2(1.,uLifeAt.z)),64.)+p.y*.4; return smoothstep(d-9.,d+3.,uLife*76.-6.); }
vec3 bounce(vec3 p,vec3 n){
  vec3 sky=mix(vec3(.40,.31,.19),vec3(.56,.74,1.02),n.y*.5+.5)*1.35;
  vec3 g=(p+n*.42-uG0)/(uG1-uG0); vec3 e=smoothstep(vec3(0.),vec3(.04),g)*smoothstep(vec3(0.),vec3(.04),1.-g); float k=e.x*e.y*e.z*uGOn;
  if(k<=0.) return sky*uGiT;
  vec3 a=texture(uGA,g).rgb; a*=a; a*=6.; vec3 d=texture(uGD,g).rgb*2.-1.;
  return mix(sky,a*max(1.+2.*dot(d,n),.12),k)*uGiT; }`;

export function patch(m, o = {}) {
  m.fog = false;
  m.onBeforeCompile = s => {
    for (const k in U) s.uniforms[k] = U[k];
    Object.assign(s.uniforms, o.uniforms || {}); if (o.leaf) s.uniforms.uDry = { value: o.dry ?? .62 };
    let v = s.vertexShader, f = s.fragmentShader; const T = o.stone || o.ground || o.wood;
    v = 'varying vec3 vWP,vWN; uniform float uTime; uniform vec3 uFeet;\n' + (o.stone || o.wood ? 'attribute float aR; attribute vec4 aE; varying float vR; varying vec4 vE;\n' : '') + (o.leaf ? 'attribute vec3 aN;\n' : '') + (o.vhead || '') + v;
    if (o.wind) v = v.replace('#include <begin_vertex>', `#include <begin_vertex>
      { vec3 ip=vec3(0.);
      #ifdef USE_INSTANCING
        ip=instanceMatrix[3].xyz;
      #endif
      float gust=.6+.4*sin(uTime*.35+ip.x*.03+ip.z*.02);
      float sw=sin(uTime*1.7+ip.x*.4+ip.z*.3)+.5*sin(uTime*3.3+ip.x*1.4+ip.y);
      ${o.wind} }`);
    if (o.vbody) v = v.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + o.vbody);
    v = v.replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\n vWN=inverseTransformDirection(transformedNormal,viewMatrix);');
    if (o.leaf) v = v.replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\n transformedNormal=normalize((viewMatrix*vec4(aN,0.)).xyz);');
    if (o.stone || o.wood) v = v.replace('#include <begin_vertex>', '#include <begin_vertex>\n vR=aR; vE=aE;');
    v = v.replace('#include <project_vertex>', `vec4 w4=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        w4=instanceMatrix*w4;
      #endif
      w4=modelMatrix*w4;
      ${o.leaf ? 'vec2 pf=w4.xz-uFeet.xz; float pl=length(pf); float hh=w4.y-uFeet.y; float pk=(1.-smoothstep(.15,.85,pl))*step(-.2,hh)*step(hh,1.3); w4.xz+=pf/max(pl,.05)*pk*.30; w4.y-=pk*.05;' : ''}
      vWP=w4.xyz; vec4 mvPosition=viewMatrix*w4; gl_Position=projectionMatrix*mvPosition;`);
    f = `varying vec3 vWP,vWN; ${o.stone || o.wood ? 'varying float vR; varying vec4 vE;' : ''} uniform float uTime,uFogD,uWY; uniform vec4 uTank; uniform vec2 uTankY; uniform sampler2D uNoise,uStoneA,uStoneN,uGrassA,uGrassN,uEarthA,uEarthN,uWoodA,uWoodN,uBarkA,uBarkN; uniform vec3 uSun,uSunCol,uHor,uHaze;
      ${o.leaf || o.thru ? '#define LEAF' : ''}
      ${SUN}
      ${GI}
      vec3 gX,gY;
      vec4 tri(vec3 p,vec3 b,float k){ vec4 c=vec4(0.); vec3 x=gX*k,y=gY*k; if(b.x>.02) c+=textureGrad(uNoise,p.zy,x.zy,y.zy)*b.x; if(b.y>.02) c+=textureGrad(uNoise,p.xz,x.xz,y.xz)*b.y; if(b.z>.02) c+=textureGrad(uNoise,p.xy,x.xy,y.xy)*b.z; return c; }
      vec3 tri3(sampler2D t,vec3 p,vec3 b,float k){ vec3 c=vec3(0.); vec3 x=gX*k,y=gY*k; if(b.x>.02) c+=textureGrad(t,p.zy,x.zy,y.zy).rgb*b.x; if(b.y>.02) c+=textureGrad(t,p.xz,x.xz,y.xz).rgb*b.y; if(b.z>.02) c+=textureGrad(t,p.xy,x.xy,y.xy).rgb*b.z; return c; }
      vec4 triN(sampler2D t,vec3 p,vec3 b,float k){ vec3 dx=gX*k,dy=gY*k; vec3 n=vec3(0.); float h=0.; if(b.x>.02){ vec3 a=textureGrad(t,p.zy,dx.zy,dy.zy).rgb; n+=vec3(0.,a.g*2.-1.,a.r*2.-1.)*b.x; h+=a.b*b.x; } if(b.y>.02){ vec3 a=textureGrad(t,p.xz,dx.xz,dy.xz).rgb; n+=vec3(a.r*2.-1.,0.,a.g*2.-1.)*b.y; h+=a.b*b.y; } if(b.z>.02){ vec3 a=textureGrad(t,p.xy,dx.xy,dy.xy).rgb; n+=vec3(a.r*2.-1.,a.g*2.-1.,0.)*b.z; h+=a.b*b.z; } return vec4(n,h); }\n` + (o.fhead || '') + f;
    f = f.replace('#include <lights_fragment_begin>', '#include <lights_fragment_begin>\n vec3 gn=normalize(mix(vWN,inverseTransformDirection(normal,viewMatrix),.7)); irradiance=bounce(vWP,gn)+lamps(vWP,gn); float sunShade=dot(vWN,uSun)>-.35?sunlit(vWP,normalize(vWN)):0.; reflectedLight.directDiffuse*=sunShade; reflectedLight.directSpecular*=sunShade;');
    const WET = `
        bool tank=vWP.x>uTank.x&&vWP.x<uTank.z&&vWP.z>uTank.y&&vWP.z<uTank.w;
        if(tank&&vWP.y<uTankY.x){ // the empty tank: old water lines on the walls, cracked silt on the floor
          float up=smoothstep(uWY-.05,uWY+.30,vWP.y), tl=vWP.y+n2.r*.34+n1.r*.2; float bands=smoothstep(.16,.02,abs(fract(tl*1.1)-.5))*.30; diffuseColor.rgb*=mix(1.,(1.-bands)*mix(1.12,.86,smoothstep(uTankY.x-.28,uTankY.y-.25,vWP.y)),up);
          if(up>0.&&wn.y>.55&&vWP.y<uTankY.y){ vec2 cp=vWP.xz*1.25+n2.rg*.5, ci=floor(cp), cf=cp-ci; float d1=9.,d2=9.; for(int j=-1;j<2;j++) for(int i=-1;i<2;i++){ vec2 g=vec2(float(i),float(j)), h=fract(sin(vec2(dot(ci+g,vec2(127.1,311.7)),dot(ci+g,vec2(269.5,183.3))))*43758.5); float d=length(g+h-cf); if(d<d1){ d2=d1; d1=d; } else d2=min(d2,d); }
            vec3 mud=texture2D(uEarthA,vWP.xz*.23).rgb; mud*=mud; { float mg=dot(mud,vec3(.3,.6,.1)); mud=mix(vec3(mg)*vec3(1.16,1.0,.80),mud,.38); } mud*=vec3(1.75,1.66,1.52)*(.75+.5*n1.r); float cr=smoothstep(.02,.10,d2-d1); mud*=mix(.42,1.,cr); mud*=.92+.16*smoothstep(.1,.5,d2-d1); diffuseColor.rgb=mix(diffuseColor.rgb,mud,up*smoothstep(.25,.55,n1.a+n2.g*.35)); }
        }
        if(tank&&vWP.y<uWY+.4){ wet=smoothstep(uWY+.4,uWY+.04,vWP.y+n2.r*.25); diffuseColor.rgb*=mix(1.,.55,wet);
          float dp=max(uWY-vWP.y,0.); if(dp>0.){ vec2 cp=vWP.xz*.21; float c1=texture2D(uNoise,cp+uTime*.018).g, c2=texture2D(uNoise,cp*1.3-uTime*.015).g; float ca=smoothstep(.62,.95,min(c1,c2)+.18);
          diffuseColor.rgb*=1.35; diffuseColor.rgb+=vec3(.42,.46,.34)*ca*exp(-dp*.5); } }`;
    if (o.stone || o.wood) {
      const K = o.wood === 'bark' ? 'uBark' : o.wood ? 'uWood' : 'uStone', A = K + 'A', N = K + 'N';
      f = f.replace('#include <color_fragment>', `#include <color_fragment>
        float edge=1.-length(vWN); vec3 wn=normalize(vWN), bl=abs(wn); bl*=bl; bl*=bl; bl/=bl.x+bl.y+bl.z; float wet=0.; gX=dFdx(vWP); gY=dFdy(vWP);
        vec4 n1=tri(vWP*.09,bl,.09), n2=tri(vWP*.43,bl,.43); vec3 tp=vWP*${o.wood ? '.42' : '.40'}+vec3(vR*7.3,vR*3.1,vR*5.7);
        const float tk=${o.wood ? '.42' : '.40'}; vec3 al=tri3(${A},tp,bl,tk); vec4 tn=triN(${N},tp,bl,tk); al*=al; float ht=tn.a; diffuseColor.rgb*=1.+.36*smoothstep(.02,.24,edge); if(vE.z>.01){ float ed=min(min(vE.x,vE.z-vE.x),min(vE.y,vE.w-vE.y)); diffuseColor.rgb*=mix(.40,1.,smoothstep(.0,.030,ed))*(1.+.34*smoothstep(.095,.050,ed)*smoothstep(.018,.042,ed)); }
        diffuseColor.rgb*=al*${o.wood ? '2.1' : '1.32'}*(.90+.20*vR)*${o.wood === 'bark' ? 'vec3(.80,.90,1.10)' : 'vec3(1.,1.03,1.12)'};
        ${o.wood ? '' : `
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.06,.95,.86),smoothstep(.5,.85,n1.a)*.5);
        float streak=texture2D(uNoise,vec2((vWP.x+vWP.z)*.21,vWP.y*.018)).a; diffuseColor.rgb*=1.-smoothstep(.52,.8,streak)*.30*(1.-bl.y);
        float moss=${o.bare ? '0.*' : ''}smoothstep(.60,.90,wn.y*.17+n1.g*.46+n2.a*.36+(.55-ht)*.26); vec3 mc=texture2D(uGrassA,(vWP.xz+vWP.y)*.9).rgb; mc*=mc; mc*=mix(vec3(1.9,1.45,.85),vec3(1.7,1.9,1.0),alive(vWP)); diffuseColor.rgb=mix(diffuseColor.rgb,mc,moss*.70);`}
        ${WET}`);
      f = f.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { float nk=(1.-smoothstep(14.,60.,length(vViewPosition)))*${o.wood ? '.8' : '.95'}; vec3 q=normalize(wn+tn.xyz*nk); normal=normalize((viewMatrix*vec4(q,0.)).xyz); }`);
      f = f.replace('#include <roughnessmap_fragment>', `float roughnessFactor=mix(mix(.70,.93,ht),.22,wet*step(uWY-.05,vWP.y));`);
    }
    if (o.ground) {
      f = f.replace('#include <color_fragment>', `
        vec4 g1=texture2D(uNoise,vWP.xz*.045), g2=texture2D(uNoise,vWP.xz*.23); float ea=vColor.r; vec2 uv=vWP.xz*.30;
        vec3 ga=texture2D(uGrassA,uv).rgb, eb=texture2D(uEarthA,uv*1.1).rgb; float gh=texture2D(uGrassN,uv).b, eh=texture2D(uEarthN,uv*1.1).b;
        float mk=smoothstep(-.12,.12,ea-.5+(eh-gh)*.35+(g2.r-.5)*.5); float dist0=length(vWP-cameraPosition); float fr=smoothstep(30.,80.,dist0); ga=mix(ga*ga*3.1,vec3(.17,.25,.05),fr*.7)*vec3(.66,.74,.44); { float lf=alive(vWP), gl=dot(ga,vec3(.3,.6,.1)); ga=mix(mix(ga,gl*vec3(1.75,1.25,.62),.82),ga,lf); } eb*=eb; eb*=1.25;
        diffuseColor.rgb=mix(ga,eb,mk)*(.62+.45*g1.r+.35*g2.r)*mix(1.,.8+vColor.g*.7,.6);`);
      f = f.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 wn=normalize(vWN); vec2 q=mix(texture2D(uGrassN,uv).rg,texture2D(uEarthN,uv*1.1).rg,mk)*2.-1.; q*=1.-smoothstep(20.,60.,dist0); normal=normalize((viewMatrix*vec4(normalize(wn+vec3(q.x,0.,q.y)*.9),0.)).xyz); }`);
    }
    if (o.leaf) f = f.replace('#include <color_fragment>', '#include <color_fragment>\n { float lf=alive(vWP), gl=dot(diffuseColor.rgb,vec3(.3,.6,.1)); diffuseColor.rgb=mix(mix(diffuseColor.rgb,gl*vec3(1.72,1.22,.58),uDry),diffuseColor.rgb,lf); }').replace('void main() {', 'uniform float uDry;\nvoid main() {');
    if (o.leaf) f = f.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal*=faceDirection;');
    if (o.nbody) f = f.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + o.nbody);
    if (o.fbody) f = f.replace('#include <color_fragment>', '#include <color_fragment>\n' + o.fbody);
    f = f.replace('#include <fog_fragment>', HAZE);
    s.vertexShader = v; s.fragmentShader = f;
  };
  const key = JSON.stringify([m.type, o.bare, o.stone, o.ground, o.wood, o.wind, o.leaf, o.thru, o.vbody, o.fbody, o.vhead, o.fhead, o.nbody]);
  m.customProgramCacheKey = () => key;
  return m;
}

const SM = (o, p) => patch(new THREE.MeshStandardMaterial({ roughness: .85, metalness: 0, ...o }), p);
export const M = {
  stone: SM({ vertexColors: true }, { stone: 1 }), wood: SM({ vertexColors: true }, { wood: 1 }), bark: SM({ vertexColors: true }, { wood: 'bark' }), ground: SM({ vertexColors: true, roughness: .95 }, { ground: 1 }), plain: SM({ vertexColors: true }),
  clay: SM({ vertexColors: true, roughness: .62 }), brass: SM({ color: 0xc08a3a, metalness: .35, roughness: .34, emissive: 0x2a1504 }),
};

// A block with worn edges: 24 points. The faces stay flat and the light rolls around the bevel between them.
const BI = [], BP = [], BN = []; { const f = [[0, 1, 2], [1, 2, 0], [2, 0, 1]], id = {}; for (const [a, b, c] of f) for (const s of [1, -1]) for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = [0, 0, 0], n = [0, 0, 0]; p[a] = s; p[b] = u; p[c] = v; n[a] = s; id[a + '' + p] = BP.length; BP.push([p, a]); BN.push(n); }
  const at = (a, p) => id[a + '' + p], tri = (i, j, k) => { const P = q => BP[q][0].map((v, x) => v * (x === BP[q][1] ? 1 : .8)), A = P(i), B = P(j), D = P(k), u = B.map((v, x) => v - A[x]), w = D.map((v, x) => v - A[x]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], o = n[0] * (A[0] + B[0] + D[0]) + n[1] * (A[1] + B[1] + D[1]) + n[2] * (A[2] + B[2] + D[2]); o > 0 ? BI.push(i, j, k) : BI.push(i, k, j); };
  for (let q = 0; q < 24; q += 4) { tri(q, q + 1, q + 2); tri(q, q + 2, q + 3); } for (const [a, b, c] of f) for (const s of [1, -1]) for (const t of [1, -1]) { const p = w => { const o = [0, 0, 0]; o[a] = s; o[b] = t; o[c] = w; return o; }; tri(at(a, p(-1)), at(a, p(1)), at(b, p(1))); tri(at(a, p(-1)), at(b, p(1)), at(b, p(-1))); } for (const x of [1, -1]) for (const y of [1, -1]) for (const z of [1, -1]) tri(at(0, [x, y, z]), at(1, [x, y, z]), at(2, [x, y, z])); }
function block(w, h, d, r) { const g = new THREE.BufferGeometry(), P = new Float32Array(72), H = [w / 2, h / 2, d / 2]; BP.forEach(([p, a], i) => { for (let k = 0; k < 3; k++) P[i * 3 + k] = p[k] * (H[k] - (k === a ? 0 : r)); }); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(BN.flat()), 3)); g.setIndex(BI.slice()); g.userData.block = true; return g; }
const tmp = new THREE.Object3D(), col = new THREE.Color();
export class Build {
  constructor() { this.parts = []; }
  add(g, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], c = 0x9a8a78) {
    const worn = g.userData.block; g = g.clone(); g.userData = { block: worn }; if (!g.index) { const n = g.attributes.position.count, ix = new Uint32Array(n); for (let i = 0; i < n; i++) ix[i] = i; g.setIndex(new THREE.BufferAttribute(ix, 1)); }
    for (const k in g.attributes) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    tmp.position.set(...p); tmp.rotation.set(...r); tmp.scale.set(...s); tmp.updateMatrix(); g.applyMatrix4(tmp.matrix);
    col.set(c); const n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.setAttribute('aR', new THREE.BufferAttribute(new Uint8Array(n).fill(Math.floor(((this.k = (this.k || .37) * 1.618 + .211) % 1) * 255)), 1, true)); this.parts.push(g); return this;
  }
  // y is the bottom of the box
  box(x, y, z, w, h, d, c, r = [0, 0, 0], bev = 0) {
    const g = bev && !this.far ? block(w, h, d, Math.min(bev, w * .3, h * .3, d * .3)) : new THREE.BoxGeometry(w, h, d);
    return this.add(g, [x, y + h / 2, z], r, [1, 1, 1], c);
  }
  cyl(x, y, z, r0, r1, h, seg, c, r = [0, 0, 0]) { return this.add(new THREE.CylinderGeometry(r1, r0, h, seg), [x, y + h / 2, z], r, [1, 1, 1], c); }
  lathe(pts, p, c, seg = 12, s = 1) { return this.add(new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(q[0], q[1])), seg), p, [0, 0, 0], [s, s, s], c); }
  tube(pts, r, c, seg = 14, rs = 7, taper = 0) {
    const cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), g = new THREE.TubeGeometry(cv, seg, r, rs);
    if (taper) { const P = g.attributes.position, v = new THREE.Vector3(), q = new THREE.Vector3();
      for (let i = 0; i < P.count; i++) { const t = Math.floor(i / (rs + 1)) / seg; cv.getPointAt(t, q); v.fromBufferAttribute(P, i).sub(q).multiplyScalar(1 - t * taper).add(q); P.setXYZ(i, v.x, v.y, v.z); }
      g.computeVertexNormals(); }
    return this.add(g, undefined, undefined, undefined, c);
  }
  geometry() { return mergeGeometries(this.parts); }
  mesh(mat, cast = true) {
    const at = []; let v = 0; for (const p of this.parts) { if (p.userData.block) at.push(v); v += p.attributes.position.count; } const m = new THREE.Mesh(this.geometry(), mat); m.userData.blocks = at; m.castShadow = cast; m.receiveShadow = true; this.parts = []; return m;
  }
}

export function instanced(geo, mat, list, { cast = false, receive = true, normals = false } = {}) {
  const m = new THREE.InstancedMesh(geo, mat, list.length), o = new THREE.Object3D(), c = new THREE.Color();
  const an = normals ? new Float32Array(list.length * 3) : null;
  list.forEach((e, i) => {
    o.position.set(...e.p); o.rotation.set(...(e.r || [0, 0, 0]), e.o || 'XYZ'); typeof e.s === 'number' ? o.scale.setScalar(e.s) : o.scale.set(...(e.s || [1, 1, 1]));
    o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (e.c !== undefined) m.setColorAt(i, c.set(e.c));
    if (an) an.set(e.n, i * 3);
  });
  if (an) geo.setAttribute('aN', new THREE.InstancedBufferAttribute(an, 3));
  m.castShadow = cast; m.receiveShadow = receive; m.computeBoundingSphere(); return m;
}

export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

const TL = new THREE.TextureLoader();
export const base = new URL('../', import.meta.url).href;
export const pixels = async (url) => { const b = await (await fetch(base + url)).blob(), i = await createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }), c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0); return { w: c.width, h: c.height, d: x.getImageData(0, 0, c.width, c.height).data }; };
export async function loadTexture(url, { srgb = false, repeat = false, flip = true } = {}) {
  const t = await TL.loadAsync(base + url); t.flipY = flip; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}

// Between chapters every shared input goes back to neutral, so nothing of one place shows up in the next.
const NEUTRAL = Object.fromEntries(['uDusk', 'uFogD', 'uWY', 'uFlow', 'uFl', 'uFront', 'uSpread', 'uLife', 'uName', 'uGiT', 'uTank', 'uTankY', 'uLifeAt', 'uG0', 'uG1', 'uGOn', 'uLamp', 'uLampC'].map(k => { const c = v => Array.isArray(v) ? v.map(c) : v?.clone ? v.clone() : v; return [k, c(U[k].value)]; }));
export function neutral() { for (const k in NEUTRAL) { const n = NEUTRAL[k], v = U[k].value; if (Array.isArray(n)) n.forEach((q, i) => v[i].copy(q)); else if (n?.isVector2 || n?.isVector3 || n?.isVector4 || n?.isColor) v.copy(n); else U[k].value = n; } }
