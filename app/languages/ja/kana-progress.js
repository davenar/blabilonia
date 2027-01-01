/** How many days each katakana has been read right (3 = learnt). */
import { D, put } from '../../js/store.js';
import { day } from '../../js/engine/dates.js';
import { KB, KD, canon, toKana } from './kana.js';
export const chars = c => [...new Set([...c.jp].filter(x => x >= 'ァ' && x <= 'ー'))];
export const kn = ch => D.kana?.katakana?.c?.[ch]?.n || 0,
  kanaDone = () => [...(KB + KD)].every(c => kn(c) >= 3);
/* ogni carattere katakana conta al massimo una volta al giorno: a 3 è imparato */
export function mark(c, ok, txt, tab) {
  const o = { ...(D.kana?.katakana?.c || {}) },
    t = day(),
    e = canon(c.jp),
    w = txt ? canon(toKana(txt) || '') : '',
    same = !ok && w.length === e.length,
    bad = [];
  [...c.jp].forEach((ch, i) => {
    const p = o[ch] || { n: 0, w: 0 },
      hit = ok || (same && w[i] === e[i]);
    if (hit) {
      if (!tab && p.d !== t) o[ch] = { ...p, n: Math.min(3, p.n + 1), d: t };
    } else if (same) {
      o[ch] = { ...p, n: Math.max(0, p.n - 1), w: (p.w || 0) + 1 };
      bad.push(ch);
    }
  });
  put('kana/katakana', { c: o, updated: t });
  return bad;
}
