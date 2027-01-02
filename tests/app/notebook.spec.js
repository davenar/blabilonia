/** The app beside the original notebook: same invented data, same size, same picture. Needs work/quaderno, so it runs only on the author's PC. */
import { existsSync, readFileSync } from 'node:fs';
import { ROOT } from '../../scripts/published.mjs';
import { fakeNotebook, notebookDocs } from '../fake-data.js';
import { SETTINGS, expect, test } from './helpers.js';
import { fakeClaude } from './fake-claude.js';

const page0 = ROOT + 'work/quaderno/quaderno.html';
test.skip(!existsSync(page0), 'the original notebook is not here');

const split = (n, day) => {
  const base = JSON.parse(JSON.stringify(n)), out = { 'app/impostazioni': { ...SETTINGS, versione: { ...SETTINGS.versione, dal: day } } };
  for (const c of ['stats', 'kana', 'topics', 'sessions']) for (const [id, d] of Object.entries(base[c])) out[`lingue/ja/${c}/${id}`] = d;
  for (const [id, d] of Object.entries(base.cards)) if (d.state || d.uses) out[`lingue/ja/schede/${id}`] = { ...(d.state ? { state: d.state } : {}), ...(d.uses ? { uses: d.uses } : {}) };
  for (const [id, d] of Object.entries(base.units)) out[`lingue/ja/unita/${id}`] = { state: d.state, date: d.date };
  out['lingue/ja/personali/w-prova-mia'] = base.cards['w-prova-mia'];
  out['lingue/ja/diario/diario'] = base.meta.diario;
  return out;
};
const go = hash => p => p.evaluate(h => { location.hash = h; }, hash);
const tap = sel => p => p.locator(sel).first().click();
const end = p => p.evaluate(() => { const h = document.querySelector('main > header'); if (h) document.body.prepend(h); document.querySelector('main').scrollTop = 1e6; });
const write = v => async p => { await p.locator('#ans').fill(v); await p.locator('#ok').click(); };
/** Search and filters are behind a button, in the app. */
const panel = id => async p => { const b = p.locator(id); if (await b.count()) await b.click(); };
const find = v => async p => { await panel('#bcerca')(p); await p.locator('#cerca').fill(v); };
/** name, steps, day */
const SCREENS = [
  ['home', [], '2027-01-12'], ['home on New Year’s Eve', [], '2026-12-31'], ['home in summer', [], '2027-07-20'], ['home in autumn', [], '2027-10-20'], ['home in spring', [], '2027-04-02'],
  ['studia', [go('studia'), tap('[data-sk=word]')]],
  ['lesson', [go('studia'), tap('[data-do=learn], [data-do=anyway]')]],
  ['lesson, last card and quiz', [go('unita-u01'), tap('[data-u]')]],
  ['esercizi', [go('esercizi')]], ['esercizi without katakana', [go('esercizi'), tap('[data-ek=katakana]')]],
  ['exercise, question', [go('esercizi'), tap('[data-do=ex]')]],
  ['exercise, wrong', [go('esercizi'), tap('[data-do=ex]'), write('boh')]],
  ['exercise, second card', [go('esercizi'), tap('[data-do=ex]'), write('boh'), tap('#ok'), write('boh')]],
  ['exercise, I do not know', [go('esercizi'), tap('[data-do=ex]'), tap('#alt')]],
  ['exercise, flip', [go('esercizi'), tap('[data-m=gira]'), tap('[data-do=ex]'), tap('[data-do=flip]')]],
  ['exercise, Italian to Japanese', [go('esercizi'), tap('[data-dir=it]'), tap('[data-ek=katakana]'), tap('[data-do=ex]')]],
  ['kana table', [go('esercizi'), tap('[data-ek=kanji]'), tap('[data-ek=word]'), tap('[data-do=ex]'), tap('[data-do=tab]')]],
  ['hiragana table', [go('esercizi'), tap('[data-ek=kanji]'), tap('[data-ek=word]'), tap('[data-do=ex]'), tap('[data-do=tab]'), tap('[data-tk=hira]')]],
  ['percorsi', [go('percorsi')]], ['board', [go('percorsi-particelle')]], ['board not started', [go('percorsi-forme')]],
  ['unit', [go('unita-u01')]], ['unit without romaji', [go('unita-u02'), tap('[data-do=ro]')]], ['sentence game', [p => p.evaluate(still), go('unita-u01'), tap('#game .tiles:not(.slot) button'), tap('#game .tiles:not(.slot) button'), end]],
  ['raccolta, kanji', [go('raccolta')]], ['raccolta, words', [go('raccolta'), tap('[data-kf=word]')]], ['raccolta, katakana', [go('raccolta'), tap('[data-kf=katakana]')]],
  ['raccolta, search', [go('raccolta'), find('hito')]], ['raccolta, filter', [go('raccolta'), panel('#bleg'), tap('[data-sf="2"]')]],
  ['card, kanji', [go('raccolta'), tap('#grid .it')]], ['card, gold', [go('raccolta'), find('persona'), tap('#grid [data-c=k-hito]')]], ['card, personal', [go('raccolta'), find('neko'), tap('#grid [data-c=w-prova-mia]')]],
  ['recipe book', [go('ricette')]], ['recipe', [go('ricette-ozouni')]], ['culture', [go('cultura')]], ['culture, music', [go('cultura-musica')]], ['seasons', [go('cultura-stagioni')]],
  ['diario', [go('diario')]],
];
/** Differences that the specification asks for: what to hide on both sides before comparing. */
const HIDE = {
  // Complete or not, and what is missing, is decided by the app.
  unit: ['.cover > span'], 'unit without romaji': ['.cover > span', '#game'], 'sentence game': ['.cover > span'],
  // Uses in the lessons are shown only when there are some.
  'card, kanji': ['#det .tre + p', '#det .tre'], 'card, personal': ['#det .tre + p', '#det .tre'],
  // No more lessons in the chat.
  board: ['#percorsi > .msg', '#percorsi > .chips'], 'board not started': ['#percorsi > .msg', '#percorsi > .chips'],
  // The cards to choose say what they mean.
  studia: ['.tiles2', '[data-do=anyway]'], lesson: ['.tiles2'],
  // A path still to be written is faded, with a padlock.
  percorsi: ['.vol:not(:has(.y, .h))'],
};
/** The same, in every screen: the titles are in the header; what stays inside the app is a button, not a link; search and filters are closed. */
const EVERYWHERE = ['#studia > div:has(> h1)', '#esercizi > h1', '#percorsi > h1', '#raccolta > div:has(> h1)', '#diario > div:has(> h1)', '#diario > p', '#cultura > div:has(> h1)', '#ricette a.link[href="#home"]', '#ricette a.link[href="#ricette"]', '#ricette > div > h1:not([lang])', '#ricette > div:empty', '.hl a', '.lks a[href="#ricette"]', '.two', '#undo', '#rbar', '#lant', '#land', '[data-go^=percorsi]'];
/** The look chosen after the notebook is in a file of its own: without it, and without the room made for it in the exercises, the rest must still be the same. */
const BARE = '#quiz{min-height:0!important;padding-bottom:90px!important}.qh{margin:0!important}';
const RENAMED = { 'Lezioni in chat': 'Lezioni', 'Da iniziare': 'In preparazione' };

const still = () => { let s = 7; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; };
async function shot(browser, info, url, seed, day, steps, hide) {
  const c = await browser.newContext({ viewport: info.project.use.viewport, deviceScaleFactor: 1, hasTouch: info.project.use.hasTouch, baseURL: info.project.use.baseURL, reducedMotion: 'reduce', colorScheme: info.project.name === 'firefox' ? 'dark' : 'light' }), p = await c.newPage();
  const errors = [];
  p.on('pageerror', e => errors.push(String(e)));
  await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await p.route('**/quaderno/', r => r.fulfill({ contentType: 'text/html', body: readFileSync(page0, 'utf8') }));
  await p.clock.setFixedTime(new Date(day + 'T10:30:00'));
  await p.route('**/paper.css', r => r.fulfill({ contentType: 'text/css', body: BARE }));
  await p.addInitScript(fakeClaude, { seed });
  await p.addInitScript(still);
  // The notebook follows the device, has no grain and no brush titles.
  // The music is improvised: it would take chance numbers away from the exercises.
  await p.addInitScript(() => { try { localStorage.setItem('bla-mode', 'auto'); localStorage.setItem('bla-musica', ''); } catch { /* no storage */ } });
  await p.goto(url);
  await p.locator('#home').waitFor();
  await p.evaluate(still);
  await p.evaluate(() => { const s = document.documentElement.style; s.setProperty('--grain', 'none'); s.setProperty('--air', 'normal'); });
  for (const s of steps) { await s(p); await p.waitForTimeout(60); }
  await p.evaluate(h => { /** @type {any} */ (document.activeElement)?.blur(); for (const s of h) document.querySelectorAll(s).forEach(e => e.remove()); }, [...EVERYWHERE, ...hide]);
  // The header of the app scrolls away with the page: put it where the notebook has it.
  await p.evaluate(names => {
    const h = document.querySelector('main > header'); if (h) document.body.prepend(h);
    // The app gives the place of header and menu to the exercises, and its header is lower.
    for (const e of document.querySelectorAll('header, nav')) /** @type {any} */ (e).hidden = false;
    /** @type {any} */ (document.querySelector('header .wrap')).style.minHeight = '62px';
    for (const e of document.querySelectorAll('h2, .vol .small')) if (names[e.textContent]) e.textContent = names[e.textContent];
  }, RENAMED);
  // Same scroll after the removals, and no tile under the pointer.
  await p.mouse.move(0, 0);
  if (steps.includes(end)) await end(p);
  // The steam in the recipe drawings moves on its own: stop it on both sides.
  await p.evaluate(() => { for (const i of document.images) if (i.src.startsWith('data:image/svg')) i.src = i.src.replace(/%3C%2Fsvg%3E\s*$/, encodeURIComponent('<style>*{animation:none!important}</style></svg>')); });
  await p.evaluate(() => Promise.all([...document.images].map(i => i.decode().catch(() => 0))).then(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))));
  await p.waitForTimeout(150);
  const text = await p.evaluate(() => [...document.querySelectorAll('main > section:not([hidden]), dialog[open]')].map(e => /** @type {any} */ (e).innerText).join('\n'));
  const box = await p.evaluate(() => { const d = document.querySelector('dialog[open]') || document.querySelector('main'), r = d.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
  // The whole height of the section, not only the first screen.
  const full = await p.evaluate(() => { const m = document.querySelector('dialog[open]') || document.querySelector('main'); return m.scrollHeight; });
  const png = await p.screenshot({ clip: box });
  await c.close();
  expect(errors).toEqual([]);
  return { text, png, full };
}
/** How many pixels differ, by how much, and where. */
async function difference(browser, a, b) {
  const p = await browser.newPage();
  const r = await p.evaluate(async ([a, b]) => {
    const px = await Promise.all([a, b].map(async s => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height); }));
    const [x, y] = px;
    if (x.width !== y.width || x.height !== y.height) return { size: [x.width, x.height, y.width, y.height] };
    let n = 0, max = 0, box = [1e9, 1e9, 0, 0];
    for (let i = 0; i < x.data.length; i += 4) { const d = Math.max(...[0, 1, 2].map(k => Math.abs(x.data[i + k] - y.data[i + k]))); if (d) { n++; max = Math.max(max, d); const q = i / 4, u = q % x.width, v = q / x.width | 0; box = [Math.min(box[0], u), Math.min(box[1], v), Math.max(box[2], u), Math.max(box[3], v)]; } }
    return { n, max, box, size: [x.width, x.height] };
  }, [a.toString('base64'), b.toString('base64')]);
  await p.close();
  return r;
}
for (const [name, steps, day = '2027-01-12'] of SCREENS) test(/** @type {string} */ (name), async ({ browser }, info) => {
  const n = fakeNotebook(/** @type {string} */ (day)), hide = HIDE[/** @type {string} */ (name)] || [];
  const [a, b] = await Promise.all([shot(browser, info, '/quaderno/', notebookDocs(n), day, steps, hide), shot(browser, info, `/c/n${info.workerIndex}-${Date.now()}/`, split(n, day), day, steps, hide)]);
  expect(b.text).toBe(a.text);
  expect(b.full).toBe(a.full);
  if (a.png.equals(b.png)) return;
  // The notebook beside itself already differs by up to 352 pixels and 17 levels: edges are not drawn twice the same way.
  const d = await difference(browser, a.png, b.png), same = d.n < d.size[0] * d.size[1] / 100 && (d.max <= 32 || d.n < 200);
  if (!same) { await info.attach('quaderno', { body: a.png, contentType: 'image/png' }); await info.attach('app', { body: b.png, contentType: 'image/png' }); }
  expect(same, 'same picture: ' + JSON.stringify(d)).toBe(true);
});
