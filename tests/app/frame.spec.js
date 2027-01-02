import { expect, started, test } from './helpers.js';

const top = page => page.locator('#head').evaluate(e => e.getBoundingClientRect().bottom);
test('the header goes away with the page', async ({ page, open }) => {
  await open({ seed: started(), hash: 'cultura' });
  await expect(page.locator('#cultura h1')).toBeVisible();
  await page.locator('#main').evaluate(e => { e.scrollTop = 400; });
  expect(await top(page)).toBeLessThan(0);
  await page.evaluate(() => { location.hash = 'studia'; });
  await expect.poll(() => top(page)).toBeGreaterThan(40);
});
test('theme and font are in the menu and are remembered', async ({ page, open }) => {
  await open({ seed: started() });
  await expect(page.locator('#swmode')).toBeHidden();
  await page.getByRole('button', { name: 'Altro' }).click();
  const mode = page.locator('#swmode [aria-pressed=true]');
  await expect(mode).toHaveText('Chiaro');
  await page.getByRole('button', { name: 'Scuro' }).click();
  await page.getByRole('switch', { name: 'Carattere da stampa' }).click();
  await expect(page.locator('#menu')).toBeVisible();
  await expect(mode).toHaveText('Scuro');
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
  await page.reload();
  await expect(page.locator('#home')).toBeVisible();
  await expect(mode).toHaveText('Scuro');
  await expect(page.locator('html')).toHaveAttribute('data-font', 'print');
});
test('lessons and diary stay hidden while empty', async ({ page, open }) => {
  await open({ seed: started() });
  await expect(page.locator('#home')).toContainText('Giardino');
  await expect(page.locator('#home')).not.toContainText('Lezioni');
  await page.getByRole('button', { name: 'Altro' }).click();
  await expect(page.locator('#mdiario')).toBeHidden();
  await page.getByRole('button', { name: /^Fonti/ }).click();
  await expect(page.locator('#fonti')).toContainText('JMdict');
});
test('with lessons the diary is there', async ({ page, open }) => {
  await open({ seed: started({ 'lingue/ja/sessions/s-2026-12-10': { date: '2026-12-10', done: 'Prova <i>finta</i>', result: 'Bene' } }) });
  await page.locator('#home [data-go=diario]').click();
  await expect(page.locator('#diario')).toContainText('Prova <i>finta</i>');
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
  await page.getByRole('button', { name: 'Altro' }).click();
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
