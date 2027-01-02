/**
 * The teachers' portraits. In a conversation the last one is alive: it makes the gesture of its message, then breathes and looks around,
 * and now and then does something of its own. The older ones keep their pose.
 */
import { teacherOf } from '../engine/teacher.js';
import { L } from '../language.js';
import { $, calm, esc } from '../util.js';

/** @typedef {'calm'|'happy'|'fix'|'think'|'hello'|'extra'|'more'} Mood */

/** Waiting this long without an answer, the teacher does something else. */
const IDLE = 30000;
/** What a live portrait is doing. @type {WeakMap<Element, {timer?: any, own: number, hush?: any}>} */
const doing = new WeakMap();

const drawn = e => { if (!e.firstElementChild) e.innerHTML = L.portrait(e.dataset.who, { small: e.dataset.big === undefined, mood: e.dataset.mood }); return /** @type {HTMLElement} */ (e.firstElementChild); };
/** Start a mood from its beginning, with a small bounce when it is a gesture. */
function start(e, mood) {
  const av = drawn(e);
  // Going through another mood starts the movements again, also when the mood is the same.
  av.dataset.mood = mood === 'calm' ? 'think' : 'calm';
  av.getBoundingClientRect();
  av.dataset.mood = mood;
  if (!['calm', 'think'].includes(mood) && !calm()) av.lastElementChild.animate([{ transform: 'none' }, { transform: 'scale(1.03,.975)', offset: 0.3 }, { transform: 'scale(.995,1.015)', offset: 0.65 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
}
/** A live portrait does this, then goes back to being calm. Thinking goes on until something else happens. @param {any} e @param {string} mood */
function act(e, mood) {
  const s = doing.get(e) || { own: 0 };
  clearTimeout(s.timer);
  doing.set(e, s);
  start(e, mood);
  // Without animations every mood is a pose: the one of the message stays.
  if (mood === 'think' || calm()) return;
  const after = (ms, f) => { s.timer = setTimeout(() => { if (e.isConnected) f(); }, ms); };
  if (mood === 'calm') after(IDLE, () => act(e, ['extra', 'more'][s.own++ % 2]));
  else after(L.moodTime(e.dataset.who, mood) * (['happy', 'fix'].includes(mood) ? 2 : 1), () => act(e, 'calm'));
}
/** The mouth moves for a while. */
function speak(e, ms) {
  const s = doing.get(e);
  if (!s || calm()) return;
  clearTimeout(s.hush);
  drawn(e).classList.add('talk');
  s.hush = setTimeout(() => e.firstElementChild?.classList.remove('talk'), ms);
}

/** A drawing is heavy: the still ones are made only while they are on the screen. */
const seen = new IntersectionObserver(list => list.forEach(x => {
  const e = /** @type {HTMLElement} */ (x.target), live = e.dataset.live !== undefined;
  if (!e.isConnected) return seen.unobserve(e);
  e.classList.toggle('off', !x.isIntersecting);
  if (x.isIntersecting) drawn(e); else if (!live) e.replaceChildren();
}), { root: $('main'), rootMargin: '300px 0px' });

/** @param {string} who @param {string} mood @param {{live?: boolean, big?: boolean}} [how] */
export const face = (who, mood, { live = false, big = false } = {}) => `<span class="face${live ? '' : ' still'}" data-who="${esc(who)}" data-mood="${mood}"${live ? ' data-live' : ''}${big ? ' data-big' : ''}></span>`;
/** The portrait beside a message, with the name under it. A tap opens it. @param {import('../engine/teacher.js').Teacher} t @param {string} mood @param {boolean} [live] */
export function side(t, mood, live) {
  const n = L.teacherName(t);
  return `<button type="button" class="side" data-photo="${esc(t.id)}" aria-label="Ritratto di ${esc(t.name)}">${face(t.id, mood, { live })}<small ${n.native ? `lang="${L.id}"` : ''}>${esc(n.text).replace('-', '-<wbr>')}</small></button>`;
}
/** Bring to life the portraits in a piece of page. @param {Element} box */
export function wake(box) {
  for (const e of /** @type {NodeListOf<HTMLElement>} */ (box.querySelectorAll('.face'))) {
    if (e.dataset.live !== undefined) act(e, e.dataset.mood);
    seen.observe(e);
  }
}
/** Change what a portrait does without drawing it again. @param {HTMLElement} e @param {DOMStringMap} next */
export function change(e, next) {
  const live = next.live !== undefined, was = e.dataset.live !== undefined, mood = next.mood;
  if (live === was && mood === e.dataset.mood) return;
  e.dataset.mood = mood;
  if (live) { e.dataset.live = ''; e.classList.remove('still'); return act(e, mood); }
  clearTimeout(doing.get(e)?.timer);
  doing.delete(e);
  delete e.dataset.live;
  e.classList.add('still');
  if (e.firstElementChild) { drawn(e).dataset.mood = mood; drawn(e).classList.remove('talk'); }
}

/* ---- drawing a list without starting the portraits again ---- */
/** The HTML each piece was made from. @type {WeakMap<Element, string>} */
const made = new WeakMap();
/** Put one piece in its place. The portrait of a message that changes stays, and only changes mood. @param {Element} box @param {number} i @param {string} html one element */
export function place(box, i, html) {
  const old = box.children[i];
  if (old && made.get(old) === html) return;
  const t = document.createElement('template');
  t.innerHTML = html;
  const now = t.content.firstElementChild, face = ':scope>.side>.face', a = /** @type {HTMLElement} */ (old?.querySelector(face)), b = /** @type {HTMLElement} */ (now.querySelector(face));
  if (a && b && a.dataset.who === b.dataset.who) {
    change(a, b.dataset);
    a.nextElementSibling.replaceWith(b.nextElementSibling);
    // The rest is replaced, and the portrait never leaves the page: its movement would start again.
    const side = old.querySelector(':scope>.side');
    while (side.nextSibling) side.nextSibling.remove();
    now.querySelector(':scope>.side').remove();
    old.append(...now.childNodes);
    made.set(old, html);
    return;
  }
  if (old) old.replaceWith(now); else box.append(now);
  made.set(now, html);
  wake(now);
}
/** @param {Element} box @param {string[]} list one element each */
export function fill(box, list) {
  list.forEach((html, i) => place(box, i, html));
  while (box.children.length > list.length) box.lastElementChild.remove();
}
/** The teacher of the last message is speaking. @param {Element} box */
export const speaking = (box, ms = 900) => { const e = box.lastElementChild?.querySelector('.face[data-live]'); if (e) speak(e, ms); };

/* ---- the portrait, big ---- */
const photo = $('foto');
photo.addEventListener('click', e => { if (e.target === photo) photo.close(); });
photo.addEventListener('close', () => photo.replaceChildren());
/** @returns {boolean} true when the click was for a portrait */
export function portraitClick(d, b) {
  if (d.photo) {
    const n = L.teacherName(teacherOf(d.photo)), mood = b.querySelector('.face')?.dataset.mood;
    photo.innerHTML = `<button type="button" class="big" data-do="gesture" aria-label="Un altro gesto">${face(d.photo, mood === 'think' ? 'calm' : mood, { live: true, big: true })}</button><div class="cap"><b ${n.native ? `lang="${L.id}"` : ''}>${esc(n.text)}</b><button type="button" data-do="photoend">Chiudi</button></div>`;
    photo.showModal();
    act(photo.querySelector('.face'), mood === 'think' ? 'calm' : mood);
  } else if (d.do === 'gesture') {
    const e = b.querySelector('.face'), all = ['extra', 'more', 'hello', 'happy'], i = +(e.dataset.turn || 0);
    e.dataset.turn = String(i + 1);
    act(e, all[i % all.length]);
  } else if (d.do === 'photoend') photo.close();
  else return false;
  return true;
}
