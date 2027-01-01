/** Start and navigation. */
import { connect, isMine, watch } from './claude.js';
import { checkVersion, loadVersion } from './installed.js';
import { look, toggleFont, toggleMode, watchLook } from './look.js';
import { noted, noticeBox, settings, settingsClick } from './sections/settings.js';
import { welcome, welcomeClick } from './sections/welcome.js';
import { D, app, follow, ready } from './store.js';
import { $, esc } from './util.js';

const VIEWS = ['home', 'impostazioni'];
let dead = '', cur = '';

const home = () => { $('home').innerHTML = `${noticeBox()}<h1>Ciao ${esc(app.s.nome)}</h1><p>${Object.keys(D.stats).length} schede ripassate.</p>`; };
const SCREENS = { home, impostazioni: settings };

function show() {
  const h = location.hash.slice(1), v = VIEWS.find(x => h === x || h.startsWith(x + '-')) || 'home', fresh = !app.s, ok = !dead && (fresh ? D.app : ready());
  $('status').hidden = !!ok;
  if (dead) $('statustxt').textContent = dead;
  for (const x of VIEWS) $(x).hidden = !ok || fresh || x !== v;
  $('welcome').hidden = !ok || !fresh;
  $('more').hidden = fresh;
  if (ok) (fresh ? welcome : SCREENS[v])();
  if (cur !== h) { cur = h; $('main').scrollTop = 0; }
}
const menu = o => { $('menu').hidden = !o; $('more').setAttribute('aria-expanded', o); };
const go = h => { menu(false); location.hash === '#' + h ? show() : location.hash = h; };

const fail = code => { dead = code === 'revoked' ? 'Il collegamento ai dati si è chiuso: riapri l’app.' : `Errore nel leggere i dati (${code}). Riapri l’app.`; show(); };
const open = () => { follow(app.s.lingua, show, fail); show(); checkVersion().then(show); };

document.addEventListener('click', e => {
  const t = /** @type {Element} */ (e.target), b = /** @type {HTMLElement} */ (t.closest('button'));
  if (!t.closest('#more') && !t.closest('#menu')) menu(false);
  if (!b) return;
  const d = b.dataset;
  if (b.id === 'more') menu($('menu').hidden);
  else if (d.go) go(d.go);
  else if (d.do === 'noted') { noted(); show(); }
  else if (!$('welcome').hidden) welcomeClick(d, open);
  else if (!$('impostazioni').hidden) settingsClick(d, open);
});

async function start() {
  $('menu').innerHTML = '<button type="button" data-go="home"><b>Home</b></button><button type="button" data-go="impostazioni"><b>Impostazioni</b></button>';
  $('swfont').onclick = toggleFont; $('swmode').onclick = toggleMode;
  addEventListener('hashchange', show);
  addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
  look(); watchLook(); show();
  await loadVersion();
  const slow = setTimeout(() => { dead = 'I dati non si caricano. Controlla la connessione.'; show(); }, 10000);
  if (!await connect()) { clearTimeout(slow); dead = 'Dati non disponibili. Apri l’app da Claude con il tuo account.'; return show(); }
  if (!await isMine()) { clearTimeout(slow); dead = 'Questa copia è di un’altra persona. Duplicala per avere la tua.'; return show(); }
  watch('app', (docs, confirmed) => {
    if (!confirmed) return;
    clearTimeout(slow); dead = '';
    const first = !D.app;
    D.app = docs; app.s = docs.impostazioni || null;
    if (first && app.s) open(); else if (first) show();
  }, e => { clearTimeout(slow); fail(e); });
}
start();
