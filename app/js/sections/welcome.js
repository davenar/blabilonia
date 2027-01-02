/** First start: language, name, man or woman, level. */
import { LANGUAGES } from '../../languages/list.js';
import { accountName } from '../claude.js';
import { startTest } from './placement.js';
import { $, esc, toast } from '../util.js';
import { version } from '../installed.js';
import { app, setSettings } from '../store.js';
import { wear } from '../look.js';

/** @type {{lang: string, name: string, gender: ''|'uomo'|'donna'|'no', level: string}} */
const choice = { lang: '', name: '', gender: '', level: '' };
let asked = false;

/** @param {string} [note] what to say under the name */
export const cover = (l, on, note = '') =>
  `<button type="button" class="vol lang-${l.id}" data-lang="${l.id}" aria-pressed="${on}" ${l.ready ? '' : 'disabled'}><span class="lab"><b lang="${l.id}">${l.sign}</b></span><span><b>${l.flag}${l.name}</b>${l.ready ? note && `<br><span class="small">${note}</span>` : '<br><span class="small">in preparazione</span>'}</span></button>`;
export const levelChips = (l, now, attr = 'level') =>
  l.levels.map(([k, t]) => `<button type="button" data-${attr}="${k}" aria-pressed="${k === now}">${t}</button>`).join('');

/** Under the levels, for who does not know which one. @param {string} [how] attributes */
export const testOffer = (how = '') => `<div class="orr"><span class="soft">Non lo sai?</span><button type="button" class="mini" data-do="test" ${how}>Fammi un test</button></div>`;

/** @type {['uomo'|'donna'|'no', string][]} */
export const GENDERS = [['uomo', 'Uomo'], ['donna', 'Donna'], ['no', 'Preferisco non dirlo']];
/** The choice with the reason for it, which belongs to the language. */
export const genderChips = (l, now, attr = 'gender') =>
  `<div class="chips" role="group" aria-label="Genere">${GENDERS.map(([k, t]) => `<button type="button" data-${attr}="${k}" aria-pressed="${k === now}">${t}</button>`).join('')}</div><p class="soft small">${l.gender}</p>`;

export function welcome() {
  const l = LANGUAGES.find(x => x.id === choice.lang);
  $('welcome').innerHTML =
    `<h1>Che lingua studi?</h1><div class="covers" role="group" aria-label="Lingua">${LANGUAGES.map(x => cover(x, x.id === choice.lang)).join('')}</div>
  ${
    l
      ? `<label class="field"><span>Come ti chiami?</span><input id="wname" type="text" maxlength="40" autocomplete="given-name" value="${esc(choice.name)}"></label>
  <div class="field"><span>Sei un uomo o una donna?</span>${genderChips(l, choice.gender)}</div>
  <div class="field"><span>Da dove parti?</span><div class="chips" role="group" aria-label="Livello">${levelChips(l, choice.level)}</div>${testOffer(choice.gender ? '' : 'disabled')}</div>
  <button type="button" class="pri" data-do="start" ${choice.level && choice.gender ? '' : 'disabled'}>Inizia</button>`
      : ''
  }`;
  $('wname')?.addEventListener('input', e => {
    choice.name = e.target.value;
  });
  if (!asked) {
    asked = true;
    accountName().then(n => {
      if (n && !choice.name) {
        choice.name = n.split(' ')[0];
        if ($('wname')) $('wname').value = choice.name;
      }
    });
  }
}

/** @returns {boolean} true when the click was for this screen */
export function welcomeClick(d, done) {
  if (d.lang) {
    choice.lang = d.lang;
    const l = LANGUAGES.find(x => x.id === d.lang);
    if (!l.levels.some(([k]) => k === choice.level)) choice.level = '';
    // The page takes the look of the language at once.
    wear(l.skin);
    welcome();
    return true;
  }
  if (d.gender) {
    choice.gender = d.gender;
    welcome();
    return true;
  }
  if (d.level) {
    choice.level = d.level;
    welcome();
    return true;
  }
  if (d.do === 'start' || d.do === 'test') {
    if (!choice.name.trim()) {
      toast('Scrivi il tuo nome.');
      $('wname').focus();
      return true;
    }
    const level = d.do === 'test' ? LANGUAGES.find(x => x.id === choice.lang).levels[0][0] : choice.level;
    // The test needs the language, but nothing is saved until the user accepts a level.
    app.trial = d.do === 'test';
    done(setSettings({ formato: version.dati, nome: choice.name.trim(), genere: choice.gender || 'no', lingua: choice.lang, livelli: { [choice.lang]: level } }));
    if (app.trial) startTest();
    return true;
  }
  return false;
}
