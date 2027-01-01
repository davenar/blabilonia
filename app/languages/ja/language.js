/** Japanese: everything the app asks a language. */
import { D, put } from '../../js/store.js';
import { check, readRes } from './answers.js';
import { greet } from './greet.js';
import { KB, KD, hira } from './kana.js';
import { chars, kn, mark } from './kana-progress.js';
import { hana, scene } from './scene.js';
import { ktab, openTab, tableClick, tq } from './table.js';
import { chunk, jaIn, jp, toks } from './text.js';

const hasK = c => /[一-龯]/.test(c.jp);
const kanaDone = () => [...(KB + KD)].every(c => kn(c) >= 3);

/** @type {import('../../js/language.js').Language} */
export const language = {
  id: 'ja',
  KIND: { kanji: 'Kanji', word: 'Parole', katakana: 'Katakana' },
  ONE: { kanji: 'Kanji', word: 'Parola', katakana: 'Katakana' },
  signs: [
    ['kanji', '字'],
    ['word', 'ことば'],
    ['katakana', 'カ'],
  ],
  files: () => ['n5/kanji', 'n5/words', 'n5/katakana', 'n5/units', 'paths', 'culture', 'seasons', 'recipes', 'drawings'],
  reading: c => c.kind === 'katakana',
  readingDone: kanaDone,
  studyKinds: () => (kanaDone() ? ['kanji', 'word', 'katakana'] : ['kanji', 'word']),
  questions: c => (c.kind === 'katakana' ? ['read'] : hasK(c) ? ['read', 'mean'] : ['mean']),
  lessonQuestions: c => (c.kind === 'kanji' || hasK(c) || c.kind === 'katakana' ? ['read', 'mean'] : ['mean', 'write']),
  check,
  readsAs: (c, v) => (c.kind === 'kanji' || c.kind === 'word') && readRes(c, v) === 'ok',
  mark,
  readingRecord: () => D.kana?.katakana || null,
  readingRestore: old => {
    if (old) put('kana/katakana', old);
  },
  hasTable: tq,
  openTable: openTab,
  progressTable: ktab,
  progressTitle: () => `Katakana: ${[...KB].filter(x => kn(x) >= 3).length} su ${KB.length}`,
  signHelp: k => `${k} si legge ${{ ッ: 'come una doppia', ー: 'allungando la vocale' }[k] || hira(k)}. ${kn(k)} su 3.`,
  weakest: c => Math.min(...chars(c).map(kn)),
  click: tableClick,
  jp,
  jaIn,
  toks,
  chunk,
  scene,
  hana,
  greet,
  spoken: c => c.kana || hira(c.jp),
};
