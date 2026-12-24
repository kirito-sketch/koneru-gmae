// Koneru: starting up, moving between chapters, and the frame loop.
import * as THREE from 'three';
import { U, M, lerp, neutral } from './kit.js';
import { makeEngine, discard } from './engine.js';
import { makeWorld } from './world.js';
import { makeHero } from './hero.js';
import { makeSound } from './sound.js';
import { makeVoice } from './voice.js';
import { makeCamera } from './camera.js';
import { makePlayer } from './player.js';
import { makeInput } from './input.js';
import { makeUI } from './ui.js';
import { makeTalk } from './talk.js';
import { setPool } from './water.js';
import { shared, own } from './files.js';
import { CHAPTERS, chapter, classic } from './chapters/index.js';
import { storage, options, fresh, load as readSave, save as writeSave, clean, older } from './save.js';

const $ = i => document.getElementById(i), touch = matchMedia('(pointer:coarse)').matches, body = document.body.classList, wait = ms => new Promise(r => setTimeout(r, ms));
const opt = { sound: true, voice: 'English', captions: 'On', gfx: touch ? 'Medium' : 'High', motion: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'Reduced' : 'Full', ...options.get() };

// ---------- loading screen ----------
let shownP = 0, wantP = 0; const bar = (p, t) => { wantP = p; if (t) $('ltext').textContent = t; };
function loading() { shownP = wantP = 0; const f = () => { shownP = lerp(shownP, wantP, .12); $('lbar').style.clipPath = `inset(-20% ${100 - shownP * 100}% -20% 0)`; if (!body.contains('loaded')) requestAnimationFrame(f); }; f(); }
const breathe = () => new Promise(r => { let d = false; const go = () => { if (!d) { d = true; r(); } }; requestAnimationFrame(() => setTimeout(go, 0)); setTimeout(go, 120); });
const fetching = (jobs, text = 'Unpacking the satchel') => { let done = 0; jobs.forEach(j => j.then(() => bar(.04 + .40 * ++done / jobs.length, text), () => { })); return Promise.all(jobs); };
loading();
function cover(def) { const c = def.card, box = $('lcard'); $('loading').classList.toggle('lit', !!def.picture); $('lpic').classList.toggle('on', !!def.picture); if (def.picture) $('lpic').style.backgroundImage = `url(${def.picture})`; box.hidden = !c; if (c) [...box.children].forEach((e, i) => { e.textContent = c[i]; }); }

// ---------- what lasts the whole visit ----------
// G is the one object the parts share: engine, Vinay, camera, interface, progress, and whichever chapter is open.
// covered: something fills the whole window (the shadow theatre), so the world behind it is not drawn
const snd = makeSound(!classic), voice = makeVoice(snd), state = fresh('wander'), art = {}; snd.set(opt.sound); if (!classic) voice.names = ["English", "Off"]; if (!voice.names.includes(opt.voice)) opt.voice = 'English';
const G = {
  $, body, opt, touch, snd, voice, state, art, chapter: null, took: {}, marks: {}, mark(n) { G.marks[n] ??= Math.round(performance.now()); }, stay: null, covered: false, playing: false, moving: false, calm: () => opt.motion === 'Reduced',
  // where he stands always belongs to the chapter he stands in, whether he is playing or on the title screen
  place() { state.at = state.spots[G.chapter.id] = P.pos.toArray(); }, save() { G.place(); writeSave(state); }, play, travel, step,
};
const E = G.E = makeEngine(G), { PU } = E, V = G.V = makeCamera(G), saved = readSave(), first = chapter(saved?.chapter);
G.mark('script'); cover(first);
let coming = [first.load(), ...own(first)]; await Promise.all([fetching([...shared(art, classic), ...coming[1]]), coming[0]]);
G.mark('files'); bar(.45, 'Waking the explorer'); await breathe(); const hero = G.hero = await makeHero(); E.scene.add(hero.root); E.shade.moving(hero.root);
// the shadow play belongs to Level 3. Until that is built it only runs in the first prototype
const quiet = { telling: false, reading: false, begin() { }, end() { }, arrive() { }, step() { }, seek() { }, at() { }, prepare: async () => { } };
const [{ makeStory } = {}, { makeOpening } = {}] = classic ? await Promise.all([import('./story.js'), import('./opening.js')]) : [];
const story = G.story = classic ? makeStory($('puppets'), art.pup, art) : null, ui = G.ui = makeUI(G), P = G.P = makePlayer(G), opening = G.opening = classic ? makeOpening(G) : quiet, talk = G.talk = makeTalk(G); makeInput(G);
G.mark('hero'); const kept = new Set([art.plants, art.carve, art.bump]);

// ---------- chapters ----------
// A chapter is either a whole place (module.build) or one level of a place that several levels share (module.stage + module.level).
let here = null, frozen = false, lost = null;
function clock(waiting) { // timers belong to the place, so nothing said or shaken there can arrive after he has left
  return (fn, ms) => { const k = {}; waiting.add(k); k.id = setTimeout(() => { if (waiting.delete(k)) fn(); }, ms); };
}
async function enter(def, module, files) {
  const set = module.stage || module, root = new THREE.Group(), world = makeWorld(set.world), waiting = new Set(); E.scene.add(root); files.apply();
  let part = 0; const later = clock(waiting), ctx = { G, root, world, files, later, tick: async t => { bar(Math.min(.46 + .045 * ++part, .84), t); await breathe(); } };
  const stage = module.stage && await set.build(ctx), own = stage && new THREE.Group(); if (own) root.add(own);
  const ch = stage ? await module.level({ ...ctx, root: own }, stage) : await module.build(ctx); G.mark('built');
  Object.assign(ch, { id: def.id, world, later }); bar(.88, 'Setting out the pots'); await breathe();
  const w = world.water; if (w?.area) { U.uTank.value.set(...w.area); U.uTankY.value.set(...w.height); U.uLifeAt.value.set(...w.green); setPool(w.pool); }
  ch.moving.forEach(E.shade.moving); sunFor(ch, set.world); E.shade.still(world.shade); ch.settle(!!window.__full); if (ch.near) E.cam.add(ch.near);
  here = { def, module, ch, root, own, stage, world, files, waiting }; G.chapter = ch; V.home(); V.set(ch.title);
  bar(.93, 'Letting the light in'); await breathe(); E.auto = 1; E.size(); arrange(); step(.016); G.mark('placed'); await E.prepare(ch, breathe, bar); G.mark('prepared');
}
function pause() { here.waiting.forEach(k => clearTimeout(k.id)); here.waiting.clear(); talk.stop(); ui.quiet(); }
function leave() {
  const { ch, root, files, stage } = here; pause(); ch.leave(); stage?.leave(); snd.leave(); P.calm(); E.shade.clear();
  if (ch.near) discard(ch.near, kept); discard(root, kept); files.dispose(); neutral(); E.rip.clear(); E.R.renderLists.dispose(); here = G.chapter = null;
}
// a level may have its own hour: then the sun stands somewhere else, and the shadows of the walls are drawn once more
let sunAt = ''; function sunFor(ch, w) { const s = ch.sun || w.sun || [], k = String(s); if (k === sunAt) return false; sunAt = k; E.sunAt(...s); return true; }
// the next level of the place he is already in: the village stays standing, and only what this level adds is made
async function hop(def, module, extra) {
  const { root, world, stage, waiting, files } = here; pause(); here.ch.leave(); P.calm(); discard(here.own, kept); here.extra?.dispose(); extra?.apply();
  const own = new THREE.Group(), later = clock(waiting); root.add(own); Object.assign(here, { def, module, own, extra });
  const ch = here.ch = await module.level({ G, root: own, world, files: { ...files, ...extra }, later, tick: breathe }, stage); Object.assign(ch, { id: def.id, world, later }); ch.moving.forEach(E.shade.moving); G.chapter = ch; ch.settle(); if (sunFor(ch, module.stage.world)) E.shade.still(world.shade); E.size(); arrange(); await E.prepare(ch, breathe, null, own);
}
// put the place and Vinay where the save says
function arrange() { const { chapter: ch } = G, keep = G.stay; if (keep) state.at = [...keep[0]]; const at = state.at; G.stay = null; talk.stop(); ch.reset(); ch.restore(); if (keep) { P.set(...keep); G.stay = null; } else P.set(at && ch.world.groundAt(at[0], at[2], at[1] + .3) > -90 ? at : ch.start.at, ch.start.face); ui.goal(); }
function reset(seek) { Object.assign(state, fresh(seek ? 'seek' : 'wander'), { chapter: G.chapter.id }); arrange(); }
function load(d) { if (!d) return; Object.assign(state, d); arrange(); }

// Go to another chapter. Its files arrive first, so a failed download leaves him standing where he was.
// If building it goes wrong after that, the place he came from is put back from the same checkpoint.
async function travel(id, then = play, { stay = false } = {}) {
  if (G.moving) return; const def = chapter(id), from = { ...here }; let begun = false; if (def.id === G.chapter.id) { then(); return; }
  const near = !!def.place && def.place === from.def.place, was = G.playing, t0 = performance.now(), tries = lost?.id === id ? lost.tries : 0; lost = null; G.moving = true;
  was ? G.save() : G.place(); const saved = JSON.stringify({ ...state, spots: state.spots }); G.playing = false; ui.shut(); ui.quiet(); body.remove('film');
  if (near) { card(def); snd.court(false); await breathe(); } else { cover(def); snd.court(false); body.remove('loaded', 'play'); loading(); await wait(window.__still ? 0 : 480); }
  const undo = async e => {
    console.warn('Koneru could not open the chapter.', e); Object.assign(state, clean(JSON.parse(saved))); card(null);
    if (begun) { const d = from.def; if (here && near) await hop(d, from.module, null); else { if (here) leave(); const [jobs, files] = own(d); await Promise.all(jobs); await enter(d, from.module, files); } } // it had begun: go back
    lost = { id, then, stay, was, tries: tries + 1 }; frozen = G.moving = false; last = performance.now(); body.add('loaded'); if (was) { G.playing = true; body.add('play'); snd.court(true); V.free = true; ui.goal(); } $('lostText').textContent = `${def.name} could not be reached. Check your connection. Your place is saved.`; ui.open('lost');
  };
  try {
    const [jobs, files] = own(def, near), [module] = await Promise.all([def.load(tries), near ? Promise.all(jobs) : fetching(jobs)]).then(([m]) => [m.default]); frozen = begun = true;
    const at = [...P.pos.toArray()], face = P.face; state.chapter = def.id; state.at = state.spots[def.id] || null; if (stay && near && !state.at && (def.beside?.(at) ?? true)) G.stay = [at, face];
    if (near) await hop(def, module, files); else { leave(); await enter(def, module, files); if (!window.__still) await E.measure(breathe); }
  } catch (e) { G.stay = null; await undo(e); return; }
  G.took[def.id] = performance.now() - t0; frozen = G.moving = false; if (!near) { bar(1, 'Ready'); await wait(window.__still ? 0 : 350); } last = performance.now(); body.add('loaded'); then(); if (near) card(def, true);
}
// between two levels of one place: a card over the picture, for as long as the work takes. Then it stays a moment as the level's title
let cardT = 0; function card(def, ready) { const c = $('hop'); clearTimeout(cardT); if (!def) { c.className = ''; return; } [...c.querySelectorAll('b,strong,span')].forEach((e, i) => { e.textContent = [def.card[0], def.card[1], ready ? def.card[2] : 'Getting it ready'][i]; }); c.className = ready ? 'on ready' : 'on'; if (ready) cardT = setTimeout(() => { c.className = ''; }, 3200); }
// the level that comes after this one, if it exists and has been earned. Registering the next chapter is all it takes to offer it
G.following = () => { const n = CHAPTERS[CHAPTERS.findIndex(c => c.id === G.chapter.id) + 1]; return n && !n.test && (n.ready?.(state) ?? true) ? n : null; };
G.onward = () => { const n = G.following(); if (n) travel(n.id, () => play(!state[n.id].opened), { stay: true }); };

function play(isFirst) {
  const ch = G.chapter, v = ch.view, { pos } = P; G.playing = true; state[ch.id].opened = true; G.save(); snd.court(true); body.add('play'); V.pit = v.pit; if (ch.view.follow) V.behind(); if (ch.resume(isFirst)) return;
  V.C.d = Math.min(V.C.d, 60); V.shot(v.follow ? [[pos.x + v.look[0], pos.y + v.look[1], pos.z + v.look[2]], V.C.yaw + Math.atan2(Math.sin(V.yaw - V.C.yaw), Math.cos(V.yaw - V.C.yaw)), v.pit, v.dist] : [[pos.x, pos.y + 1, pos.z], v.yaw, v.pit, v.dist], G.calm() ? .1 : isFirst ? 3.2 : 1.4); V.free = true; ui.goal(); $('view').focus({ preventScroll: true }); ch.welcome(isFirst);
}

// ---------- menus ----------
const cyc = (a, v) => a[(a.indexOf(v) + 1) % a.length], begin = seek => { ui.shut(); const go = () => { reset(seek); classic ? opening.begin() : play(true); }; G.chapter.id === CHAPTERS[0].id ? go() : travel(CHAPTERS[0].id, go); };
function menu(old = true) { $('mAgain').hidden = !old; const c = $('mCourt'); c.hidden = false; c.textContent = classic ? 'Back to the Village' : 'The Stepwell Court'; $('mChap').hidden = !CHAPTERS.some(c => c.test || c.finished(state[c.id])); }
function chapters() {
  $('chapList').replaceChildren(...CHAPTERS.filter(c => c.test || state[c.id].opened || c.ready?.(state)).map(c => { const b = document.createElement('button'), over = c.finished(state[c.id]); b.className = 'item'; b.textContent = c.name; b.dataset.do = 'chapter'; b.dataset.id = c.id; b.dataset.note = c.status(state[c.id]) + (over ? ' Play it again from the start. Only this chapter goes back to how you found it.' : ' Go on from where you stopped.'); return b; }));
  ui.open('chapters');
}
const click = {
  again() { ui.shut(); play(); }, options() { ui.open('options'); }, about() { ui.open('about'); }, new() { if (classic && opt.sound) voice.ready(opt.voice); $('paceWarn').hidden = $('mAgain').hidden; ui.open('pace'); }, wander() { begin(false); }, seek() { begin(true); }, chapters,
  chapter(b) { const def = chapter(b.dataset.id), again = def.finished(state[def.id]); ui.shut(); if (again) state.spots[def.id] = null; travel(def.id, () => { if (again) { state[def.id] = def.fresh(); state.at = null; arrange(); } play(again); }); },
  turn() { talk.on ? talk.next() : opening.arrive(); }, more() { talk.next(); }, leave() { talk.leave(); }, pick(b) { talk.pick(b.dataset.to); }, rub() { talk.next(); }, onward() { ui.shut(); G.onward(); }, retry() { const l = lost; ui.shut(); if (l) travel(l.id, l.then, l); }, afresh() { const def = chapter(G.chapter.id); ui.shut(); state[def.id] = Object.assign(def.fresh(), { opened: true }); state.at = null; arrange(); play(true); },
  // the first prototype and the campaign are two addresses of one page, each with its own save
  classic() { if (G.playing) G.save(); location.hash = classic ? '' : '#court'; }, beat() { G.chapter.next(); }, back() { ui.shut(); }, resume() { ui.shut(); }, skip() { opening.end(); },
  sound() { G.speech?.stop(); opt.sound = !opt.sound; snd.set(opt.sound); ui.options(); }, voice() { G.speech?.stop(); opt.voice = cyc(voice.names, opt.voice); ui.options(); }, gfx() { E.bad = 0; opt.gfx = cyc(['Low', 'Medium', 'High'], opt.gfx); E.auto = 1; E.size(); ui.options(); }, motion() { opt.motion = cyc(['Full', 'Reduced'], opt.motion); ui.options(); }, caps() { opt.captions = opt.captions === 'Off' ? 'On' : 'Off'; ui.options(); },
  title() { G.speech?.stop(); ui.shut(); G.playing = false; snd.court(false); G.save(); body.remove('play'); menu(); $('mAgain').focus(); },
};
document.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b && !G.moving) { snd.start(); snd.pick(); click[b.dataset.do](b); } });

// ---------- each frame ----------
let saveT = 0;
function step(dt) {
  const t = U.uTime.value += dt, ch = G.chapter; P.before(dt); if (V.free && V.cut && P.steered) V.clearCut(); const live = G.playing && !V.cut && !ui.panel && !ch.filming && !talk.on;
  ch.before(dt, !!ui.panel); P.move(dt, t, live); if (!ui.panel || !G.playing) ch.phys.step(dt, P.pos, P.vel, t); ch.step(dt, t);
  P.fadeMark(dt); P.notice(live && (ch.fade ?? 1) > .5); V.step(dt, t); P.movePrompt();
  if (live && (saveT += dt) > 4) { saveT = 0; if (!P.air) G.save(); } PU.fade.value = Math.min(ch.fade ?? 1, PU.fade.value + dt * 1.1); PU.sat.value = lerp(PU.sat.value, ui.panel && !G.playing ? .6 : ch.sat ?? 1, .1);
}
let last = performance.now(), ease = 1 / 60;
function loop(now) {
  requestAnimationFrame(loop); if (frozen || G.covered || (G.moving && !body.contains('loaded'))) { if (G.covered) last = now; return; } const raw = now - last; last = now; const dt = Math.min(.05, Math.max(.001, raw / 1000)); ease = Math.abs(dt - ease) > .012 ? dt : lerp(ease, dt, .2);
  if (opening.telling) { opening.step(dt); return; } if (opening.reading) return; step(ease); E.rip.step(ease); E.draw(); E.watch(raw);
}

// ---------- start ----------
if (saved) Object.assign(state, saved); ui.options(); $('mNote').hidden = storage;
await enter(first, (await coming[0]).default, coming[2]); coming = null; menu(!!saved); $('mCourt').dataset.old = older() ? 1 : ''; $('stoneTip').hidden = !classic;
await opening.prepare(breathe); if (!window.__still) await E.measure(breathe); G.mark('measured');
step(.016); E.draw(); bar(1, 'Ready'); await wait(window.__still ? 0 : 260);

// for the timing pages, the tools in tools/, and tests
const get = o => Object.defineProperties({}, Object.fromEntries(Object.entries(o).map(([k, f]) => [k, { get: f, enumerable: true }])));
window.koneru = Object.assign(get({
  A: () => G.chapter.A, act: () => G.chapter.act, things: () => G.chapter.things, phys: () => G.chapter.phys, end: () => G.chapter.end, place: () => G.chapter.place, trimmed: () => G.chapter.trimmed, world: () => G.chapter.world, groundAt: () => G.chapter.world.groundAt, blocked: () => G.chapter.world.blocked, path: () => P.path,
  shots: () => { const { shots, sketch, title } = G.chapter; return [shots[0], sketch, title, shots[1]]; },
}), {
  G, THREE, U, M, PU, C: V.C, R: E.R, cam: E.cam, scene: E.scene, post: E.post, rip: E.rip, hero, snd, voice, story, state, pos: P.pos, key: P.key, click, clean, load, play, reset, step, travel, chapters: CHAPTERS, open: ui.open, shut: ui.shut, route: P.route,
  st: { get on() { return G.playing; }, set on(v) { G.playing = v; } }, quality: () => E.q, draw: E.draw, tell: opening.begin, seekStory: opening.seek, tellAt: opening.at, arrive: opening.arrive, endStory: opening.end, solve() { G.chapter.act.lever(); },
  set(o) { if ('yaw' in o) V.yaw = o.yaw; if ('pit' in o) V.pit = o.pit; if ('dist' in o) V.dist = o.dist; if ('auto' in o) E.auto = o.auto; },
});
body.add('loaded'); G.mark('ready'); window.__ready = performance.now(); const tool = location.hash;
if (tool === '#look') await (await import('./review/look.js')).look(window.koneru);
if (tool === '#parts') (await import('./bench.js')).parts(window.koneru);
else if (!window.__still) { if (tool === '#measure-load') (await import('./review/village.js')).showLoading(G); if (tool === '#measure') setTimeout(async () => (await import('./review/village.js')).measure(window.koneru), 1200); if (tool === '#record') setTimeout(async () => (await import('./bench.js')).record(window.koneru, 'Play test'), 1500); requestAnimationFrame(loop); setTimeout(() => ($('mAgain').hidden ? $('mNew') : $('mAgain')).focus({ preventScroll: true }), 500); }
