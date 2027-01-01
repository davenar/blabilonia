/** Loads the content files of a language and joins them with what the user has saved. */
import { D } from './store.js';
import { L } from './language.js';
import { day } from './engine/dates.js';

/** @typedef {{cards: Record<string, any>, units: Record<string, any>, paths: Record<string, any>, culture: Record<string, any>, recipes: Record<string, any>, drawings: Record<string, any>}} Content */
/** @type {Content} */
let base = null;
/** Every id in the files, retired cards included. */
export const known = { cards: new Set(), units: new Set() };
const PART = { units: 'units', paths: 'paths', culture: 'culture', seasons: 'culture', recipes: 'recipes', drawings: 'drawings' };

/** @param {string} id language @param {string[]} files */
export async function loadContent(id, files) {
  const got = await Promise.all(files.map(async f => [f, await (await fetch(`languages/${id}/content/${f}.json`)).json()]));
  base = { cards: {}, units: {}, paths: {}, culture: {}, recipes: {}, drawings: {} };
  for (const [f, docs] of got) Object.assign(base[PART[f.split('/').at(-1)] || 'cards'], docs);
  known.cards = new Set(Object.keys(base.cards));
  known.units = new Set(Object.keys(base.units));
  for (const [k, c] of Object.entries(base.cards)) if (c.ritirata) delete base.cards[k];
}

/** The drawing of today, if the year has one for this day (dal and fino are MM-DD). */
const drawing = () => { const t = day().slice(5); const d = Object.values(base.drawings).find(d => d.dal <= t && t <= d.fino); return d ? { ...d, fino: undefined } : {}; };

/** Rebuild D.cards, D.units and the rest. Personal cards never hide one of ours. */
export function compose() {
  const join = (docs, saved) => Object.fromEntries(Object.entries(docs).map(([k, v]) => [k, saved?.[k] ? { ...v, ...saved[k] } : v]));
  const mine = Object.fromEntries(Object.entries(D.personali).filter(([, c]) => typeof c.jp === 'string' && Object.hasOwn(L.KIND, c.kind)));
  D.cards = join({ ...mine, ...base.cards }, D.schede);
  D.units = join(base.units, D.unita);
  D.culture = base.culture;
  D.recipes = base.recipes;
  D.meta = { percorsi: { paths: Object.entries(base.paths).map(([id, p]) => ({ id, ...p })) }, home: drawing(), diario: D.diario?.diario || {} };
}
