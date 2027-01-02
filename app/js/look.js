/** Theme, font and paper patterns. */
import { $, mem, root } from './util.js';

const uri = (w, h, b) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${b}</svg>`)}")`;
/** Light unless the user says otherwise; `auto` follows the device. */
export const mode = () => { const m = mem.get('mode'); return m === 'dark' || m === 'auto' ? m : 'light'; };
/** Japanese as in print, not as by hand. */
export const print = () => mem.get('font') === 'print';
export const dark = () => mode() === 'dark' || mode() === 'auto' && matchMedia('(prefers-color-scheme:dark)').matches;
export function look() {
  const d = dark();
  root.dataset.mode = d ? 'dark' : 'light';
  /** @type {HTMLMetaElement} */ (document.querySelector('meta[name=theme-color]')).content = getComputedStyle(root).backgroundColor;
  root.dataset.font = print() ? 'print' : 'pen';
  const f = d ? '#000' : '#2b4f76', s = d ? '#24405e' : '#43678e';
  let o = '';
  for (let j = -2; j < 5; j++) for (let x = -1; x < 3; x++) for (const r of [20, 14, 8]) o += `<circle cx='${x * 40 + (j & 1 ? 20 : 0)}' cy='${j * 10 + 10}' r='${r}' fill='${f}' stroke='${s}' stroke-width='1.4'/>`;
  root.style.setProperty('--sei', uri(40, 20, o));
  const asa = c => uri(48, 28, `<path d='M0 0L24 14L48 0M0 28L24 14L48 28M24 0V28M0 0V28M48 0V28M0 0L16 14L0 28M48 0L32 14L48 28M16 14L24 0L32 14L24 28Z' fill='none' stroke='${c}' stroke-width='1.1'/>`);
  root.style.setProperty('--asa', asa('rgba(255,245,220,.22)'));
  root.style.setProperty('--asa2', asa(d ? 'rgba(230,216,187,.10)' : 'rgba(120,85,40,.14)'));
}
/** Put on the look of a language. Loading the same style again would leave the page without colours for a moment. @param {string} skin */
export function wear(skin) {
  const e = $('skin');
  if (!skin || e.getAttribute('href') === skin) return;
  e.onload = look;
  e.href = skin;
}
/** @param {string} m */
export function setMode(m) { mem.set('mode', m); look(); }
/** @param {string} f */
export function setFont(f) { mem.set('font', f); look(); }
export function watchLook() {
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change', look);
}
