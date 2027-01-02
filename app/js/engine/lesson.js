/**
 * What the teacher writes, and what the app learns from it. No page here.
 *
 * A message is made of lines:
 *   ! sentence | transcription | Italian     a short reaction, always first
 *   > sentence | transcription | Italian     a sentence in the language
 *   anything else                            the teacher talking in Italian
 *   ---                                      then one line of JSON for the app, never shown
 */

/** @typedef {{t: 'react'|'say'|'text', text: string, ro?: string, it?: string}} Part */
/** @typedef {[string, string, string]} Word how it is written, how it is read, as the student wrote it */
/** @typedef {{id: string, name: string, error: string, jp: string, ro: string}} Mistake */
/** @typedef {{words: Word[], mistakes: Mistake[], right: string[], done: string, next: string, title: string, close: boolean, tastes?: string[]}} Notes */

const MARK = { '!': /** @type {const} */ ('react'), '>': /** @type {const} */ ('say') };
const clip = (s, n) => (typeof s === 'string' ? s.trim().slice(0, n) : '');
const list = x => (Array.isArray(x) ? x : []);
const isId = s => typeof s === 'string' && /^[a-z0-9][a-z0-9-]{0,39}$/.test(s);

/** The part to show, also while it is still arriving. @param {string} raw @returns {Part[]} */
export function parts(raw) {
  const out = [], shown = raw.split(/^\s*---/m)[0];
  for (const line of shown.split('\n').map(l => l.replace(/\*\*/g, '').trim())) {
    // Dashes alone are the separator on its way.
    if (!line || /^-+$/.test(line)) continue;
    const t = MARK[line[0]];
    if (!t) { out.push({ t: 'text', text: line }); continue; }
    const [text, ro = '', it = ''] = line.slice(1).split('|').map(x => x.trim());
    if (text) out.push({ t, text, ro, it });
  }
  return out;
}
/** The reaction, once its line is complete. @param {string} raw @param {boolean} [whole] the message has ended */
export function reaction(raw, whole) {
  const s = raw.trimStart(), end = s.indexOf('\n');
  if (s[0] !== '!' || (end < 0 && !whole)) return '';
  const p = parts(end < 0 ? s : s.slice(0, end))[0];
  return p?.t === 'react' ? p.text : '';
}

/** The JSON after the line of dashes, {} when there is none. @param {string} raw */
function tail(raw) {
  const t = raw.split(/^\s*---.*$/m).slice(1).join('\n');
  try { return JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)) || {}; } catch { return {}; /* the message is still good to read */ }
}
/** What the teacher understood in the starting test. @param {string} raw @returns {{can: string, note: string}} */
export const verdict = raw => { const d = tail(raw); return { can: clip(d.sa, 60), note: clip(d.nota, 200) }; };

/** The notes for the app. Whatever is missing or has the wrong shape is left out. @param {string} raw @returns {Notes} */
export function notes(raw) {
  const d = tail(raw), tastes = list(d.gusti).map(g => clip(g, 60)).filter(Boolean).slice(0, 3);
  return {
    words: list(d.usate).filter(w => Array.isArray(w) && w.length === 3 && w.every(x => typeof x === 'string' && x.trim())).slice(0, 20).map(w => /** @type {Word} */ (w.map(x => clip(x, 60)))),
    mistakes: list(d.errori).filter(e => isId(e?.id) && clip(e.nome, 60) && clip(e.errore, 200)).slice(0, 4).map(e => ({ id: e.id, name: clip(e.nome, 60), error: clip(e.errore, 200), jp: clip(e.frase, 120), ro: clip(e.romaji, 160) })),
    right: list(d.giusti).filter(isId).slice(0, 6),
    done: clip(d.fatto, 200), next: clip(d.prossima, 120), title: clip(d.titolo, 40), close: d.chiudi === true,
    ...(tastes.length ? { tastes } : {}),
  };
}

/** What the face of the teacher says with a message. @param {string} raw @param {boolean} first the lesson begins with it @returns {'fix'|'hello'|'happy'|'calm'} */
export function mood(raw, first) {
  const n = notes(raw);
  return n.mistakes.length ? 'fix' : first || n.close ? 'hello' : reaction(raw, true) ? 'happy' : 'calm';
}

/** How many tastes are kept: the oldest make room. */
const TASTES = 30;
/** The tastes after a message, the same list when there is nothing new. @param {string[]} now @param {string[]} more */
export function tastesAfter(now, more) {
  const same = s => bare(s), known = new Set(now.map(same)), fresh = more.filter(g => !known.has(same(g)) && known.add(same(g)));
  return fresh.length ? [...now, ...fresh].slice(-TASTES) : now;
}

const bare = s => s.toLowerCase().normalize('NFKC').replace(/[\s.,;:!?。、！？「」"'’·-]/g, '');
/**
 * The words that count as used well: really in the student's message, and not just read in the teacher's.
 * @param {Word[]} words @param {string} student @param {string} teacher the teacher's message before it
 * @param {(w: Word, text: string) => boolean} said whether a word is in a text of the teacher
 */
export function used(words, student, teacher, said) {
  const s = bare(student), before = parts(teacher).map(p => p.text).join('\n');
  return words.filter(w => bare(w[2]) && s.includes(bare(w[2])) && !said(w, before));
}

const STEPS = ['incerto', 'quasi', 'solido'];
/**
 * The topics after a message. A mistake brings a topic back; a right use moves it one step, once a day and never on the day of a mistake.
 * @param {Record<string, any>} topics @param {Pick<Notes, 'mistakes'|'right'>} n @param {string} today
 * @returns {Record<string, any>} only the topics that change
 */
export function topicsAfter(topics, { mistakes, right }, today) {
  const out = {};
  let last = Math.max(0, ...Object.values(topics).map(t => t.n || 0));
  for (const m of mistakes) {
    const was = out[m.id] || topics[m.id];
    out[m.id] = { ...(was || { n: ++last }), name: was?.name || m.name, state: was?.state === 'solido' ? 'quasi' : 'incerto', error: m.error, last: today };
  }
  for (const id of right) {
    const was = topics[id];
    if (!was || out[id] || was.last === today) continue;
    out[id] = { ...was, state: STEPS[Math.min(2, Math.max(0, STEPS.indexOf(was.state)) + 1)], last: today };
  }
  return out;
}

/** Days of good use in the lessons before a card turns gold. */
export const GOLD_DAYS = 3;
/**
 * @param {string[]} uses days so far @param {string} today @param {{studied: boolean, gold: boolean}} card
 * @returns {{uses: string[], gold: boolean}} the days, and whether the card turns gold now
 */
export function useOn(uses, today, { studied, gold }) {
  const days = uses.includes(today) || uses.length >= GOLD_DAYS ? uses : [...uses, today];
  return { uses: days, gold: days.length >= GOLD_DAYS && studied && !gold };
}
