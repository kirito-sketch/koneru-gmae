// The shadow-puppet opening, then grandfather's last page, then the same view for real.
import { ARRIVAL } from './text.js';
import { LINES, LENGTH, sceneAt } from './story.js';

export function makeOpening(G) {
  // small sounds under the voice, tied to what the puppets touch
  const foley = { anklet: k => G.snd.clink(.30 * k), shoe: k => G.snd.knock(.16 * k), land: k => { G.snd.knock(.34 * k); G.snd.clink(.2 * k); }, touch: k => G.snd.note(2, .05 * k), drip: k => G.snd.splash(.05 * k) };
  const { $, body, opt, snd, voice, story } = G; let sT = -1, sN = -1, sK = -1, beat = 0, hold = 0, told = false, hit = false, pageT = -1;
  const O = {
    get telling() { return sT >= 0; }, get reading() { return pageT >= 0; },
    begin() { sT = 0; sN = sK = -1; beat = 0; told = false; hold = 4; if (opt.sound) voice.ready(opt.voice).then(ok => { if (hold > 0 && sT >= 0) { told = ok && voice.play(opt.voice); hold = 0; } }); else hold = 0; body.add('story'); story.size(); $('skip').focus({ preventScroll: true }); },
    end() { if (sT < 0) return; sT = -1; hold = 0; voice.stop(); body.remove('story'); $('line').className = ''; body.add('page'); pageT = 0; [...$('ptxt').children].forEach((p, i) => { p.textContent = ARRIVAL[i]; }); $('turn').focus({ preventScroll: true }); snd.paper(); snd.court(true); G.V.set(G.chapter.sketch); G.E.PU.fade.value = 1; },
    arrive() { if (pageT < 0) return; pageT = -1; body.remove('page'); snd.paper(); snd.note(0, .05); G.play(true); const g = G.V.cut, calm = G.calm(); G.V.shot(G.chapter.sketch, calm ? .1 : 2.4, () => { G.V.shot(g, calm ? .1 : 3.0); G.V.free = true; }); G.V.free = true; },
    seek(t) { voice.stop(); told = false; hold = 0; sT = t; }, at(t) { hold = 0; sT = t; O.step(0); },
    step(dt) {
      const how = { lang: told && opt.voice !== 'English' ? 'te' : 'en', calm: G.calm() }; if (hold > 0) { hold -= dt; story.draw(0, how); return; } const v = told ? voice.time : -1, was = sT; sT = v >= 0 ? v : sT + dt; story.draw(sT, how); for (const e of story.events(was, sT, how.lang)) foley[e]?.(told ? .45 : 1); const [k, kt] = sceneAt(sT), at = told && opt.voice !== 'English' ? 1 : 0, l = $('line'); let n = -1; LINES.forEach((x, i) => { if (sT >= x[at] - .15) n = i; });
      if (n !== sN) { sN = n; l.className = ''; setTimeout(() => { if (sT >= 0 && n >= 0) { l.textContent = LINES[n][2]; l.className = 'on'; } }, n ? 260 : 0); } if (k !== sK) { sK = k; hit = false; if (k < 4) snd.memory(told ? .035 : .07); }
      const b = Math.floor(sT * 2.6), pat = k === 1 ? '10000000' : k === 2 ? '10101010' : k === 3 ? '10110110' : k === 4 ? '10001000' : k === 5 ? '10000000' : '10010010', soft = told ? .42 : 1; if (b !== beat) { beat = b; if (pat[b % 8] === '1') snd.drum(b % 8 === 0, (k === 4 ? .34 : .24) * soft); if (k === 2 && b % 2 === 0 && kt > .6 && kt < 6) snd.clink(soft); if (k === 4 && !hit && kt > 4.4) { hit = true; snd.thud(); snd.knock(1); } } if (sT > LENGTH) O.end();
    },
    // draw each scene once while loading, so none of them stutters the first time
    async prepare(breathe) { story.size(); for (const t of [0, 9, 16, 21.5, 26, 33, 41, 52]) { story.draw(t); await breathe(); } },
  };
  return O;
}
