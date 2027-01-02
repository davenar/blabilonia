/** The language in use. Sections ask L for everything that depends on the language. */

/**
 * @typedef {object} Language
 * @property {string} id
 * @property {string} name in Italian, lower case
 * @property {Record<string, string>} KIND names of the kinds of card, plural
 * @property {Record<string, string>} ONE names of the kinds of card, singular
 * @property {Record<string, {fresh: string, many: string, learnt: string, today: string, o: string}>} TEXT names of a card in titles, and the ending of its adjectives
 * @property {(c: any) => boolean} isSign a single sign, shown big
 * @property {[string, string][]} signs the kinds in the exercises, with their sign
 * @property {(level: string) => string[]} files content files of a level
 * @property {(c: any) => boolean} reading cards to read aloud, never studied first
 * @property {() => boolean} readingDone every sign of those cards is learnt
 * @property {() => boolean} readingOpen those cards can already be read
 * @property {() => string[]} studyKinds kinds that can be studied now
 * @property {() => string[]} nextKinds kinds the Home proposes, in order
 * @property {() => string} studyNote what opens next, '' when everything is open
 * @property {(c: any) => boolean} canWrite the card can be asked from Italian
 * @property {(c: any) => string[]} questions what an exercise can ask about a card
 * @property {(c: any) => string[]} lessonQuestions the two questions of the short quiz after a lesson
 * @property {(c: any, q: string, v: string) => 'ok'|'near'|'other'|'ko'} check
 * @property {(c: any, v: string, asked: any) => boolean} readsAs the text is a right reading of the card, when another one was asked
 * @property {(c: any, ok: boolean, text: string, table: boolean) => string[]} mark count what was read, give back the wrong signs
 * @property {(c: any) => any} readingRecord what mark() changes, to undo it
 * @property {(old: any) => void} readingRestore
 * @property {(x: any, c: any) => boolean} hasTable the table can be opened for this question
 * @property {() => void} openTable
 * @property {(full?: boolean|number) => string} progressTable
 * @property {() => string} progressTitle
 * @property {(k: string) => string} signHelp what to say about one sign of the progress table
 * @property {(c: any) => number} weakest how well the weakest sign of a card is known
 * @property {(s: string) => string} jp a sentence, as safe HTML with the particles in colour
 * @property {(s: string) => string} jaIn an Italian text with pieces in the language, as safe HTML
 * @property {(s: string) => string[]} toks
 * @property {(t: string[]) => string} chunk
 * @property {() => string} scene
 * @property {() => string} hana
 * @property {() => string[]} greet greeting, transcription, Italian
 * @property {(d: DOMStringMap) => boolean} click clicks inside the table
 * @property {(c: any) => string} spoken how a card is pronounced, in the signs of the language
 * @property {(c: any) => string} voiced a card as the voice must get it, '' when it has more than one reading
 * @property {(s: string) => string} voicedText a reading or a sentence of a card as the voice must get it
 * @property {import('./engine/teacher.js').Teacher[]} teachers
 * @property {(t: import('./engine/teacher.js').Teacher) => {text: string, native: boolean}} teacherName the name in the language once its signs have been studied
 * @property {(id: string, how: {small?: boolean, mood?: string, label?: string}) => string} portrait the drawing of a teacher
 * @property {(id: string) => string} place where the teacher is, as a strip behind the title of the lesson
 * @property {(id: string, mood: string) => number} moodTime how long a gesture takes, in milliseconds
 * @property {() => string} teacherLevel where the student is, for the teacher
 * @property {(t: import('./engine/teacher.js').Teacher) => string} teacherRules how the teacher writes this language, and what is not a mistake
 * @property {import('./sounds.js').Effects} sounds
 * @property {import('./sounds.js').Song[]} music the songs for the background
 * @property {import('./engine/placement.js').Placement} placement the starting test
 * @property {string} teacherSample an answer in the right format
 * @property {(w: import('./engine/lesson.js').Word, text: string) => boolean} wordSaid whether a text of the teacher has this word
 * @property {(w: import('./engine/lesson.js').Word) => string[]} cardsOf the cards of a word
 */
/** @type {Language} */
export let L = null;
export const setLanguage = l => { L = l; };
