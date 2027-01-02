/** Raccolta: search, filters, groups, and the sheet of one card. */
import { D } from '../store.js';
import { SG, SGP, all, known, long, open_, stage, stt } from '../engine/cards.js';
import { plant } from '../drawings.js';
import { L } from '../language.js';
import { back, cells, hint, made, sent, simB } from '../pieces.js';
import { $, arr, calm, esc, fit } from '../util.js';
export let kf = 'kanji',
  sf = '',
  curList = [];
export const item = c => {
  const g = stage(c),
    lk = !known(c) && !open_(c);
  return `<button type="button" class="it k-${esc(c.kind)} ${long(c)} ${g === 5 ? 'au' : ''} ${lk ? 'lock' : ''}" data-c="${esc(c.id)}">${g === 5 ? '<span class="hanko" lang="ja">覚</span>' : ''}<span lang="ja">${esc(c.jp)}</span><span class="ro small">${esc(c.ro)}</span><span>${esc(c.it)}</span><u style="--b:${g ? `var(--g${g})` : 'transparent'}"></u></button>`;
};
const opened = new Set();
/** Search and filter open from their buttons; closing one also clears it. */
function panel(k) {
  const e = $(k), open = e.hidden;
  e.hidden = !open;
  if (k === 'cerca') e.value = ''; else sf = '';
  coll();
  if (open && k === 'cerca') e.focus();
}
let groups = {};
export function coll() {
  if (!L.KIND[kf]) kf = 'kanji';
  for (const k of ['cerca', 'leg']) $('b' + k).setAttribute('aria-expanded', String(!$(k).hidden));
  const a = all('cards').sort((x, y) => (x.n || 0) - (y.n || 0)),
    q = $('cerca').value.trim().toLowerCase();
  $('cfil').innerHTML = Object.entries(L.KIND)
    .map(([k, t]) => `<button type="button" class="k-${k}" data-kf="${k}" aria-pressed="${kf === k && !q}">${t}${kf === k && !q ? ' ' + a.filter(c => c.kind === k).length : ''}</button>`)
    .join('');
  const inK = a.filter(c => q || c.kind === kf);
  $('leg').innerHTML = SGP.map(
    (n, i) => `<button type="button" data-sf="${i}" aria-pressed="${sf === String(i)}">${plant(i, 15)}${n} ${inK.filter(c => stage(c) === i).length}</button>`,
  ).join('');
  const l = inK.filter(c => (sf === '' || stage(c) === +sf) && (!q || JSON.stringify([c.jp, c.kana, c.ro, c.it, c.kun, c.on, c.words]).toLowerCase().includes(q)));
  const cls = L.isSign({ kind: kf }) && !q ? 'kj' : 'g';
  if (q || sf !== '') {
    groups = {};
    curList = l.map(c => c.id);
    $('grid').innerHTML =
      `<p class="soft">${l.length} ${l.length === 1 ? 'scheda' : 'schede'}</p><div class="${cls}">${l.slice(0, 150).map(item).join('')}</div>` +
      (l.length > 150 ? '<p class="soft">Sono mostrate le prime 150.</p>' : '') +
      (l.length ? '' : `<p class="soft">${sf === '5' ? 'Ancora nessuna.' : 'Nessun risultato.'}</p>`);
    return;
  }
  curList = l.map(c => c.id);
  const m = new Map();
  for (const c of l) {
    const t = c.tema || 'Altre';
    m.has(t) ? m.get(t).push(c) : m.set(t, [c]);
  }
  groups = {};
  for (const [t, cs] of m) for (let i = 0; i < cs.length; i += 24) groups[cs.length > 24 ? `${t}, ${i / 24 + 1}` : t] = cs.slice(i, i + 24);
  const ns = Object.keys(groups);
  if (!ns.some(n => opened.has(kf + n)) && ns.length && !opened.has('x' + kf)) {
    opened.add(kf + ns[0]);
    opened.add('x' + kf);
  }
  $('grid').innerHTML =
    (kf === 'katakana' ? `<div class="sheet wid">${L.progressTable(1)}</div>` : '') +
    ns
      .map(n => {
        const o = opened.has(kf + n),
          cs = groups[n];
        return `<div class="grp"><button type="button" data-gr="${esc(n)}" aria-expanded="${o}"><h3>${esc(n)}</h3><span class="soft">${cs.length} ${o ? '▴' : '▾'}</span><span class="strip">${cs.map(c => `<i ${stage(c) ? `style="--b:var(--g${stage(c)})"` : ''}></i>`).join('')}</span></button>${o ? `<div class="${cls}">${cs.map(item).join('')}</div>` : ''}</div>`;
      })
      .join('');
}
export function detail(id, dir = 0) {
  const c = D.cards[id] && { ...D.cards[id], id };
  if (!c) return;
  const s = stt(c),
    u = Math.min(3, arr(c.uses).length),
    i = curList.indexOf(id),
    k = L.TEXT[c.kind].o === 'o',
    e = $('det'),
    pv = i > 0 ? curList[i - 1] : '',
    nx = i >= 0 ? curList[i + 1] || '' : '',
    g = stage(c),
    lk = !known(c) && !open_(c),
    comp = c.kind === 'kanji' ? all('cards').filter(x => arr(x.needs).includes(id)) : [];
  e.className = 'k-' + c.kind;
  e.innerHTML = `<div class="dh"><button type="button" data-n="${esc(pv)}" ${pv ? '' : 'disabled style="visibility:hidden"'} aria-label="Precedente">←</button><span class="soft">${i >= 0 ? `${i + 1} di ${curList.length}` : ''}</span><button type="button" data-n="${esc(nx)}" ${nx ? '' : 'disabled style="visibility:hidden"'} aria-label="Successiva">→</button><button type="button" data-do="close" aria-label="Chiudi">✕</button></div>
  <div class="stack fresh">${cells(c.jp, 170, g === 5)}${back(c, 3)}${made(c)}${hint(c)}${sent(c)}${arr(c.sim).length ? simB(c) : ''}
  ${comp.length ? `<div class="box"><h3>Parole con questo kanji</h3><div class="sim">${comp.map(x => `<span style="${known(x) || open_(x) ? '' : 'opacity:.55'}"><span lang="ja" style="font-size:27px">${esc(x.jp)}</span><span class="small">${esc(x.it)}</span></span>`).join('')}</div></div>` : ''}
  <div class="box" style="text-align:center"><div class="grow">${plant(g, 44)}<b style="font-size:19px">${lk ? 'Da sbloccare' : SG[g][0].toUpperCase() + SG[g].slice(1)}</b></div><p class="soft small">${s ? `${s.ok || 0} giuste, ${s.ko || 0} sbagliate${s.tabella ? `, tabella aperta ${s.tabella === 1 ? '1 volta' : s.tabella + ' volte'}` : ''}` : known(c) ? 'Mai ripassat' + (k ? 'o.' : 'a.') : 'Da studiare.'}</p>${arr(c.uses).length ? `<div class="tre" style="margin-top:8px" role="img" aria-label="Usata bene in ${u} lezioni su 3">${[0, 1, 2].map(j => `<i class="${j < u ? 'y' : ''}" lang="ja">${j < u ? '覚' : ''}</i>`).join('')}</div><p class="soft small" style="margin-top:6px">Lezioni in cui ${k ? 'l’hai usato' : 'l’hai usata'} bene: ${u} su 3</p>` : ''}</div></div>`;
  if (!e.open) e.showModal();
  else if (!calm())
    e.querySelector('.stack').animate(
      [
        { transform: `translateX(${dir * 40}px)`, opacity: 0 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 200 },
    );
  e.scrollTop = 0;
  fit(e);
}
/** @returns {boolean} true when the click was for the collection or for a card */
export function collClick(d, b) {
  if (d.panel) panel(d.panel);
  else if (d.gr) {
    const k = kf + d.gr;
    opened.has(k) ? opened.delete(k) : opened.add(k);
    coll();
  } else if (d.kf) {
    kf = d.kf;
    $('cerca').value = '';
    sf = '';
    coll();
  } else if (d.sf) {
    sf = sf === d.sf ? '' : d.sf;
    coll();
  } else if (d.n !== undefined) {
    if (d.n) detail(d.n, b.getAttribute('aria-label') === 'Precedente' ? -1 : 1);
  } else if (d.c) {
    if (!b.closest('#grid') && !b.closest('#det')) {
      const l = [...b.parentElement.querySelectorAll('[data-c]')].map(x => x.dataset.c);
      curList = l.length > 1 ? l : [];
    } else if (b.closest('#det') && !curList.includes(d.c)) curList = [];
    detail(d.c);
  } else if (d.do === 'close') $('det').close();
  else return false;
  return true;
}
