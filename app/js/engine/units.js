/** Grammar units: which sentences and words are done, and when a unit is complete. */
import { compose } from '../content.js';
import { L } from '../language.js';
import { D, put } from '../store.js';
import { arr } from '../util.js';
import { all, bx } from './cards.js';
import { day } from './dates.js';

/** How many different days a sentence must be right. */
const DAYS = 2;
const words = id => all('cards').filter(c => c.unit === id);
/** The sentences of "Componi la frase". */
export const sentences = u => [...arr(u.blocks).flatMap(b => arr(b.ex)), ...words(u.id).filter(c => c.ex).map(c => c.ex)]
  .filter((e, i, a) => L.toks(e.jp).length > 4 && a.findIndex(x => x.jp === e.jp) === i);

/** @param {string} id */
export function progress(id) {
  const l = sentences({ ...D.units[id], id }), days = D.unita?.[id]?.frasi || {}, w = words(id);
  const r = { sentences: l.length, sentencesDone: l.filter(e => arr(days[e.jp]).length >= DAYS).length, words: w.length, wordsDone: w.filter(c => bx(c) >= 2).length };
  return { ...r, complete: r.sentences + r.words > 0 && r.sentencesDone === r.sentences && r.wordsDone === r.words };
}
const save = (id, change) => { put('unita/' + id, { ...D.unita?.[id], ...change }); compose(); };

/** A unit that has everything is complete, and stays so. */
export function checkUnits() {
  for (const id of Object.keys(D.units)) if (D.units[id].state !== 'completata' && progress(id).complete) save(id, { state: 'completata', date: day() });
}
/** A sentence composed right: each day counts once. */
export function sentenceRight(id, jp) {
  const frasi = { ...D.unita?.[id]?.frasi }, days = arr(frasi[jp]), t = day();
  if (!days.includes(t) && days.length < DAYS) save(id, { frasi: { ...frasi, [jp]: [...days, t] } });
  checkUnits();
}
