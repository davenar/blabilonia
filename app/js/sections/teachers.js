/** Choosing the teacher: where Lezione begins and ends, and in the settings. */
import { chosen } from '../engine/teacher.js';
import { L } from '../language.js';
import { app, setSettings } from '../store.js';
import { esc } from '../util.js';
import { change, face } from './portrait.js';

/** Said before the first lesson and in the settings. */
export const NOTICE = 'L’insegnante è Claude e può sbagliare. Usi il tuo account Claude: sei responsabile di quello che scrivi e chiedi. Le conversazioni restano nei dati della tua app, e Claude le legge per risponderti.';
/** The teachers, each with what they teach. @param {string} now the one picked @param {(t: import('../engine/teacher.js').Teacher) => string} [go] what the picked card offers below */
export const teacherList = (now, go) => `<div class="cast" role="group" aria-label="Insegnante">${L.teachers.map(t => `<div class="one"><button type="button" data-teacher="${esc(t.id)}" aria-pressed="${t.id === now}">${face(t.id, 'calm', { live: t.id === now })}<span><b>${esc(t.name)}</b><small>${esc(t.who)}</small><span>${esc(t.teaches)}</span></span></button>${go ? `<div class="offer">${go(t)}</div>` : ''}</div>`).join('')}</div>`;
/** Another teacher is picked: only that portrait moves, and says hello. @param {Element} box @param {string} id */
export function pick(box, id) {
  for (const b of /** @type {NodeListOf<HTMLElement>} */ (box.querySelectorAll('.cast [data-teacher]'))) {
    const on = b.dataset.teacher === id, was = b.getAttribute('aria-pressed') === 'true';
    b.setAttribute('aria-pressed', String(on));
    if (on !== was) change(b.querySelector('.face'), on ? { mood: 'hello', live: '' } : { mood: 'calm' });
  }
}
/** Keep the choice, for this language. @param {string} id */
export function choose(id) {
  if (L.teachers.some(t => t.id === id) && chosen()?.id !== id) setSettings({ insegnanti: { ...app.s.insegnanti, [L.id]: id } });
}
