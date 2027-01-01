/** Dati salvati. */
import { D, backup, conversations } from '../store.js';
import { version } from '../installed.js';
import { itDate, localDay } from '../engine/dates.js';
import { $, esc, mem, toast } from '../util.js';
import { S } from './quiz.js';
/** What is in the database, with its name. */
const COLS = [['stats', 'Risposte alle schede'], ['kana', 'Caratteri katakana letti'], ['schede', 'Stato delle schede'], ['personali', 'Schede personali'], ['unita', 'Unità'], ['topics', 'Argomenti ed errori'], ['sessions', 'Lezioni'], ['lezione', 'Lezione aperta'], ['conversazioni', 'Conversazioni'], ['diario', 'Appunti del diario'], ['app', 'Impostazioni']];
/** The conversations are not kept in memory: read them when the screen opens. */
let talks = {};
export const openData = () => { data(); conversations(D.sessions).then(t => { talks = t; data(); }).catch(() => {}); };
export function data() {
  const q = $('dcerca').value.trim().toLowerCase(),
    open = new Set([...$('dump').querySelectorAll('details[open]')].map(e => e.dataset.k));
  $('dump').innerHTML =
    COLS.map(([c, n]) => {
      const l = Object.entries((c === 'conversazioni' ? talks : D[c]) || {})
        .filter(([id, d]) => !q || (id + JSON.stringify(d)).toLowerCase().includes(q))
        .sort((a, b) => a[0].localeCompare(b[0]));
      return `<details data-k="${c}" ${open.has(c) || (q && l.length) ? 'open' : ''}><summary><b>${n}</b> <span class="soft">${l.length} in “${c}”</span></summary>${l.map(([id, d]) => `<details data-k="${c}/${esc(id)}" ${open.has(c + '/' + id) ? 'open' : ''}><summary>${esc(id)} <span class="soft">${esc(d.jp || d.name || d.title || d.titolo || D.cards?.[id]?.jp || '')} ${d.updated || d.last ? '· ' + itDate(localDay(d.updated || d.last)) : ''}</span></summary><pre>${esc(JSON.stringify(d, null, 2))}</pre></details>`).join('')}</details>`;
    }).join('') +
    `<details data-k="local" ${open.has('local') ? 'open' : ''}><summary><b>Su questo dispositivo</b> <span class="soft">preferenze, non nel database</span></summary><pre>${esc(JSON.stringify({ tema: mem.get('mode') || 'come il telefono', carattere: mem.get('font') || 'pen', romaji: mem.get('ro') || '1', direzione: S.dir, modo: S.m }, null, 2))}</pre></details>`;
}
export const copyData = () => backup(version).then(b => navigator.clipboard.writeText(JSON.stringify(b, null, 2))).then(() => toast('Copiato.'), () => toast('Copia non riuscita.'));
