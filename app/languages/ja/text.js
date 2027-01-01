/** Japanese sentences: particles in colour, words and order. */
import { esc } from '../../js/util.js';
export const PART = new Set('はがをにでとへもかの'),
  jp = s =>
    esc(s)
      .split(' ')
      .map(t => (PART.has(t) ? `<span class="p">${t}</span>` : t))
      .join(' ');
/** Japanese pieces inside an Italian text. */
export const jaIn = t => esc(t).replace(/[\u3040-\u30ff\u4e00-\u9fff]+/g, m => `<span lang="ja">${m}</span>`);
/** The words of a sentence, and a form that is the same when only the order of the complements changes. */
export const toks = s =>
  String(s)
    .replace(/[。？?！!]/g, '')
    .split(' ')
    .filter(Boolean);
export const chunk = t => {
  const o = [];
  let b = '';
  for (const x of t.slice(0, -1)) {
    b += x;
    if (PART.has(x)) {
      o.push(b);
      b = '';
    } else b += ' ';
  }
  if (b) o.push(b);
  return o.sort().join('|') + '>' + t.at(-1);
};
