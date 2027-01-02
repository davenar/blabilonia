/** The instruments. Every sound is made here, from nothing: no files, no licences. They work on a live audio context and on an offline one. */

const hz = n => 440 * 2 ** ((n - 69) / 12);
/** Long to make on a slow phone, so made once for each context. @param {(c: BaseAudioContext) => AudioBuffer} make */
function once(make) {
  /** @type {WeakMap<BaseAudioContext, AudioBuffer>} */
  const made = new WeakMap();
  return c => { if (!made.has(c)) made.set(c, make(c)); return made.get(c); };
}
const noise = once(c => {
  const b = c.createBuffer(1, c.sampleRate * 4, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
});
/** What is left of a clap in a small room. */
const echo = once(c => {
  const b = c.createBuffer(2, c.sampleRate * 2, c.sampleRate);
  for (const ch of [0, 1]) {
    const d = b.getChannelData(ch);
    for (let i = 0, y = 0; i < d.length; i++) { y += 0.45 * ((Math.random() * 2 - 1) - y); d[i] = y * Math.exp(-i / c.sampleRate * 3.2); }
  }
  return b;
});

/** Where the sounds go: straight, and through a small room. @param {BaseAudioContext} c @param {AudioNode} out @param {number} wet how much of the room is heard */
export function room(c, out, wet) {
  const dry = c.createGain(), send = c.createGain(), v = c.createConvolver();
  v.buffer = echo(c);
  send.gain.value = wet;
  dry.connect(out); dry.connect(send); send.connect(v); v.connect(out);
  return dry;
}

/** For the speaker of a phone, which has no lows: music lives there and would sink, while the effects stay. Cuts what would be lost and lifts the middle. @param {BaseAudioContext} c @param {AudioNode} out */
export function forPhone(c, out) {
  const cut = c.createBiquadFilter(), lift = c.createBiquadFilter();
  cut.type = 'highpass'; cut.frequency.value = 180;
  lift.type = 'peaking'; lift.frequency.value = 1100; lift.Q.value = 0.6; lift.gain.value = 6;
  cut.connect(lift); lift.connect(out);
  return cut;
}

/* ---- the pieces they are made of: context, out, time in seconds ---- */
/** Loudness: up to g in a seconds, then down in d. */
export function env(c, out, t, g, a, d, pan = 0) {
  const e = c.createGain();
  e.gain.setValueAtTime(0, t);
  e.gain.linearRampToValueAtTime(g, t + a);
  e.gain.exponentialRampToValueAtTime(g * 0.001, t + a + d);
  e.gain.linearRampToValueAtTime(0, t + a + d + 0.02);
  if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; e.connect(p); p.connect(out); } else e.connect(out);
  return e;
}
export function tone(c, to, t, f, d, type = 'sine', f2 = 0) {
  const o = c.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  o.connect(to);
  o.start(t);
  o.stop(t + d + 0.05);
  return o;
}
export function hiss(c, to, t, d, type, f, q = 1) {
  const s = c.createBufferSource(), l = c.createBiquadFilter();
  s.buffer = noise(c);
  s.loop = true;
  l.type = type; l.frequency.value = f; l.Q.value = q;
  s.connect(l); l.connect(to);
  s.start(t, Math.random() * 3);
  s.stop(t + d);
}
const low = (c, out, f) => { const l = c.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = f; l.connect(out); return l; };

/* ---- the instruments: context, out, time, note as in MIDI (69 is the A of 440 Hz), loudness ---- */
/** An electric piano, closed and round. */
export function keys(c, out, t, n, d, g, pan = 0) {
  const f = hz(n), l = low(c, out, 1700), e = env(c, l, t, g, 0.008, d, pan);
  tone(c, e, t, f, d);
  tone(c, env(c, l, t, g * 0.22, 0.005, d * 0.6, pan), t, f * 2.004, d);
  tone(c, env(c, l, t, g * 0.1, 0.002, 0.12, pan), t, f * 6.9, 0.15);
}
/** One wave bends another, as in the keyboards of the eighties: bells of stations and consoles. */
export function fm(c, out, t, n, d, g, { ratio = 4, index = 1.6, fade = 0.25, pan = 0 } = {}) {
  const f = hz(n), o = tone(c, env(c, out, t, g, 0.003, d, pan), t, f, d), m = c.createOscillator(), k = c.createGain();
  m.frequency.value = f * ratio;
  k.gain.setValueAtTime(f * ratio * index, t);
  k.gain.exponentialRampToValueAtTime(f * 0.01, t + d * fade + 0.05);
  m.connect(k); k.connect(o.frequency);
  m.start(t); m.stop(t + d + 0.05);
  tone(c, env(c, out, t, g * 0.3, 0.003, d * 0.7, pan), t, f * 2.002, d);
}
export function marimba(c, out, t, n, g, pan = 0) {
  const f = hz(n);
  tone(c, env(c, out, t, g, 0.002, 0.42, pan), t, f, 0.45);
  tone(c, env(c, out, t, g * 0.25, 0.001, 0.09, pan), t, f * 3.98, 0.12);
  tone(c, env(c, out, t, g * 0.07, 0.001, 0.025, pan), t, f * 9.6, 0.05);
}
/** The chip of an old console, with the edges taken off. */
export const chip = (c, out, t, n, d, g) => { tone(c, env(c, low(c, out, Math.min(5200, hz(n) * 4)), t, g, 0.004, d), t, hz(n), d, 'square'); };
/** A soft lead that holds its notes. */
export function lead(c, out, t, n, d, g) {
  const f = hz(n), e = c.createGain(), v = c.createOscillator(), k = c.createGain();
  e.connect(low(c, out, 2100));
  e.gain.setValueAtTime(0, t);
  e.gain.linearRampToValueAtTime(g, t + 0.02);
  e.gain.linearRampToValueAtTime(g * 0.7, t + d * 0.8);
  e.gain.linearRampToValueAtTime(0, t + d + 0.08);
  v.frequency.value = 5.4;
  k.gain.setValueAtTime(0, t);
  k.gain.linearRampToValueAtTime(f * 0.005, t + 0.4);
  v.connect(k);
  v.start(t); v.stop(t + d + 0.1);
  for (const [type, a, r] of /** @type {[OscillatorType, number, number][]} */ ([['triangle', 0.8, 1], ['square', 0.14, 1.003]])) {
    const o = c.createOscillator(), h = c.createGain();
    o.type = type; o.frequency.value = f * r; h.gain.value = a;
    k.connect(o.frequency); o.connect(h); h.connect(e);
    o.start(t); o.stop(t + d + 0.1);
  }
}
/** Long chords behind everything. */
export function pad(c, out, t, ns, d, g) {
  const e = c.createGain(), l = low(c, e, 820);
  e.connect(out);
  e.gain.setValueAtTime(0, t);
  e.gain.linearRampToValueAtTime(g, t + 0.5);
  e.gain.setValueAtTime(g, t + d - 0.1);
  e.gain.linearRampToValueAtTime(0, t + d + 0.5);
  for (const n of ns) for (const x of [-4, 5]) {
    const o = c.createOscillator();
    o.type = 'sawtooth'; o.frequency.value = hz(n); o.detune.value = x;
    o.connect(l);
    o.start(t); o.stop(t + d + 0.6);
  }
}
export function bass(c, out, t, n, d, g) {
  const l = low(c, out, 900);
  l.frequency.setValueAtTime(900, t);
  l.frequency.exponentialRampToValueAtTime(260, t + 0.18);
  tone(c, env(c, l, t, g, 0.006, d), t, hz(n), d, 'triangle');
}
export const kick = (c, out, t, g) => { tone(c, env(c, out, t, g, 0.003, 0.15), t, 115, 0.2, 'sine', 46); };
export const snare = (c, out, t, g) => { hiss(c, env(c, out, t, g, 0.002, 0.11), t, 0.15, 'bandpass', 2000, 0.6); tone(c, env(c, out, t, g * 0.6, 0.002, 0.06), t, 190, 0.1); };
export const hat = (c, out, t, g) => hiss(c, env(c, out, t, g, 0.002, 0.035), t, 0.055, 'highpass', 7000);
export const rim = (c, out, t, g) => { tone(c, env(c, out, t, g, 0.001, 0.03), t, 1720, 0.05); tone(c, env(c, out, t, g * 0.5, 0.001, 0.02), t, 820, 0.04); };
