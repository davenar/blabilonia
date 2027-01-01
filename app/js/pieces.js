/** Pieces of a card used by several screens. All texts are escaped. */
import { D } from './store.js';
import { all } from './engine/cards.js';
import { L } from './language.js';
import { arr, esc } from './util.js';
import { ear } from './voice.js';
/** The button that reads a sentence or a reading. */
export const hear = s => ear(L.voicedText(s), L.id);
export const cells = (t, max, g) => {
  const a = [...String(t || '')].filter(c => c.trim());
  return `<div class="cells ${g ? 'gold' : ''}" lang="ja" role="img" aria-label="${esc(t)}" style="--n:${a.length};--max:${a.length === 1 ? max : Math.min(max, 84)}px">${a.map((c, i) => `<span style="--i:${i}"><em>${esc(c)}</em></span>`).join('')}</div>`;
};
export const rd = c =>
  `<div class="rd">${c.kun ? `<div><span class="soft small">Kun</span><span lang="ja">${esc(c.kun)}</span><span class="ro">${esc(c.kunro)}</span>${hear(c.kun)}</div>` : ''}${c.on ? `<div><span class="soft small">On</span><span lang="ja">${esc(c.on)}</span><span class="ro">${esc(c.onro)}</span>${hear(c.on)}</div>` : ''}</div>`;
export const wds = (c, n) =>
  arr(c.words)
    .slice(0, n)
    .map(
      w =>
        `<div class="wd"><span lang="ja">${esc(w.jp)}</span><span>${esc(w.it)}<br><small>${w.kana && w.kana !== w.jp ? `<span lang="ja">${esc(w.kana)}</span> ` : ''}<span class="ro">${esc(w.ro)}</span></small></span></div>`,
    )
    .join('');
export const back = (c, n = 1) => {
  const k = L.spoken(c);
  return `<div class="back"><div class="mean">${esc(c.it)}</div>${c.kind === 'kanji' ? rd(c) : `<div class="heard">${k !== c.jp ? `<div class="read" lang="ja">${esc(k)}</div>` : ''}<span class="ro" style="font-size:20px">${esc(c.ro)}</span>${ear(L.voiced(c), L.id)}</div>`}${wds(c, n)}${c.note ? `<p class="soft small nt">${esc(c.note)}</p>` : ''}</div>`;
};
export const made = c =>
  arr(c.needs).length
    ? `<div class="made nt">${c.needs
        .map(id => D.cards[id])
        .filter(Boolean)
        .map(
          k =>
            `<button type="button" data-c="${esc(all('cards').find(x => x.jp === k.jp && x.kind === 'kanji')?.id)}"><span lang="ja">${esc(k.jp)}</span><small class="soft">${esc(k.it.split(',')[0])}</small></button>`,
        )
        .join('<b>+</b>')}</div>`
    : '';
export const sent = c =>
  c.ex
    ? `<div class="box heard"><h3>Esempio</h3>${hear(c.ex.jp)}<div class="ex" style="border:0;padding:0"><div class="fit" lang="ja">${L.jp(c.ex.jp)}</div><span class="ro">${esc(c.ex.ro)}</span><span>${esc(c.ex.it)}</span></div></div>`
    : '';
export const hint = c => (c.hint ? `<div class="box"><h3>Trucco</h3><p>${esc(c.hint)}</p></div>` : '');
export const rowc = c => `<div class="wd"><span lang="ja">${esc(c.jp)}</span><span>${esc(c.it)}<br><small class="ro">${esc(c.ro)}</small></span></div>`;
export const simB = c =>
  `<div class="box"><h3>Simili</h3><div class="sim">${c.sim.map(x => `<span><span lang="ja">${esc(x.jp)}</span><span><span class="ro">${esc(x.ro)}</span><br>${esc(x.it)}</span></span>`).join('')}</div></div>`;
export const exs = a =>
  arr(a)
    .map(e => `<div class="ex"><div class="fit" lang="ja">${L.jp(e.jp)}</div><span class="ro">${esc(e.ro)}</span><span>${esc(e.it)}</span></div>`)
    .join('');
export const ext = (u, t) => (/^https:\/\/[^\s"<>]+$/.test(u || '') ? `<a class="link" href="${esc(u)}" target="_blank" rel="noopener">${esc(t)} ↗</a>` : '');
export const art = (o, w, h) =>
  typeof o.svg === 'string' && /^<svg[\s>]/.test(o.svg) && o.svg.length < 6e4
    ? `<img class="art" width="${w}" height="${h}" alt="${esc(o.alt)}" src="data:image/svg+xml,${encodeURIComponent(o.svg)}">`
    : '';
export const lks = l => {
  const x = l.filter(Boolean).join('');
  return x ? `<div class="lks">${x}</div>` : '';
};
