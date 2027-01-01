/** The kana table. Opening it during an exercise is written in the card's stats. */
import { D, put } from '../../js/store.js';
import { S, turning } from '../../js/sections/quiz.js';
import { kn } from './kana-progress.js';
import { $, esc } from '../../js/util.js';
import { G1, G2, G3, G4, GX, KB, KD, kata } from './kana.js';
export const tq = (x, c) => (c.kind === 'katakana' || c.kind === 'hiragana') && x.q === 'read';
export let tk = 'kata';
export function kanaTab() {
  const x = !$('quiz').hidden && S.q[S.i],
    c = x && D.cards[x.id],
    K = tk === 'kata',
    f = t => (K ? kata(t) : t),
    cl = (k, r) => `<span><span lang="ja">${k}</span><span class="ro">${r}</span></span>`,
    gr = R => `<div class="gt">${R.map(([p, t]) => [...t].map((k, i) => (k === '_' ? '<span></span>' : cl(f(k), GX[k] || p + 'aiueo'[i]))).join('')).join('')}</div>`,
    e = $('tab');
  e.innerHTML = `<div class="dh"><div class="seg" role="group" aria-label="Quale tabella"><button type="button" data-tk="kata" aria-pressed="${K}">Katakana</button><button type="button" data-tk="hira" aria-pressed="${!K}">Hiragana</button></div><button type="button" data-do="tabx" aria-label="Chiudi">✕</button>${c ? `<div class="tw" lang="ja">${esc(c.jp)}</div>` : ''}</div>
  <div class="gg"><div>${gr(G1)}</div><div><div><h3>Con <span lang="ja">゛</span> e <span lang="ja">゜</span></h3>${gr(G2)}</div><div><h3>Con <span lang="ja">${f('ゃ ゅ ょ')}</span> piccoli</h3><div class="gt c3">${G3.map(([p, k]) => ['ゃa', 'ゅu', 'ょo'].map(v => cl(f(k + v[0]), p + v[1])).join('')).join('')}</div></div>
  <div><h3>Segni</h3><div class="wd"><span lang="ja">${f('っ')}</span><span>raddoppia la consonante dopo<br><small><span lang="ja">${K ? 'カップ' : 'きって'}</span> <span class="ro">${K ? 'kappu' : 'kitte'}</span></small></span></div>${K ? '<div class="wd"><span lang="ja">ー</span><span>allunga la vocale prima<br><small><span lang="ja">カー</span> <span class="ro">kaa</span></small></span></div>' : ''}</div>
  ${K ? `<div><h3>Suoni stranieri</h3><div class="gt c3">${G4.map(a => cl(...a)).join('')}</div></div>` : ''}</div></div>`;
  if (!e.open) {
    e.showModal();
    e.scrollTop = 0;
  }
}
export function openTab() {
  const x = S.q[S.i];
  if (turning || !x) return;
  tk = D.cards[x.id].kind === 'hiragana' ? 'hira' : 'kata';
  if (!x.tab && S.on === 'esercizi') {
    x.tab = 1;
    const p = D.stats[x.id] || {};
    put('stats/' + x.id, { ...p, tabella: (p.tabella || 0) + 1, tabellaLast: new Date().toISOString() });
  }
  kanaTab();
}
/** Every katakana, filled by the days in which it was read right. */
const kcell = c => {
  const n = kn(c);
  return `<button type="button" data-k="${c}" lang="ja" class="${n >= 3 ? 'full' : n ? 'half' : ''}" style="--p:${n >= 3 ? 100 : n * 30}%" aria-label="${c}, letto giusto in ${n} giorni su 3">${c}</button>`;
};
export const ktab = full =>
  `<div class="kt">${[...KB].map(kcell).join('')}</div>${full ? `<h3>Suoni con <span lang="ja">゛ ゜</span> e segni piccoli</h3><div class="kt">${[...KD].map(kcell).join('')}</div>` : ''}`;
/** Clicks inside the table. */
export function tableClick(d) {
  if (d.do === 'tabx') $('tab').close();
  else if (d.tk) {
    tk = d.tk;
    kanaTab();
    $('tab').scrollTop = 0;
    $('tab').querySelector(`[data-tk=${tk}]`).focus();
  } else return false;
  return true;
}
