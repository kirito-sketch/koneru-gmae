// Words and panels over the picture: messages, the objective, menus, options and the journal.
import { base } from './kit.js';
import { options } from './save.js';
import { NOTEBOOK } from './text.js';

export function makeUI(G) {
  const { $, body, opt, snd } = G; let panel = null, from = null, toast;
  const ui = {
    get panel() { return panel; },
    open(id) { G.speech?.stop(); if (panel) $(panel).classList.remove('on'); else from = document.activeElement; panel = id; $(id).classList.add('on'); body.add('paused'); if (id === 'journal') { ui.journal(); $('bag').classList.remove('new'); } if (id === 'pause') ui.ways(); const f = $(id).querySelector('.item,.key'); f?.focus({ preventScroll: true }); },
    shut() { if (!panel) return; $(panel).classList.remove('on'); panel = null; body.remove('paused'); from?.focus?.({ preventScroll: true }); if (G.playing) $('view').focus({ preventScroll: true }); },
    say(t, s = 5) { G.speech?.aside(t); const e = $('say'); e.firstChild.textContent = t; e.className = t ? 'on' : ''; clearTimeout(toast); toast = setTimeout(() => e.className = '', s * 1000); },
    quiet() { G.speech?.stop(); clearTimeout(toast); $('say').className = ''; },
    goal() { const { text, done, title } = G.chapter.goal(); $('goalName').textContent = title || 'Restore the Waters'; $('task').textContent = text; $('tick').className = done ? 'ok' : ''; },
    // what the pause menu can offer here: the next level once this one is finished, and a fresh start where a level has one
    ways() { const n = G.playing && G.chapter.goal().done && G.following?.(), b = $('pNext'); b.hidden = !n; if (n) b.textContent = 'Continue to ' + n.name; $('pAfresh').hidden = !G.chapter.afresh; },
    // a level is over. The way on is only shown when there is one
    finish(name, text) { const n = G.following(), b = $('lvNext'); $('lvName').textContent = name; $('lvText').textContent = text; b.hidden = !n; if (n) b.textContent = 'Continue to ' + n.name; ui.open('level'); },
    options() { $('oS').textContent = opt.sound ? 'On' : 'Off'; $('oV').textContent = opt.voice; $('oG').textContent = opt.gfx; $('oM').textContent = opt.motion; $('oC').textContent = opt.captions; options.set(opt); },
    pick(d) { const s = panel ? $(panel) : $('menu'), l = [...s.querySelectorAll('.item:not([hidden])')]; if (!l.length) return; const i = l.indexOf(document.activeElement); l[(i + d + l.length) % l.length].focus(); snd.tick(); },
    // grandfather's page first, then whatever this chapter has shown him
    journal() {
      const n = $('notes'); n.replaceChildren(); const add = (h, t, extra) => { const d = document.createElement('article'), a = document.createElement('h3'), p = document.createElement('p'); a.textContent = h; p.textContent = t; d.append(a, p); extra?.(d); n.append(d); };
      if (!G.chapter.ownPages) add(...NOTEBOOK, d => { const i = new Image(); i.src = base + 'assets/notebook.webp'; i.alt = 'A pencil drawing of three round stones in a court, with three crooked dots beneath'; i.className = 'sketch'; d.prepend(i); });
      $('count').textContent = G.chapter.journal(add, ui.signs, NOTEBOOK) || ''; if (!n.children.length) add('Nothing yet', 'The pages are blank so far.');
    },
    // small drawings of the carved signs, by their place on the carvings sheet
    signs: list => d => { const r = document.createElement('div'); r.className = 'syms'; for (const [k, name] of list) { const c = document.createElement('canvas'); c.width = c.height = 128; c.getContext('2d').drawImage(G.art.carve.image, (k % 4) * 512, (k >> 2) * 512, 512, 512, 0, 0, 128, 128); c.setAttribute('role', 'img'); c.setAttribute('aria-label', name); r.append(c); } d.append(r); },
    newNote() { $('bag').classList.add('new'); },
  };
  document.addEventListener('pointerover', e => { const b = e.target.closest?.('.item'); if (b && document.activeElement !== b) b.focus({ preventScroll: true }); });
  document.addEventListener('focusin', e => { const d = e.target.dataset?.note, p = d && e.target.closest('.panel')?.querySelector('.note'); if (p) p.textContent = d; });
  return ui;
}
