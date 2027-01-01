/** What the user has saved. D mirrors the database; put() writes one document. */
import { save, watch } from './claude.js';
import { toast } from './util.js';
import { BACKUP_TYPE } from './engine/formats.js';

/** @typedef {{formato: number, nome: string, lingua: string, livelli: Record<string, string>, versione?: {n: string, dal: string, letta?: string}}} Settings */

/** Collections saved for each language, under lingue/<id>/. */
export const USER = ['stats', 'kana', 'schede', 'personali', 'unita', 'sessions', 'topics', 'diario'];

/** @type {Record<string, Record<string, any>>} */
export const D = {};
/** Collections the store has confirmed. @type {Record<string, boolean>} */
export const live = {};
/** @type {{s: Settings|null}} */
export const app = { s: null };
let lang = '';

const dir = c => c === 'app' ? 'app' : `lingue/${lang}/${c}`;
const chain = {};
/** Write one document (path is collection/id), or delete it when data is missing. */
export function put(p, data) {
  const [c, id] = p.split('/'), full = `${dir(c)}/${id}`;
  D[c] = D[c] || {};
  if (data) D[c][id] = data; else delete D[c][id];
  return chain[full] = (chain[full] || Promise.resolve()).then(() => save(full, data || null))
    .then(() => true, () => { toast('Risposta non salvata: controlla la connessione.'); return false; });
}

/** @param {Partial<Settings>} change */
export function setSettings(change) {
  app.s = /** @type {Settings} */ ({ ...app.s, ...change });
  return put('app/impostazioni', app.s);
}

let stops = [];
/** Follow every collection of one language. */
export function follow(id, next, fail) {
  stops.forEach(f => f());
  lang = id;
  for (const c of USER) { D[c] = {}; live[c] = false; }
  stops = USER.map(c => watch(dir(c), (docs, confirmed) => {
    const first = !live[c];
    D[c] = docs;
    if (confirmed) live[c] = true;
    next(c, first);
  }, fail));
}
export const ready = () => USER.every(c => live[c]);

/** Everything the user has saved, in the current format. */
export const backup = version => ({
  tipo: BACKUP_TYPE, app: version.app, formato: version.dati, esportato: new Date().toISOString(),
  impostazioni: app.s, lingue: { [lang]: Object.fromEntries(USER.map(c => [c, D[c] || {}])) },
});
