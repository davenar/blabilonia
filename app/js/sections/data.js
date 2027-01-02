/** Dati salvati. */
import { D, backup, conversations } from '../store.js';
import { version } from '../installed.js';
import { itDate, localDay } from '../engine/dates.js';
import { mode, print } from '../look.js';
import { $, esc, mem, toast } from '../util.js';
import { S } from './quiz.js';
/** What is in the database, with the name for who reads. */
const COLS = [['stats', 'Risposte alle schede'], ['kana', 'Caratteri katakana letti'], ['schede', 'Stato delle schede'], ['personali', 'Schede personali'], ['unita', 'Unità'], ['topics', 'Argomenti ed errori'], ['sessions', 'Lezioni'], ['lezione', 'Lezione aperta'], ['conversazioni', 'Conversazioni'], ['diario', 'Appunti del diario'], ['app', 'Impostazioni']];
/** The conversations are not kept in memory: read them when the screen opens. */
let talks = {};
export const openData = () => { data(); conversations(D.sessions).then(t => { talks = t; data(); }).catch(() => {}); };
/** The names of the fields, for who reads; the file to download keeps those of the database. A field without a name shows its own. */
const NAMES = {
  ok: 'Giuste', ko: 'Sbagliate', box: 'Gradino', due: 'Prossimo ripasso', last: 'Ultima volta', imp: 'Studiata il', log: 'Ultime risposte', t: 'Quando', chiesto: 'Chiesto', modo: 'Modo', risposta: 'Risposta', tabella: 'Volte con la tabella', tabellaLast: 'Ultima volta con la tabella', oro: 'Oro', il: 'Il',
  c: 'Caratteri', n: 'Numero', d: 'Giorno', w: 'Errori', state: 'Stato', uses: 'Usata bene il', date: 'Data', updated: 'Cambiata il', jp: 'Scrittura', kana: 'Kana', ro: 'Romaji', it: 'Significato', kind: 'Tipo', ex: 'Esempio', note: 'Nota', hint: 'Aiuto', needs: 'Richiede', tema: 'Argomento', unit: 'Unità', alt: 'Accettate anche',
  name: 'Nome', error: 'Errore', done: 'Fatto', result: 'Risultato', next: 'Prossima volta', title: 'Titolo', titolo: 'Titolo', insegnante: 'Insegnante', insegnanti: 'Insegnanti', messaggi: 'Messaggi', usate: 'Parole usate', errori: 'Errori', errore: 'Errore', frase: 'Frase', romaji: 'Romaji', da: 'Da', testo: 'Testo', dal: 'Dal', fatto: 'Fatto', prossima: 'Prossima volta', continua: 'Continuata dopo', id: 'Codice',
  goal: 'Obiettivo', levels: 'Livelli', level: 'Livello', area: 'Area', lista: 'Elenco', nome: 'Nome', genere: 'Genere', lingua: 'Lingua', livelli: 'Livelli', formato: 'Formato dei dati', versione: 'Versione', modello: 'Modello', ragionamento: 'Ragionamento', tu: 'Tu', ins: 'Insegnante', livello: 'Livello', sa: 'Sa fare', nota: 'Nota per l’insegnante',
};
const named = k => (Object.hasOwn(NAMES, k) ? NAMES[k] : k);
/** A value in words, as safe HTML. */
function words(x) {
  if (x === null || x === undefined || x === '') return '–';
  if (typeof x === 'boolean') return x ? 'Sì' : 'No';
  if (Array.isArray(x)) return x.length ? x.some(y => y && typeof y === 'object') ? `<ol>${x.map(y => `<li>${words(y)}</li>`).join('')}</ol>` : x.map(words).join(', ') : '–';
  if (typeof x === 'object') return `<dl>${Object.entries(x).map(([k, v]) => `<div><dt>${k === 'ok' && typeof v === 'boolean' ? 'Giusta' : esc(named(k))}</dt><dd>${k === 'da' ? esc(named(v)) : words(v)}</dd></div>`).join('')}</dl>`;
  return /^\d{4}-\d\d-\d\d(T|$)/.test(x) ? itDate(localDay(x)) : esc(x);
}
/** What an entry is called: its own title, or that of the card or unit with the same id. */
function called(c, id, d) {
  const card = D.cards?.[id];
  if (card) return [card.jp, card.it].filter(Boolean).join(', ');
  return d.jp || d.name || d.title || d.titolo || (c === 'unita' && D.units?.[id]?.title) || (c === 'sessions' || c === 'conversazioni') && itDate(d.date || id.slice(2, 12)) || ({ aperta: 'Lezione aperta', gusti: 'Gusti', test: 'Test iniziale' })[id] || id[0].toUpperCase() + id.slice(1);
}
export function data() {
  const q = $('dcerca').value.trim().toLowerCase(),
    open = new Set([...$('dump').querySelectorAll('details[open]')].map(e => e.dataset.k));
  const part = (k, head, body, on = false) => `<details data-k="${esc(k)}" ${open.has(k) || on ? 'open' : ''}><summary>${head}</summary>${body}</details>`;
  $('dump').innerHTML =
    COLS.map(([c, n]) => {
      const l = Object.entries((c === 'conversazioni' ? talks : D[c]) || {})
        .map(([id, d]) => ({ id, d, t: String(called(c, id, d)) }))
        .filter(x => !q || (x.id + x.t + JSON.stringify(x.d)).toLowerCase().includes(q))
        .sort((a, b) => a.id.localeCompare(b.id));
      return part(c, `<b>${n}</b> <span class="soft">${l.length}</span>`, l.map(({ id, d, t }) => part(`${c}/${id}`, `${esc(t)} <span class="soft">${d.updated || d.last ? itDate(localDay(d.updated || d.last)) : ''}</span>`, words(d))).join(''), !!q && l.length > 0);
    }).join('') +
    part('local', '<b>Su questo dispositivo</b>', `<dl>${[['Tema', { light: 'Chiaro', dark: 'Scuro', auto: 'Auto' }[mode()]], ['Scrittura giapponese', print() ? 'Da stampa' : 'A penna'], ['Romaji', mem.get('ro') === '0' ? 'Nascosto' : 'Visibile'], ['Esercizi, direzione', S.dir === 'it' ? 'Dall’italiano' : 'Verso l’italiano'], ['Esercizi, risposta', S.m === 'gira' ? 'Gira' : 'Scrivi']].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`);
}
export const copyData = () => backup(version).then(b => navigator.clipboard.writeText(JSON.stringify(b, null, 2))).then(() => toast('Copiato.'), () => toast('Copia non riuscita.'));
