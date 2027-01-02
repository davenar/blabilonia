import { readFileSync } from 'node:fs';
import { ROOT } from '../../scripts/published.mjs';
import { fakeNotebook } from '../fake-data.js';
import { SETTINGS, expect, started, test } from './helpers.js';

const file = data => ({ name: 'dati.json', mimeType: 'application/json', buffer: Buffer.from(typeof data === 'string' ? data : JSON.stringify(data)) });
const db = page => page.evaluate(() => /** @type {any} */ (window).fake.db());
const choose = (page, data) => page.getByLabel('Importa da un file').setInputFiles(file(data));
const now = JSON.parse(readFileSync(ROOT + 'versione.json', 'utf8'));

test('the notebook’s file takes the place of the data, then comes back from a backup', async ({ page, open }) => {
  await open({ today: '2027-01-12T10:00:00', hash: 'impostazioni-dati', seed: started({ 'lingue/ja/stats/w-vecchia': { ok: 1, box: 1 } }) });
  const book = fakeNotebook('2027-01-12');
  await choose(page, book);
  await expect(page.locator('#dataio')).toContainText(`${Object.keys(book.stats).length} schede ripassate, 1 scheda personale, 3 lezioni.`);
  expect((await db(page))['lingue/ja/stats/w-vecchia']).toBeTruthy();
  await page.getByRole('button', { name: 'Importa', exact: true }).click();
  await expect(page.getByLabel('Importa da un file')).toBeVisible({ timeout: 15000 });
  const saved = await db(page);
  expect(saved['lingue/ja/stats/w-vecchia']).toBeUndefined();
  expect(Object.keys(saved).filter(k => k.startsWith('lingue/ja/stats/')).length).toBe(Object.keys(book.stats).length);
  expect(saved['lingue/ja/schede/k-hito'].state).toBe('solido');
  expect(saved['app/impostazioni']).toMatchObject({ nome: 'Prova', livelli: { ja: 'hira' } });
  await page.evaluate(() => { location.hash = 'raccolta'; });
  await page.locator('#bcerca').click();
  await page.locator('#cerca').fill('neko');
  await expect(page.locator('#grid')).toContainText('gatto <finto>');
  await page.locator('#cerca').fill('persona');
  await expect(page.locator('#grid [data-c=k-hito]')).toHaveClass(/au/);
  // Out with "Salva una copia", in again after a change.
  await page.evaluate(() => { location.hash = 'impostazioni-dati'; });
  await page.getByRole('button', { name: 'Salva una copia' }).click();
  await expect.poll(() => page.evaluate(() => /** @type {any} */ (window).fake.downloads.length)).toBe(1);
  const copy = await page.evaluate(() => /** @type {any} */ (window).fake.downloads[0]);
  expect(copy.filename).toBe('blabilonia-dati-2027-01-12.json');
  expect(JSON.parse(copy.data)).toMatchObject({ tipo: 'blabilonia-dati', app: now.app, formato: now.dati });
  await page.evaluate(() => { location.hash = 'impostazioni-profilo'; });
  await page.getByLabel('Nome').fill('Cambiato');
  await page.getByLabel('Nome').blur();
  await page.evaluate(() => { location.hash = 'impostazioni-dati'; });
  await choose(page, copy.data);
  await expect(page.locator('#dataio')).toContainText('Copia del 12 gennaio 2027');
  await page.getByRole('button', { name: 'Importa', exact: true }).click();
  await expect.poll(async () => (await db(page))['app/impostazioni'].nome).toBe('Prova');
  expect(await db(page)).toEqual(saved);
});

test('wrong, broken and newer files change nothing', async ({ page, open }) => {
  await open({ hash: 'impostazioni-dati', seed: started() });
  const before = await db(page);
  for (const [data, text] of [['ciao', 'non contiene dati'], ['{"tipo":"blabilonia-dati","for', 'rovinato'], [{ tipo: 'blabilonia-dati', formato: now.dati + 1, lingue: { ja: {} } }, 'versione più recente']]) {
    await choose(page, data);
    await expect(page.locator('#dataio [role=alert]')).toContainText(/** @type {string} */ (text));
  }
  await choose(page, fakeNotebook('2027-01-12'));
  await page.getByRole('button', { name: 'Annulla' }).click();
  expect(await db(page)).toEqual(before);
});

test('data newer than the app are not touched', async ({ page, open }) => {
  const seed = { 'app/impostazioni': { ...SETTINGS, formato: now.dati + 1 } };
  await open({ seed });
  await expect(page.locator('#statustxt')).toContainText('versione più recente dell’app');
  expect(await db(page)).toEqual(seed);
});

test('older data are converted once at the start', async ({ page, open }) => {
  await page.route('**/versione.json', r => r.fulfill({ json: { ...now, dati: now.dati + 1 } }));
  const code = readFileSync(ROOT + 'app/js/engine/formats.js', 'utf8').replace(/CONVERSIONS = \{/, `CONVERSIONS = {\n  ${now.dati}: b => { for (const l of Object.values(b.lingue)) for (const s of Object.values(l.stats)) s.provato = true; return b; },`);
  await page.route('**/js/engine/formats.js', r => r.fulfill({ contentType: 'text/javascript', body: code }));
  await open({ seed: started({ 'lingue/ja/stats/w-ie': { ok: 1, ko: 0, box: 1, due: '2027-01-01', log: [] } }) });
  await expect(page.locator('#home .hero')).toBeVisible();
  const d = await db(page);
  expect(d['lingue/ja/stats/w-ie'].provato).toBe(true);
  expect(d['app/impostazioni'].formato).toBe(now.dati + 1);
});
