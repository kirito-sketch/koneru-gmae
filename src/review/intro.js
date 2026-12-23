// #intro: the opening, scene by scene and frame by frame. It never reads or writes the player's save or options.
import { SCENES } from '../text.js';
import { makeStory, LINES } from '../story.js';
import { makeStory as makeFirst } from './first-opening.js';
import { makeSound } from '../sound.js';
import { makeVoice } from '../voice.js';
import { puppets } from '../files.js';
import { POSES, EVENTS, SPLIT } from '../theatre/promise.js';
import { makePanel } from './panel.js';

const NAMES = ['1 Arrival', '2 Promise', '3 Construction', '4 Prosperity', '5 Betrayal', '6 Departure'], art = {}, cv = document.getElementById('puppets'), P = makePanel('KONERU: opening review', cv);
await Promise.all([...puppets(art), document.fonts?.load('30px Macondo').catch(() => { })]);
const box = () => [P.stage.clientWidth || 640, P.stage.clientHeight || 360], story = makeStory(cv, art.pup, art, box), before = document.createElement('canvas'), first = makeFirst(before, art.pup); P.stage.append(before); before.hidden = true;
const snd = makeSound(), voice = makeVoice(snd), other = 'తెలుగు'; let ready = {};
const lang = () => say.value === other ? 'te' : 'en', T = P.transport({ draw: show, onPlay: start, onStop: () => voice.stop() }); T.clock = () => heard ? voice.time : -1; let heard = false, was = 0;
const l1 = P.line(), scene = P.choice(l1, 'Scene', [...NAMES.map((n, i) => [i, n, String(i + 1)]), ['all', 'All', '0']], 0, cut), say = P.choice(l1, 'Narration', [['English', 'English'], [other, other], ['Off', 'Off']], 'English', () => { marks(); if (T.playing) start(); T.show(); });
const l2 = P.line(), pose = P.choice(l2, 'Pose', Object.keys(POSES).map(k => [k, k]), '', k => { T.play(false); const t = toRecording(POSES[k][1]); if (scene.value !== 'all') { const s = t < SCENES[1] ? 0 : 1; if (scene.value !== s) scene.set(s); } T.seek(t); });
const l3 = P.line(), see = P.toggles(l3, 'Show', [['caps', 'Subtitles', true], ['bones', 'Skeleton'], ['pins', 'Joints'], ['names', 'Joint names'], ['boxes', 'Bounds'], ['sync', 'Timing marks', true, marks], ['calm', 'Reduced Motion']]), only = P.choice(l3, 'Puppet', [['', 'Both'], ['N', 'Nerali'], ['B', 'Boy king']], '', () => T.show()), which = P.choice(l3, 'Version', [['new', 'Rebuilt'], ['old', 'Before']], 'new', () => { before.hidden = which.value !== 'old'; cv.hidden = !before.hidden; T.show(); }); see.changed = () => T.show();

function toRecording(t) { if (lang() === 'en') return t; let a = 0, b = SCENES[2]; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; story.into.te(m) < t ? a = m : b = m; } return a; }
function cut(s) { s === 'all' ? T.clip(0, SCENES[6]) : T.clip(SCENES[s], SCENES[s + 1] - .001); marks(); if (T.playing) start(); }
function marks() { const at = lang() === 'te' ? 1 : 0; T.marks(!see.sync ? [] : [...LINES.map(x => [x[at], 'a', x[2]]), ...EVENTS.map(([t, n]) => [toRecording(t), 'b', n])].filter(([t]) => t >= T.a && t <= T.b)); }
async function start() { voice.stop(); heard = false; if (say.value === 'Off' || T.speed !== 1) return; snd.start(); const n = say.value; if (!ready[n]) ready[n] = await voice.ready(n); if (T.playing && ready[n] && n === say.value) heard = voice.play(n, T.t); }
function show(t) {
  const lg = lang(), at = lg === 'te' ? 1 : 0, old = which.value === 'old';
  if (old) { first.draw(t); } else { story.size(); story.draw(t, { lang: lg, calm: see.calm, opt: { bones: see.bones, pins: see.pins, names: see.names, boxes: see.boxes, only: only.value || undefined } }); if (T.playing && T.speed === 1) for (const e of story.events(was, t, lg)) ({ anklet: () => snd.clink(.14), shoe: () => snd.knock(.07), land: () => snd.knock(.15), touch: () => snd.note(2, .022), drip: () => snd.splash(.022) })[e]?.(); } was = t;
  let n = -1; LINES.forEach((x, i) => { if (t >= x[at] - .15) n = i; }); P.cap.textContent = see.caps && n >= 0 ? LINES[n][2] : ''; P.read.textContent = see.sync ? `scene ${SCENES.findLastIndex(s => t >= s) + 1}   recording ${t.toFixed(2)} s   story ${(t < SCENES[2] ? story.into[lg](t) : t).toFixed(2)} s${T.playing ? `\nvoice ${heard ? voice.time.toFixed(2) + ' s' : 'silent'}` : ''}${t >= SCENES[2] && !old ? '\nnot rebuilt yet: this scene is still the first version' : ''}` : '';
}
addEventListener('resize', () => T.show()); window.review = { T, story, first, scene, say, see, only, which, pose, voice, P }; cut(0); if (T.t === 0) { story.size(); story.draw(9.6, { lang: 'en', calm: false, opt: {} }); } document.body.classList.add('loaded'); // the scene fades in from black, so show a lit picture until Play
