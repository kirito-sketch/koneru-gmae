// Conversations: a portrait, a name and one line at a time, as slowly as the player likes.
// A talk is plain data (see chapters/village/words.js). What was said and asked is kept in the chapter's save, so he can walk away and pick it up again.
import { makeSpeech } from './speech.js';
import { classic } from './chapters/index.js';
import { base } from './kit.js';

// English unless there is a Telugu line for it and Telugu has been chosen
export const say = (o, opt) => typeof o === 'string' ? o : (opt?.voice !== 'English' && o.te) || o.en;

export function makeTalk(G) {
  const { $, body, ui, snd, opt } = G; let now = null, node = null, leafDone = null, sheet = null; const words = o => say(o, opt);
  const speech = G.speech = classic ? null : makeSpeech(G,base);
  function show(id) {
    const { talk, names, mem, key } = now, n = node = talk.lines[id]; mem.at = id; $('tkName').textContent = words(names[n.who]); $('tkName').dataset.who = n.who; const f = $('tkFace'), src = base + 'assets/village/' + n.who + '.webp'; if (!f.src.endsWith(src)) f.src = src;
    const l = $('tkLine'); l.textContent = words(n); speech?.line(n.who,l.textContent); l.classList.remove('new'); void l.offsetWidth; l.classList.add('new'); now.on?.(id);
    $('tkPick').replaceChildren(...(n.pick || []).map(([to, t], i) => { const b = document.createElement('button'), used = mem.asked.includes(to); b.className = 'item' + (used ? ' done' : ''); b.textContent = words(t); b.dataset.do = 'pick'; b.dataset.to = to; return b; })); $('tkNext').hidden = !!n.pick; void key;
    (n.pick ? $('tkPick').querySelector('.item:not(.done)') : $('tkNext')).focus({ preventScroll: true }); G.save();
  }
  function close() { speech?.stop(); $('talk').classList.remove('on'); body.remove('talking'); const d = now; now = node = null; G.V.hold = null; $('view').focus({ preventScroll: true }); d.closed?.(); }
  const T = {
    get on() { return !!now || !!leafDone || !!sheet; }, get id() { return now?.key; }, get line() { return now?.mem.at; },
    // o: { talk, names, mem: { at, asked, over }, does(what), closed(), on(line), hold: camera framing }
    start(key, o) { G.P.halt(); ui.quiet(); now = { key, ...o }; o.mem.asked ||= []; G.V.hold = o.hold || null; body.add('talking'); $('talk').classList.add('on'); show(o.mem.at && o.talk.lines[o.mem.at] ? o.mem.at : o.talk.start); },
    next() { if (sheet) return sheet.next(); if (leafDone) return T.shutLeaf(); if (!now || node.pick) return; snd.tick(); const { to, does } = node, d = now; if (does) { d.mem.at = null; d.mem.over = true; close(); d.does?.(does); G.save(); } else if (to) show(to); else { d.mem.at = null; d.mem.over = true; close(); G.save(); } },
    pick(to) { if (!now) return; snd.pick(); if (!now.mem.asked.includes(to)) now.mem.asked.push(to); show(to); },
    leave() { if (sheet) return sheet.close(); if (now) { close(); G.save(); } },
    key(e) {
      if (sheet) return sheet.key(e);
      if (leafDone) { if (/Enter|Space|Escape|KeyE/.test(e.code) && !e.repeat) { e.preventDefault(); T.shutLeaf(); } return; } if (e.repeat && !/Arrow/.test(e.code)) { e.preventDefault(); return; }
      if (e.code === 'Escape') { e.preventDefault(); T.leave(); return; } const l = [...$('tkPick').children];
      if (l.length) { const i = l.indexOf(document.activeElement), d = /ArrowDown|KeyS/.test(e.code) ? 1 : /ArrowUp|KeyW/.test(e.code) ? -1 : 0; if (d) { l[(i + d + l.length) % l.length].focus(); snd.tick(); } if (/Enter|KeyE|Space/.test(e.code)) { e.preventDefault(); if (document.activeElement?.id === 'tkLeave') T.leave(); else (l[i] || l[0]).click(); } return; }
      if (/Enter|KeyE|Space/.test(e.code)) { e.preventDefault(); document.activeElement?.id === 'tkLeave' ? T.leave() : T.next(); }
    },
    // a page of a book, held up to read. Up to three lines
    leaf(lines, done) { G.P.halt(); ui.quiet(); leafDone = done || (() => { }); $('page').classList.add('leaf'); [...$('ptxt').children].forEach((p, i) => { p.textContent = lines[i] ? words(lines[i]) : ''; }); body.add('page', 'talking'); snd.paper(); $('turn').focus({ preventScroll: true }); },
    shutLeaf() { const d = leafDone; leafDone = null; body.remove('page', 'talking'); snd.paper(); $('view').focus({ preventScroll: true }); d?.(); },
    // anything else held up in front of him that takes the keys for a while: { next, close, key, gone }. gone: taken away from outside, when the chapter is left
    sheet(o) { G.P.halt(); ui.quiet(); sheet = o; body.add('talking'); }, endSheet() { sheet = null; body.remove('talking'); $('view').focus({ preventScroll: true }); },
    stop() { leafDone = null; if (sheet) { const o = sheet; sheet = null; $('rub').className = ''; o.gone?.(); } if (now) { now.closed = null; close(); } body.remove('page', 'talking'); },
  };
  return T;
}
