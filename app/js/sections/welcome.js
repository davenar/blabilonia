/** First start: language, name, level. */
import { LANGUAGES } from '../../languages/list.js';
import { accountName } from '../claude.js';
import { $, esc, toast } from '../util.js';
import { version } from '../installed.js';
import { setSettings } from '../store.js';

/** @type {{lang: string, name: string, level: string}} */
const choice = { lang: '', name: '', level: '' };
let asked = false;

export const cover = (l, on) =>
  `<button type="button" class="vol lang-${l.id}" data-lang="${l.id}" aria-pressed="${on}" ${l.ready ? '' : 'disabled'}><span class="lab"><b lang="${l.id}">${l.sign}</b></span><span><b>${l.name}</b>${l.ready ? '' : '<br><span class="small">in preparazione</span>'}</span></button>`;
export const levelChips = (l, now, attr = 'level') =>
  l.levels.map(([k, t]) => `<button type="button" data-${attr}="${k}" aria-pressed="${k === now}">${t}</button>`).join('');

export function welcome() {
  const l = LANGUAGES.find(x => x.id === choice.lang);
  $('welcome').innerHTML =
    `<h1>Che lingua studi?</h1><div class="covers" role="group" aria-label="Lingua">${LANGUAGES.map(x => cover(x, x.id === choice.lang)).join('')}</div>
  ${
    l
      ? `<label class="field"><span>Come ti chiami?</span><input id="wname" type="text" maxlength="40" autocomplete="given-name" value="${esc(choice.name)}"></label>
  <div class="field"><span>Da dove parti?</span><div class="chips" role="group" aria-label="Livello">${levelChips(l, choice.level)}</div></div>
  <button type="button" class="pri" data-do="start" ${choice.level ? '' : 'disabled'}>Inizia</button>`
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
    welcome();
    return true;
  }
  if (d.level) {
    choice.level = d.level;
    welcome();
    return true;
  }
  if (d.do === 'start') {
    if (!choice.name.trim()) {
      toast('Scrivi il tuo nome.');
      $('wname').focus();
      return true;
    }
    done(setSettings({ formato: version.dati, nome: choice.name.trim(), lingua: choice.lang, livelli: { [choice.lang]: choice.level } }));
    return true;
  }
  return false;
}
