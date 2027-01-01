/** Reading a file with saved data: a backup of Blabilonia or the old notebook's "Scarica tutto". No page, no Claude. */
import { BACKUP_TYPE, convert } from './formats.js';

/** What the old notebook keeps about its cards and units, beside the contents. */
const OWN = { cards: ['state', 'uses'], units: ['state', 'date'] };
const isMap = o => !!o && typeof o === 'object' && !Array.isArray(o);
const pick = (o, keys) => Object.fromEntries(keys.filter(k => o[k] !== undefined).map(k => [k, o[k]]));

/**
 * @param {any} n the notebook's export
 * @param {{cards: Set<string>, units: Set<string>}} known ids in our files, retired ones included
 * @returns {Record<string, Record<string, any>>} the collections of one language
 */
export function fromNotebook(n, known) {
  const out = { stats: n.stats || {}, kana: n.kana || {}, schede: {}, personali: {}, unita: {}, sessions: n.sessions || {}, topics: n.topics || {}, diario: n.meta?.diario ? { diario: n.meta.diario } : {} };
  for (const [id, c] of Object.entries(n.cards)) {
    if (!known.cards.has(id)) { out.personali[id] = c; continue; }
    const own = pick(c, OWN.cards);
    if (Object.keys(own).length) out.schede[id] = own;
  }
  // A unit that is not in our files is kept whole, so nothing is lost.
  for (const [id, u] of Object.entries(n.units || {})) out.unita[id] = known.units.has(id) ? pick(u, OWN.units) : u;
  return out;
}

const WRONG = 'Questo file non contiene dati di Blabilonia.', BROKEN = 'Il file è rovinato o incompleto.';
/**
 * @param {string} text
 * @param {{formato: number, collections: string[], known: {cards: Set<string>, units: Set<string>}}} here
 * @returns {{backup?: import('./formats.js').Backup, error?: string}}
 */
export function readBackup(text, { formato, collections, known }) {
  let d;
  try { d = JSON.parse(text); } catch { return { error: text.includes(BACKUP_TYPE) ? BROKEN : WRONG }; }
  if (!isMap(d)) return { error: WRONG };
  let b = d;
  if (d.tipo === undefined && isMap(d.cards) && isMap(d.stats)) b = { tipo: BACKUP_TYPE, app: '', formato: 1, esportato: d.esportato, impostazioni: null, lingue: { ja: fromNotebook(d, known) } };
  else if (d.tipo !== BACKUP_TYPE) return { error: WRONG };
  try { b = convert(b, formato); } catch (e) { return { error: /** @type {Error} */ (e).message === 'newer' ? 'Il file viene da una versione più recente dell’app. Aggiorna l’app, poi importalo.' : BROKEN }; }
  if (!isMap(b.lingue) || !Object.keys(b.lingue).length) return { error: BROKEN };
  const lingue = {};
  for (const [id, docs] of Object.entries(b.lingue)) {
    if (!/^[a-z]{2}$/.test(id) || !isMap(docs)) return { error: BROKEN };
    lingue[id] = {};
    for (const c of collections) {
      const l = docs[c] ?? {};
      if (!isMap(l) || Object.entries(l).some(([k, v]) => !/^[\w\-.~:@+]+$/.test(k) || !isMap(v))) return { error: BROKEN };
      lingue[id][c] = l;
    }
  }
  return { backup: { ...b, lingue } };
}

/** The writes that turn the documents `now` into `next`: first everything to save, then what is no longer there. */
export function changes(now, next) {
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  return [...Object.entries(next).filter(([p, d]) => !same(now[p], d)), ...Object.keys(now).filter(p => !(p in next)).map(p => [p, null])];
}
