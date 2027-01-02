/** Japanese: everything the app asks a language. */
import { all, known } from '../../js/engine/cards.js';
import { D, app, put } from '../../js/store.js';
import { check, readRes } from './answers.js';
import { greet } from './greet.js';
import { KB, KD, hira } from './kana.js';
import { chars, kn, mark } from './kana-progress.js';
import { hana, scene } from './scene.js';
import { PLACEMENT } from './placement.js';
import { MUSIC, SOUNDS } from './sounds.js';
import { ktab, openTab, tableClick, tq } from './table.js';
import { moodTime, place, portrait } from './portraits.js';
import { cardsOf, teacherLevel, teacherRules, teacherSample, wordSaid } from './teacher.js';
import { TEACHERS, teacherName } from './teachers.js';
import { chunk, jaIn, jp, toks } from './text.js';

const hasK = c => /[一-龯]/.test(c.jp);
/** Where the user started: 'zero', 'hira' (knows the hiragana) or 'kana' (both). */
const level = () => app.s?.livelli.ja;
const kanaDone = () => level() === 'kana' || [...(KB + KD)].every(c => kn(c) >= 3);
/** The 46 basic hiragana are at least sprouts: the rest opens. Those who know the hiragana never see them. */
const basic = () => Object.entries(D.cards || {}).filter(([, c]) => c.kind === 'hiragana' && c.tema === 'Base');
const sprout = id => (D.stats?.[id]?.box ?? 0) >= 2;
const hiraDone = () => level() !== 'zero' || basic().every(([id]) => sprout(id));
const KINDS = { kanji: 'Kanji', word: 'Parole', katakana: 'Katakana' };
const SIGNS = /** @type {[string, string][]} */ ([['kanji', '字'], ['word', 'ことば'], ['katakana', 'カ']]);
const hcell = ([id, c]) => `<button type="button" data-c="${id}" lang="ja" class="${sprout(id) ? 'full' : D.stats?.[id] ? 'half' : ''}" style="--p:${sprout(id) ? 100 : D.stats?.[id] ? 50 : 0}%" aria-label="${c.jp}">${c.jp}</button>`;

/** Without the spaces between the words and the brackets around the endings. */
const plain = s => String(s || '').replace(/[ ()（）]/g, '');

/** @type {import('../../js/language.js').Language} */
export const language = {
  id: 'ja',
  name: 'giapponese',
  get KIND() {
    return level() === 'zero' ? { hiragana: 'Hiragana', ...KINDS } : KINDS;
  },
  ONE: { hiragana: 'Hiragana', kanji: 'Kanji', word: 'Parola', katakana: 'Katakana' },
  TEXT: {
    hiragana: { fresh: 'Nuovo hiragana', many: 'Hiragana nuovi', learnt: 'Hiragana imparato', today: 'Hiragana del giorno', o: 'o' },
    kanji: { fresh: 'Nuovo kanji', many: 'Kanji nuovi', learnt: 'Kanji imparato', today: 'Kanji del giorno', o: 'o' },
    word: { fresh: 'Nuova parola', many: 'Parole nuove', learnt: 'Parola imparata', today: 'Parola del giorno', o: 'a' },
    katakana: { fresh: 'Nuova parola', many: 'Katakana nuovi', learnt: 'Parola imparata', today: 'Parola del giorno', o: 'a' },
  },
  isSign: c => c.kind === 'kanji' || c.kind === 'hiragana',
  get signs() {
    const own = /** @type {[string, string]} */ (['hiragana', 'あ']);
    if (hiraDone()) return level() === 'zero' ? [own, ...SIGNS] : SIGNS;
    // Before the hiragana, only what the starting test found already known.
    return [own, ...SIGNS.filter(([k]) => k !== 'katakana' && all('cards').some(c => c.kind === k && known(c)))];
  },
  files: l => [...(l === 'zero' ? ['n5/hiragana'] : []), 'n5/kanji', 'n5/words', 'n5/katakana', 'n5/units', 'paths', 'culture', 'seasons', 'recipes', 'drawings'],
  reading: c => c.kind === 'katakana',
  readingDone: kanaDone,
  readingOpen: hiraDone,
  studyKinds: () => (!hiraDone() ? ['hiragana'] : [...(level() === 'zero' ? ['hiragana'] : []), 'kanji', 'word', ...(kanaDone() ? ['katakana'] : [])]),
  nextKinds: () => (!hiraDone() ? ['hiragana'] : [...(level() === 'zero' ? ['hiragana'] : []), 'kanji', 'word', ...(level() === 'kana' ? ['katakana'] : [])]),
  studyNote: () => (hiraDone() ? '' : 'Kanji, parole e katakana si aprono quando gli hiragana di base sono germogli.'),
  canWrite: c => c.kind !== 'hiragana' && (c.kind !== 'katakana' || kanaDone()),
  questions: c => (c.kind === 'katakana' || c.kind === 'hiragana' ? ['read'] : hasK(c) ? ['read', 'mean'] : ['mean']),
  lessonQuestions: c => (c.kind === 'hiragana' ? ['read', 'read'] : c.kind === 'kanji' || hasK(c) || c.kind === 'katakana' ? ['read', 'mean'] : ['mean', 'write']),
  check,
  readsAs: (c, v, asked) => (asked.kind === 'hiragana' ? c.kind === 'hiragana' : c.kind === 'kanji' || c.kind === 'word') && readRes(c, v) === 'ok',
  mark,
  readingRecord: () => D.kana?.katakana || null,
  readingRestore: old => {
    if (old) put('kana/katakana', old);
  },
  hasTable: tq,
  openTable: openTab,
  progressTable: full => (hiraDone() ? ktab(full) : `<div class="kt">${basic().map(hcell).join('')}</div>`),
  progressTitle: () => !hiraDone() ? `Hiragana: ${basic().filter(([id]) => sprout(id)).length} su ${basic().length}` : `Katakana: ${[...KB].filter(x => kn(x) >= 3).length} su ${KB.length}`,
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
  voiced: c => (c.kind === 'kanji' ? '' : plain(c.kind === 'katakana' ? c.jp : c.kana || c.jp)),
  voicedText: s => plain(s),
  teachers: TEACHERS,
  teacherName,
  portrait,
  place,
  moodTime,
  teacherLevel,
  teacherRules,
  teacherSample,
  wordSaid,
  cardsOf,
  sounds: SOUNDS,
  music: MUSIC,
  placement: PLACEMENT,
};
