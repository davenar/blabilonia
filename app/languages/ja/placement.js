/** The starting test of Japanese. Words are only read, so they need not be cards. */
import { canon, toKana } from './kana.js';

const read = (/** @type {string[]} */ ...lists) => lists.map(l => l.split(' ').map(jp => ({ jp, kana: jp })));
/** The signs of a word not read right; the whole word when the answer has another length. @param {string} jp @param {string} kana @param {string} text */
export function wrongSigns(jp, kana, text) {
  const a = [...canon(kana)], b = [...canon(toKana(text) || '')], w = [...jp];
  const bad = a.length === b.length && w.length === a.length ? w.filter((_, i) => a[i] !== b[i]) : [];
  return bad.length ? bad : [jp];
}
/** @type {import('../../js/engine/placement.js').Placement} */
export const PLACEMENT = {
  parts: [
    { name: 'Hiragana', sign: 'あ', color: '--muF', kind: 'hiragana', words: read('いぬ ねこ うみ', 'くすり ほたる ちから', 'めがね かばん でんわ', 'きっぷ ざっし がっき', 'しゃしん じゅぎょう りょこう') },
    { name: 'Katakana', sign: 'ア', color: '--maF', kind: 'katakana', words: read('カメラ トイレ テニス', 'シャツ ツナ シーツ', 'パソコン ソース ピンポン', 'コーヒー ケーキ ヌードル', 'チョコレート ジュース シャワー') },
  ],
  cards: { name: 'Kanji e parole', sign: '字', color: '--shuF', kinds: n => n ? ['kanji', 'word'] : ['kanji'] },
  talk: { sign: '話', color: '--aiF' },
  teacher: 'shiori',
  opening: 'Due domande e abbiamo finito. Rispondi come riesci, anche in romaji.\n> きょう は なに を たべます か。 | kyou wa nani o tabemasu ka | Che cosa mangi oggi?',
  able: n => ['Non legge ancora tutti gli hiragana: accanto alla frase guarda il romaji.', 'Legge l’hiragana, non ancora tutto il katakana.', 'Ha appena letto bene alcune parole in hiragana e in katakana.'][n],
  level: n => ['zero', 'hira', 'kana'][n],
  wrongSigns,
};
