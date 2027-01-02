/** The sheet that changes language, from the flag in the header. */
import { LANGUAGES } from '../../languages/list.js';
import { app, setSettings } from '../store.js';
import { $ } from '../util.js';
import { cover } from './welcome.js';

export const language = () => LANGUAGES.find(l => l.id === app.s?.lingua);
/** All the covers have the look of the language in use: with Japanese they are all notebooks. */
export function openLanguages() {
  $('lingue').innerHTML = `<div class="dh"><h2 id="lingueh">Che cosa studi?</h2><button type="button" data-do="langx" aria-label="Chiudi">✕</button></div><div class="covers">${LANGUAGES.map(l => cover(l, l === language(), l.levels.find(([k]) => k === app.s.livelli[l.id])?.[1])).join('')}</div>`;
  $('lingue').showModal();
}
/** @param {() => void} changed @returns {boolean} true when the click was for the languages */
export function languagesClick(d, changed) {
  if (d.do === 'langs') openLanguages();
  else if (d.do === 'langx') $('lingue').close();
  else if (d.lang) {
    $('lingue').close();
    if (d.lang !== app.s.lingua) { setSettings({ lingua: d.lang }); changed(); }
  } else return false;
  return true;
}
