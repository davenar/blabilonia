/** Comparing an answer written in Italian with the meanings of a card. */
import { arr } from '../util.js';
export const ital = s =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\(.*?\)/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/^(il|lo|la|i|gli|le|l|un|uno|una|dei|degli|delle) (?=.)/, '');
export const lev = (a, b) => {
  let p = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const n = [i];
    for (let j = 1; j <= b.length; j++) n[j] = Math.min(p[j] + 1, n[j - 1] + 1, p[j - 1] + +(a[i - 1] !== b[j - 1]));
    p = n;
  }
  return p[b.length];
};
export const isMean = (c, v) => {
  const t = ital(v);
  if (!t) return false;
  const m = String(c.it)
      .replace(/\(.*?\)/g, ' ')
      .split(/[,;/]/)
      .map(ital)
      .filter(Boolean),
    o = [...m, ...arr(c.alt).map(ital)];
  return o.some(x => x === t || lev(x, t) <= (x.length > 8 ? 2 : x.length > 4 ? 1 : 0)) || (t.length > 4 && m.some(x => x.split(' ')[0] === t));
};
