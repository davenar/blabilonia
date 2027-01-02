/** Reading aloud in Claude's voice: when a button is pressed, and the short reactions of the teacher. Where the voice is missing no button shows. */
import { voice } from './claude.js';
import { $, esc, mem, root, toast } from './util.js';

const SPEAKER = '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/><path d="M15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round"/></svg>';
/** What is being read, '' when silent. */
let now = '', lang = '';
/** On Firefox and on the phone Claude draws its own sound button, off every time the app opens. */
const sound = { theirs: false, on: false };

/** The button that reads a text. @param {string} text as the language wants it read @param {string} id language @param {string} [as] one of Claude's voices, else the user's own */
export const ear = (text, id, as = '') => text ? `<button type="button" class="ear" data-say="${esc(text)}" data-in="${esc(id)}" ${as ? `data-as="${esc(as)}"` : ''} aria-pressed="${text === now && id === lang}" aria-label="Ascolta">${SPEAKER}</button>` : '';
function mark(text, id = '') {
  now = text; lang = id;
  document.querySelectorAll('.ear').forEach((/** @type {any} */ e) => e.setAttribute('aria-pressed', String(!!text && e.dataset.say === text && e.dataset.in === id)));
}

export const slowly = () => mem.get('voce') === 'lenta';
/** The reactions of the teacher are read by themselves, unless the user says no. */
export const aloud = () => mem.get('reazioni') !== 'no';
export const toggleVoice = () => { mem.set('voce', slowly() ? 'normale' : 'lenta'); };
export const toggleAloud = () => { mem.set('reazioni', aloud() ? 'no' : 'si'); };

/** The strip that shows where to tap to turn the sound on. A popover, so an open card does not cover it. */
const asking = () => $('suono').matches(':popover-open');
const strip = open => { if (open !== asking()) $('suono').togglePopover(open); };
/** @type {any} */
let giveUp;
/** Ask for the sound, or stop asking. The place is fixed because Claude's button stays there once it is on. */
function ask(open) {
  clearTimeout(giveUp);
  strip(open);
  voice.place(open ? $('suonoqui') : null);
  if (open) giveUp = setTimeout(() => { mark(''); ask(false); }, 30000);
}

/** The reading going on. */
let busy = null, tell = () => {};
export const reading = () => !!busy;
/** @param {() => void} f called when a reading starts and when it ends */
export const onReading = f => { tell = f; };
/** Stop what is being read. */
export const hush = () => { if (!busy) return; busy = null; mark(''); voice.stop(); tell(); };
/** @param {string} text @param {string} id @param {string} as @param {boolean} [quiet] nobody asked for it: a failure is not worth a message */
async function read(text, id, as, quiet) {
  const me = busy = {};
  tell();
  const code = await voice.speak(text, { language: id, rate: slowly() ? 0.75 : 1, ...(as ? { voice: as } : {}) });
  // Another button may have taken its place in the meantime.
  if (busy === me) { busy = null; tell(); }
  if (now === text && lang === id) mark('');
  if (code === 'not_granted' || code === 'unavailable') delete root.dataset.voce;
  if (quiet) return;
  if (code === 'unavailable') toast('La voce non è disponibile.');
  else if (code === 'rate_limited') toast('Hai raggiunto il limite della voce. Riprova più tardi.');
  else if (code === 'upstream_error') toast('La voce non è partita. Riprova.');
}
/** The voice of what is waiting for the sound. */
let waiting = '';
function say(text, id, as) {
  if (now === text && lang === id) {
    if (asking()) { mark(''); ask(false); } else voice.stop();
    return;
  }
  mark(text, id);
  // With the sound off Claude refuses at once: wait for the button, then read.
  if (sound.theirs && !sound.on) { waiting = as; ask(true); } else read(text, id, as);
}
/** A reaction that starts by itself. Silent with the sound off, or while the user is listening to something. */
export function react(text, id, as = '') {
  if (!text || !aloud() || now || root.dataset.voce === undefined || (sound.theirs && !sound.on)) return;
  mark(text, id);
  read(text, id, as, true);
}
/** At the start of a lesson: where the sound has to be turned on, say it once. */
export function askForSound() { if (aloud() && root.dataset.voce !== undefined && sound.theirs && !sound.on && !asking()) ask(true); }

/** @returns {boolean} true when the click was for the voice */
export function voiceClick(d) {
  if (!d.say) return false;
  say(d.say, d.in, d.as || '');
  return true;
}

export async function startVoice() {
  // A tap on a button must not close the keyboard.
  document.addEventListener('mousedown', e => { if (/** @type {Element} */ (e.target).closest('.ear')) e.preventDefault(); });
  if (!await voice.ready()) return;
  voice.onSound(({ drawn, on }) => {
    const was = sound.on;
    sound.theirs ||= drawn; sound.on = on;
    root.toggleAttribute('data-suono', sound.theirs && on);
    if (on && asking()) { clearTimeout(giveUp); strip(false); if (now) read(now, lang, waiting); }
    // Turned off by the user: the button goes away until it is needed.
    else if (was && !on) voice.place(null);
  });
  sound.theirs = await voice.place(null) || sound.theirs;
  root.dataset.voce = '';
}
