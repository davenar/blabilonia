/** The moment a card turns gold. */
import { D, put, ready } from '../store.js';
import { all, isGold } from '../engine/cards.js';
import { L } from '../language.js';
import { cells } from '../pieces.js';
import { play } from '../sounds.js';
import { $, esc } from '../util.js';
import { talking } from './lesson.js';
import { S } from './quiz.js';
let goldBusy = false;
export function gold() {
  if (goldBusy || !ready() || S.on || talking() || document.querySelector('dialog[open]')) return;
  const c = all('cards').find(c => isGold(c) && !D.stats[c.id]?.goldSeen);
  if (!c) return;
  const fem = L.TEXT[c.kind].o,
    how = D.stats[c.id]?.oro?.modo === 'attesa' ? `Giust${fem} dopo 30 giorni.` : `Usat${fem} bene in 3 lezioni.`;
  goldBusy = true;
  $('oro').innerHTML =
    `<div class="stack" style="padding-top:16px">${L.scene()}<h2>${L.TEXT[c.kind].learnt}</h2>${cells(c.jp, 180, 1)}<div class="mean">${esc(c.it)}</div><span class="hanko" lang="ja">覚</span><p class="soft">${how}</p><button type="button" class="pri" data-do="gold" data-id="${esc(c.id)}">Continua</button></div>`;
  $('oro').showModal();
  play('gold');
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
