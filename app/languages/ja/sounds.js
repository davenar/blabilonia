/** How Japanese sounds: consoles, ticket gates, train doors, and music for cafés, konbini and the last train. Every tune was written for this app. */
import { bass, chip, env, fm, hat, hiss, keys, kick, lead, marimba, pad, rim, snare, tone } from '../../js/synth.js';

const inTurn = (f, notes, gap) => notes.forEach((n, i) => f(n, i * gap, i));

/** @type {import('../../js/sounds.js').Effects} */
export const SOUNDS = {
  // The choice confirmed in a menu, and the choice taken back.
  right: (c, o, t) => { marimba(c, o, t, 79, 0.34); marimba(c, o, t + 0.075, 86, 0.4); chip(c, o, t + 0.075, 98, 0.12, 0.035); },
  wrong: (c, o, t) => { marimba(c, o, t, 67, 0.4); marimba(c, o, t + 0.09, 62, 0.42); },
  turn: (c, o, t) => inTurn((n, x) => { chip(c, o, t + x, n, 0.06, 0.2); marimba(c, o, t + x, n, 0.16); }, [74, 79, 86], 0.03),
  // The stamps that collectors find in every station.
  stamp: (c, o, t) => { kick(c, o, t, 0.6); rim(c, o, t, 0.3); fm(c, o, t + 0.1, 86, 0.5, 0.16); },
  // The doors of a train.
  done: (c, o, t) => [[76, 0], [72, 0.2], [76, 0.4], [79, 0.6], [84, 0.86]].forEach(([n, x]) => fm(c, o, t + x, n, 1, 0.22, { ratio: 2, index: 0.9 })),
  // A slot machine that pays.
  gold: (c, o, t) => {
    inTurn((n, x, i) => fm(c, o, t + x, n, 0.5, 0.15, { pan: i % 2 ? 0.4 : -0.4 }), [84, 88, 91, 88, 91, 96, 91, 96, 100], 0.075);
    for (const n of [72, 76, 79, 86]) fm(c, o, t + 0.72, n, 1.6, 0.11);
  },
};

/* ---- music, written bar by bar: a tune is [beat, note, beats]. Now and then it rests, so that it does not tire ---- */
const pick = a => a[Math.random() * a.length | 0];
/** Nobody plays exactly on time, or always as loud. */
const late = () => Math.random() * 0.012, vary = g => g * (0.85 + Math.random() * 0.3);

const CAFE = [[41, 57, 60, 64, 67], [43, 59, 62, 64, 69], [40, 55, 59, 62, 67], [45, 55, 60, 64, 67]];
const CAFE_TUNE = [72, 74, 76, 79, 81, 84];
let step = 3;
/** A walk up and down a few notes, never the same. */
const walk = () => { step = Math.max(0, Math.min(CAFE_TUNE.length - 1, step + pick([-2, -1, -1, 1, 1, 2]))); return CAFE_TUNE[step]; };

const SHOP = [[43, 59, 62, 67], [42, 57, 62, 66], [40, 55, 59, 62], [47, 54, 57, 62], [48, 55, 59, 64], [47, 55, 59, 62], [45, 55, 60, 64], [38, 54, 57, 60]];
const SHOP_TUNE = [
  [[0, 74, 0.5], [0.5, 71, 0.5], [1, 74, 0.5], [1.5, 79, 1], [2.5, 78, 0.5], [3, 76, 0.8]], [[0, 78, 1], [1, 74, 0.5], [1.5, 69, 1], [2.5, 74, 1]],
  [[0, 76, 0.5], [0.5, 74, 0.5], [1, 76, 0.5], [1.5, 79, 1], [2.5, 76, 0.5], [3, 74, 0.8]], [[0, 74, 1], [1, 69, 1], [2, 71, 1.7]],
  [[0, 72, 0.5], [0.5, 76, 0.5], [1, 79, 1], [2, 83, 1], [3, 79, 0.8]], [[0, 79, 1], [1, 74, 1], [2, 71, 1], [3, 74, 0.8]],
  [[0, 76, 1], [1, 72, 0.5], [1.5, 76, 1], [2.5, 81, 0.5], [3, 79, 0.8]], [[0, 78, 2], [2.5, 76, 0.5], [3, 74, 0.7]],
];
const NIGHT = [[41, 57, 60, 64, 67], [43, 57, 59, 64, 65], [40, 55, 59, 62, 67], [45, 55, 59, 60, 64], [38, 57, 60, 64, 65], [43, 57, 60, 62, 65], [36, 55, 59, 62, 64], [40, 56, 59, 62, 67]];
const NIGHT_TUNE = [
  [[1, 76], [1.5, 79], [2.5, 76], [3.5, 74]], [[1, 74], [1.5, 71], [2.5, 74, 1.5]], [[1, 71], [1.5, 74], [2.5, 79], [3.5, 76]], [[0.5, 76], [1, 72], [2, 71, 2]],
  [[1, 77], [1.5, 76], [2.5, 72], [3.5, 74]], [[1, 72], [2, 74], [3, 77]], [[0, 76, 3]], [[2, 79], [2.5, 76], [3, 74], [3.5, 71]],
];

/** @type {import('../../js/sounds.js').Song[]} */
export const MUSIC = [
  { id: 'caffe', name: 'Caffè', bpm: 72, bars: 4, room: 0.35, bar(c, o, s, b, m) {
    CAFE[m].forEach((n, i) => {
      keys(c, o, s + i * 0.018, n, i ? 3 : 2.4, i ? 0.07 : 0.15, i ? i * 0.15 - 0.4 : 0);
      if (i > 1) keys(c, o, s + 2.5 * b + i * 0.012, n, 1.1, 0.045, i * 0.15 - 0.4);
    });
    for (let q = 0; q < 4; q++) {
      const t = s + q * b;
      if (q % 2 === 0) tone(c, env(c, o, t, 0.16, 0.004, 0.16), t, 105, 0.2, 'sine', 48); else hiss(c, env(c, o, t, 0.06, 0.004, 0.11), t, 0.15, 'bandpass', 1900, 0.7);
      for (const h of [0, 0.58]) hiss(c, env(c, o, t + h * b, h ? 0.014 : 0.022, 0.002, 0.04), t + h * b, 0.06, 'highpass', 6500);
    }
    for (let q = 0; q < 4; q += pick([0.58, 1, 1, 1.58])) if (Math.random() < 0.45) keys(c, o, s + q * b, walk(), 1.2, 0.055, 0.25);
  } },
  { id: 'konbini', name: 'Konbini', bpm: 108, bars: 8, room: 0.22, bar(c, o, s, b, m, round) {
    const [r, ...ch] = SHOP[m], at = x => s + x * b + late();
    for (const [x, g] of [[0, 0.22], [1, 0.12], [1.5, 0.16], [2.5, 0.14], [3, 0.16]]) bass(c, o, at(x), r, 0.3, g);
    [0, 1, 2, 1, 0, 1, 2, 1].forEach((i, x) => fm(c, o, at(x / 2), ch[i] + 12, 0.5, vary(0.035), { ratio: 2, index: 0.6, pan: -0.3 }));
    ch.forEach(n => keys(c, o, at(0), n, 1.6, 0.05));
    kick(c, o, at(0), 0.17); kick(c, o, at(2.5), 0.11); snare(c, o, at(1), 0.045); snare(c, o, at(3), 0.045);
    for (let x = 0; x < 4; x += 0.5) hat(c, o, at(x), 0.014);
    if (round % 4 < 2) for (const [x, n, d] of SHOP_TUNE[m]) lead(c, o, at(x), n, d * b * 0.9, 0.075);
    else if (round % 4 === 2) for (const [x, n] of SHOP_TUNE[m]) fm(c, o, at(x), n + 12, 0.8, 0.06, { ratio: 2, index: 0.8, pan: 0.2 });
  } },
  { id: 'treno', name: 'Ultimo treno', bpm: 84, bars: 8, room: 0.22, bar(c, o, s, b, m, round) {
    const [r, ...ch] = NIGHT[m], at = x => s + x * b + late();
    pad(c, o, at(0), ch, 4 * b, 0.022);
    ch.forEach((n, i) => { keys(c, o, at(0) + i * 0.02, n, 2.2, 0.055, i * 0.2 - 0.3); keys(c, o, at(2.5) + i * 0.01, n, 0.8, 0.035, i * 0.2 - 0.3); });
    for (const [x, n, g] of [[0, r, 0.24], [0.75, r, 0.12], [1.5, r + 12, 0.12], [2.5, r, 0.18], [3.5, r + 7, 0.1]]) bass(c, o, at(x), n, 0.4, g);
    kick(c, o, at(0), 0.18); kick(c, o, at(2.5), 0.13); snare(c, o, at(1), 0.05); snare(c, o, at(3), 0.05);
    for (let x = 0; x < 4; x += 0.5) hat(c, o, at(x), x % 1 ? 0.016 : 0.01);
    // The bells of a station, far away.
    if (m % 2) [3, 2, 1, 2].forEach((i, x) => fm(c, o, at(2 + x / 4), ch[i] + 24, 0.9, 0.022, { pan: 0.45 }));
    if (round % 3 < 2) for (const [x, n, d] of NIGHT_TUNE[m]) fm(c, o, at(x), n, (d || 0.9) * b + 0.3, vary(0.07), { ratio: 1, index: 0.8, pan: 0.1 });
  } },
];
