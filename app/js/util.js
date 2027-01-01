/** Small helpers shared by every screen. */

/** @param {string} i @returns {any} */
export const $ = i => document.getElementById(i);
/** Escape text before it joins an HTML string. Anything that is not our own markup goes through here. */
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/** @returns {any[]} */
export const arr = x => Array.isArray(x) ? x : [];
export const root = document.documentElement;

/** Preferences of this device only. */
export const mem = {
  get(k) { try { return localStorage.getItem('bla-' + k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem('bla-' + k, v); } catch { /* storage may be missing */ } },
};

let timer;
export const toast = t => {
  $('toast').textContent = t;
  $('toast').hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => $('toast').hidden = true, 4200);
};
export const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
export const shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** Shrink texts marked .fit until they stay on one line. */
export const fit = r => r.querySelectorAll('.fit').forEach(e => { e.style.fontSize = ''; let s = parseFloat(getComputedStyle(e).fontSize); while (e.scrollWidth > e.clientWidth + 1 && s > 15) { s--; e.style.fontSize = s + 'px'; } });
