/** Which screen is shown, the header, the menu, and every click. */
import { all } from './engine/cards.js';
import { checkUnits } from './engine/units.js';
import { L } from './language.js';
import { look, watchLook } from './look.js';
import { coll, collClick } from './sections/collection.js';
import { culture, level, moreCulture } from './sections/culture.js';
import { copyData, data, openData } from './sections/data.js';
import { diary, diaryClick } from './sections/diary.js';
import { exer, exerClick } from './sections/exercises.js';
import { gold, goldClick } from './sections/gold.js';
import { home, homeClick } from './sections/home.js';
import { language, languagesClick } from './sections/languages.js';
import { shelf } from './sections/paths.js';
import { S, quiz, quizClick, stop } from './sections/quiz.js';
import { enterLesson, lesson, lessonClick } from './sections/lesson.js';
import { placement, placementClick, startTest } from './sections/placement.js';
import { portraitClick } from './sections/portrait.js';
import { recipes } from './sections/recipes.js';
import { noted, saveBackup, settings, settingsClick, settingsTitle } from './sections/settings.js';
import { sources } from './sections/sources.js';
import { study, studyClick, unpick } from './sections/study.js';
import { talkClick } from './sections/talk.js';
import { unitClick, units } from './sections/unit.js';
import { welcome, welcomeClick } from './sections/welcome.js';
import { tune } from './sounds.js';
import { D, app, ready } from './store.js';
import { $, fit, toast } from './util.js';
import { voiceClick } from './voice.js';

const SCREENS = { home, lezione: lesson, studia: study, esercizi: exer, percorsi: shelf, unita: units, raccolta: coll, diario: diary, dati: openData, ricette: recipes, cultura: culture, fonti: sources, impostazioni: settings, test: placement };
const VIEWS = Object.keys(SCREENS);
/** Screens reached from another one: the tab that stays lit. */
const UNDER = { unita: 'percorsi', ricette: 'home', cultura: 'home', diario: 'lezione' };
const TABS = [['home', '家', 'Home'], ['lezione', '話', 'Lezione'], ['studia', '学', 'Studia'], ['esercizi', '練', 'Esercizi'], ['percorsi', '道', 'Percorsi'], ['raccolta', '語', 'Raccolta']];

/** Lezione is a chat: its sign is inside a speech bubble, drawn with the same brush as the ring. */
const BUBBLE = '<path pathLength="1" d="M30 3.5C41 3 47 6 46.5 18S42 33 29 33.5C25 33.5 23 33.5 21 33.300C18 37 14 40 9 41.5C11.5 38 12 35 11.5 32C5 30 3 25 3.5 17C4 6 12 3.5 30 3.5"/>';

/** What the header says, and the screen above, where the arrow goes when the user did not come from another one. @returns {[string, string?]} */
const titleOf = (v, sub) => ({
  unita: ['Percorsi', 'percorsi'], diario: ['Diario', sub ? 'diario' : 'lezione'], dati: ['Dati salvati', 'impostazioni-dati'], fonti: ['Fonti e licenze', 'impostazioni'],
  ricette: ['Ricettario', sub ? 'ricette' : 'home'], cultura: ['Cultura', 'home'], percorsi: ['Percorsi', sub && 'percorsi'],
  test: ['Test', app.trial ? undefined : 'impostazioni-lingua'],
  impostazioni: settingsTitle(sub) ? [settingsTitle(sub), 'impostazioni'] : ['Impostazioni', 'home'],
}[v] || [TABS.find(t => t[0] === v)[2]]);

/* ---- the way back: Android's key closes the whole app, so the arrow of the header does its work ---- */
/** The screens left behind since the last one of the menu, each with its scroll. @type {[string, number][]} */
let trail = [];
let here = '';
/** One screen with more than one address. */
const sameScreen = (a, b) => a.startsWith('cultura') && b.startsWith('cultura');
/** @returns {number} the scroll to start from */
function walk(to) {
  if (to === here) return 0;
  const i = trail.findIndex(x => x[0] === to);
  let y = 0;
  if (TABS.some(t => t[0] === to)) { if (trail.length && trail[0][0] === to) y = trail[0][1]; trail = []; }
  else if (i >= 0) { y = trail[i][1]; trail.length = i; }
  else if (here && !sameScreen(here, to)) trail.push([here, $('main').scrollTop]);
  here = to;
  return y;
}
/** For the next time the app opens. */
export const whereNow = () => ({ qui: here, strada: trail });
/** @param {any} o what whereNow() gave */
export function goBackTo(o) {
  if (typeof o?.qui !== 'string' || location.hash.length > 1) return;
  here = o.qui;
  trail = Array.isArray(o.strada) ? o.strada.filter(x => typeof x?.[0] === 'string') : [];
  location.hash = here;
}

/** The header slides away going down the page, and comes back as soon as one goes up. */
let last = 0;
function slide(off) {
  const h = $('head');
  h.classList.toggle('off', off);
  $('main').style.setProperty('--top', off || h.hidden ? '0px' : h.offsetHeight + 'px');
}
function scrolled() {
  const m = $('main'), y = Math.max(0, Math.min(m.scrollTop, m.scrollHeight - m.clientHeight));
  if (y && Math.abs(y - last) < 8) return;
  slide(y > last && y > $('head').offsetHeight);
  last = y;
}
function header(ok, v, sub) {
  const [t, above] = ok ? titleOf(v, sub) : ['Blabilonia'], back = above && (trail.at(-1)?.[0] || above);
  $('title').innerHTML = back ? `<a href="#${back}"><svg width="11" height="18" viewBox="0 0 10 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2 2 8l6 6"/></svg>${t}</a>` : t;
  $('lang').hidden = $('sett').hidden = !ok || app.trial;
  $('sett').toggleAttribute('aria-current', v === 'impostazioni');
  const l = language();
  if (ok && $('lang').dataset.now !== l.id) { $('lang').dataset.now = l.id; $('lang').innerHTML = l.flag; $('lang').setAttribute('aria-label', `Lingua: ${l.name.toLowerCase()}`); }
}

/** A message that takes the place of every screen. */
let dead = '', cur = '', restart = () => {};
export const stopWith = text => { dead = text; show(); };
export const clearStop = () => { dead = ''; };

/** Draw the screen named in the address, from the data. */
export function show() {
  const h = location.hash.slice(1), v = VIEWS.find(x => h === x || h.startsWith(x + '-')) || 'home', sub = h.slice(v.length + 1);
  const fresh = !!D.app && !app.s, ok = fresh || !!app.s && !!L && !!D.cards && ready(), qz = ok && !fresh && S.on === v && (S.les || S.q.length > 0);
  // The test of a first start that was closed: nothing was saved.
  if (fresh && v === 'test') return location.replace('#home');
  const y = walk(h && h.startsWith(v) ? h : 'home');
  $('status').hidden = ok && !dead;
  if (dead) $('statustxt').textContent = dead;
  for (const x of [...VIEWS, 'quiz']) $(x).hidden = !ok || fresh || !!dead || x !== (qz ? 'quiz' : v);
  // The lesson has a header of its own; the exercises take the place of the menu.
  $('head').hidden = ok && !dead && !fresh && v === 'lezione' || v === 'test' && !$('tbar').hidden && ok && !dead && !fresh;
  header(ok && !dead && !fresh, v, sub);
  $('welcome').hidden = !fresh || !!dead;
  $('tabs').hidden = fresh || (qz || v === 'test') && !dead;
  const tab = UNDER[v] || v;
  document.querySelectorAll('nav a').forEach(a => a.getAttribute('href') === '#' + tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (ok && !dead) { if (fresh) welcome(); else if (qz) quiz(); else SCREENS[v](sub); }
  if (cur !== h) { cur = h; $('main').scrollTop = last = y; slide(false); }
  tune();
}
export const go = h => { location.hash === '#' + h ? show() : location.hash = h; };
/** End the session and go back to its section. */
export const leave = () => { checkUnits(); stop(); unpick(); show(); $('main').scrollTop = 0; setTimeout(gold, 300); };

function click(e) {
  const t = /** @type {Element} */ (e.target), b = /** @type {HTMLElement} */ (t.closest('button'));
  // From the menu the lesson begins with the teachers.
  if (t.closest('nav a[href="#lezione"], #title a[href="#lezione"]')) enterLesson();
  if (!b) return;
  const d = b.dataset;
  if (!$('welcome').hidden) { welcomeClick(d, restart); return; }
  if (!$('test').hidden && placementClick(d, b, restart)) return;
  if (languagesClick(d, restart)) return;
  if (!$('impostazioni').hidden && settingsClick(d, restart)) return;
  for (const f of [voiceClick, talkClick, portraitClick, lessonClick, diaryClick, homeClick, studyClick, exerClick, quizClick, collClick, unitClick, goldClick, L?.click]) if (f?.(d, b)) return;
  if (d.k) { const w = all('cards').filter(c => L.reading(c) && c.jp.includes(d.k)).slice(0, 3).map(c => c.jp).join(', '); toast(L.signHelp(d.k) + (w ? ' Es. ' + w : '')); }
  else if (d.soon) toast(`${d.soon}: in preparazione.`);
  else if (d.do === 'test') startTest();
  else if (d.go) go(d.go);
  else if (d.do === 'cmore') moreCulture();
  else if (d.do === 'noted') { noted(); show(); }
  else if (d.do === 'save') saveBackup().then(ok => { if (ok && !$('impostazioni').hidden) settings(); });
  else if (d.do === 'copy') copyData();
}

/** @param {() => void} onRestart called when the language or the level changes */
export function startNav(onRestart) {
  restart = onRestart;
  $('navs').innerHTML = TABS.map(([v, k, n]) => `<a href="#${v}">${v === 'lezione' ? `<svg class="chat" viewBox="0 0 50 46" aria-hidden="true">${BUBBLE}</svg><svg class="ring chat" viewBox="0 0 50 46" aria-hidden="true">${BUBBLE}</svg>` : `<svg class="ring" viewBox="0 0 50 46" aria-hidden="true"><path pathLength="1" d="M33 5C17 0 5 9 5 23S15 43 27 42S46 32 45 20S37 6 28 5"/></svg>`}<i lang="ja" aria-hidden="true">${k}</i>${n}</a>`).join('');
  document.addEventListener('click', click);
  addEventListener('hashchange', show);
  $('main').addEventListener('scroll', scrolled, { passive: true });
  let rw = innerWidth;
  addEventListener('resize', () => { if (rw !== innerWidth) { rw = innerWidth; fit($('main')); level(); slide($('head').classList.contains('off')); } });
  look(); watchLook();
  for (const x of ['det', 'lingue']) $(x).addEventListener('click', e => { if (e.target === $(x)) $(x).close(); });
  $('det').addEventListener('close', () => setTimeout(gold, 200));
  $('tab').addEventListener('click', e => { if (e.target === $('tab')) $('tab').close(); });
  $('tab').addEventListener('close', () => { if (!$('quiz').hidden && !$('form').hidden && matchMedia('(pointer:fine)').matches) $('ans').focus({ preventScroll: true }); });
  addEventListener('keydown', e => {
    if ($('det').open && /^Arrow(Left|Right)$/.test(e.key)) { const b = $('det').querySelector(`[aria-label=${e.key === 'ArrowLeft' ? 'Precedente' : 'Successiva'}]`); if (b && !b.disabled) b.click(); }
  });
  $('cerca').oninput = coll; $('dcerca').oninput = data;
}
