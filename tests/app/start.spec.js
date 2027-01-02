import { NOW, expect, started, test } from './helpers.js';

test('first start: language, name from the account, man or woman, level', async ({ page, open }) => {
  await open({ name: 'Ada Prova' });
  await expect(page.getByRole('button', { name: 'Russo' })).toBeDisabled();
  await expect(page.getByText('in preparazione')).toBeVisible();
  await page.getByRole('button', { name: 'Giapponese' }).click();
  await expect(page.getByLabel('Come ti chiami?')).toHaveValue('Ada');
  await expect(page.getByRole('button', { name: 'Inizia' })).toBeDisabled();
  const levels = page.getByRole('group', { name: 'Livello' }).getByRole('button');
  await expect(levels).toHaveText(['Parto da zero', 'So l’hiragana', 'So hiragana e katakana']);
  await page.getByLabel('Come ti chiami?').fill('<b>Ada</b>');
  await levels.nth(1).click();
  await expect(page.getByRole('button', { name: 'Inizia' })).toBeDisabled();
  const genders = page.getByRole('group', { name: 'Genere' }).getByRole('button');
  await expect(genders).toHaveText(['Uomo', 'Donna', 'Preferisco non dirlo']);
  await expect(page.getByText('cambiano se parla un uomo o una donna')).toBeVisible();
  await genders.nth(1).click();
  await expect(page.getByLabel('Come ti chiami?')).toHaveValue('<b>Ada</b>');
  await page.getByRole('button', { name: 'Inizia' }).click();
  await expect(page.locator('#home')).toBeVisible();
  const saved = await page.evaluate(() => /** @type {any} */ (window).fake.db()['app/impostazioni']);
  expect(saved).toMatchObject({ formato: NOW.dati, nome: '<b>Ada</b>', genere: 'donna', lingua: 'ja', livelli: { ja: 'hira' } });
  await page.reload();
  await expect(page.locator('#home')).toBeVisible();
  await expect(page.locator('#welcome')).toBeHidden();
});

test('name, man or woman and level change from the settings', async ({ page, open }) => {
  await open({ seed: started(), hash: 'impostazioni-profilo' });
  await page.getByLabel('Nome').fill('Nuovo');
  await page.getByLabel('Nome').blur();
  const genders = page.getByRole('group', { name: 'Genere' });
  await expect(genders.locator('[aria-pressed=true]')).toHaveCount(0);
  await genders.getByRole('button', { name: 'Preferisco non dirlo' }).click();
  await expect(genders.locator('[aria-pressed=true]')).toHaveText('Preferisco non dirlo');
  await page.evaluate(() => { location.hash = 'impostazioni-lingua'; });
  await page.getByRole('button', { name: 'Parto da zero' }).click();
  await expect(page.getByRole('button', { name: 'Parto da zero' })).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => /** @type {any} */ (window).fake.db()['app/impostazioni'])).toMatchObject({ nome: 'Nuovo', genere: 'no', livelli: { ja: 'zero' } });
});

test('someone else’s copy and a missing database are explained', async ({ page, open }) => {
  await open({ mine: false });
  await expect(page.getByRole('status').first()).toContainText('Duplicala');
});
test('without a database it says so', async ({ page, open }) => {
  await open({ without: ['db'] });
  await expect(page.getByRole('status').first()).toContainText('Dati non disponibili');
});
