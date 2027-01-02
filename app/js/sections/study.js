/** Studia: choose up to five new cards. */
import { D } from '../store.js';
import { all, bx, fragile, known, long, open_, toStudy } from '../engine/cards.js';
import { L } from '../language.js';
import { $, arr, esc, fit, shuf, toast } from '../util.js';
import { exercise, lesson } from './quiz.js';
export let SK = 'kanji',
  pick = null,
  anyway = false;
/** The first meaning; of a single sign that is only a sound, the sound. */
const meaning = c => (c.kind === 'hiragana' ? c.ro : String(c.it || '').split(/[,;(]/)[0].trim());
const badge = c => (arr(c.needs).length ? '<i class="bdg open">sbloccata</i>' : c.state === 'incerto' ? '<i class="bdg again">da rivedere</i>' : '<i class="bdg">nuova</i>');
export function study() {
  const el = $('studia'),
    ks = L.studyKinds();
  if (!ks.includes(SK)) SK = ks[0];
  const l = toStudy(SK),
    fr = fragile(),
    stop = fr.length > 10 && !anyway,
    lk = all('cards').filter(c => c.kind === SK && !known(c) && !open_(c)),
    sh = l.slice(0, 12);
  if (!pick || pick.k !== SK || pick.ids.some(id => !l.some(c => c.id === id))) pick = { k: SK, ids: sh.slice(0, 3).map(c => c.id) };
  el.innerHTML = `<div class="chips" role="group" aria-label="Che cosa studiare">${ks.map(k => `<button type="button" class="k-${k}" data-sk="${k}" aria-pressed="${SK === k}">${L.KIND[k]} ${toStudy(k).length}</button>`).join('')}</div>
  ${
    !l.length
      ? `<div class="warn"><h2>Finite!</h2><p>${lk.length ? 'Per sbloccarne altre ripassa i kanji negli Esercizi.' : L.studyNote() || 'Per ora non ce ne sono altre.'}</p><button type="button" class="pri" data-go="esercizi">Vai agli esercizi</button></div>`
      : stop
        ? `<div class="warn"><h2>Prima un po’ di esercizi</h2><p>Hai ${fr.length} schede nuove che non hai ancora ripassato bene.</p><div class="made">${fr
            .slice(0, 8)
            .map(c => `<span lang="ja" style="font-size:26px">${esc(c.jp)}</span>`)
            .join(
              '',
            )}</div><button type="button" class="pri" data-weak="1">Ripassale</button><button type="button" data-do="anyway">Studia comunque</button></div>`
        : `<p class="soft">Puoi sceglierne fino a 5.</p><div class="tiles2">${sh.map(c => `<button type="button" class="pick k-${c.kind} ${long(c)}" data-p="${esc(c.id)}" aria-pressed="${pick.ids.includes(c.id)}">${badge(c)}<span lang="ja" class="fit">${esc(c.jp)}</span><small>${esc(meaning(c))}</small></button>`).join('')}</div><div class="act" style="position:static;margin:0;padding:0"><button type="button" class="full pri" data-do="learn" ${pick.ids.length ? '' : 'disabled'}>${pick.ids.length === 1 ? 'Studia 1 scheda' : `Studia ${pick.ids.length || ''} schede`}</button></div>`
  }
  ${
    lk.length
      ? `<div class="sheet wid"><h2>Da sbloccare</h2><div class="sim">${lk
          .slice(0, 6)
          .map(
            c =>
              `<span><span lang="ja" style="font-size:28px;opacity:.6">${esc(c.jp)}</span><span class="small">${c.needs
                .map(id => {
                  const k = D.cards[id];
                  return k ? `<span lang="ja" class="${known({ ...k, id }) && bx({ ...k, id }) >= 2 ? 't-ok' : 'soft'}">${esc(k.jp)}</span>` : '';
                })
                .join(' ')}</span></span>`,
          )
          .join('')}</div>${lk.length > 6 ? `<p class="soft small">E altre ${lk.length - 6}.</p>` : ''}</div>`
      : ''
  }`;
  fit(el);
}
export const chooseKind = k => {
  SK = k;
  pick = null;
};
export const unpick = () => {
  pick = null;
};
/** @returns {boolean} true when the click was for Studia */
export function studyClick(d) {
  if (d.sk) {
    chooseKind(d.sk);
    study();
  } else if (d.p) {
    const x = pick.ids.includes(d.p);
    if (!x && pick.ids.length > 4) {
      toast('Al massimo 5 alla volta.');
      return true;
    }
    pick.ids = x ? pick.ids.filter(y => y !== d.p) : [...pick.ids, d.p];
    study();
  } else if (d.weak)
    exercise(
      false,
      shuf(fragile())
        .slice(0, 10)
        .map(c => c.id),
    );
  else if (d.do === 'learn') lesson(pick.ids);
  else if (d.do === 'anyway') {
    anyway = true;
    study();
  } else return false;
  return true;
}
