/** Diario: lessons, topics, mistakes. */
import { D, conversation, put } from '../store.js';
import { compose } from '../content.js';
import { day, itDate } from '../engine/dates.js';
import { all, si } from '../engine/cards.js';
import { flower } from '../drawings.js';
import { L } from '../language.js';
import { go } from '../nav.js';
import { play } from '../sounds.js';
import { $, arr, esc, mem } from '../util.js';
import { teacherOf } from '../engine/teacher.js';
import { wake } from './portrait.js';
import { talk } from './talk.js';
/** Something to show. */
export const hasDiary = () => ['sessions', 'topics', 'diario'].some(c => Object.keys(D[c] || {}).some(id => id !== 'test'));
/** A part of the diary, only when there is something in it. */
const box = (title, body) => (body ? `<div class="sheet pan"><h2>${title}</h2>${body}</div>` : '');
export function diary(id) {
  if (D.sessions?.[id]?.messaggi) return again(id);
  const m = D.meta?.diario || {},
    t = all('topics').sort((a, b) => si(a) - si(b) || (a.n || 0) - (b.n || 0)),
    s = all('sessions').sort((a, b) => a.id.localeCompare(b.id)),
    slots = Math.max(10, Math.ceil((s.length + 1) / 10) * 10),
    show = Math.max(0, slots - 20);
  $('diario').innerHTML =
    `${m.goal ? `<p class="soft">${esc(m.goal)}</p>` : ''}<div><h2 style="margin-bottom:8px">Lezioni fatte</h2><div class="sheet stamps">${Array.from(
      { length: slots - show },
      (_, i) => {
        const x = s[i + show];
        return x ? `<div class="y">${flower(x.date, i)}</div>` : '<div></div>';
      },
    ).join('')}</div></div>
  ${box('Prossima volta', arr(m.next).length && `<ol>${arr(m.next).map(x => `<li>${esc(x)}</li>`).join('')}</ol>`)}
  <div class="sheet pan"><h2>Argomenti ed errori tipici</h2><div>${t.map(x => `<div class="row"><div class="hd"><h3>${esc(x.name)}</h3><span class="tag s${si(x)}">${esc(x.state)}</span></div><span>${esc(x.error)}</span><span class="soft small">Ultimo ripasso: ${itDate(x.last)}</span></div>`).join('') || '<p class="soft">Ancora niente.</p>'}</div></div>
  ${box('Sessioni', s.length && `<div>${[...s]
    .reverse()
    .map(x => `<div class="row">${x.messaggi ? `<div class="hd"><h3>${itDate(x.date)}</h3><button type="button" data-go="diario-${esc(x.id)}">Rileggi</button></div><b>${L.jaIn(x.title)}</b>` : `<h3>${itDate(x.date)}</h3>`}<span>${esc(x.done)}</span><span class="soft">${esc(x.result)}</span></div>`)
    .join('')}</div>`)}
  ${box('Livello iniziale', arr(m.levels).length && `<div>${arr(m.levels)
    .map(x => `<div class="row"><div class="hd"><h3>${esc(x.area)}</h3><b class="small">${esc(x.level)}</b></div>${x.note ? `<span>${esc(x.note)}</span>` : ''}</div>`)
    .join('')}</div>`)}`;
  stamped(s.at(-1), s.length - 1 - show);
}
/** The newest stamp sounds the first time it is seen, when its drawing lands. */
function stamped(s, place) {
  if (!s || s.date !== day() || mem.get('timbro') === s.id) return;
  mem.set('timbro', s.id);
  play('stamp', place * 0.1 + 0.15);
}
/** The lesson that is about to be deleted. */
let sure = '';
/** A past lesson, message by message. */
async function again(id) {
  const s = D.sessions[id], e = $('diario');
  const draw = body => {
    e.innerHTML = `<div class="chips"><button type="button" data-do="ro">${mem.get('ro') === '0' ? 'Mostra il romaji' : 'Nascondi il romaji'}</button></div><div><h1>${L.jaIn(s.title)}</h1><p class="soft">${itDate(s.date)}</p></div><div class="past ${mem.get('ro') === '0' ? 'noro' : ''}">${body}</div>
  ${sure === id ? `<div class="warn"><p>Cancellare questa lezione? Errori e parole restano.</p><div class="chips"><button type="button" data-do="dno">Annulla</button><button type="button" class="pri" data-drop="${esc(id)}">Cancella</button></div></div>` : `<button type="button" class="mini" data-ask="${esc(id)}">Cancella la lezione</button>`}`;
    wake(e);
  };
  if (!e.querySelector('.past')) draw('<p class="msg" role="status">Apro la lezione…</p>');
  const c = await conversation(id).catch(() => null);
  if (location.hash === '#diario-' + id) draw(c ? talk(arr(c.messaggi), 'd-' + id, teacherOf(c.insegnante)).join('') : '<p class="msg">La lezione non si apre. Riprova più tardi.</p>');
}
/** @returns {boolean} true when the click was for a past lesson */
export function diaryClick(d) {
  if (d.ask) { sure = d.ask; again(sure); }
  else if (d.do === 'dno') { const id = sure; sure = ''; again(id); }
  else if (d.drop) { sure = ''; put('conversazioni/' + d.drop); put('sessions/' + d.drop); compose(); go('diario'); }
  else return false;
  return true;
}
