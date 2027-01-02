/** Lezione: talking with the teacher. The open lesson is one document, so it can be taken up again anywhere. */
import { teacher as claude } from '../claude.js';
import { compose } from '../content.js';
import { all, stage, stt } from '../engine/cards.js';
import { day, localDay } from '../engine/dates.js';
import { GOLD_DAYS, mood, notes, reaction, tastesAfter, topicsAfter, useOn, used } from '../engine/lesson.js';
import { chosen, tastes, teacherOf, turns } from '../engine/teacher.js';
import { L } from '../language.js';
import { play, tune } from '../sounds.js';
import { D, app, put, setSettings } from '../store.js';
import { $, arr, esc, mem } from '../util.js';
import { askForSound, hush, react } from '../voice.js';
import { hasDiary } from './diary.js';
import { gold } from './gold.js';
import { fill, place, side, speaking } from './portrait.js';
import { fromTeacher, sentence, talk } from './talk.js';
import { NOTICE, choose, pick, teacherList } from './teachers.js';

/** Where the lesson in progress is kept. */
const OPEN = 'lezione/aperta';
const MOST = 100;
/** @returns {any} the lesson in progress */
export const openLesson = () => D.lezione?.aperta;

/** The answer on its way. @type {{id: string, text: string, stop: AbortController}|null} */
let now = null;
/** Why the last answer did not come, '' when nothing is wrong. */
let wrong = '';
/** What changed by itself while answering. */
let told = '';
/** The session just closed, until the user goes on. */
let ended = '';
/** Claude cannot be used here at all. */
let absent = false;
/** The teacher about to be chosen, '' when nobody is choosing. */
let picking = '';
/** The teacher there was when the choice was opened: if it changes elsewhere, the choice is made. */
let before;
const choosing = () => { before = chosen()?.id; picking = openLesson() ? teacherOf(openLesson().insegnante).id : before || L.teachers[0].id; };
/** From the menu: always the teachers first, also with a lesson in progress. */
export const enterLesson = () => { entering = true; ended = ''; show(); };
/** The data may not be here yet: the choice opens with the first drawing. */
let entering = false;

/* ---- what to talk about ---- */
/** @returns {{title: string, sub: string, topic: import('../engine/teacher.js').Topic}[]} */
function proposals() {
  const out = [], topics = all('topics').filter(t => t.name && t.error && t.state !== 'solido').sort((a, b) => (b.last || '').localeCompare(a.last || ''));
  if (topics[0]) out.push({ title: topics[0].name, sub: topics[0].error, topic: { kind: 'errore', id: topics[0].id } });
  const unit = all('units').sort((a, b) => (a.n || 0) - (b.n || 0)).find(u => u.state !== 'completata');
  if (unit && L.readingOpen()) out.push({ title: unit.title, sub: 'Grammatica in corso', topic: { kind: 'unita', id: unit.id } });
  const next = arr(D.diario?.diario?.next)[0];
  if (typeof next === 'string' && next) out.push({ title: next, sub: 'Dall’ultima lezione', topic: { kind: 'prossima', text: next } });
  const recent = all('cards').filter(c => c.tema && (!unit || c.unit !== unit.id) && !L.isSign(c) && stage(c) > 0 && stt(c)?.last).sort((a, b) => stt(b).last.localeCompare(stt(a).last))[0];
  if (recent && out.length < 3) out.push({ title: recent.tema, sub: 'Parole che stai studiando', topic: { kind: 'parole', text: recent.tema } });
  return [...out.slice(0, 3), { title: 'Conversazione libera', sub: '', topic: { kind: 'libera' } }];
}
let offered = [];

/* ---- the conversation ---- */
const save = l => put(OPEN, l);
/** How many messages the student has written. */
const mine = l => l.messaggi.filter(m => m.da === 'tu').length;
function begin(title, topic, text) {
  const t = new Date();
  ended = wrong = told = '';
  save({ id: `s-${day()}-${String(t.getHours()).padStart(2, '0')}${String(t.getMinutes()).padStart(2, '0')}${String(t.getSeconds()).padStart(2, '0')}`, titolo: title, tema: topic, insegnante: teacherOf(chosen()?.id).id, dal: t.toISOString(), messaggi: text ? [{ da: 'tu', testo: text }] : [], usate: [], errori: [], fatto: '', prossima: '' });
  askForSound();
  ask();
}
/** What the app learns from an answer: topics, good uses, gold. */
function learn(l, raw) {
  const n = notes(raw), m = l.messaggi, i = m.findLastIndex(x => x.da === 'ins'), said = m.slice(i + 1).map(x => x.testo).join('\n'), before = m[i]?.testo || '', today = day();
  const out = { ...l, messaggi: [...m, { da: 'ins', testo: raw }], fatto: n.done || l.fatto, prossima: n.next || l.prossima, titolo: l.tema.kind === 'libera' && n.title ? n.title : l.titolo };
  if (!said) return out;
  for (const [id, t] of Object.entries(topicsAfter(D.topics, n, today))) put('topics/' + id, t);
  out.errori = [...l.errori, ...n.mistakes.map(e => ({ nome: e.name, errore: e.error, frase: e.jp, romaji: e.ro }))].slice(-20);
  if (n.tastes && teacherOf(l.insegnante).tastes) { const was = tastes(), now = tastesAfter(was, n.tastes); if (now !== was) put('diario/gusti', { lista: now }); }
  const ids = new Set(used(n.words, said, before, L.wordSaid).flatMap(L.cardsOf));
  for (const id of ids) {
    const c = { ...D.cards[id], id }, r = useOn(arr(c.uses), today, { studied: stage(c) > 0, gold: stage(c) === 5 });
    if (r.uses !== c.uses) put('schede/' + id, { ...D.schede[id], uses: r.uses });
    if (r.gold) put('stats/' + id, { ok: 0, ko: 0, log: [], ...D.stats[id], oro: { modo: 'lezione', il: today } });
  }
  if (ids.size) compose();
  out.usate = [...new Set([...l.usate, ...ids])];
  return out;
}

const DENIED = 'Per fare lezione l’app deve poter usare Claude. Riaprila e dai il permesso.';
const WHY = {
  refused: 'Claude non risponde a questo messaggio. Scrivilo in un altro modo.',
  empty_completion: 'Claude non ha risposto. Scrivilo in un altro modo.',
  rate_limited: 'Hai raggiunto il limite di Claude. La lezione resta salvata: riprova più tardi.',
  session_expired: 'Devi accedere di nuovo a Claude. La lezione resta salvata.',
};
const USED_UP = 'Hai finito il consumo del tuo piano Claude. La lezione resta salvata: riprova più tardi.';
/** With Opus these would not go better on another model. */
const SAME = ['cancelled', 'refused', 'session_expired', 'not_granted', 'not_declared', 'capability_disabled', 'capability_removed'];
/** Opus failed: Sonnet may still answer. */
let orSonnet = false;
/** These answers would come back the same: the message returns to the box. */
const BACK = ['refused', 'empty_completion', 'cancelled'];
const GONE = ['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'];

/** Ask the teacher to answer the last message, or to start. */
async function ask() {
  const l = openLesson(), t = teacherOf(l.insegnante), opus = app.s.modello === 'opus', me = now = { id: l.id, text: '', stop: new AbortController() };
  let spoken = false;
  const speak = (raw, whole) => { const r = !spoken && reaction(raw, whole); if (r) { spoken = true; if (!$('lezione').hidden) react(L.voicedText(r), L.id, t.voice); } };
  wrong = told = '';
  orSonnet = false;
  lesson(true);
  const r = await claude.ask(turns(l, t), { opus, effort: /** @type {const} */ ({ veloce: 'low', preciso: 'high' })[app.s.ragionamento], signal: me.stop.signal, onText: text => {
    if (now !== me) return;
    me.text = text;
    speak(text, false);
    stream();
  } });
  if (now !== me) return;
  now = null;
  // The lesson may have been closed or replaced from another device.
  const still = openLesson();
  if (still?.id !== me.id) return show();
  if (r.text !== undefined) {
    speak(r.text, true);
    // Claude answers anyway, with the model that the plan has: say it once, and ask for that one from now on.
    if (opus) mem.set('opus', r.lower ? 'no' : 'si');
    if (r.lower) { setSettings({ modello: '' }); told = 'Opus non è nel tuo piano Claude: l’insegnante ora usa Sonnet.'; }
    save(learn(still, r.text));
  } else {
    const last = still.messaggi.at(-1);
    orSonnet = opus && !SAME.includes(r.code);
    absent = GONE.includes(r.code) && !orSonnet;
    wrong = r.code === 'cancelled' ? '' : absent ? DENIED : r.usedUp ? USED_UP : WHY[r.code] || 'La risposta non è arrivata.';
    if (BACK.includes(r.code)) {
      if (last?.da === 'tu') {
        if (!$('lans').value) $('lans').value = last.testo;
        still.messaggi.length > 1 ? save({ ...still, messaggi: still.messaggi.slice(0, -1) }) : put(OPEN);
      } else if (!last) put(OPEN);
    }
  }
  show();
}
const show = () => { if (!$('lezione').hidden) lesson(); };

function send() {
  const text = $('lans').value.trim(), l = openLesson();
  if (now) return now.stop.abort();
  if (!text || absent) return;
  $('lans').value = '';
  if (!l) return begin('Conversazione libera', { kind: 'libera' }, text);
  // A message that never got its answer is joined by the new one.
  save({ ...l, messaggi: [...l.messaggi, { da: 'tu', testo: text }] });
  ask();
}
/** Save the lesson in the diary and close it. It needs nothing from Claude. @returns {boolean} whether there was something to save */
function finish() {
  const l = openLesson();
  ended = '';
  if (!l) return false;
  hush();
  now?.stop.abort();
  now = null;
  wrong = '';
  if (mine(l) && l.messaggi.some(m => m.da === 'ins')) {
    put('conversazioni/' + l.id, { titolo: l.titolo, insegnante: l.insegnante, messaggi: l.messaggi });
    put('sessions/' + l.id, { date: localDay(l.dal), title: l.titolo, done: l.fatto || l.titolo, result: l.errori.map(e => e.errore).slice(-3).join('. '), next: l.prossima, insegnante: l.insegnante, messaggi: l.messaggi.length, usate: l.usate, errori: l.errori });
    if (l.prossima) put('diario/diario', { ...D.diario?.diario, next: [l.prossima] });
    ended = l.id;
    play('done');
  }
  put(OPEN);
  compose();
  setTimeout(gold, 400);
  return !!ended;
}

/* ---- the screen ---- */
const pips = n => `<span class="pipz" role="img" aria-label="${n} su ${GOLD_DAYS}">${Array.from({ length: GOLD_DAYS }, (_, i) => `<i class="${i < n ? 'y' : ''}"></i>`).join('')}</span>`;
function endPage(s) {
  const words = arr(s.usate).filter(id => D.cards[id]).map(id => ({ ...D.cards[id], id })).sort((a, b) => +L.isSign(a) - +L.isSign(b)), some = words.slice(0, 8);
  const part = (t, h) => h ? `<div><h3>${t}</h3>${h}</div>` : '';
  const t = teacherOf(s.insegnante);
  return [`<div class="sheet pan lsum"><div class="bye">${side(t, 'hello', true)}<div><h1>Lezione finita</h1><p>${L.jaIn(s.done)}</p></div></div><details><summary>Riepilogo</summary>
  ${part('Errori', arr(s.errori).map((e, i) => `<p>${L.jaIn(e.errore)}</p>${e.frase ? sentence({ text: e.frase, ro: e.romaji }, `e-${i}`, t.voice) : ''}`).join(''))}
  ${part('Prossima volta', s.next && `<p>${L.jaIn(s.next)}</p>`)}
  ${part('Parole usate bene', some.map(c => { const n = Math.min(GOLD_DAYS, arr(c.uses).length); return `<div class="wd"><span lang="${L.id}">${esc(c.jp)}</span><span>${esc(c.it.split(',')[0])}<br><small>${n} ${n === 1 ? 'giorno' : 'giorni'} su ${GOLD_DAYS} ${pips(n)}</small></span></div>`; }).join('') + (words.length > some.length ? `<p class="soft small">E altre ${words.length - some.length}.</p>` : ''))}<button type="button" data-go="diario">Apri il diario</button></details></div>`,
  '<h2>Con chi fai la prossima?</h2>'];
}
/** Two people and the arrows between them. */
const SWAP = '<svg width="26" height="22" viewBox="0 0 26 22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="7" r="3.6"/><path d="M1.5 19.5c.4-4.3 3-6.5 6.5-6.5s6.1 2.2 6.5 6.5M17 4.5h7.5M22 2l2.5 2.5L22 7M24.5 12H17M19.5 9.5 17 12l2.5 2.5"/></svg>';
function startPage() {
  offered = proposals();
  return ['<div><h1>Lezione</h1></div>', `<div class="tea">${side(teacherOf(chosen()?.id), 'hello', true)}<div class="bub"><p>Di che cosa parliamo?</p></div><button type="button" class="swap" data-do="lwho">${SWAP}Cambia insegnante</button></div>`, `<div class="ways">${offered.map((o, i) => `<button type="button" data-way="${i}"><b>${L.jaIn(o.title)}</b>${o.sub ? `<small>${L.jaIn(o.sub)}</small>` : ''}</button>`).join('')}</div>`];
}
/** What the card of a teacher offers: the lesson in progress, another with the same teacher, or a change. */
function offer(t) {
  const l = openLesson(), same = l && teacherOf(l.insegnante) === t;
  return `<button type="button" class="pri" data-do="lchose">${same ? 'Riprendi la lezione' : `${t.id === chosen()?.id ? 'Continua' : 'Fai lezione'} con ${esc(t.name)}`}</button>${l && !same && mine(l) ? `<p class="soft small">La lezione con ${esc(teacherOf(l.insegnante).name)} si chiude e resta nel diario.</p>` : ''}`;
}
/** Where Lezione begins and ends: the teachers, under the lesson just finished if there is one. */
const pickPage = s => [...(s ? endPage(s) : [`<div class="row1"><h1>Con chi fai lezione?</h1>${hasDiary() ? '<button type="button" class="mini" data-go="diario">Diario</button>' : ''}</div>`]), teacherList(picking, offer), chosen() ? '<div class="end"></div>' : `<p class="soft small end">${NOTICE}</p>`];
/** With the picked teacher: the lesson in progress goes on, or a new one begins. */
function chose() {
  const l = openLesson(), id = picking;
  if (!l || teacherOf(l.insegnante).id !== id) { finish(); ended = ''; choose(id); }
  picking = '';
  lesson();
  if (openLesson()) down(); else $('main').scrollTop = 0;
}
/** The answer on its way, or the thinking before it. */
const coming = l => fromTeacher(now.text, l.id + '-now', teacherOf(l.insegnante), !now.text ? 'think' : mood(now.text, !l.messaggi.some(m => m.da === 'ins')), true);
function talkPage(l) {
  const t = teacherOf(l.insegnante), last = l.messaggi.at(-1), full = l.messaggi.length >= MOST;
  const close = last?.da === 'ins' && !now && (full || (notes(last.testo).close && mine(l) > (l.continua || 0)));
  return [...talk(l.messaggi, l.id, t, !now), now ? coming(l) : '',
    !now && told ? `<p class="msg" role="status">${told}</p>` : '',
    !now && (wrong || last?.da !== 'ins') ? `<div class="warn">${wrong ? `<p role="alert">${wrong}</p>` : ''}${last?.da !== 'ins' && !absent ? '<button type="button" data-do="lagain">' + (last ? 'Chiedi la risposta' : 'Comincia') + '</button>' : ''}${last?.da !== 'ins' && orSonnet ? '<button type="button" data-do="lsonnet">Continua con Sonnet</button>' : ''}</div>` : '',
    close ? `<div class="two2"><button type="button" class="pri" data-do="lend">Termina la lezione</button>${full ? '' : '<button type="button" data-do="lgo">Continua</button>'}</div>` : ''].filter(Boolean);
}
const low = () => { const m = $('main'); return m.scrollHeight - m.scrollTop - m.clientHeight < 80; };
const down = () => { $('main').scrollTop = $('main').scrollHeight; };
/** The text on its way: only its bubble is drawn again. */
function stream() {
  const box = $('ltalk'), l = openLesson();
  if (!l || picking || $('lezione').hidden || shown !== l.id) return;
  const stay = low();
  place(box, l.messaggi.length, coming(l));
  speaking(box);
  if (stay) down();
}
let shown = '';
const SEND = '<svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13.3 23C12.7 16 13.4 9 13 3.5M4.5 12C8 9.5 11 6.5 13 3C15.5 7 18 9.5 21.8 11.5"/></svg>';
const STOP = '<svg width="26" height="26" viewBox="0 0 26 26" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="14" height="14" rx="2.5"/></svg>';
/** Draw the screen from the data. The box for the message stays, with what is written in it. @param {boolean|string} [sent] */
export function lesson(sent) {
  const l = openLesson(), s = !l && ended && D.sessions?.[ended], stay = sent === true || shown !== (picking ? '' : l?.id || '') || low(), old = $('main').scrollTop;
  if (entering) { entering = false; choosing(); }
  if (picking && chosen()?.id !== before) picking = '';
  if (!l && !picking && (s || !chosen())) choosing();
  const talks = !!l && !picking;
  $('lezione').classList.toggle('noro', mem.get('ro') === '0');
  $('lbar').hidden = !talks;
  $('lform').hidden = absent || !!picking || (!!l && l.messaggi.length >= MOST);
  $('lro').setAttribute('aria-pressed', String(mem.get('ro') !== '0'));
  if (l) $('ltitle').innerHTML = L.jaIn(l.titolo);
  if (talks && $('lplace').dataset.who !== teacherOf(l.insegnante).id) { $('lplace').dataset.who = teacherOf(l.insegnante).id; $('lplace').innerHTML = L.place(teacherOf(l.insegnante).id); }
  $('lans').placeholder = l ? 'Scrivi in giapponese o in italiano' : 'Oppure scrivi tu';
  $('lsend').innerHTML = now ? STOP : SEND;
  $('lsend').setAttribute('aria-label', now ? 'Ferma' : 'Invia');
  fill($('ltalk'), [...(absent && !l ? [`<p class="msg">${DENIED}</p>`] : []), ...(picking ? pickPage(s) : l ? talkPage(l) : startPage())]);
  grow();
  if (talks && stay) down(); else $('main').scrollTop = talks || picking ? old : 0;
  shown = talks ? l.id : '';
  tune();
}
/** A lesson in progress is on the screen: nothing may cover it. */
export const talking = () => !$('lezione').hidden && !picking && !!openLesson();

const grow = () => { const e = $('lans'); e.style.height = 'auto'; e.style.height = Math.min(160, e.scrollHeight + 4) + 'px'; };
$('lans').addEventListener('input', grow);
// Enter sends, but not while the Japanese keyboard is choosing a word.
$('lans').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); if (!now) send(); } });
$('lform').addEventListener('submit', e => { e.preventDefault(); send(); });
// The button must not close the keyboard of the phone.
$('lsend').addEventListener('mousedown', e => e.preventDefault());

/** @returns {boolean} true when the click was for Lezione */
export function lessonClick(d) {
  if (d.way) { const o = offered[+d.way]; if (o && !absent) begin(o.title, o.topic); }
  else if (d.do === 'lend') { finish(); choosing(); lesson(); $('main').scrollTop = 0; }
  else if (d.do === 'lgo') { const l = openLesson(); save({ ...l, continua: mine(l) }); lesson(); $('lans').focus(); }
  else if (d.do === 'lagain') ask();
  else if (d.do === 'lsonnet') { setSettings({ modello: '' }); ask(); }
  else if (d.teacher) { picking = d.teacher; pick($('ltalk'), picking); }
  else if (d.do === 'lwho') { choosing(); lesson(); }
  else if (d.do === 'lchose') chose();
  // From the home the lesson in progress opens at once.
  else if (d.go === 'lezione' && openLesson()) { picking = ''; return false; }
  else if (d.do === 'lro') { mem.set('ro', mem.get('ro') === '0' ? '1' : '0'); lesson(); }
  else return false;
  return true;
}
/** Where Claude cannot be asked, say it before the user writes. */
export const startLesson = () => claude.ready().then(ok => { if (!ok) { absent = true; show(); } });
