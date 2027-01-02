/** The starting test: when it stops, and which cards the student already knows. No page here. */
import { shuf } from '../util.js';

/**
 * One reading part of the test. words: one list for each question, from easy to hard; the question is one of the list.
 * @typedef {{name: string, sign: string, color: string, kind: string, words: {jp: string, kana: string}[][]}} ReadPart
 */
/**
 * What a language gives for its test: the reading parts in order, the kinds of card to choose from, who talks at the end and how the talk begins.
 * level: the level of who passed the first n parts. wrongSigns: the signs not read right. kinds: what can be known by who passed n parts. able: what the teacher is told about them.
 * @typedef {{parts: ReadPart[], cards: {name: string, sign: string, color: string, kinds: (passed: number) => string[]}, talk: {color: string, sign: string}, teacher: string, opening: string, able: (passed: number) => string, level: (passed: number) => string, wrongSigns: (jp: string, kana: string, text: string) => string[]}} Placement
 */

/** Cards asked among those the student says to know. */
export const SAMPLE = 6;
/** Cards to review each day, for those already known. */
const A_DAY = 10;

/** One word for each question. @param {ReadPart} part */
export const questions = part => part.words.map(l => shuf(l)[0]);
/** Two mistakes in a row: it has become too hard. @param {boolean[]} answers */
export const tooHard = answers => answers.length > 1 && !answers.at(-1) && !answers.at(-2);
/** A part is passed with one mistake at most. @param {boolean[]} answers @param {number} n questions in the part */
export const passed = (answers, n) => answers.length === n && answers.filter(x => !x).length <= 1;
/** @param {string[]} picked */
export const sample = picked => shuf(picked).slice(0, SAMPLE);
/**
 * The cards to take as known. With one mistake at most the student is trusted for the others too.
 * @param {string[]} picked @param {Record<string, boolean>} asked the answers, by card
 */
export const trusted = (picked, asked) => {
  const wrong = Object.values(asked).filter(x => !x).length;
  return picked.filter(id => (wrong <= 1 ? asked[id] !== false : asked[id]));
};
/** In how many days the card number i comes back: from tomorrow, a few each day. @param {number} i */
export const wait = i => 1 + Math.floor(i / A_DAY);
