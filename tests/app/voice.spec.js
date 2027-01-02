import { expect, started, test } from './helpers.js';

const fake = (page, f = 'read') => page.evaluate(f => /** @type {any} */ (window).fake.voice[f], f);
const act = (page, f, x) => page.evaluate(([f, x]) => /** @type {any} */ (window).fake.voice[f](x), [f, x]);
const due = { ok: 1, ko: 0, box: 1, due: '2027-03-10', last: '2027-03-09T09:00:00.000Z', log: [] };
const open1 = { today: '2027-03-10T10:00:00', hash: 'esercizi', seed: started({ 'lingue/ja/stats/w-densha': due }) };
const start = async page => { await page.locator('[data-ek=katakana]').click(); await page.locator('[data-do=ex]').click(); };

test('without the voice there is no button and no switch', async ({ page, open }) => {
  await open({ seed: started(), hash: 'raccolta' });
  await page.locator('#grid .it').first().click();
  await expect(page.locator('#det .ear').first()).toBeHidden();
  await page.locator('#det [data-do=close]').click();
  await page.evaluate(() => { location.hash = 'impostazioni'; });
  await expect(page.locator('#r-aspetto')).toBeVisible();
  await expect(page.locator('#r-voce')).toBeHidden();
});
test('in the exercises it comes after the answer, in kana, and a second press stops it', async ({ page, open }) => {
  await open({ ...open1, voice: 'own' });
  await start(page);
  await expect(page.locator('#card')).toContainText('Che cosa vuol dire?');
  await expect(page.locator('.ear:visible')).toHaveCount(0);
  await page.locator('#ans').fill('treno');
  await page.locator('#ok').click();
  const ear = page.locator('#card .ear');
  await expect(ear).toHaveCount(1);
  await ear.click();
  await expect(ear).toHaveAttribute('aria-pressed', 'true');
  expect(await fake(page)).toEqual([{ text: 'でんしゃ', language: 'ja', rate: 1 }]);
  await ear.click();
  await expect(ear).toHaveAttribute('aria-pressed', 'false');
  expect(await fake(page)).toHaveLength(1);
  await ear.click();
  await act(page, 'finish');
  await expect(ear).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#toast')).toBeHidden();
});
test('a kanji has a button for each reading and one for the example; the slow voice is remembered', async ({ page, open }) => {
  await open({ seed: started(), hash: 'impostazioni-voce', voice: 'own' });
  await page.getByRole('switch', { name: 'Voce lenta' }).click();
  await page.evaluate(() => { location.hash = 'raccolta'; });
  await page.reload();
  await page.locator('#bcerca').click();
  await page.locator('#cerca').fill('scrivere');
  await page.locator('#grid [data-c=k-kaku]').click();
  await expect(page.locator('#det .ear')).toHaveCount(3);
  for (let i = 0; i < 3; i++) await page.locator('#det .ear').nth(i).click();
  const ex = await page.evaluate(async () => (await (await fetch('languages/ja/content/n5/kanji.json')).json())['k-kaku'].ex.jp.replaceAll(' ', ''));
  expect(await fake(page)).toEqual(['かく', 'しょ', ex].map(text => ({ text, language: 'ja', rate: 0.75 })));
  // Only the last one is being read.
  await expect(page.locator('#det .ear[aria-pressed=true]')).toHaveCount(1);
});
test('where Claude has its own sound button the app says where to tap, above an open card', async ({ page, open }) => {
  await open({ seed: started(), hash: 'raccolta', voice: 'theirs' });
  await page.locator('#grid .it').first().click();
  await page.locator('#det .ear').first().click();
  // It must stay: a strip that flashes by was the fault of 0.5.0.
  await page.waitForTimeout(600);
  await expect(page.locator('#suono')).toBeVisible();
  await expect(page.locator('#suono')).toContainText('Tocca l’altoparlante');
  expect(await fake(page, 'place')).toBe('suonoqui');
  const top = await page.evaluate(() => { const r = document.getElementById('suonoqui').getBoundingClientRect(); return { y: r.bottom, hit: document.elementFromPoint(r.x - 60, r.y + 20) !== document.getElementById('det') }; });
  expect(top.y).toBeLessThan(120);
  await act(page, 'sound', true);
  await expect(page.locator('#suono')).toBeHidden();
  expect(await fake(page)).toHaveLength(1);
  await act(page, 'finish');
  // On until the user turns it off: no strip, then the strip again.
  await page.locator('#det .ear').nth(1).click();
  await expect(page.locator('#suono')).toBeHidden();
  expect(await fake(page)).toHaveLength(2);
  await act(page, 'finish');
  await act(page, 'sound', false);
  expect(await fake(page, 'place')).toBe(null);
  await page.locator('#det .ear').first().click();
  await page.waitForTimeout(300);
  await expect(page.locator('#suono')).toBeVisible();
  // The same button again: the user has changed their mind.
  await page.locator('#det .ear').first().click();
  await expect(page.locator('#suono')).toBeHidden();
  expect(await fake(page, 'place')).toBe(null);
  await act(page, 'sound', true);
  await page.waitForTimeout(200);
  expect(await fake(page)).toHaveLength(2);
});
test('the strip goes away by itself if nobody turns the sound on', async ({ page, open }) => {
  await open({ today: '2027-03-10T10:00:00', seed: started(), hash: 'raccolta', voice: 'theirs' });
  await page.locator('#grid .it').first().click();
  await page.locator('#det .ear').first().click();
  await expect(page.locator('#suono')).toBeVisible();
  await page.clock.runFor(31000);
  await expect(page.locator('#suono')).toBeHidden();
  await expect(page.locator('#det .ear[aria-pressed=true]')).toHaveCount(0);
});
test('the limit is said, and a voice turned off takes the buttons away', async ({ page, open }) => {
  await open({ seed: started(), hash: 'raccolta', voice: 'own', voiceFails: 'rate_limited' });
  await page.locator('#grid .it').first().click();
  await page.locator('#det .ear').first().click();
  await expect(page.locator('#toast')).toContainText('limite della voce');
  await expect(page.locator('#det .ear').first()).toBeVisible();
});
test('reading turned off for the app', async ({ page, open }) => {
  await open({ seed: started(), hash: 'raccolta', voice: 'own', voiceFails: 'not_granted' });
  await page.locator('#grid .it').first().click();
  await page.locator('#det .ear').first().click();
  await expect(page.locator('#det .ear').first()).toBeHidden();
});
