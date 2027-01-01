/** Diario: lessons, topics, mistakes. */
import { D } from '../store.js';
import { itDate } from '../engine/dates.js';
import { all, si } from '../engine/cards.js';
import { flower } from '../drawings.js';
import { $, arr, esc } from '../util.js';
/** Something to show: until the Lezione section exists, only what was imported. */
export const hasDiary = () => ['sessions', 'topics', 'diario'].some(c => Object.keys(D[c] || {}).length > 0);
export function diary() {
  const m = D.meta?.diario || {},
    t = all('topics').sort((a, b) => si(a) - si(b) || (a.n || 0) - (b.n || 0)),
    s = all('sessions').sort((a, b) => a.id.localeCompare(b.id)),
    slots = Math.max(10, Math.ceil((s.length + 1) / 10) * 10),
    show = Math.max(0, slots - 20);
  $('diario').innerHTML =
    `<div><h1>Diario</h1><p class="soft">${esc(m.goal)}</p></div><div><h2 style="margin-bottom:8px">Lezioni fatte</h2><div class="sheet stamps">${Array.from(
      { length: slots - show },
      (_, i) => {
        const x = s[i + show];
        return x ? `<div class="y">${flower(x.date, i)}</div>` : '<div></div>';
      },
    ).join('')}</div></div>
  <div class="sheet pan"><h2>Prossima volta</h2><ol>${arr(m.next)
    .map(x => `<li>${esc(x)}</li>`)
    .join('')}</ol></div>
  <div class="sheet pan"><h2>Argomenti ed errori tipici</h2><div>${t.map(x => `<div class="row"><div class="hd"><h3>${esc(x.name)}</h3><span class="tag s${si(x)}">${esc(x.state)}</span></div><span>${esc(x.error)}</span><span class="soft small">Ultimo ripasso: ${itDate(x.last)}</span></div>`).join('') || '<p class="soft">Ancora niente.</p>'}</div></div>
  <div class="sheet pan"><h2>Sessioni</h2><div>${[...s]
    .reverse()
    .map(x => `<div class="row"><h3>${itDate(x.date)}</h3><span>${esc(x.done)}</span><span class="soft">${esc(x.result)}</span></div>`)
    .join('')}</div></div>
  <div class="sheet pan"><h2>Livello iniziale</h2><div>${arr(m.levels)
    .map(x => `<div class="row"><div class="hd"><h3>${esc(x.area)}</h3><b class="small">${esc(x.level)}</b></div>${x.note ? `<span>${esc(x.note)}</span>` : ''}</div>`)
    .join('')}</div></div>`;
}
