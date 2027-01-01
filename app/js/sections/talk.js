/** The messages of a lesson, as in the lesson itself and when a past one is read again. All texts are escaped. */
import { parts } from '../engine/lesson.js';
import { L } from '../language.js';
import { esc } from '../util.js';
import { ear } from '../voice.js';

/** The sentences whose Italian is open. */
const open = new Set();
/** @param {import('../engine/teacher.js').Teacher} t */
export const sign = t => `<span class="hanko" lang="${L.id}" aria-hidden="true">${esc(t.sign)}</span>`;

/** A sentence in the language: a tap shows the Italian. @param {{text: string, ro?: string, it?: string}} s @param {string} key @param {string} [voice] */
export function sentence({ text, ro, it }, key, voice) {
  const on = open.has(key) && !!it, words = text.split(' ').map(w => `<span>${L.jp(w)}</span>`).join(' ');
  return `<div class="line"><button type="button" class="says" data-tr="${esc(key)}" aria-expanded="${on}" ${it ? '' : 'disabled'}><span lang="${L.id}">${words}</span>${ro ? `<span class="ro">${esc(ro)}</span>` : ''}${it ? `<i ${on ? '' : 'hidden'}>${esc(it)}</i>` : ''}</button>${ear(L.voicedText(text), L.id, voice)}</div>`;
}
/** @param {string} raw @param {string} key @param {import('../engine/teacher.js').Teacher} t */
export const fromTeacher = (raw, key, t) =>
  `<div class="tea">${sign(t)}<div>${parts(raw).map((p, i) => p.t === 'text' ? `<p>${L.jaIn(p.text)}</p>` : sentence(p, `${key}-${i}`, t.voice)).join('') || '<p class="dots" role="status" aria-label="L’insegnante sta scrivendo"><i></i><i></i><i></i></p>'}</div></div>`;
export const fromStudent = text => `<div class="stu">${L.jaIn(text)}</div>`;
/** @param {import('../engine/teacher.js').Message[]} list @param {string} key @param {import('../engine/teacher.js').Teacher} t */
export const talk = (list, key, t) => list.map((m, i) => m.da === 'tu' ? fromStudent(m.testo) : fromTeacher(m.testo, `${key}-${i}`, t)).join('');
/** @returns {boolean} true when the click opened or closed the Italian of a sentence */
export function talkClick(d, b) {
  if (!d.tr) return false;
  const on = !open.has(d.tr);
  on ? open.add(d.tr) : open.delete(d.tr);
  b.setAttribute('aria-expanded', String(on));
  b.querySelector('i').hidden = !on;
  return true;
}
export const teacherOf = id => L.teachers.find(t => t.id === id) || L.teachers[0];
