/** Start: connect to Claude, load the language, follow the data. */
import { LANGUAGES } from '../languages/list.js';
import { connect, isMine, keepAcrossVersions, watch } from './claude.js';
import { compose, loadContent } from './content.js';
import { checkVersion, loadVersion, notice, version } from './installed.js';
import { setLanguage } from './language.js';
import { wear } from './look.js';
import { clearStop, goBackTo, show, startNav, stopWith, whereNow } from './nav.js';
import { keepPlace, lastPlace } from './resume.js';
import { gold } from './sections/gold.js';
import { startLesson } from './sections/lesson.js';
import { startPlacement } from './sections/placement.js';
import { S, restore, stop } from './sections/quiz.js';
import { D, app, follow, migrate, ready } from './store.js';
import { $, arr } from './util.js';
import { startSounds } from './sounds.js';
import { startVoice } from './voice.js';

const fail = code => stopWith(code === 'revoked' ? 'Il collegamento ai dati si è chiuso: riapri l’app.' : `Errore nel leggere i dati (${code}). Riapri l’app.`);
/** @type {any} */
let slow;
const waitData = () => { clearTimeout(slow); slow = setTimeout(() => stopWith('I dati non si caricano. Controlla la connessione.'), 10000); };
const arrived = () => { clearTimeout(slow); clearStop(); };

/** Open the language in the settings: its rules, its contents, the user's data. */
async function open() {
  if (await migrate(version.dati) === 'newer') return stopWith('I tuoi dati sono di una versione più recente dell’app. Installa l’ultima versione.');
  const info = LANGUAGES.find(l => l.id === app.s.lingua), { language } = await import(`../languages/${info.id}/language.js`);
  wear(info.skin);
  setLanguage(language);
  await loadContent(info.id, language.files(app.s.livelli[info.id]));
  waitData();
  follow(info.id, (c, first) => {
    compose();
    if (!ready()) return;
    arrived();
    // Data that arrives never redraws the card being answered.
    if (!first && (!$('quiz').hidden || c === 'stats' || c === 'kana')) return gold();
    if (first && S.on && [...S.q.map(x => x.id), ...arr(S.les)].some(i => !D.cards[i])) stop();
    show(); gold();
  }, e => { clearTimeout(slow); fail(e); });
  if (!app.trial) checkVersion().then(() => { if (notice.kind && ready() && !$('home').hidden) show(); });
}

async function start(hot) {
  const kept = Object.keys(hot || {}).length ? hot : lastPlace();
  goBackTo(kept);
  restore(kept);
  if (typeof kept?.scritto === 'string') $('lans').value = kept.scritto;
  keepPlace(state);
  startNav(() => open().catch(() => fail('contenuti')));
  show();
  await loadVersion();
  waitData();
  const connected = connect();
  startVoice();
  startSounds();
  startLesson();
  startPlacement();
  if (!await connected) { clearTimeout(slow); return stopWith('Dati non disponibili. Apri l’app da Claude con il tuo account.'); }
  if (!await isMine()) { clearTimeout(slow); return stopWith('Questa copia è di un’altra persona. Duplicala per avere la tua.'); }
  watch('app', (docs, confirmed) => {
    if (!confirmed) return;
    const first = !D.app;
    D.app = docs;
    if (!app.trial) app.s = docs.impostazioni || null;
    if (!first) return;
    arrived();
    if (app.s) open().catch(() => fail('contenuti')); else show();
  }, e => { clearTimeout(slow); fail(e); });
}
// The message being written in Lezione must survive a new version too.
const state = () => ({ ...S, scritto: $('lans').value, ...whereNow() });
keepAcrossVersions(state, start);
