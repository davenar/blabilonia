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
  const before = await page.locator('#swmode').getAttribute('aria-checked');
  await page.getByRole('switch', { name: 'Modalità scura' }).click();
  await page.getByRole('switch', { name: 'Carattere da stampa' }).click();
  await expect(page.locator('#menu')).toBeVisible();
  await expect(page.locator('#swmode')).toHaveAttribute('aria-checked', String(before !== 'true'));
  await page.reload();
  await expect(page.locator('#home')).toBeVisible();
  await expect(page.locator('#swmode')).toHaveAttribute('aria-checked', String(before !== 'true'));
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
