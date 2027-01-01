/** Growth of the cards: what is known, due, fragile, still locked. */
import { D } from '../store.js';
import { L } from '../language.js';
import { arr } from '../util.js';
import { day } from './dates.js';
export const ST = ['nuovo', 'incerto', 'quasi', 'solido'];
export const all = c => Object.entries(D[c] || {}).map(([id, d]) => ({ ...d, id })),
  si = c => Math.max(0, ST.indexOf(c.state));
export const SG = ['da studiare', 'seme', 'germoglio', 'bocciolo', 'fiore', 'oro'],
  SGP = ['Da studiare', 'Semi', 'Germogli', 'Boccioli', 'Fiori', 'Oro'];
export const stt = c => D.stats?.[c.id],
  bx = c => stt(c)?.box ?? (si(c) >= 2 ? 2 : 0);
export const known = c => {
  const s = stt(c);
  if (s && (s.imp || s.ok || s.ko)) return true;
  return L.reading(c) ? L.readingOpen() && !L.readingDone() : si(c) >= 2;
};
/** Gold by use in the lessons (also in the old notebook) or after a 30-day wait. It is never lost. */
export const isGold = c => c.state === 'solido' || !!stt(c)?.oro;
export const stage = c => (isGold(c) ? 5 : !known(c) || (L.reading(c) && !stt(c)?.last) ? 0 : [1, 1, 2, 3][bx(c)] ?? 4);
export const open_ = c => arr(c.needs).every(id => D.cards[id] && known({ ...D.cards[id], id }) && bx({ ...D.cards[id], id }) >= 2);
export const toStudy = k =>
  all('cards')
    .filter(c => c.kind === k && !known(c) && open_(c))
    .sort((a, b) => +(b.state === 'incerto') - +(a.state === 'incerto') || (a.n || 0) - (b.n || 0));
export const inEs = c => known(c) && !(L.reading(c) && L.readingDone() && bx(c) >= 4),
  dueL = ks => all('cards').filter(c => ks.includes(c.kind) && inEs(c) && (stt(c)?.due || '') <= day());
export const fragile = () => all('cards').filter(c => !L.reading(c) && known(c) && bx(c) < 2);
export const long = c => ([...c.jp].length > 3 ? 'long' : '');
