// The river comes home. First a film that plays by itself, then six cards the player turns.
import * as THREE from 'three';
import { U, clamp, smooth, lerp, loadTexture } from '../../kit.js';
import { WY, TOP, BED, level, PIL } from './place.js';
import { W, NOBODY } from '../../water.js';
import { ENDING } from '../../text.js';

const RETURN = 21.4, RIP = { x: 12.6, z: -7.6 };
// [seconds, x, y, z, turn, tilt, distance, 'cut' to jump there]
const FILM = [
  [0, 11.6, 3.4, -8.6, .40, .10, 17], [6.1, 12.4, 3.0, -8.8, .26, .06, 14.5],
  [6.1, 12.4, -.8, -6.4, .50, .46, 9, 'cut'], [7.4, 11.6, -.9, -6.4, .40, .60, 10], [10.7, .8, -.9, -6.3, .16, .78, 13],
  [10.7, 3.2, -2.5, 6.0, .60, .13, 7.6, 'cut'], [14.2, 5.0, -2.9, 6.2, .34, .20, 7.6],
  [14.2, 8.2, -2.2, 4.0, .34, .82, 33, 'cut'], [21.4, 8.2, -1.0, 2.0, .50, .46, 29], [40, 8.2, -.8, 1.4, .60, .42, 28]];
const CARDS = [
  [[0, 8.2, -1.0, 2.0, .50, .46, 29], [16, 8.2, -.8, 1.4, .60, .42, 28]],
  [[0, 12.6, 4.6, -9.2, .30, .02, 11], [9, 12.6, 5.0, -9.2, .16, -.02, 8.6]],
  [[0, 12.6, 5.15, -9.2, .10, .0, 8.6], [5.2, 12.6, 5.2, -9.2, .0, .02, 7.4], [5.2, 7.7, -1.2, 7.5, .42, .58, 16, 'cut'], [15, 8.3, -1.6, 7.9, .48, .64, 13.6]],
  [[0, 12.5, .6, -8.6, .30, .14, 9.5], [4.0, 12.5, .5, -8.6, .24, .12, 8.8], [4.0, 6.5, 1.2, -3.6, -.20, .06, 4.3, 'cut'], [12, 6.55, 1.25, -3.6, -.12, .05, 3.9]],
  [[0, 7.0, .4, -3.0, .40, .28, 24], [12, 6.0, 1.6, -5.0, .50, .16, 32]],
  [[0, -4.5, -1.2, 9.0, .62, .34, 11], [14, -4.5, -1.4, 8.8, .50, .40, 8.6]]];
const sample = (f, t) => { let i = 0; while (i < f.length - 1 && t >= f[i + 1][0]) i++; const a = f[i], b = f[Math.min(i + 1, f.length - 1)], jump = b[7] === 'cut' || a === b; const k = jump ? 0 : smooth(0, 1, (t - a[0]) / (b[0] - a[0])), v = []; for (let j = 1; j < 7; j++) v.push(lerp(a[j], b[j], k)); return [v, i]; };

export function makeEnding(ctx) {
  const { A, snd, hero, phys, rip, scene, place, $, calm, look } = ctx;
  let gone = false, t = -1, card = -1, ct = 0, shown = '', cut = -1, fired = new Set(), her = 0, herOn = false, loaded = false, eve = 0, eveTo = 0, ring = 0, over = null, dip = 0;
  const once = (k, at, now, f) => { if (now >= at && !fired.has(k)) { fired.add(k); if (now < at + 1.2) f(); } };

  // sparks of light carried by the water, then drawn up around her
  const N = 520, g = new THREE.BufferGeometry(), sd = new Float32Array(N * 4); for (let i = 0; i < sd.length; i++) sd[i] = Math.random(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('sd', new THREE.BufferAttribute(sd, 4));
  const mu = { ...U, res: { value: 1 }, k: { value: 0 }, up: { value: 0 }, at: { value: new THREE.Vector3(10, WY, 9) }, back: { value: 0 } };
  const motes = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: mu, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: `attribute vec4 sd; uniform float uTime,uFront,uWY,k,up,back,res; uniform vec3 at; varying float vA; varying vec3 vC;
    void main(){ float D=uFront-sd.x*sd.x*9.; vec3 p=D<4.5?vec3(12.6+(sd.y-.5)*3.,0.,-9.3+D):vec3(9.6-(D-4.5),0.,-6.2+(sd.y-.5)*2.6); p.y=-1.1+.5*smoothstep(4.,16.,uFront)+sd.z*sd.z*1.1+sin(uTime*2.+sd.w*20.)*.12; float a=step(0.,D)*step(D,17.5);
      float ang=sd.x*6.283+uTime*(.18+.25*sd.y)*(sd.w>.5?1.:-1.), r=mix(5.2,2.4,sd.z)*(1.+.25*sin(uTime*.5+sd.w*9.)), h=fract(sd.y+uTime*(.05+.07*sd.z)); vec3 q=at+vec3(cos(ang)*r,h*3.6*(1.-back*.4),sin(ang)*r*.8); float b=smoothstep(0.,.12,h)*(1.-smoothstep(.55,1.,h));
      p=mix(p,q,up); vA=mix(a,b,up)*k*(.45+.55*sin(uTime*(2.+sd.x*3.)+sd.w*30.)); vC=mix(vec3(.45,1.5,1.7),vec3(1.9,1.35,.7),step(.72,sd.w)*up); vec4 m=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; gl_PointSize=(12.+30.*sd.z*sd.z)/-m.z*(1.+up*.6)*3.2*res; }`, fragmentShader: 'varying float vA; varying vec3 vC; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(vC*(smoothstep(.5,.0,d)*.35+smoothstep(.16,.0,d)*1.5)*max(vA,0.),1.); }' })); motes.frustumCulled = false; motes.renderOrder = 7; motes.layers.set(1); motes.visible = false; scene.add(motes);

  // the state of the water at a given second of the return
  function water(T) {
    const gate = smooth(.7, 2.2, T) * .30 + smooth(3.0, 5.6, T) * .70, moving = (T > .7 && T < 2.2) || (T > 3.0 && T < 5.6);
    A.gate.position.y = -.62 + gate * 2.35 + (moving && !calm() ? Math.sin(T * 61) * .010 : 0) + A.gateKnock;
    U.uFront.value = T < 2.6 ? -9 : lerp(-1.5, 22, smooth(2.6, 12.6, T) * .55 + clamp((T - 2.6) / 10) * .45); const up = lerp(-1.375, TOP, smooth(5.2, 15, T)); A.upper.forEach(m => { m.position.y = up; m.visible = T > 2.6; });
    const f = [smooth(10.9, 11.7, T), smooth(11.7, 12.5, T), smooth(12.5, 13.3, T), smooth(13.6, 14.6, T)]; U.uFl.value.set(...f); f.forEach((v, i) => A.fk[i].value = v); U.uFlow.value = smooth(4, 13, T);
    U.uSpread.value = T < 11.1 ? 0 : lerp(0, 30, clamp((T - 11.1) / 7.4) ** 1.7) + (T > 18.4 ? 20 : 0); const y = T < 11 ? BED - 1.4 : lerp(BED + .06, WY, smooth(14.4, 21.2, T)); level.y = y; U.uWY.value = y; const wet = y > BED; rip.on = wet && T > 11.6; A.lower.forEach(m => { m.visible = wet; m.position.y = y; }); A.float.forEach(m => m.position.y = Math.max(y, BED + .03) - WY); A.farPool.visible = T > 15; place.dry = 1 - smooth(13.5, 21, T); U.uLife.value = smooth(14, 24, T); const b = smooth(17, 23, T); if (b !== A.bl) A.bloom(A.bl = b);
    return moving;
  }
  const pillars = T => A.pillars.map((p, i) => smooth(10.9 + i * .8, 11.5 + i * .8, T));
  function quiet() { snd.hush(false); snd.life(1); snd.flow(1); }

  const api = {
    shots: [FILM, ...CARDS],
    get on() { return t >= 0 || card >= 0; }, get card() { return card; }, get filming() { return t >= 0; }, glow: [0, 0, 0], get eve() { return eve; },
    dry() { t = -1; card = -1; her = 0; herOn = false; eve = eveTo = 0; W.uHer.value = 0; motes.visible = false; U.uName.value.set(0, 0, 0); api.glow = [0, 0, 0]; A.gateKnock = 0; water(0); snd.hush(false); snd.life(0); snd.flow(0); hero.kneel(0, true); $('beat').className = ''; ctx.body.remove('film'); },
    restored(named) { water(60); api.glow = [1, 1, 1]; U.uName.value.set(1, 1, 1); eve = eveTo = named ? 1 : 0; quiet(); motes.visible = false; if (!named) U.uName.value.set(0, 0, 0); },
    begin(done) { over = done; fired.clear(); t = 0; card = -1; cut = -1; snd.hush(true); ctx.body.add('film'); motes.visible = true; mu.k.value = 0; mu.up.value = 0; api.fetch(); $('beat').className = 'skip'; $('btext').textContent = ''; },
    resume(from, done) { over = done; fired.clear(); t = -1; api.restored(false); if (from > 1) U.uName.value.x = 1; if (from > 2) U.uName.value.set(1, 1, 1); if (from > 4) eve = 1; ctx.body.add('film'); api.fetch(); api.turn(from); },
    fetch() { if (loaded) return; loaded = true; loadTexture('assets/nerali.webp', { srgb: true }).then(x => { if (gone) x.dispose(); else W.tHer.value = x; }).catch(() => { loaded = false; }); },
    // the player turns a card, or skips ahead to the first one
    next() { if (t >= 0) { if (t < 1.2) return; t = -1; water(60); api.glow = [1, 1, 1]; quiet(); dip = 1; api.turn(0); return; } if (card < 0 || ct < 1.1) return; if (card === 2 && ct < 5.4) { ct = 5.2; U.uName.value.set(1, 1, 1); return; } if (card === 3 && ct < 5.4) return; card < 5 ? api.turn(card + 1) : api.finish(); },
    turn(n) { card = n; ct = 0; cut = -1; fired.clear(); herOn = false; shown = ''; ctx.turned(n); const b = $('beat'), x = $('btext'); b.className = ''; $('dots').className = n === 3 ? 'on' : ''; [...$('dots').children].forEach(e => e.className = ''); x.textContent = ''; b.dataset.n = n; eveTo = n >= 4 ? 1 : eveTo; hero.kneel(0); if (n > 2) U.uName.value.set(1, 1, 1); else if (n > 1) U.uName.value.x = 1; },
    finish() { card = -1; eveTo = 1; her = 0; $('beat').className = ''; ctx.body.remove('film'); motes.visible = false; const f = over; over = null; f?.(); },
    // where the camera should be, or null when the player has it
    view(k) { const f = t >= 0 ? FILM : card >= 0 ? CARDS[card] : null; if (!f) return null; const now = t >= 0 ? t : ct, [v, i] = sample(f, calm() ? f.filter(q => q[0] <= now).at(-1)[0] : now); const jump = i !== cut && (cut < 0 ? card !== 0 || dip : f[i][7] === 'cut'); if (jump) dip = 1; cut = i; v[5] *= k; return [v, jump]; },
    get dip() { return dip; },
    step(dt) {
      dip = Math.max(0, dip - dt * 1.7); mu.res.value = ctx.height() / 900; eve = lerp(eve, eveTo, 1 - Math.exp(-dt * .55)); A.gateKnock = 0;
      if (t >= 0) { const T = t += dt, moving = water(T); api.glow = pillars(T); mu.k.value = smooth(3, 5, T) * (1 - smooth(14, 16.5, T)); if (moving) { ctx.shake(.12); if (Math.random() < dt * 34) phys.puff(A.GX + Math.random() * 4 - 2, 3.3 + Math.random() * .3, A.GZ + .9 + Math.random() * .5, 2, 0xd8c4ac, .4, .1, 2.2); }
        once('a', .5, T, () => { snd.creak(); snd.rumble(2.2); snd.patter(12, 2); }); once('b', 2.9, T, () => { snd.creak(); snd.grind(3.0, .34); snd.rumble(3.2); snd.patter(26, 3); }); once('c', 5.6, T, () => { snd.thud(); snd.clink(); ctx.shake(.24); phys.puff(A.GX, 3.4, A.GZ + 1, 26, 0xd8c4ac, 2.0, .2, 2.0); });
        once('d', 3.2, T, () => snd.splash(.12)); once('e', 6.6, T, () => snd.splash(.25)); PIL.forEach((x, i) => once('p' + i, 11.0 + i * .8, T, () => { snd.note([0, 2, 4][i], .10); snd.splash(.5 + i * .18); phys.puff(x, BED + .2, 6.3, 16, 0xcbb59a, 1.4, .8, .8); })); once('f', 13.8, T, () => { snd.splash(.9); snd.rumble(5); });
        snd.flow(smooth(2.6, 7, T) * .14 + smooth(7, 12, T) * .22 + smooth(12, 16, T) * .64); once('q', 17.6, T, () => { snd.hush(false); snd.life(1); });
        if (T > 12 && T < 21 && Math.random() < dt * 14) rip.drop(Math.random() * 27, Math.random() * 23 - 9, .3, .05); if (T >= RETURN) { t = -1; water(60); api.glow = [1, 1, 1]; api.turn(0); } }
      else if (card >= 0) { ct += dt; const n = card, text = ENDING[n]; const say = s => { if (shown === s) return; shown = s; $('btext').textContent = s; $('beat').className = 'on'; };
        if (n === 0 && ct > .5) say(text); if (n === 1) { U.uName.value.x = Math.max(U.uName.value.x, smooth(.6, 4.2, ct)); once('w', .5, ct, () => { snd.splash(.16); snd.note(1, .04); }); if (ct > 1.4) say(text); if (ct < 4 && Math.random() < dt * 10) phys.puff(A.GX + Math.random() * 3 - 1.5, 4.8, A.GZ + .6, 1, 0xd8f8ff, .1, .02, 5); }
        if (n === 2) { U.uName.value.y = Math.max(U.uName.value.y, smooth(.2, 2.2, ct)); U.uName.value.z = Math.max(U.uName.value.z, smooth(1.9, 3.9, ct)); once('r', .3, ct, () => snd.resolve()); if (ct > 2.6) say(text); once('k', 5.0, ct, () => { place.vinay(5.7, 0, 3.98, .25); hero.kneel(1, true); }); herOn = ct > 5.5; } else herOn = false;
        if (n === 3) { once('v', .1, ct, () => { place.vinay(6.35, 0, -3.18, Math.PI); snd.hush(true); }); once('1', 1.2, ct, () => { snd.knocks(false); ring = 1; }); const kt = ct - 1.2; for (let i = 0; i < 3; i++) { const d = kt - i * .38; if (d > 0 && d < .25) { A.gateKnock = Math.sin(d / .25 * Math.PI) * -.035; } once('g' + i, 1.2 + i * .38, ct, () => { rip.drop(RIP.x, -3.4, .5, -.3); rip.drop(17.4, -4.8, .7, -.5); phys.puff(A.GX + Math.random() * 2 - 1, 1.5, A.GZ + 1, 4, 0xe8fbff, .5, .3, 5); $('dots').children[i].className = 'a'; ctx.shake(.10); }); }
          if (ct > 1.1) say(ct > 5.6 ? text.join(' ') : text[0]); once('t', 4.9, ct, () => hero.tap()); once('2', 5.45, ct, () => snd.knocks(true)); for (let i = 0; i < 3; i++) once('m' + i, 5.45 + i * .38, ct, () => { $('dots').children[i].className = 'a b'; }); once('h', 8, ct, () => snd.hush(false)); }
        if (n === 4) { once('o', .2, ct, () => { snd.hush(false); snd.home(); }); if (ct > 1.0) say(text); } if (n === 5 && ct > .8) say(text);
        if (ct > (n === 2 ? 6.4 : n === 3 ? 7.4 : n === 5 ? 2.4 : 2.2)) $('beat').classList.add('go'); }
      her = lerp(her, herOn ? 1 : 0, 1 - Math.exp(-dt * (herOn ? .75 : 2.2))); W.uHer.value = her < .004 ? 0 : her; if (card >= 0 || her > .01) { motes.visible = her > .02 || card === 2; mu.up.value = 1; mu.k.value = her * .8; }
    },
    leave() { over = null; loaded = true; if (W.tHer.value !== NOBODY) W.tHer.value.dispose(); W.tHer.value = NOBODY; W.uHer.value = 0; gone = true; }, motes, W };
  W.uHerP.value.set(8.6, 9.0, 4.3, .48); mu.at.value.set(8.6, WY, 9.0); return api;
}
