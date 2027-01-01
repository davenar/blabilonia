/** The moment a card turns gold. */
import { D, put, ready } from '../store.js';
import { all } from '../engine/cards.js';
import { L } from '../language.js';
import { cells } from '../pieces.js';
import { $, esc } from '../util.js';
import { S } from './quiz.js';
let goldBusy = false;
export function gold() {
  if (goldBusy || !ready() || S.on || document.querySelector('dialog[open]')) return;
  const c = all('cards').find(c => c.state === 'solido' && !D.stats[c.id]?.goldSeen);
  if (!c) return;
  goldBusy = true;
  $('oro').innerHTML =
    `<div class="stack" style="padding-top:16px">${L.scene()}<h2>${c.kind === 'kanji' ? 'Kanji imparato' : 'Parola imparata'}</h2>${cells(c.jp, 180, 1)}<div class="mean">${esc(c.it)}</div><span class="hanko" lang="ja">覚</span><p class="soft">Usat${c.kind === 'kanji' ? 'o' : 'a'} bene in 3 lezioni.</p><button type="button" class="pri" data-do="gold" data-id="${esc(c.id)}">Continua</button></div>`;
  $('oro').showModal();
}
export const goldDone = id => {
  put('stats/' + id, { ...(D.stats[id] || {}), goldSeen: true });
  goldBusy = false;
  setTimeout(gold, 250);
};
$('oro').addEventListener('cancel', e => {
  e.preventDefault();
  $('oro').querySelector('[data-do=gold]').click();
});
/** @returns {boolean} true when the click closed the golden card */
export function goldClick(d) {
  if (d.do !== 'gold') return false;
  $('oro').close();
  goldDone(d.id);
  return true;
}
