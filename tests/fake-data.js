/** Invented progress, in the shape of the notebook's "Scarica tutto". Nothing here comes from a real person. */
import { readFileSync } from 'node:fs';
import { ROOT } from '../scripts/published.mjs';

const read = f => JSON.parse(readFileSync(`${ROOT}app/languages/ja/content/${f}.json`, 'utf8'));
const plus = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };

/** @param {string} today YYYY-MM-DD */
export function fakeNotebook(today) {
  const cards = { ...read('n5/kanji'), ...read('n5/words'), ...read('n5/katakana') }, stats = {}, c = {};
  const gaps = [0, 1, 3, 7, 14, 30];
  Object.keys(cards).forEach((id, i) => {
    if (i % 5 === 4) return;
    const box = i % 6, last = plus(today, -1 - (i * 3) % 20);
    stats[id] = { ok: 1 + i % 9, ko: i % 4, box, due: i % 3 ? plus(today, gaps[box]) : plus(today, -(i % 2)), last: last + 'T09:00:00.000Z', log: [{ t: last + 'T09:00:00.000Z', ok: !!(i % 3), chiesto: i % 2 ? 'lettura' : 'significato', modo: 'scrivi' }], ...(i % 11 ? {} : { tabella: 2, tabellaLast: last + 'T09:00:00.000Z' }) };
  });
  [...'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフ'].forEach((k, i) => { c[k] = { n: i % 4, d: plus(today, -1), w: i % 3 }; });
  cards['k-hito'] = { ...cards['k-hito'], state: 'solido', uses: ['2026-12-01', '2026-12-08', '2026-12-15'] };
  stats['k-hito'] = { ...stats['k-hito'], goldSeen: true };
  cards['k-yama'] = { ...cards['k-yama'], state: 'incerto', uses: ['2026-12-20'] };
  cards['w-prova-mia'] = { kind: 'word', n: 900, jp: 'ねこ', kana: 'ねこ', ro: 'neko', it: 'gatto <finto>', tema: 'Mie', ex: { jp: 'ねこ が いる。', ro: 'neko ga iru', it: 'C’è un gatto.' } };
  const units = read('n5/units');
  units.u01 = { ...units.u01, state: 'completata', date: '2026-12-10' };
  units.u02 = { ...units.u02, state: 'in corso', date: '2026-12-20' };
  return {
    esportato: today + 'T10:00:00.000Z', cards, stats, units, kana: { katakana: { c, updated: plus(today, -1) } },
    topics: { 'wa-ga': { n: 1, name: 'は e が', state: 'incerto', error: 'Scambia argomento e soggetto <finto>.', last: '2026-12-20' }, de: { n: 2, name: 'で', state: 'quasi', error: 'Usa に al posto di で.', last: '2026-12-15' } },
    sessions: { 's-2026-12-10': { date: '2026-12-10', done: 'Particelle', result: 'Bene' }, 's-2026-12-15': { date: '2026-12-15', done: 'Verbi', result: 'Da rivedere' }, 's-2026-12-20': { date: '2026-12-20', done: 'は e が', result: 'Meglio' } },
    meta: { diario: { goal: 'Parlare con persone finte', next: ['Ripassare で'], levels: [{ area: 'Lettura', level: 'base', note: 'Katakana lento' }] }, percorsi: { paths: Object.entries(read('paths')).map(([id, p]) => ({ id, ...p })) }, home: read('drawings')['campana-capodanno'] && { ...read('drawings')['campana-capodanno'], fino: '2026-12-31' } },
    recipes: read('recipes'), culture: { ...read('culture'), ...read('seasons') },
  };
}
/** The same export as documents of the notebook's database. */
export const notebookDocs = n => Object.fromEntries(Object.entries(n).filter(([k]) => k !== 'esportato').flatMap(([c, docs]) => Object.entries(docs).map(([id, d]) => [`${c}/${id}`, d])));
