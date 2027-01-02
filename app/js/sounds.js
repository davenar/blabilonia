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
/** The choice just made, should the device not keep it. @type {string|null} */
let picked = null;
/** The song chosen, undefined for none. The first one until the user says otherwise. */
export const song = () => { const id = picked ?? mem.get('musica'); return id === null ? L?.music[0] : L?.music.find(s => s.id === id); };
export const toggleEffects = () => { mem.set('effetti', effects() ? 'no' : 'si'); play('right'); };
export const toggleJingles = () => { mem.set('musichette', jingles() ? 'no' : 'si'); play('done'); };
/** @typedef {'effetti'|'musichette'|'musica'} Kind */
const KEPT = { effetti: 'volumeEffetti', musichette: 'volumeMusichette', musica: 'volume' };
/** The volume of each, 0 to 100: speakers and headphones are all different. @param {Kind} k */
export const volume = k => { const v = parseInt(mem.get(KEPT[k]) ?? '', 10); return v >= 0 && v <= 100 ? v : 50; };
/** In the middle it is as it was chosen by ear. @param {Kind} k */
export const share = k => (volume(k) / 50) ** 1.2;
/** @param {Kind} k @param {number} v */
export const setVolume = (k, v) => { mem.set(KEPT[k], String(v)); loudness(); level(); };
const soft = () => (phone.matches ? SOFT_PHONE : SOFT) * share('musica');
export const setSong = id => { picked = id; mem.set('musica', id); tune(); };

/** @type {AudioContext} */
let c = null;
/** @type {AudioNode} */
let all;
/** Effects and jingles, each with its loudness. @type {Record<string, {out: AudioNode, gain: GainNode}>} */
let ways = {};
const loudness = () => { for (const k of Object.keys(ways)) ways[k].gain.gain.value = LOUD * share(/** @type {Kind} */ (k)); };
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
      const top = c.createDynamicsCompressor();
      // A ceiling, for when an effect falls on a full bar.
      top.threshold.value = -8; top.ratio.value = 12;
      top.connect(c.destination);
      all = top;
      for (const k of ['effetti', 'musichette']) { const gain = c.createGain(); gain.connect(top); ways[k] = { gain, out: room(c, gain, 0.25) }; }
      loudness();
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
  L.sounds[name](c, ways[jingle ? 'musichette' : 'effetti'].out, t);
  free = Math.max(free, t + (jingle ? 1.9 : 0.3));
  if (jingle) { aside = free; level(); }
}

/** The music goes silent under the voice, and low under a jingle. @param {boolean} [rise] from nothing, slowly */
function level(rise) {
  if (!on) return;
  const g = on.gain.gain, t = c.currentTime, under = !reading() && aside > t;
  g.cancelScheduledValues(t);
  if (rise) g.setValueAtTime(0, t);
  g.setTargetAtTime(reading() ? 0 : under ? soft() * 0.15 : soft(), t, rise ? 0.9 : 0.2);
  // On the clock of the audio, which may start later than that of the page.
  if (under) g.setTargetAtTime(soft(), aside, 0.5);
}
/** @param {number} slow how gently it fades */
function silence(slow) {
  if (!on) return;
  const g = on.gain;
  clearInterval(on.timer);
  g.gain.cancelScheduledValues(c.currentTime);
  g.gain.setTargetAtTime(0, c.currentTime, slow);
  setTimeout(() => g.disconnect(), slow * 7000);
  on = null;
}
/** Start, change or stop the music, for the screen and the choice of now. It leaves as soon as one talks with a teacher: that is when the bar of the lesson shows. */
export function tune() {
  const talking = [['lezione', 'lbar'], ['test', 'tbar']].some(l => l.every(i => !$(i).hidden)), s = talking ? undefined : song();
  if (on?.song === s) return;
  silence(s ? 0.2 : 0.6);
  if (!s || !ready()) return;
  const gain = c.createGain(), out = room(c, gain, s.room), beat = 60 / s.bpm;
  gain.gain.value = 0;
  gain.connect(phone.matches ? forPhone(c, all) : all);
  let n = 0, t = c.currentTime + 0.15;
  // One bar at a time, a little ahead.
  const fill = () => { for (; t < c.currentTime + 3; n++, t += 4 * beat) s.bar(c, out, t, beat, n % s.bars, n / s.bars | 0); };
  on = { song: s, gain, timer: setInterval(fill, 700) };
  fill();
  level(true);
}

export function startSounds() {
  const touched = () => { awake = true; tune(); };
  for (const e of ['click', 'keydown']) addEventListener(e, touched, { once: true, capture: true });
  onReading(() => level());
  // The app behind another one is silent.
  document.addEventListener('visibilitychange', () => { if (document.hidden) rest(); else if (on) { run(); level(true); } else tune(); });
}
