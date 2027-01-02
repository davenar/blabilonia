import { readFileSync } from 'node:fs';
import { makeUpdate } from '../../scripts/make-update.mjs';
import { expect, started, test } from './helpers.js';

const now = JSON.parse(readFileSync(new URL('../../versione.json', import.meta.url), 'utf8'));
const [a, b] = now.app.split('.').map(Number), NEXT = `${a}.${b + 1}.0`;
const next = () => makeUpdate({
  'versione.json': JSON.stringify({ ...now, app: NEXT }),
  'CHANGELOG.md': `# Novità\n\n## ${NEXT}\n\n- Una <b>novità</b> di prova.\n`,
});
const asFile = u => ({ name: 'blabilonia-aggiornamento.json', mimeType: 'application/json', buffer: Buffer.from(typeof u === 'string' ? u : JSON.stringify(u)) });
const progress = { 'lingue/ja/stats/k-iku': { ok: 3, ko: 1, box: 2, due: '2027-01-05' } };

test('the app updates itself and keeps the data', async ({ page, open }) => {
  await open({ seed: started(progress), hash: 'impostazioni-versione' });
  await page.getByLabel('Installa da un file').setInputFiles(asFile(next()));
  await expect(page.locator('#update')).toContainText('Versione ' + NEXT);
  await expect(page.locator('#update li')).toHaveText('Una <b>novità</b> di prova.');
  await page.getByRole('button', { name: 'Salva prima una copia dei dati' }).click();
  await expect(page.getByRole('button', { name: 'Copia dei dati salvata' })).toBeVisible();
  const file = await page.evaluate(() => /** @type {any} */ (window).fake.downloads[0]);
  expect(JSON.parse(file.data)).toMatchObject({ tipo: 'blabilonia-dati', app: now.app, formato: now.dati, lingue: { ja: { stats: { 'k-iku': { ok: 3 } } } } });
  await page.getByRole('button', { name: 'Installa' }).click();
  await expect(page.getByText(`Installata la versione ${NEXT}`)).toBeVisible();
  await page.getByRole('button', { name: 'Riapri' }).click();
  await expect(page.locator('#update h2')).toHaveText('Versione ' + NEXT);
  await page.evaluate(() => { location.hash = 'home'; });
  await expect(page.locator('#home')).toContainText('Una <b>novità</b> di prova.');
  const db = await page.evaluate(() => /** @type {any} */ (window).fake.db());
  expect(db['lingue/ja/stats/k-iku']).toEqual(progress['lingue/ja/stats/k-iku']);
  expect(db['app/impostazioni']).toMatchObject({ nome: 'Prova', versione: { n: NEXT } });
});

test('wrong files are refused', async ({ page, open }) => {
  await open({ seed: started(), hash: 'impostazioni-versione' });
  const broken = next();
  broken.file['js/app.js'].testo += ' ';
  const cases = [
    ['ciao', 'non è un aggiornamento'], [{ tipo: 'altro' }, 'non è un aggiornamento'],
    [JSON.stringify(next()).slice(0, 5000), 'incompleto'], [broken, 'rovinato'], [{ ...next(), quanti: 1 }, 'rovinato'],
    [makeUpdate(), 'Hai già la versione'], [makeUpdate({ 'versione.json': JSON.stringify({ ...now, app: '0.0.1' }) }), 'più vecchia'],
  ];
  for (const [u, text] of cases) {
    await page.getByLabel('Installa da un file').setInputFiles(asFile(u));
    await expect(page.locator('#update [role=alert]')).toContainText(/** @type {string} */ (text));
  }
  expect(await page.evaluate(() => /** @type {any} */ (window).fake.published)).toBe(0);
});

test('a failed update changes nothing and says so', async ({ page, open }) => {
  await open({ seed: started(), hash: 'impostazioni-versione', publish: 'upstream_error' });
  await page.getByLabel('Installa da un file').setInputFiles(asFile(next()));
  await page.getByRole('button', { name: 'Installa' }).click();
  await expect(page.locator('#update [role=alert]')).toContainText('Non è cambiato nulla');
  await page.reload();
  await expect(page.locator('#update h2')).toHaveText('Versione ' + now.app);
});

test('the sign announces a newer version', async ({ page, open }) => {
  await open({ seed: started(), title: 'Blabilonia, versione 9.1.0' });
  await expect(page.locator('#home')).toContainText('C’è la versione 9.1.0');
  await expect(page.getByRole('link', { name: 'Scaricala' })).toHaveAttribute('href', `https://davenar.github.io/blabilonia/?v=${now.app}`);
});
test('no notice for the same number, a strange title or a missing sign', async ({ page, open }) => {
  await open({ seed: started(), title: 'Blabilonia, versione 9 <b>' });
  await expect(page.locator('#home')).toBeVisible();
  await page.waitForTimeout(300);
  await expect(page.locator('#home .note')).toHaveCount(0);
});
test('without the sign, after 30 days it proposes to check', async ({ page, open }) => {
  const s = started();
  s['app/impostazioni'] = { ...s['app/impostazioni'], versione: { n: now.app, dal: '2026-10-01' } };
  await open({ seed: s });
  await expect(page.locator('#home .note')).toContainText('Controlla aggiornamenti');
});
