import { readFileSync } from 'node:fs';
import { ROOT } from '../../scripts/published.mjs';
import { SETTINGS, expect, test } from './helpers.js';

const at = (level, more = {}) => ({ 'app/impostazioni': { ...SETTINGS, livelli: { ja: level } }, ...more });
const hira = JSON.parse(readFileSync(ROOT + 'app/languages/ja/content/n5/hiragana.json', 'utf8'));
const db = page => page.evaluate(() => /** @type {any} */ (window).fake.db());

test('from zero: only the hiragana first, studied and quizzed', async ({ page, open }) => {
  await open({ today: '2027-03-10T10:00:00', seed: at('zero') });
  await expect(page.locator('#home .go')).toContainText('Hiragana nuovi');
  await expect(page.locator('#home')).toContainText('Hiragana: 0 su 46');
  await page.locator('#home .go').click();
  await expect(page.locator('#studia [data-sk]')).toHaveText(['Hiragana 104']);
  await page.locator('[data-do=learn]').click();
  for (let i = 0; i < 3; i++) { await expect(page.locator('#card')).toContainText('Nuovo hiragana'); await page.locator('[data-do=lnext]').click(); }
  const read = { あ: 'a', い: 'i', う: 'u' };
  for (let i = 0; i < 6; i++) {
    await page.locator('#ans').fill(read[(await page.locator('#card .cells').innerText()).trim()]);
    await page.locator('#ok').click();
    await expect(page.locator('#say')).toContainText(/Giusta|Esatto|Perfetto/);
    await expect(page.locator('#card .back')).toContainText('come in');
    await page.locator('#ok').click();
  }
  await expect(page.locator('#card')).toContainText('3 semi piantati');
  expect((await db(page))['lingue/ja/stats/h-a']).toMatchObject({ box: 1, due: '2027-03-11' });
  await page.evaluate(() => { location.hash = 'esercizi'; });
  await expect(page.locator('#esercizi [data-ek]')).toHaveCount(1);
  await expect(page.locator('#esercizi')).not.toContainText('Direzione');
  await expect(page.locator('#esercizi')).not.toContainText('Katakana');
});
test('a wrong reading and the table, for a hiragana', async ({ page, open }) => {
  await open({ today: '2027-03-10T10:00:00', hash: 'esercizi', seed: at('zero', { 'lingue/ja/stats/h-ki': { ok: 1, ko: 0, box: 1, imp: '2027-03-01', due: '2027-03-09', last: '2027-03-08T09:00:00.000Z', log: [] } }) });
  await page.locator('[data-do=ex]').click();
  await page.locator('#tabb').click();
  await expect(page.locator('#tab [data-tk=hira]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-do=tabx]').click();
  await page.locator('#ans').fill('sa');
  await page.locator('#ok').click();
  await expect(page.locator('#say')).toContainText('さ');
  expect((await db(page))['lingue/ja/stats/h-ki']).toMatchObject({ box: 0, ko: 1, tabella: 1 });
});
test('with the 46 basic ones as sprouts everything opens', async ({ page, open }) => {
  const done = Object.fromEntries(Object.entries(hira).filter(([, c]) => c.tema === 'Base').map(([id]) => ['lingue/ja/stats/' + id, { ok: 3, ko: 0, box: 2, due: '2027-04-01', last: '2027-03-08T09:00:00.000Z', log: [] }]));
  await open({ today: '2027-03-10T10:00:00', hash: 'studia', seed: at('zero', done) });
  await expect(page.locator('#studia [data-sk]')).toHaveText([/^Hiragana 58$/, /^Kanji/, /^Parole/]);
  await page.evaluate(() => { location.hash = 'home'; });
  await expect(page.locator('#home')).toContainText(/Katakana: 0 su \d+/);
});
test('who knows the hiragana starts as in the notebook; who knows both studies the katakana words', async ({ page, open }) => {
  await open({ seed: at('hira'), hash: 'studia' });
  await expect(page.locator('#studia [data-sk]')).toHaveText([/^Kanji/, /^Parole/]);
  await page.evaluate(() => { location.hash = 'impostazioni-lingua'; });
  await page.getByRole('button', { name: 'So hiragana e katakana' }).click();
  await expect.poll(async () => (await db(page))['app/impostazioni'].livelli.ja).toBe('kana');
  await page.evaluate(() => { location.hash = 'studia'; });
  await expect(page.locator('#studia [data-sk]')).toHaveText([/^Kanji/, /^Parole/, /^Katakana/]);
  await page.evaluate(() => { location.hash = 'esercizi'; });
  await expect(page.locator('#esercizi')).not.toContainText('Tre giorni di letture');
});
