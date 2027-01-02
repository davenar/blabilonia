import { expect, started, test } from './helpers.js';

const top = page => page.locator('#head').evaluate(e => e.getBoundingClientRect().bottom);
test('the header goes away with the page', async ({ page, open }) => {
  await open({ seed: started(), hash: 'cultura' });
  await expect(page.locator('#title')).toHaveText('Cultura');
  await page.locator('#main').evaluate(e => { e.scrollTop = 400; });
  await expect.poll(() => top(page)).toBeLessThan(0);
  // Going up a little brings it back, wherever one is.
  await page.locator('#main').evaluate(e => { e.scrollTop = 340; });
  await expect.poll(() => top(page)).toBeGreaterThan(40);
  await page.locator('#main').evaluate(e => { e.scrollTop = 500; });
  await expect.poll(() => top(page)).toBeLessThan(0);
  await page.evaluate(() => { location.hash = 'studia'; });
  await expect.poll(() => top(page)).toBeGreaterThan(40);
});
test('theme and writing are in the settings and are remembered', async ({ page, open }) => {
  await open({ seed: started() });
  await page.getByRole('button', { name: 'Impostazioni' }).click();
  await expect(page.locator('#impostazioni a')).toHaveCount(9);
  await page.getByRole('link', { name: 'Aspetto' }).click();
  await expect(page.locator('#title')).toHaveText('Aspetto');
  const mode = page.locator('#impostazioni [data-mode][aria-pressed=true]');
  await expect(mode).toHaveText('Chiaro');
  await page.getByRole('button', { name: 'Scuro' }).click();
  await page.getByRole('button', { name: 'Da stampa' }).click();
  await expect(mode).toHaveText('Scuro');
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
  await page.reload();
  await expect(mode).toHaveText('Scuro');
  await expect(page.locator('html')).toHaveAttribute('data-font', 'print');
  await page.locator('#title a').click();
  await expect(page.locator('#r-aspetto')).toContainText('Tema scuro, carattere da stampa');
});
test('the flag opens the languages, in the look of the one in use', async ({ page, open }) => {
  await open({ seed: started(), hash: 'studia' });
  await page.getByRole('button', { name: 'Lingua: giapponese' }).click();
  const sheet = page.getByRole('dialog', { name: 'Che cosa studi?' });
  await expect(sheet.getByRole('button', { name: 'Giapponese' })).toHaveAttribute('aria-pressed', 'true');
  await expect(sheet.getByRole('button', { name: 'Russo' })).toBeDisabled();
  await sheet.getByRole('button', { name: 'Giapponese' }).click();
  await expect(sheet).toBeHidden();
  await expect(page.locator('#title')).toHaveText('Studia');
});
test('lessons and diary stay hidden while empty', async ({ page, open }) => {
  await open({ seed: started() });
  await expect(page.locator('#home')).toContainText('Giardino');
  await expect(page.locator('#home')).not.toContainText('Lezioni');
  await page.locator('nav a[href="#lezione"]').click();
  await expect(page.locator('#ltalk')).toContainText('Con chi fai lezione?');
  await expect(page.locator('#ltalk [data-go=diario]')).toHaveCount(0);
  await page.evaluate(() => { location.hash = 'impostazioni'; });
  await page.getByRole('link', { name: /^Fonti/ }).click();
  await expect(page.locator('#fonti')).toContainText('JMdict');
});
test('with lessons the diary is there', async ({ page, open }) => {
  await open({ seed: started({ 'lingue/ja/sessions/s-2026-12-10': { date: '2026-12-10', done: 'Prova <i>finta</i>', result: 'Bene' } }) });
  await page.locator('#home [data-go=diario]').click();
  await expect(page.locator('#diario')).toContainText('Prova <i>finta</i>');
  // Nothing to say, no empty box; and the arrow goes back where one came from.
  await expect(page.locator('#diario')).not.toContainText('Prossima volta');
  await page.locator('#title a').click();
  await expect(page.locator('#home')).toBeVisible();
  await page.locator('nav a[href="#lezione"]').click();
  await page.locator('#ltalk [data-go=diario]').click();
  await expect(page.locator('#title')).toHaveText('Diario');
  await page.locator('#title a').click();
  await expect(page.locator('#ltalk')).toContainText('Con chi fai lezione?');
});
test('light from the first instant, whatever the device; auto follows it', async ({ page, open }) => {
  const color = () => page.evaluate(() => /** @type {any} */ (document.querySelector('meta[name=theme-color]')).content);
  await page.emulateMedia({ colorScheme: 'dark' });
  // Without the app's modules there is only the page as it is born.
  await page.route('**/js/app.js', r => r.fulfill({ contentType: 'text/javascript', body: '' }));
  await open({ seed: started() });
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(233, 217, 182)');
  expect(await color()).toBe('#e9d9b6');
  await page.unroute('**/js/app.js');
  await page.reload();
  await expect(page.locator('#home')).toBeVisible();
  expect(await color()).toBe('rgb(233, 217, 182)');
  await page.evaluate(() => { location.hash = 'impostazioni-aspetto'; });
  await page.getByRole('button', { name: 'Auto' }).click();
  await expect.poll(color).toBe('rgb(0, 0, 0)');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect.poll(color).toBe('rgb(233, 217, 182)');
});
test('the header is there when the address names a section', async ({ page, open }) => {
  await open({ seed: started(), hash: 'home' });
  await expect(page.locator('#home')).toContainText('Giardino');
  await expect.poll(() => top(page)).toBeGreaterThan(40);
  await page.locator('nav a[href="#home"]').click();
  await expect.poll(() => top(page)).toBeGreaterThan(40);
});
test('the arrow goes back one screen at a time, to the same point', async ({ page, open }) => {
  await open({ seed: started() });
  const arrow = page.locator('#title a'), address = () => page.evaluate(() => location.hash);
  await expect(page.locator('#home')).toContainText('Giardino');
  await page.locator('nav a[href="#percorsi"]').click();
  await expect(arrow).toHaveCount(0);
  await page.locator('#percorsi a[href="#percorsi-particelle"]').click();
  await expect(page.locator('#percorsi a.st').first()).toBeVisible();
  await page.locator('#main').evaluate(e => { e.scrollTop = 120; });
  // A press of the test would scroll the page first.
  await page.locator('a.st').first().evaluate(e => e.click());
  await expect(page.locator('#unita h1')).toBeVisible();
  // The settings in between are one more step, with their pages.
  await page.getByRole('button', { name: 'Impostazioni' }).click();
  await page.getByRole('link', { name: 'Aspetto' }).click();
  await expect(page.locator('#title')).toHaveText('Aspetto');
  for (const to of ['#impostazioni', '#unita-u01', '#percorsi-particelle']) { await arrow.click(); await expect.poll(address).toBe(to); }
  // The address changes a moment before the screen.
  await expect.poll(() => page.locator('#main').evaluate(e => e.scrollTop)).toBe(120);
  await arrow.click();
  await expect.poll(address).toBe('#percorsi');
  await expect(arrow).toHaveCount(0);
});
test('closed by the phone, the app opens again where it was, for half an hour', async ({ page, open }) => {
  const url = await open({ today: '2027-03-10T10:00:00', seed: started() });
  await expect(page.locator('#home')).toContainText('Giardino');
  await page.locator('nav a[href="#esercizi"]').click();
  await page.locator('[data-do=ex]').click();
  await page.locator('#alt').click();
  await page.locator('#ok').click();
  await expect(page.locator('#lant')).toHaveAttribute('aria-label', /^1 rispost/);
  const card = await page.locator('#card').innerText();
  await page.getByRole('button', { name: 'Impostazioni' }).click();
  await expect(page.locator('#title')).toHaveText('Impostazioni');
  const again = async () => { await page.goto(url + 'versione.json'); await page.goto(url); };
  await again();
  await expect(page.locator('#title')).toHaveText('Impostazioni');
  await page.locator('#title a').click();
  await expect(page.locator('#lant')).toHaveAttribute('aria-label', /^1 rispost/);
  expect(await page.locator('#card').innerText()).toBe(card);
  // Later it is a new visit.
  await page.evaluate(() => { const o = JSON.parse(localStorage.getItem('bla-ripresa')); localStorage.setItem('later', JSON.stringify({ ...o, quando: o.quando - 31 * 60000 })); });
  await page.goto(url + 'versione.json');
  await page.addInitScript(() => { const l = localStorage.getItem('later'); if (l) { localStorage.setItem('bla-ripresa', l); localStorage.removeItem('later'); } });
  await page.goto(url);
  await expect(page.locator('#home')).toBeVisible();
});
