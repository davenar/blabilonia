/**
 * Claude's app closes the page when Android's back key is pressed, and the page cannot know.
 * So where the user is stays on this device, and for half an hour the app opens again there.
 */
import { mem } from './util.js';

const LONG = 30 * 60 * 1000;
/** @param {() => any} state plain data */
export function keepPlace(state) {
  const keep = () => mem.set('ripresa', JSON.stringify({ ...state(), quando: Date.now() }));
  // Soon after every touch, and again when the card has finished turning: the page may be closed without a word.
  for (const e of ['click', 'submit', 'keydown', 'hashchange']) addEventListener(e, () => { setTimeout(keep); setTimeout(keep, 700); });
  addEventListener('pagehide', keep);
  document.addEventListener('visibilitychange', () => { if (document.hidden) keep(); });
}
/** @returns {any} what was kept, null when there is nothing or it is old */
export function lastPlace() {
  try {
    const o = JSON.parse(mem.get('ripresa') || 'null'), ago = Date.now() - o?.quando;
    return ago >= 0 && ago < LONG ? o : null;
  } catch { return null; }
}
