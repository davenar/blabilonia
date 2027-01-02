/**
 * Effects, jingles and background music, in the sounds of the language. All off on request, never over the voice.
 * Browsers let a page sound only after a touch: until then nothing is made.
 */
import { L } from './language.js';
import { forPhone, room } from './synth.js';
import { $, mem } from './util.js';
import { onReading, reading } from './voice.js';

/** @typedef {'right'|'wrong'|'turn'|'stamp'|'done'|'gold'} Effect */
/** @typedef {Record<Effect, (c: BaseAudioContext, out: AudioNode, t: number) => void>} Effects */
/** @typedef {{id: string, name: string, bpm: number, bars: number, room: number, bar: (c: BaseAudioContext, out: AudioNode, start: number, beat: number, bar: number, round: number) => void}} Song `bar` plays one bar of four beats; `round` counts how many times the piece began again */

const JINGLES = ['done', 'gold'];
/** How loud, chosen by ear: the music stays well under the effects. */
const LOUD = 0.9, SOFT = 0.3, SOFT_PHONE = 0.45;
const phone = matchMedia('(hover:none) and (pointer:coarse)');

export const effects = () => mem.get('effetti') !== 'no';
export const jingles = () => mem.get('musichette') !== 'no';
/** The song chosen, undefined for none. Nobody hears music who did not ask for it. */
export const song = () => L?.music.find(s => s.id === mem.get('musica'));
export const toggleEffects = () => { mem.set('effetti', effects() ? 'no' : 'si'); play('right'); };
export const toggleJingles = () => { mem.set('musichette', jingles() ? 'no' : 'si'); play('done'); };
/** The volume of the music, 0 to 100: speakers and headphones are all different. In the middle it is as it was chosen. */
export const volume = () => { const v = parseInt(mem.get('volume') ?? '', 10); return v >= 0 && v <= 100 ? v : 50; };
export const setVolume = v => { mem.set('volume', String(v)); level(); };
const soft = () => (phone.matches ? SOFT_PHONE : SOFT) * (volume() / 50) ** 1.2;
export const setSong = id => { mem.set('musica', id); tune(); };

/** @type {AudioContext} */
let c = null;
/** @type {AudioNode} */
let fx, all;
/** The user has touched the page. */
let awake = false;
/** When the last effect is over, and until when the music makes way for a jingle. */
let free = 0, aside = 0;
/** @type {{song: Song, gain: GainNode, timer: any}} */
let on = null;
/** @type {any} */
let idle;

/** A page that is being closed refuses: nothing to do about it. */
const run = () => { c?.resume().catch(() => {}); }, rest = () => { c?.suspend().catch(() => {}); };
/** @returns {boolean} whether there is something to play on */
function ready() {
  if (!awake || document.hidden) return false;
  try {
    if (!c) {
      c = new (window.AudioContext || /** @type {any} */ (window).webkitAudioContext)();
      const top = c.createDynamicsCompressor(), loud = c.createGain();
      // A ceiling, for when an effect falls on a full bar.
      top.threshold.value = -8; top.ratio.value = 12;
      loud.gain.value = LOUD;
      loud.connect(top); top.connect(c.destination);
      all = top; fx = room(c, loud, 0.25);
    }
    run();
    // An open context keeps the phone working even in silence.
    clearTimeout(idle);
    idle = setTimeout(() => { if (!on) rest(); }, 8000);
    return true;
  } catch { return false; }
}

/** @param {Effect} name @param {number} [wait] seconds from now */
export function play(name, wait = 0) {
  const jingle = JINGLES.includes(name);
  if (!L || !(jingle ? jingles() : effects()) || reading() || !ready()) return;
  // A jingle lets the sound before it finish; more than one in the queue is too many.
  const now = c.currentTime + 0.02, t = Math.max(now + wait, jingle ? free : 0);
  if (t > now + 2.5) return;
  L.sounds[name](c, fx, t);
  free = Math.max(free, t + (jingle ? 1.9 : 0.3));
  if (jingle) { aside = free; level(); setTimeout(level, (free - now) * 1000); }
}

/** The music goes silent under the voice, and low under a jingle. */
function level() { on?.gain.gain.setTargetAtTime(reading() ? 0 : aside > c.currentTime + 0.1 ? soft() * 0.15 : soft(), c.currentTime, 0.2); }
function silence() {
  if (!on) return;
  const g = on.gain;
  clearInterval(on.timer);
  g.gain.setTargetAtTime(0, c.currentTime, 0.2);
  setTimeout(() => g.disconnect(), 1500);
  on = null;
}
/** Start, change or stop the music, for the screen and the choice of now. In Lezione there is none. */
export function tune() {
  const s = $('lezione').hidden ? song() : undefined;
  if (on?.song === s) return;
  silence();
  if (!s || !ready()) return;
  const gain = c.createGain(), out = room(c, gain, s.room), beat = 60 / s.bpm;
  gain.gain.value = 0;
  gain.connect(phone.matches ? forPhone(c, all) : all);
  let n = 0, t = c.currentTime + 0.15;
  // One bar at a time, a little ahead.
  const fill = () => { for (; t < c.currentTime + 3; n++, t += 4 * beat) s.bar(c, out, t, beat, n % s.bars, n / s.bars | 0); };
  on = { song: s, gain, timer: setInterval(fill, 700) };
  fill();
  level();
}

export function startSounds() {
  const touched = () => { awake = true; tune(); };
  for (const e of ['click', 'keydown']) addEventListener(e, touched, { once: true, capture: true });
  onReading(level);
  // The app behind another one is silent.
  document.addEventListener('visibilitychange', () => { if (document.hidden) rest(); else if (on) run(); else tune(); });
}
