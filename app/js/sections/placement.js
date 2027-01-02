/** "Fammi un test": reading, the cards already known, two questions of the teacher, and the level to start from. Nothing is saved until the user accepts. */
import { LANGUAGES } from '../../languages/list.js';
import { teacher as claude } from '../claude.js';
import { all, known } from '../engine/cards.js';
import { day } from '../engine/dates.js';
import { mood, verdict } from '../engine/lesson.js';
import { passed, questions, sample, tooHard, trusted, wait } from '../engine/placement.js';
import { ASKED, chosen, testTurns } from '../engine/teacher.js';
import { L } from '../language.js';
import { cells, rowc } from '../pieces.js';
import { play, tune } from '../sounds.js';
import { D, app, put, setSettings } from '../store.js';
import { $, esc, fit, mem } from '../util.js';
import { hush } from '../voice.js';
import { fill, place, speaking } from './portrait.js';
import { SEND, fromTeacher, talk, writing } from './talk.js';
import { NOTICE } from './teachers.js';
import { levelChips } from './welcome.js';

/**
 * @typedef {object} Test
 * @property {'intro'|'read'|'pick'|'check'|'talk'|'end'} step
 * @property {number} part the reading part
 * @property {any[]} q the questions of now @property {number} i
 * @property {{answers: boolean[], n: number, bad: string[]}[]} read what each part gave
 * @property {string[]} offered the cards to choose from @property {Set<string>} picked @property {string} kind shown while choosing
 * @property {Record<string, boolean>} asked @property {string[]} ids the cards taken as known
 * @property {{da: 'tu'|'ins', testo: string}[]} said @property {{can: string, note: string}} found @property {string} why the talk has no result
 * @property {string} level
 */
/** @type {Test} */
let T;
/** The answer of the teacher on its way. @type {{text: string, stop: AbortController}|null} */
let now = null;
/** A long vowel or a double consonant may be a slip: once for each question the app says so. */
let nudged = false;
let saving = false;
/** Claude cannot be used here: the test ends with the cards. */
let alone = false;
/** To be called once Claude has been asked for. */
export const startPlacement = () => claude.ready().then(ok => { alone = !ok; if (!$('test').hidden) placement(); });

const P = () => L.placement, teacher = () => L.teachers.find(t => t.id === P().teacher);
const reset = () => { now?.stop.abort(); now = null; nudged = saving = false; T = { step: 'intro', part: 0, q: [], i: 0, read: [], offered: [], picked: new Set(), kind: '', asked: {}, ids: [], said: [], found: null, why: '', level: '' }; };
reset();
/** Open the test from the beginning. */
export function startTest() { reset(); drawn = ''; location.hash = 'test'; }

/* ---- the steps ---- */
/** How many reading parts are passed. */
const level = () => T.read.filter(r => passed(r.answers, r.n)).length;
function read(part) { Object.assign(T, { step: 'read', part, q: questions(P().parts[part]), i: 0 }); T.read[part] = { answers: [], n: T.q.length, bad: [] }; }
function choose() {
  T.offered = P().cards.kinds(level()).flatMap(k => all('cards').filter(c => c.kind === k && !known(c)).sort((a, b) => (a.n || 0) - (b.n || 0)).map(c => c.id));
  if (!T.offered.length) return converse();
  T.step = 'pick'; T.kind = D.cards[T.offered[0]].kind;
}
/** Who reads nothing yet and knows no card has nothing to talk with. */
function converse() {
  if (alone || !level() && !T.ids.length) return end();
  T.step = 'talk'; T.said = [{ da: 'ins', testo: P().opening }];
}
function end() {
  hush();
  now?.stop.abort(); now = null;
  T.level = P().level(level());
  T.step = 'end';
  play('done');
}
/** The answer to a word to read, or to a card. @param {boolean} ok @param {string} text */
function answer(ok, text) {
  const q = T.q[T.i];
  nudged = false;
  $('tans').value = '';
  play('turn');
  if (T.step === 'read') {
    const r = T.read[T.part];
    r.answers.push(ok);
    if (!ok) r.bad.push(...(text ? P().wrongSigns(q.jp, q.kana, text) : [q.jp]));
    // Too hard: the next reading part would be harder, but some kanji may be known anyway.
    if (tooHard(r.answers)) return choose();
    if (++T.i === T.q.length) passed(r.answers, r.n) && T.part + 1 < P().parts.length ? read(T.part + 1) : choose();
  } else {
    T.asked[q.id] = ok;
    if (++T.i === T.q.length) { T.ids = trusted([...T.picked], T.asked); converse(); }
  }
}
function send() {
  const text = $('tans').value.trim(), q = T.q[T.i];
  if (!text) return say('Scrivi una risposta.', 'soft');
  const r = T.step === 'read' ? L.check({ kind: 'word', it: '', ...q }, 'read', text) : L.check({ ...D.cards[q.id], id: q.id }, 'mean', text);
  if (r === 'near' && !nudged) { nudged = true; return say('Quasi. Controlla vocali lunghe e doppie.', 't-near'); }
  if (r === 'other') { $('tans').select(); return say('La lettura è giusta. E il significato?', 't-near'); }
  answer(r === 'ok', text);
  placement();
}
const say = (t, c = '') => { $('tsay').className = c; $('tsay').textContent = t; };

/* ---- the talk ---- */
const mine = () => T.said.filter(m => m.da === 'tu').length;
async function ask() {
  const me = now = { text: '', stop: new AbortController() }, words = T.ids.map(id => D.cards[id]).filter(c => c && !L.isSign(c)).map(c => `${c.jp} ${c.it.split(/[,;(]/)[0].trim()}`);
  placement();
  const r = await claude.ask(testTurns(T.said, teacher(), P().able(level()), words), { signal: me.stop.signal, onText: text => {
    if (now !== me) return;
    me.text = text;
    if ($('test').hidden) return;
    place($('ttalk'), T.said.length, coming());
    speaking($('ttalk'));
    down();
  } });
  if (now !== me) return;
  now = null;
  if (r.text) {
    T.said.push({ da: 'ins', testo: r.text });
    if (mine() >= ASKED) T.found = verdict(r.text);
  } else {
    // The test goes on without the teacher: the level does not depend on this.
    T.why = 'Claude non ha risposto';
    end();
  }
  if (!$('test').hidden) placement();
}
function reply() {
  const text = $('tlans').value.trim();
  if (!text || now || T.found) return;
  $('tlans').value = '';
  T.said.push({ da: 'tu', testo: text });
  ask();
}
const coming = () => fromTeacher(now.text, 'test-now', teacher(), now.text ? mood(now.text, false) : 'think', true);
const down = () => { $('main').scrollTop = $('main').scrollHeight; };

/* ---- the screen ---- */
const row = ({ sign, color, name }, text, count = '', no = false) => `<li class="${no ? 'no' : ''}"><span class="ic" lang="${L.id}" style="background:var(${color})">${sign}</span><span><b>${name}</b><small>${text}</small></span><em>${count}</em></li>`;
const again = signs => { const l = [...new Set(signs)].slice(0, 5).map(s => `<span lang="${L.id}">${esc(s)}</span>`); return 'Da rivedere: ' + (l.length > 1 ? l.slice(0, -1).join(', ') + ' e ' : '') + l.at(-1); };
function intro() {
  return `<h1>Fammi un test</h1><p>Dura circa 5 minuti. Se una parte è troppo difficile, passa oltre.</p>
  <ul class="sheet found">${P().parts.map(p => row(p, 'Leggi alcune parole')).join('')}${row(P().cards, 'Scegli quelli che sai')}${alone ? '' : row({ ...P().talk, name: 'Conversazione' }, `Due domande di ${esc(teacher().name)}`)}</ul>
  <p class="soft">Gli errori del test non contano nei ripassi.</p>${alone || chosen() ? '' : `<p class="soft small">${NOTICE}</p>`}<button type="button" class="pri" data-do="tgo">Inizia il test</button>`;
}
const question = (kind, tape, jp, max, ask) => `<div class="sheet card fresh k-${kind}"><span class="tape">${tape}</span>${cells(jp, max)}<p><b>${ask}</b></p></div>`;
const go = () => T.picked.size ? 'Avanti con ' + T.picked.size : 'Non ne so nessuno';
function pick() {
  const count = k => T.offered.filter(id => D.cards[id].kind === k).length, kinds = P().cards.kinds(level()).filter(count);
  return `<h2>Quali sai già?</h2><p class="soft">Tocca quelli di cui conosci il significato.</p><div class="chips" role="group" aria-label="Che cosa scegliere">${kinds.map(k => `<button type="button" class="k-${k}" data-tk="${k}" aria-pressed="${k === T.kind}">${L.KIND[k]} ${count(k)}</button>`).join('')}</div>
  <div class="tiles2">${T.offered.filter(id => D.cards[id].kind === T.kind).map(id => { const c = D.cards[id]; return `<button type="button" class="pick k-${c.kind} ${[...c.jp].length > 2 ? 'long' : ''}" data-tp="${esc(id)}" aria-pressed="${T.picked.has(id)}"><span lang="${L.id}" class="fit">${esc(c.jp)}</span></button>`; }).join('')}</div><div class="act" id="tact"><button type="button" class="full pri" data-do="tpicked">${go()}</button></div>`;
}
function result() {
  const info = LANGUAGES.find(l => l.id === L.id), n = T.ids.length, missed = Object.keys(T.asked).filter(id => !T.asked[id]).map(id => D.cards[id]?.jp).filter(Boolean);
  const reading = P().parts.map((p, i) => {
    const r = T.read[i], ok = r?.answers.filter(Boolean).length;
    return !r ? row(p, 'Non provato', '', true) : row(p, r.bad.length ? again(r.bad) : 'Letto bene', `${ok} su ${r.answers.length}`);
  }).join('');
  const cards = !T.offered.length ? row(P().cards, 'Già studiati tutti') : row(P().cards, [n ? 'Vanno negli Esercizi.' : 'Da studiare.', missed.length ? again(missed) : ''].filter(Boolean).join(' '), n ? String(n) : '');
  const talked = alone ? '' : row({ ...P().talk, name: 'Conversazione' }, T.found ? L.jaIn(T.found.can || 'Finita') : T.why || (T.said.length ? 'Saltata' : 'Non provata'), '', !T.found);
  return `<h1>Parti da qui</h1><div class="chips" role="group" aria-label="Livello">${levelChips(info, T.level, 'tlevel')}</div><p class="soft">È il livello che ti consiglio. Puoi sceglierne un altro.</p>
  <ul class="sheet found">${reading}${cards}${talked}</ul>
  <button type="button" class="pri" data-do="tsave" ${saving ? 'disabled' : ''}>${saving ? 'Salvo…' : app.trial ? 'Inizia' : 'Salva'}</button><div class="two2">${n ? `<button type="button" data-do="tlist" aria-expanded="false">${n === 1 ? 'La scheda' : `Le ${n} schede`}</button>` : ''}<button type="button" data-do="tagain">Rifai il test</button></div>
  ${n ? `<div class="sheet pan" id="tlist" hidden>${T.ids.map(id => rowc(D.cards[id])).join('')}</div>` : ''}`;
}
/** What is on the page: data that arrives must not draw it again under the fingers. */
let drawn = '';
/** Draw the step of now. */
export function placement() {
  const s = T.step, asks = s === 'read' || s === 'check', talks = s === 'talk', key = [s, T.part, T.i, T.kind, T.level, saving, alone].join();
  $('test').classList.toggle('les', talks);
  $('test').classList.toggle('stack', !talks);
  $('test').classList.toggle('noro', mem.get('ro') === '0');
  $('tro').setAttribute('aria-pressed', String(mem.get('ro') !== '0'));
  if ($('tbar').hidden === talks) { $('tbar').hidden = !talks; $('head').hidden = talks; $('main').scrollTop = 0; tune(); }
  $('thead').hidden = talks || s === 'end';
  $('tbody').hidden = $('tland').hidden = talks;
  $('tland').hidden = !asks;
  $('tform').hidden = !asks;
  $('ttalk').hidden = !talks;
  $('tlform').hidden = !talks || !!T.found;
  if (talks) {
    if (!$('tplace').firstChild) $('tplace').innerHTML = L.place(teacher().id);
    $('tlsend').innerHTML = SEND;
    fill($('ttalk'), [...talk(T.said, 'test', teacher(), !now), now ? coming() : '', T.found ? '<div class="two2"><button type="button" class="pri" data-do="tend">Vedi il risultato</button></div>' : ''].filter(Boolean));
    grow();
    if (drawn !== key || now || T.found) down();
    drawn = key;
    return;
  }
  if (drawn === key) return;
  drawn = key;
  const at = s === 'intro' ? -1 : s === 'read' ? T.part : P().parts.length, n = P().parts.length + (alone ? 1 : 2);
  $('tsteps').innerHTML = Array.from({ length: n }, (_, i) => `<i class="${i < at && (T.read[i] || i >= P().parts.length) ? 'was' : i === at ? 'now' : ''}"></i>`).join('');
  $('tsteps').setAttribute('aria-label', at < 0 ? `${n} parti` : `Parte ${at + 1} di ${n}`);
  if (asks) {
    const q = T.q[T.i], c = s === 'check' ? D.cards[q.id] : null, p = P().parts[T.part];
    $('tbody').innerHTML = c ? question(c.kind, L.ONE[c.kind], c.jp, L.isSign(c) ? 180 : 84, 'Che cosa vuol dire?') : question(p.kind, p.name, q.jp, 84, 'Come si legge?');
    $('tans').placeholder = c ? 'in italiano' : 'in romaji';
    say('');
    if (!$('tland').firstChild) $('tland').innerHTML = L.scene();
    if (matchMedia('(pointer:fine)').matches) $('tans').focus({ preventScroll: true });
  } else $('tbody').innerHTML = { intro, pick, end: result }[s]();
  fit($('tbody'));
  $('main').scrollTop = 0;
}

/* ---- accepting the result ---- */
/** @param {() => void} changed the level decides which contents are loaded */
async function save(changed) {
  saving = true;
  placement();
  const writes = [...T.ids.map((id, i) => () => put('stats/' + id, { ok: 0, ko: 0, log: [], box: 2, imp: day(), due: day(wait(i)), last: new Date().toISOString() })),
    () => put('diario/test', { il: day(), livello: T.level, ...(T.found ? { sa: T.found.can, nota: T.found.note } : {}) })];
  for (let i = 0; i < writes.length; i += 6) await Promise.all(writes.slice(i, i + 6).map(f => f()));
  app.trial = false;
  await setSettings({ livelli: { ...app.s.livelli, [L.id]: T.level } });
  leave('home', changed);
}
function leave(to, then = () => {}) {
  hush();
  reset();
  drawn = '';
  if (app.trial) { app.trial = false; app.s = null; }
  location.hash = to;
  then();
}

const grow = writing($('tlform'), reply, () => !now);
$('tform').addEventListener('submit', e => { e.preventDefault(); send(); });

/** @param {DOMStringMap} d @param {HTMLElement} b @param {() => void} changed @returns {boolean} true when the click was for the test */
export function placementClick(d, b, changed) {
  if (d.do === 'tgo') read(0);
  else if (d.do === 'tno') answer(false, '');
  else if (d.tk) T.kind = d.tk;
  else if (d.tp) {
    T.picked.has(d.tp) ? T.picked.delete(d.tp) : T.picked.add(d.tp);
    b.setAttribute('aria-pressed', String(T.picked.has(d.tp)));
    $('tact').firstElementChild.textContent = go();
    return true;
  } else if (d.do === 'tpicked') {
    if (T.picked.size) Object.assign(T, { step: 'check', q: sample([...T.picked]).map(id => ({ id })), i: 0 }); else converse();
  } else if (d.do === 'tro') mem.set('ro', mem.get('ro') === '0' ? '1' : '0');
  else if (d.do === 'tskip' || d.do === 'tend') end();
  else if (d.tlevel) T.level = d.tlevel;
  else if (d.do === 'tlist') { const l = $('tlist'); l.hidden = !l.hidden; b.setAttribute('aria-expanded', String(!l.hidden)); return true; }
  else if (d.do === 'tagain') reset();
  else if (d.do === 'tsave') { save(changed); return true; }
  else if (d.do === 'texit') { leave(app.trial ? 'home' : 'impostazioni-lingua'); return true; }
  else return false;
  placement();
  return true;
}
