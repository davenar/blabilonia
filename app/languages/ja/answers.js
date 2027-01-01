/** Is the answer right? 'ok', 'near' (long vowels or double consonants), 'other' (right answer to another question) or 'ko'. */
import { isMean } from '../../js/engine/italian.js';
import { canon, short, toKana } from './kana.js';
export const reads = c =>
  c.kind === 'kanji'
    ? [c.kun, c.on]
        .filter(Boolean)
        .flatMap(s => s.split(/[、,・/]/))
        .map(s => s.trim())
        .filter(Boolean)
        .flatMap(s => (s.includes('(') ? [s.replace(/\(.*?\)/g, ''), s.replace(/[()]/g, '')] : [s]))
    : [c.kana || c.jp];
export const readRes = (c, v) => {
  if (v.trim() === c.jp) return 'ok';
  const k = toKana(v);
  if (!k) return 'ko';
  const t = canon(k),
    r = reads(c).map(canon);
  return r.includes(t) ? 'ok' : r.some(x => short(x) === short(t)) ? 'near' : 'ko';
};
export function check(c, q, v) {
  if (q === 'mean') {
    if (isMean(c, v)) return 'ok';
    if (c.jp !== c.kana && readRes(c, v) === 'ok') return 'other';
    return 'ko';
  }
  const r = readRes(c, v);
  return r === 'ko' && q === 'read' && isMean(c, v) ? 'other' : r;
}
