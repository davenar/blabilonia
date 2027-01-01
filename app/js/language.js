/** The language in use. Sections ask L for everything that depends on the language. */

/**
 * @typedef {object} Language
 * @property {string} id
 * @property {Record<string, string>} KIND names of the kinds of card, plural
 * @property {Record<string, string>} ONE names of the kinds of card, singular
 * @property {[string, string][]} signs the kinds in the exercises, with their sign
 * @property {(level: string) => string[]} files content files of a level
 * @property {(c: any) => boolean} reading cards to read aloud, never studied first
 * @property {() => boolean} readingDone every sign of those cards is learnt
 * @property {() => string[]} studyKinds kinds that can be studied now
 * @property {(c: any) => string[]} questions what an exercise can ask about a card
 * @property {(c: any) => string[]} lessonQuestions the two questions of the short quiz after a lesson
 * @property {(c: any, q: string, v: string) => 'ok'|'near'|'other'|'ko'} check
 * @property {(c: any, v: string) => boolean} readsAs the text is a right reading of the card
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
 */
/** @type {Language} */
export let L = null;
export const setLanguage = l => { L = l; };
