/** The messages of a lesson, as in the lesson itself and when a past one is read again. All texts are escaped. */
import { mood, parts } from '../engine/lesson.js';
import { L } from '../language.js';
import { esc } from '../util.js';
import { ear } from '../voice.js';
import { side } from './portrait.js';

/** The sentences whose Italian is open. */
const open = new Set();

/** A sentence in the language: a tap shows the Italian. @param {{text: string, ro?: string, it?: string}} s @param {string} key @param {string} [voice] */
export function sentence({ text, ro, it }, key, voice) {
  const on = open.has(key) && !!it, words = text.split(' ').map(w => `<span>${L.jp(w)}</span>`).join(' ');
  return `<div class="line"><button type="button" class="says" data-tr="${esc(key)}" aria-expanded="${on}" ${it ? '' : 'disabled'}><span lang="${L.id}">${words}</span>${ro ? `<span class="ro">${esc(ro)}</span>` : ''}${it ? `<i ${on ? '' : 'hidden'}>${esc(it)}</i>` : ''}</button>${ear(L.voicedText(text), L.id, voice)}</div>`;
}
/** A message of the teacher beside the portrait, which is alive only in the last one. @param {string} raw @param {string} key @param {import('../engine/teacher.js').Teacher} t @param {string} mood @param {boolean} [live] */
export const fromTeacher = (raw, key, t, mood, live) =>
  `<div class="tea">${side(t, mood, live)}<div class="bub">${parts(raw).map((p, i) => p.t === 'text' ? `<p>${L.jaIn(p.text)}</p>` : sentence(p, `${key}-${i}`, t.voice)).join('') || '<p class="dots" role="status" aria-label="L’insegnante sta scrivendo"><i></i><i></i><i></i></p>'}</div></div>`;
export const fromStudent = text => `<div class="stu">${L.jaIn(text)}</div>`;
/** The messages, one element each. @param {import('../engine/teacher.js').Message[]} list @param {string} key @param {import('../engine/teacher.js').Teacher} t @param {boolean} [live] the last message has just come */
export function talk(list, key, t, live) {
  const first = list.findIndex(m => m.da === 'ins');
  return list.map((m, i) => m.da === 'tu' ? fromStudent(m.testo) : fromTeacher(m.testo, `${key}-${i}`, t, mood(m.testo, i === first), live && i === list.length - 1));
}
/** @returns {boolean} true when the click opened or closed the Italian of a sentence */
export function talkClick(d, b) {
  if (!d.tr) return false;
  const on = !open.has(d.tr);
  on ? open.add(d.tr) : open.delete(d.tr);
  b.setAttribute('aria-expanded', String(on));
  b.querySelector('i').hidden = !on;
  return true;
}
