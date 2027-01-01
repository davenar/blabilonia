/** What is Japanese in a lesson: how the teacher writes, and which words a message contains. */
import { all, stage } from '../../js/engine/cards.js';
import { D, app } from '../../js/store.js';
import { hira } from './kana.js';

/** @type {import('../../js/engine/teacher.js').Teacher[]} */
export const TEACHERS = [{ id: 'neutro', name: '', sign: '先', rules: '' }];

/** The kanji the teacher may use: their cards are at least sprouts. */
const readable = () => all('cards').filter(c => c.kind === 'kanji' && stage(c) >= 2).map(c => c.jp).join('');

const LEVEL = { zero: 'Parte da zero: sta ancora imparando l’hiragana e legge il romaji.', hira: 'Legge l’hiragana, sta imparando il katakana.', kana: 'Legge hiragana e katakana.' };
export const teacherLevel = () => `Livello: principiante (N5). ${LEVEL[app.s?.livelli?.ja] || LEVEL.hira}`;

/** Words that change with who speaks: ぼく, おれ, あたし, かしら… */
const SPEAKER = {
  uomo: 'Alcune parole e frasi cambiano se parla un uomo o una donna. Quando ne capita una, insegna quella che direbbe un uomo e di’ che effetto fa e con chi si usa.',
  donna: 'Alcune parole e frasi cambiano se parla un uomo o una donna. Quando ne capita una, insegna quella che direbbe una donna e di’ che effetto fa e con chi si usa.',
  no: 'Alcune parole e frasi cambiano se parla un uomo o una donna. Quando ne capita una, insegna quella che va bene per tutti (わたし) e di’ in breve che cosa cambia nelle altre.',
};
export const teacherRules = () => {
  const k = readable();
  return `GIAPPONESE
- Scrivi in kana, con uno spazio tra le parole e prima e dopo ogni particella: いえ で そば を たべます。 ${k ? `Gli unici kanji che puoi usare sono: ${k}. Tutte le altre parole in kana.` : 'Non usare kanji.'} Il katakana si usa come sempre.
- Romaji come nell’esempio: minuscolo, は particella è wa, へ è e, を è o, vocali lunghe come in kana (ou, ei, ii, uu, oo), senza trattini né accenti.
- Di norma usa la forma cortese (-masu, desu).
- ${SPEAKER[app.s?.genere] || SPEAKER.no} Non sono regole fisse: nella forma cortese quasi niente cambia, わたし va bene per tutti, e molte forme “femminili” (わ, かしら) oggi si sentono più nei film che per strada. Se chi studia usa una parola che di solito dice l’altro genere non è un errore: al massimo di’ che effetto fa.
- Lo studente può scrivere in kana, kanji, romaji o italiano, anche mescolati. Non sono errori: qualunque sistema di romaji, una vocale lunga scritta breve in romaji, wa/ha, o/wo, e/he, spazi e punteggiatura, parole in kana invece che in kanji, soggetto sottinteso, particelle che nel parlato si omettono davvero, una parola italiana messa dove non sa quella giapponese (in questo caso dagli la parola).
- Attento a ciò che gli italiani sbagliano spesso: で e に per il luogo, は e が, を con i verbi sbagliati, いる e ある, aggettivi in -i con だ o con じゃない, passato degli aggettivi, contatori, あげる, くれる e もらう, forma piana e cortese mescolate nella stessa conversazione.`;
};
export const teacherSample = `A casa si sta bene. Mangiare però è un’azione, quindi il luogo prende で:
> いえ で そば を たべます。 | ie de soba o tabemasu | Mangio la soba a casa.
Io la preparo spesso il venerdì. E tu?
> だれ と たべます か。 | dare to tabemasu ka | Con chi mangi?
---
{"usate":[["家","いえ","いえ"],["そば","そば","そば"],["食べる","たべる","たべます"]],"errori":[{"id":"de-ni","nome":"で o に","errore":"に al posto di で con un’azione","frase":"いえ で そば を たべます。","romaji":"ie de soba o tabemasu"}],"fatto":"Hai raccontato dove mangi.","prossima":"Con chi e dove mangi, con で e と."}`;

const hasKanji = s => /[一-龯々]/.test(s);
/** What can follow the stem, by last kana of the dictionary form. */
const ROWS = { う: 'うわいえおっ', く: 'くかきけこいっ', ぐ: 'ぐがぎげごい', す: 'すさしせそ', つ: 'つたちてとっ', ぬ: 'ぬなにねのん', ぶ: 'ぶばびべぼん', む: 'むまみめもん', る: 'るらりれろっまてたなよさ', い: 'いくかけ' };
const forms = w => { const end = ROWS[w.at(-1)]; return end && w.length > 1 ? new RegExp(`^${w.slice(0, -1)}[${end}]`) : new RegExp('^' + w); };
/** Whether a text with spaces between the words contains this word, conjugated or not. @param {import('../../js/engine/lesson.js').Word} w @param {string} text */
export function wordSaid([written, reading], text) {
  const tokens = text.split(/[^ぁ-ゖァ-ヶー一-龯々]+/).filter(Boolean);
  const clean = s => s.replace(/[^ぁ-ゖァ-ヶー一-龯々]/g, '');
  const all_ = [forms(clean(written) || '-'), forms(hira(clean(reading)) || '-')];
  return tokens.some(t => all_.some(f => f.test(t) || f.test(hira(t))));
}
/**
 * The cards of a word: its own, in kana or in kanji, and those of its kanji.
 * @param {import('../../js/engine/lesson.js').Word} w @returns {string[]}
 */
export function cardsOf([written, reading]) {
  const r = hira(reading), kana = !hasKanji(written);
  return Object.entries(D.cards || {}).filter(([, c]) => c.kind === 'kanji' ? written.includes(c.jp)
    : c.kind !== 'hiragana' && (c.jp === written || ((kana || !hasKanji(c.jp)) && hira(c.kana || c.jp) === r))).map(([id]) => id);
}
