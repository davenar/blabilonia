/** The version of this copy and the notice about a newer one. */
import { signTitle } from './claude.js';
import { compare, fromTitle, notesOf } from './engine/version.js';
import { day, daysBetween } from './engine/dates.js';
import { app, setSettings } from './store.js';

export const PAGE = 'https://davenar.github.io/blabilonia/';
/** @type {import('./engine/version.js').Version} */
export let version = { app: '0.0.0', dati: 1 };
/** Lines about the installed version. @type {string[]} */
export let notes = [];
/** What the Home should say about versions. @type {{kind: ''|'new'|'old'|'done', n?: string}} */
export let notice = { kind: '' };

export async function loadVersion() {
  version = await (await fetch('versione.json')).json();
  notes = notesOf(await (await fetch('CHANGELOG.md')).text().catch(() => ''), version.app);
}
/** The page that says whether there is a newer version. Only the number goes in the address. */
export const checkUrl = () => `${PAGE}?v=${version.app}`;

/** Remember when this version arrived, then look at the sign. */
export async function checkVersion() {
  const v = app.s.versione;
  if (v?.n !== version.app) {
    notice = v && compare(version.app, v.n) > 0 ? { kind: 'done', n: version.app } : { kind: '' };
    setSettings({ versione: { n: version.app, dal: day() } });
    if (notice.kind) return;
  }
  const last = fromTitle(await signTitle());
  if (last) notice = compare(last, version.app) > 0 ? { kind: 'new', n: last } : { kind: '' };
  else if (daysBetween(app.s.versione.dal, day()) > 30) notice = { kind: 'old' };
}
export const closeNotice = () => { notice = { kind: '' }; };
