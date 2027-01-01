/** A grammar unit, with "Componi la frase". */
import { D } from '../store.js';
import { progress, sentenceRight, sentences } from '../engine/units.js';
import { all, known } from '../engine/cards.js';
import { L } from '../language.js';
import { go, show } from '../nav.js';
import { exs } from '../pieces.js';
import { $, arr, esc, fit, mem, shuf } from '../util.js';
import { item } from './collection.js';
import { exercise, lesson } from './quiz.js';
import { cov, paths } from './paths.js';
function blk(b, i) {
  const c = cov(i + 1);
  if (b.t === 'forme')
    return `<div class="sheet blk"><h2>${esc(b.title)}</h2><p>${esc(b.text)}</p><div class="forms"><div class="h">${esc(b.a || 'Piana')}</div><div class="h">${esc(b.b || 'Cortese')}</div>${arr(
      b.rows,
    )
      .map(
        r =>
          `<div><div lang="ja" class="fit">${esc(r.p)}</div><div class="ro">${esc(r.pr)}</div><div>${esc(r.it)}</div></div><div><div lang="ja" class="fit">${esc(r.c)}</div><div class="ro">${esc(r.cr)}</div></div>`,
      )
      .join('')}</div></div>`;
  if (b.t === 'errore')
    return `<div class="sheet blk"><h2>${L.jp(b.title)}</h2><div class="ex" style="border:0;padding:0"><div class="fit bad" lang="ja">${esc(b.wrong)}</div><div class="fit" lang="ja">${L.jp(b.right)}</div><span class="ro">${esc(b.ro)}</span></div><p>${esc(b.text)}</p></div>`;
  return `<div class="sheet blk"><div class="hd">${b.big ? `<div class="disc" lang="ja" style="--c:${c}">${esc(b.big)}</div>` : ''}<div><h2>${esc(b.title)}</h2>${b.ro ? `<span class="ro">${esc(b.ro)}</span>` : ''}</div></div>${b.text ? `<p>${esc(b.text)}</p>` : ''}${exs(b.ex)}</div>`;
}
/** Complete, or what is still missing. */
function unitState(id) {
  const u = D.units[id],
    p = progress(id),
    done = u.state === 'completata';
  return `Unità ${esc(u.n)}, ${done ? 'completata' : 'in corso'}${done ? '' : `<br><span class="small">Frasi giuste in due giorni: ${p.sentencesDone} di ${p.sentences}${p.words ? `. Parole a germoglio: ${p.wordsDone} di ${p.words}` : ''}</span>`}`;
}
/* componi la frase */
export let G = null;
// A sentence in progress survives a redraw, not a change of screen.
addEventListener('hashchange', () => {
  G = null;
});
export function game(u, keep) {
  const el = $('game');
  if (!el) return;
  if (!keep) {
    const l = sentences(u);
    if (!l.length) {
      el.hidden = true;
      return;
    }
    const n = G?.u === u.id ? G.n + 1 : 0,
      e = l[n % l.length];
    G = { u: u.id, n, e, t: shuf(L.toks(e.jp).map((w, i) => ({ w, i }))), s: [] };
  }
  const full = G.s.length === G.t.length,
    ok = full && L.chunk(G.s.map(x => x.w)) === L.chunk(L.toks(G.e.jp)),
    b = x => `<button type="button" lang="ja" data-t="${x.i}">${L.jp(x.w)}</button>`;
  if (ok && !G.done) {
    G.done = true;
    sentenceRight(u.id, G.e.jp);
    if ($('ustate')) $('ustate').innerHTML = unitState(u.id);
  }
  el.innerHTML = `<h2>Componi la frase</h2><p>${esc(G.e.it)}</p><div class="tiles slot">${G.s.map(b).join('')}</div><div class="tiles">${G.t
    .filter(x => !G.s.includes(x))
    .map(b)
    .join(
      '',
    )}</div>${full ? `<p class="${ok ? 't-ok' : 't-ko'}"><b>${ok ? 'Giusta!' : 'Non è giusta. Tocca una parola per toglierla.'}</b></p>` : ''}${ok ? `<div style="position:relative;height:0">${L.hana().replace('class="hana"', 'class="hana" style="top:-118px;right:-6px;width:76px;height:76px"')}</div><button type="button" class="pri" data-do="game">Un’altra frase</button>` : ''}`;
}
export function units(id) {
  const el = $('unita'),
    u = D.units?.[id] && { ...D.units[id], id };
  if (!u) return go('percorsi');
  const pt = paths().find(p => p.steps.some(s => s.unit === id));
  const cs = all('cards').filter(c => c.unit === id),
    no = mem.get('ro') === '0';
  el.innerHTML = `<div class="chips"><button type="button" data-go="percorsi${pt ? '-' + esc(pt.id) : ''}">Torna al percorso</button><button type="button" data-do="ro">${no ? 'Mostra il romaji' : 'Nascondi il romaji'}</button></div><div class="cover" style="--c:${cov(pt?.n)}"><div class="lab"><h1>${esc(u.title)}</h1><div class="big" lang="ja">${esc(u.jp)}</div><p>${esc(u.intro)}</p></div><span id="ustate">${unitState(id)}</span></div><div class="list ${no ? 'noro' : ''}">${arr(u.blocks).map(blk).join('')}</div><div class="sheet blk" id="game"></div>${cs.length ? `<h2>Parole di questa unità</h2><div class="g">${cs.map(item).join('')}</div><div class="act"><button type="button" class="full pri" data-u="${esc(id)}">Studia queste parole</button></div>` : ''}`;
  game(u, G?.u === id);
  fit(el);
}
/** @returns {boolean} true when the click was for a unit */
export function unitClick(d) {
  if (d.u) {
    const l = all('cards').filter(c => c.unit === d.u),
      nw = l.filter(c => !known(c));
    nw.length ? lesson(nw.slice(0, 5).map(c => c.id)) : exercise(false, l.map(c => c.id).slice(0, 10));
  } else if (d.t) {
    const x = G.t.find(x => x.i === +d.t);
    G.s = G.s.includes(x) ? G.s.filter(y => y !== x) : [...G.s, x];
    game({ ...D.units[G.u], id: G.u }, true);
  } else if (d.do === 'game') game({ ...D.units[G.u], id: G.u });
  else if (d.do === 'ro') {
    mem.set('ro', mem.get('ro') === '0' ? '1' : '0');
    show();
  } else return false;
  return true;
}
