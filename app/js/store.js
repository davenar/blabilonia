/** What the user has saved. D mirrors the database; put() writes one document. */
import { readDoc, readOnce, save, watch } from './claude.js';
import { toast } from './util.js';
import { BACKUP_TYPE, convert } from './engine/formats.js';
import { changes } from './engine/imports.js';

/** @typedef {{formato: number, nome: string, lingua: string, livelli: Record<string, string>, genere?: 'uomo'|'donna'|'no', ragionamento?: ''|'veloce'|'preciso', modello?: ''|'opus', insegnanti?: Record<string, string>, versione?: {n: string, dal: string, letta?: string}}} Settings */

/** Collections saved for each language, under lingue/<id>/. */
export const USER = ['stats', 'kana', 'schede', 'personali', 'unita', 'sessions', 'topics', 'diario', 'lezione'];
/** Everything a backup holds. The conversations of past lessons grow for years, so they are read one at a time, when needed. */
export const SAVED = [...USER, 'conversazioni'];

/** @type {Record<string, Record<string, any>>} */
export const D = {};
/** Collections the store has confirmed. @type {Record<string, boolean>} */
export const live = {};
/** `trial`: the settings are not saved yet, the first start is at the starting test. @type {{s: Settings|null, trial: boolean}} */
export const app = { s: null, trial: false };
let lang = '';

const dir = c => c === 'app' ? 'app' : `lingue/${lang}/${c}`;
const chain = {};
/** Writes on their way, by path: until they land, what is here is newer than what arrives. */
const flying = {};
/** Write one document (path is collection/id), or delete it when data is missing. */
export function put(p, data) {
  const [c, id] = p.split('/'), full = `${dir(c)}/${id}`;
  D[c] = D[c] || {};
  if (data) D[c][id] = data; else delete D[c][id];
  flying[full] = (flying[full] || 0) + 1;
  return chain[full] = (chain[full] || Promise.resolve()).then(() => save(full, data || null))
    .then(() => true, () => { toast('Risposta non salvata: controlla la connessione.'); return false; })
    .finally(() => { if (!--flying[full]) delete flying[full]; });
}

/** @param {Partial<Settings>} change */
export function setSettings(change) {
  app.s = /** @type {Settings} */ ({ ...app.s, ...change });
  if (app.trial) return Promise.resolve(true);
  return put('app/impostazioni', app.s);
}

/** The messages of a past lesson. @param {string} id of its session */
export const conversation = (id, language = lang) => readDoc(`lingue/${language}/conversazioni/${id}`);
/** All of them, by id. The sessions say which ones exist. @param {Record<string, any>} sessions */
export async function conversations(sessions, language = lang) {
  const ids = Object.keys(sessions).filter(id => sessions[id].messaggi), out = {};
  for (let i = 0; i < ids.length; i += 6) await Promise.all(ids.slice(i, i + 6).map(async id => { const c = await conversation(id, language); if (c) out[id] = c; }));
  return out;
}

let stops = [];
/** Follow every collection of one language. */
export function follow(id, next, fail) {
  stops.forEach(f => f());
  lang = id;
  for (const c of USER) { D[c] = {}; live[c] = false; }
  stops = USER.map(c => watch(dir(c), (docs, confirmed) => {
    const first = !live[c];
    for (const p of Object.keys(flying)) if (p.startsWith(dir(c) + '/')) { const k = p.split('/').at(-1); if (D[c][k]) docs[k] = D[c][k]; else delete docs[k]; }
    D[c] = docs;
    if (confirmed) live[c] = true;
    next(c, first);
  }, fail));
}
export const ready = () => USER.every(c => live[c]);

/** Stop following: while many documents change, the screen must not follow each one. */
export function pause() { stops.forEach(f => f()); stops = []; }

/** Every collection of one language, as it is in the database. */
async function readLanguage(id) {
  const docs = Object.fromEntries(await Promise.all(USER.map(async c => [c, await readOnce(`lingue/${id}/${c}`)])));
  return { ...docs, conversazioni: await conversations(docs.sessions, id) };
}
/**
 * Everything the user has saved, for every language, in the current format.
 * @param {import('./engine/version.js').Version} version @returns {Promise<import('./engine/formats.js').Backup>}
 */
export async function backup(version) {
  const lingue = {};
  for (const id of new Set([lang, ...Object.keys(app.s.livelli)])) lingue[id] = id === lang && ready() ? { ...Object.fromEntries(USER.map(c => [c, D[c]])), conversazioni: await conversations(D.sessions) } : await readLanguage(id);
  return { tipo: BACKUP_TYPE, app: version.app, formato: version.dati, esportato: new Date().toISOString(), impostazioni: app.s, lingue };
}

const flat = (id, docs) => Object.fromEntries(Object.entries(docs).flatMap(([c, l]) => Object.entries(l).map(([k, d]) => [`lingue/${id}/${c}/${k}`, d])));
/** Write many documents, a few at a time and in order. Repeating it after an interruption finishes the job. */
async function writeAll(list, /** @type {(done: number, all: number) => void} */ step = () => {}) {
  for (let i = 0; i < list.length; i += 6) { await Promise.all(list.slice(i, i + 6).map(([p, d]) => save(p, d))); step(Math.min(list.length, i + 6), list.length); }
}
/**
 * Put the data of a backup in the place of what is there. New documents first, then the deletions, the settings last.
 * @param {import('./engine/formats.js').Backup} b @param {Settings} settings @param {(done: number, all: number) => void} [step]
 */
export async function replaceAll(b, settings, step) {
  pause();
  const list = (await Promise.all(Object.entries(b.lingue).map(async ([id, docs]) => changes(flat(id, await readLanguage(id)), flat(id, docs))))).flat();
  await writeAll([...list.filter(x => x[1]), ...list.filter(x => !x[1])], step);
  app.s = settings;
  await save('app/impostazioni', settings);
}
/**
 * Bring the saved data to the format of this version of the app.
 * A conversion must give the same result when it finds documents already converted: it can be interrupted.
 * @param {number} format @returns {Promise<'ok'|'newer'>}
 */
export async function migrate(format) {
  const from = app.s.formato;
  if (from > format) return 'newer';
  if (from === format) return 'ok';
  const lingue = {};
  for (const id of Object.keys(app.s.livelli)) lingue[id] = await readLanguage(id);
  const b = convert({ tipo: BACKUP_TYPE, app: '', formato: from, esportato: '', impostazioni: app.s, lingue }, format);
  await replaceAll(b, { ...b.impostazioni, formato: format });
  return 'ok';
}
