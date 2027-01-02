/** Which screen is shown, the menu, and every click. */
import { all } from './engine/cards.js';
import { checkUnits } from './engine/units.js';
import { L } from './language.js';
import { look, setMode, toggleFont, watchLook } from './look.js';
import { coll, collClick } from './sections/collection.js';
import { culture, level, moreCulture } from './sections/culture.js';
import { copyData, data, openData } from './sections/data.js';
import { diary, diaryClick, hasDiary } from './sections/diary.js';
import { exer, exerClick } from './sections/exercises.js';
import { gold, goldClick } from './sections/gold.js';
import { home, homeClick } from './sections/home.js';
import { shelf } from './sections/paths.js';
import { S, quiz, quizClick, stop } from './sections/quiz.js';
import { enterLesson, lesson, lessonClick } from './sections/lesson.js';
import { portraitClick } from './sections/portrait.js';
import { recipes } from './sections/recipes.js';
import { noted, saveBackup, settings, settingsClick } from './sections/settings.js';
import { sources } from './sections/sources.js';
import { study, studyClick, unpick } from './sections/study.js';
import { talkClick } from './sections/talk.js';
import { unitClick, units } from './sections/unit.js';
import { welcome, welcomeClick } from './sections/welcome.js';
import { D, app, ready } from './store.js';
import { $, fit, toast } from './util.js';
import { toggleAloud, toggleVoice, voiceClick } from './voice.js';

const SCREENS = { home, lezione: lesson, studia: study, esercizi: exer, percorsi: shelf, unita: units, raccolta: coll, diario: diary, dati: openData, ricette: recipes, cultura: culture, fonti: sources, impostazioni: settings };
const VIEWS = Object.keys(SCREENS);
/** Screens reached from another one: the tab that stays lit. */
const UNDER = { unita: 'percorsi', ricette: 'home', cultura: 'home' };
const TABS = [['home', '家', 'Home'], ['lezione', '話', 'Lezione'], ['studia', '学', 'Studia'], ['esercizi', '練', 'Esercizi'], ['percorsi', '道', 'Percorsi'], ['raccolta', '語', 'Raccolta']];

/** Lezione is a chat: its sign is inside a speech bubble, drawn with the same brush as the ring. */
const BUBBLE = '<path pathLength="1" d="M30 3.5C41 3 47 6 46.5 18S42 33 29 33.5C25 33.5 23 33.5 21 33.300C18 37 14 40 9 41.5C11.5 38 12 35 11.5 32C5 30 3 25 3.5 17C4 6 12 3.5 30 3.5"/>';

/** A message that takes the place of every screen. */
let dead = '', cur = '', restart = () => {};
export const stopWith = text => { dead = text; show(); };
export const clearStop = () => { dead = ''; };

export const menu = o => { $('menu').hidden = !o; $('more').setAttribute('aria-expanded', o); };
/** Draw the screen named in the address, from the data. */
export function show() {
  const h = location.hash.slice(1), v = VIEWS.find(x => h === x || h.startsWith(x + '-')) || 'home', sub = h.slice(v.length + 1);
  const fresh = !!D.app && !app.s, ok = fresh || !!app.s && !!L && !!D.cards && ready(), qz = ok && !fresh && S.on === v && (S.les || S.q.length > 0);
  $('status').hidden = ok && !dead;
  if (dead) $('statustxt').textContent = dead;
  for (const x of [...VIEWS, 'quiz']) $(x).hidden = !ok || fresh || !!dead || x !== (qz ? 'quiz' : v);
  // The lesson needs the whole page.
  $('head').hidden = v === 'lezione' && ok && !dead && !fresh;
  $('welcome').hidden = !fresh || !!dead;
  $('mdiario').hidden = !ok || fresh || !hasDiary();
  $('more').hidden = $('tabs').hidden = fresh;
  const tab = UNDER[v] || v;
  document.querySelectorAll('nav a').forEach(a => a.getAttribute('href') === '#' + tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (ok && !dead) { if (fresh) welcome(); else if (qz) quiz(); else SCREENS[v](sub); }
  if (cur !== h) { cur = h; $('main').scrollTop = 0; }
}
export const go = h => { menu(false); location.hash === '#' + h ? show() : location.hash = h; };
/** End the session and go back to its section. */
export const leave = () => { checkUnits(); stop(); unpick(); show(); $('main').scrollTop = 0; setTimeout(gold, 300); };

function click(e) {
  const t = /** @type {Element} */ (e.target), b = /** @type {HTMLElement} */ (t.closest('button'));
  if (!t.closest('#more') && !t.closest('#menu')) menu(false);
  // From the menu the lesson begins with the teachers.
  if (t.closest('nav a[href="#lezione"]')) enterLesson();
  if (!b) return;
  const d = b.dataset;
  if (b.id === 'more') return menu($('menu').hidden);
  if (!$('welcome').hidden) { welcomeClick(d, restart); return; }
  if (!$('impostazioni').hidden && settingsClick(d, restart)) return;
  for (const f of [voiceClick, talkClick, portraitClick, lessonClick, diaryClick, homeClick, studyClick, exerClick, quizClick, collClick, unitClick, goldClick, L?.click]) if (f?.(d, b)) return;
  if (d.k) { const w = all('cards').filter(c => L.reading(c) && c.jp.includes(d.k)).slice(0, 3).map(c => c.jp).join(', '); toast(L.signHelp(d.k) + (w ? ' Es. ' + w : '')); }
  else if (d.soon) toast(`${d.soon}: in preparazione.`);
  else if (d.go) go(d.go);
  else if (d.do === 'cmore') moreCulture();
  else if (d.do === 'noted') { noted(); show(); }
  else if (d.do === 'save') { menu(false); saveBackup(); }
  else if (d.do === 'copy') copyData();
}

/** @param {() => void} onRestart called when the language or the level changes */
export function startNav(onRestart) {
  restart = onRestart;
  $('navs').innerHTML = TABS.map(([v, k, n]) => `<a href="#${v}">${v === 'lezione' ? `<svg class="chat" viewBox="0 0 50 46" aria-hidden="true">${BUBBLE}</svg><svg class="ring chat" viewBox="0 0 50 46" aria-hidden="true">${BUBBLE}</svg>` : `<svg class="ring" viewBox="0 0 50 46" aria-hidden="true"><path pathLength="1" d="M33 5C17 0 5 9 5 23S15 43 27 42S46 32 45 20S37 6 28 5"/></svg>`}<i lang="ja" aria-hidden="true">${k}</i>${n}</a>`).join('');
  document.addEventListener('click', click);
  addEventListener('hashchange', show);
  let rw = innerWidth;
  addEventListener('resize', () => { if (rw !== innerWidth) { rw = innerWidth; fit($('main')); level(); } });
  $('swfont').onclick = () => { toggleFont(); fit($('main')); level(); };
  $('swmode').onclick = e => { const m = e.target.closest('button')?.dataset.mode; if (m) setMode(m); };
  $('swvoce').onclick = toggleVoice;
  $('swreaz').onclick = toggleAloud;
  look(); watchLook();
  $('det').addEventListener('click', e => { if (e.target === $('det')) $('det').close(); });
  $('det').addEventListener('close', () => setTimeout(gold, 200));
  $('tab').addEventListener('click', e => { if (e.target === $('tab')) $('tab').close(); });
  $('tab').addEventListener('close', () => { if (!$('quiz').hidden && !$('form').hidden && matchMedia('(pointer:fine)').matches) $('ans').focus({ preventScroll: true }); });
  addEventListener('keydown', e => {
    if (e.key === 'Escape') menu(false);
    if ($('det').open && /^Arrow(Left|Right)$/.test(e.key)) { const b = $('det').querySelector(`[aria-label=${e.key === 'ArrowLeft' ? 'Precedente' : 'Successiva'}]`); if (b && !b.disabled) b.click(); }
  });
  $('cerca').oninput = coll; $('dcerca').oninput = data;
}
