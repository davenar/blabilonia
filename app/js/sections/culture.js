/** Season, sayings, sounds, objects, customs, music: in the Home and in their page. */
/* ---- ricette, stagione, cultura ----
   recipes: dal (AAAA-MM-GG) decide quando una ricetta va in evidenza; quelle prima restano nel ricettario.
   culture: giorno decide quando un pezzo va in Home, uno per tipo. */
import { D } from '../store.js';
import { day, dt, itDate } from '../engine/dates.js';
import { all } from '../engine/cards.js';
import { disco } from '../drawings.js';
import { L } from '../language.js';
import { art, ext, lks } from '../pieces.js';
import { $, arr, esc, fit } from '../util.js';
import { recs } from './recipes.js';
const TIPO = {
  detto: ['Modo di dire', 'Modi di dire'],
  suono: ['Parola-suono', 'Parole-suono'],
  oggetto: ['Oggetto', 'Oggetti'],
  usanza: ['Usanza', 'Usanze'],
  musica: ['Musica', 'Musica'],
};
const culs = () =>
  all('culture')
    .filter(c => TIPO[c.tipo] && c.giorno)
    .sort((a, b) => a.giorno.localeCompare(b.giorno));
/* per ogni tipo l’ultimo uscito; finiti i pezzi, si ricomincia dal primo e cambia ogni 5 giorni */
const nowOf = k => {
  const a = culs().filter(c => c.tipo === k),
    t = day(),
    l = a.filter(c => c.giorno <= t);
  if (!l.length) return null;
  const n = l.length < a.length ? 0 : Math.floor((Date.parse(t) - Date.parse(a.at(-1).giorno)) / 432e6);
  return n ? a[(n - 1) % a.length] : l.at(-1);
};
const kous = () => arr(D.culture?.stagioni?.lista),
  kouI = () => {
    const l = kous(),
      m = day().slice(5);
    let i = l.length - 1;
    l.forEach((k, j) => {
      if (k.d <= m) i = j;
    });
    return i;
  };
const dm = d => dt('2027-' + d, { day: 'numeric', month: 'short' }),
  kouTo = i => {
    const l = kous(),
      n = l[(i + 1) % l.length].d.split('-'),
      d = new Date(2027, n[0] - 1, +n[1] - 1);
    return d.toLocaleDateString('it-IT', { day: 'numeric', month: 'long' });
  };
const SC = m => (m < 3 || m > 11 ? '--aiF' : m < 6 ? '--muF' : m < 9 ? '--maF' : '--shuF');
const hl = (t, h, l) => `<div class="hl"><h2>${t}</h2>${h ? `<a class="link" href="#${h}">${l}</a>` : ''}</div>`;
const piece = (c, h) => {
  const a = c.artista,
    nm = `<div><div class="big1" lang="ja">${L.jp(c.jp)}</div>${c.kana && c.kana !== c.jp ? `<div class="kn" lang="ja">${esc(c.kana)}</div>` : ''}${c.ro ? `<span class="ro">${esc(c.ro)}</span><br>` : ''}<b>${esc(c.it)}</b></div>`;
  return `${hl(TIPO[c.tipo][0], h, 'Precedenti')}${art(c, 360, 160)}${c.tipo === 'musica' ? `<div class="lp">${disco(c.col)}<div>${a ? `<b style="font-size:20px">${esc(a.it)}</b><br><span lang="ja">${esc(a.jp)}</span> <span class="ro">${esc(a.ro)}</span><br>` : ''}<span class="soft small">${esc(c.stato)}</span></div></div>` : ''}${nm}<p>${L.jaIn(c.testo)}</p>${c.ex ? `<div class="ex"><div class="fit" lang="ja">${L.jp(c.ex.jp)}</div><span class="ro">${esc(c.ex.ro)}</span><span>${esc(c.ex.it)}</span></div>` : ''}`;
};
export function culHome() {
  const R = recs(),
    q = R[0],
    l = kous(),
    i = kouI(),
    k = l[i];
  return `${q ? `<div class="sheet wid w"><a class="ricc" href="#ricette-${esc(q.id)}">${art(q, 360, 200)}<span><h2>Ricetta</h2><span class="big1" lang="ja" style="display:block">${esc(q.jp)}</span><span class="ro">${esc(q.ro)}</span><br><b>${esc(q.it)}</b><br><span class="soft small">${esc(q.tempo)}, per ${esc(q.porzioni)}</span></span></a>${lks([ext(q.foto?.url, 'Foto'), '<a class="link" href="#ricette">Ricettario</a>'])}</div>` : ''}
  <div class="w mas">${k ? `<div class="sheet wid" data-i="0">${hl('Stagione', 'cultura-stagioni', 'Tutto l’anno')}<div class="kou"><span class="col" lang="ja" style="--sc:var(${SC(+k.d.slice(0, 2))})">${esc(k.jp)}</span><div><b style="font-size:20px;line-height:1.3">${esc(k.it)}</b><br><span class="ro">${esc(k.ro)}</span><br><span class="soft small">Fino al ${kouTo(i)}</span></div></div></div>` : ''}${[
    'detto',
    'suono',
    'musica',
    'oggetto',
    'usanza',
  ]
    .map(nowOf)
    .filter(Boolean)
    .map((c, j) => `<div class="sheet wid" data-i="${j + 1}">${piece(c, 'cultura-' + c.tipo)}${lks([ext(c.link?.url, c.link?.t || 'Apri')])}</div>`)
    .join('')}</div>`;
}
/* due colonne alte uguali: prova tutte le divisioni e tiene la migliore */
export function level() {
  const m = $('home').querySelector('.mas');
  if (!m) return;
  const c = [...m.querySelectorAll('.sheet')].sort((a, b) => a.dataset.i - b.dataset.i);
  if (innerWidth < 640 || c.length < 2) return m.replaceChildren(...c);
  const col = l => {
    const d = document.createElement('div');
    d.className = 'cl';
    d.append(...l);
    return d;
  };
  m.replaceChildren(col(c));
  const h = c.map(e => e.offsetHeight + 12),
    t = h.reduce((a, b) => a + b, 0);
  let best = 1,
    df = 1e9;
  for (let k = 1; k < 1 << c.length; k += 2) {
    const x = Math.abs(t - 2 * h.reduce((a, v, i) => a + ((k >> i) & 1 ? v : 0), 0));
    if (x < df) {
      df = x;
      best = k;
    }
  }
  m.replaceChildren(col(c.filter((_, i) => (best >> i) & 1)), col(c.filter((_, i) => !((best >> i) & 1))));
}
document.fonts?.ready.then(() => level());
export let cN = 12,
  cT = '';
export function culture(t) {
  const el = $('cultura'),
    P = culs()
      .filter(c => c.giorno <= day())
      .reverse(),
    a = TIPO[t] ? t : t === 'stagioni' ? t : '',
    l = a ? P.filter(c => c.tipo === a) : P,
    ch = (v, n) => `<button type="button" data-go="${v ? 'cultura-' + v : 'cultura'}" aria-pressed="${a === v}">${n}</button>`;
  if (cT !== a) {
    cT = a;
    cN = 12;
  }
  el.innerHTML = `<div><a class="link" style="margin-left:-8px" href="#home">← Home</a><h1>Cultura</h1></div><div class="chips" role="group" aria-label="Filtra">${ch('', 'Tutto')}${Object.keys(
    TIPO,
  )
    .filter(k => k === a || P.some(c => c.tipo === k))
    .map(k => ch(k, TIPO[k][1]))
    .join('')}${kous().length ? ch('stagioni', 'Stagioni') : ''}</div>
  ${
    a === 'stagioni'
      ? `<div class="sheet pan"><div class="yr">${kous()
          .map(
            (k, i) =>
              `<div class="${i === kouI() ? 'now' : ''}"><span class="soft small">${dm(k.d)}</span><span lang="ja">${esc(k.jp)}</span><span>${esc(k.it)}<br><span class="ro small">${esc(k.ro)}</span></span></div>`,
          )
          .join('')}</div>${lks([ext(D.culture?.stagioni?.fonte?.url, 'Fonte: ' + D.culture?.stagioni?.fonte?.t)])}</div>`
      : l.length
        ? l
            .slice(0, cN)
            .map(
              c =>
                `<div class="sheet pan" style="max-width:560px"><span class="soft small">${itDate(c.giorno)}</span>${piece(c)}${lks([ext(c.link?.url, c.link?.t || 'Apri')])}</div>`,
            )
            .join('') + (l.length > cN ? '<button type="button" data-do="cmore">Mostra altri</button>' : '')
        : '<p class="msg">Ancora vuoto.</p>'
  }`;
  fit(el);
}
export const moreCulture = () => {
  cN += 12;
  culture(cT);
};
