/** The recipe book. */
import { day } from '../engine/dates.js';
import { all } from '../engine/cards.js';
import { L } from '../language.js';
import { art, ext, lks, wds } from '../pieces.js';
import { $, arr, esc } from '../util.js';
export const recs = () =>
  all('recipes')
    .filter(r => (r.dal || '') <= day())
    .sort((a, b) => (b.dal || '').localeCompare(a.dal || ''));
export function recipes(id) {
  const R = recs(),
    q = id && R.find(x => x.id === id),
    el = $('ricette');
  if (!q) {
    el.innerHTML = `<div><a class="link" style="margin-left:-8px" href="#home">← Home</a><h1>Ricettario</h1></div>${R.length ? `<div class="tls">${R.map(x => `<a class="sheet" href="#ricette-${esc(x.id)}">${art(x, 360, 200)}<span lang="ja" style="font-size:23px;line-height:1.3">${esc(x.jp)}</span><span><b>${esc(x.it)}</b><br><span class="soft small">${esc(x.tempo)}</span></span></a>`).join('')}</div>` : '<p class="msg">Ancora vuoto.</p>'}`;
    return;
  }
  el.innerHTML = `<div><a class="link" style="margin-left:-8px" href="#ricette">← Ricettario</a><h1 lang="ja">${esc(q.jp)}</h1>${q.kana !== q.jp ? `<div class="kn" lang="ja">${esc(q.kana)}</div>` : ''}<span class="ro">${esc(q.ro)}</span><br><b style="font-size:20px">${esc(q.it)}</b></div>
  <div style="max-width:520px">${art(q, 360, 200)}</div><p>${L.jaIn(q.intro)}</p>${q.nota ? `<div class="warn"><p>${L.jaIn(q.nota)}</p></div>` : ''}
  <div class="sheet pan"><h2>Ingredienti</h2><p class="soft small">Per ${esc(q.porzioni)}, ${esc(q.tempo)}</p><div class="ingr">${arr(q.ing)
    .map(
      x =>
        `<div><span>${esc(x.it)}</span><b>${esc(x.q)}</b>${x.jp ? `<small><span lang="ja">${esc(x.jp)}</span> <span class="ro">${esc(x.ro)}</span></small>` : ''}</div>`,
    )
    .join('')}</div>${arr(q.sost).length ? `<h3>Se non li trovi</h3>${q.sost.map(t => `<p>${L.jaIn(t)}</p>`).join('')}` : ''}</div>
  <div class="sheet pan"><h2>Preparazione</h2><ol class="passi">${arr(q.passi)
    .map(t => `<li>${L.jaIn(t)}</li>`)
    .join('')}</ol></div>
  ${arr(q.parole).length ? `<div class="sheet pan"><h2>Parole</h2><div>${wds({ words: q.parole }, 9)}</div></div>` : ''}${lks([ext(q.foto?.url, 'Foto'), q.fonte ? ext(q.fonte.url, 'Dosi da ' + q.fonte.t) : ''])}`;
}
