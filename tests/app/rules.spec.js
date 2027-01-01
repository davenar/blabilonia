import { expect, started, test } from './helpers.js';

const db = page => page.evaluate(() => /** @type {any} */ (window).fake.db());
const answer = async (page, v) => { await page.locator('#ans').fill(v); await page.locator('#ok').click(); };
const old = { ok: 6, ko: 0, box: 5, due: '2027-03-10', last: '2027-02-08T09:00:00.000Z', log: [{ t: '2027-02-08T09:00:00.000Z', ok: true, chiesto: 'lettura', modo: 'scrivi' }] };

test('gold after a 30-day wait, with its own words, and kept after a mistake', async ({ page, open }) => {
  await open({ today: '2027-03-10T10:00:00', hash: 'esercizi', seed: started({ 'lingue/ja/stats/k-iku': old }) });
  await page.locator('[data-ek=katakana]').click();
  await page.locator('[data-do=ex]').click();
  await expect(page.locator('#card')).toContainText('Che cosa vuol dire?');
  await answer(page, 'andare');
  await expect(page.locator('#say')).toContainText('Oro!');
  await page.locator('#ok').click();
  await page.locator('[data-do=exit]').last().click();
  await expect(page.locator('#oro')).toContainText('Kanji imparato');
  await expect(page.locator('#oro')).toContainText('Giusto dopo 30 giorni.');
  await page.locator('#oro [data-do=gold]').click();
  const s = (await db(page))['lingue/ja/stats/k-iku'];
  expect(s).toMatchObject({ box: 6, due: '2027-05-09', goldSeen: true, oro: { modo: 'attesa', il: '2027-03-10' } });
  await page.locator('[data-do=free]').click();
  await page.locator('#alt').click();
  await expect.poll(async () => (await db(page))['lingue/ja/stats/k-iku']).toMatchObject({ box: 3, due: '2027-03-17', oro: { modo: 'attesa' } });
});
test('a card gold in the notebook says it was used in the lessons', async ({ page, open }) => {
  await open({ seed: started({ 'lingue/ja/schede/w-ie': { state: 'solido', uses: ['2026-12-01', '2026-12-02', '2026-12-03'] } }) });
  await expect(page.locator('#oro')).toContainText('Usata bene in 3 lezioni.');
});

test('a unit is complete after its sentences on two days and its words', async ({ page, open }) => {
  const words = ['w-ie', 'w-jinja', 'w-kazoku', 'w-kotatsu', 'w-soba'];
  await open({ today: '2027-03-10T10:00:00', hash: 'unita-u01', seed: started(Object.fromEntries(words.map(w => ['lingue/ja/stats/' + w, { ok: 3, ko: 0, box: 2, due: '2027-04-01', last: '2027-03-01T09:00:00.000Z', log: [] }]))) });
  const compose = async () => {
    for (let n = 0; n < 3; n++) {
      await expect(page.locator('#game .slot button')).toHaveCount(0);
      const it = await page.locator('#game p').first().textContent();
      const jp = await page.evaluate(async it => { const u = (await (await fetch('languages/ja/content/n5/units.json')).json()).u01, w = await (await fetch('languages/ja/content/n5/words.json')).json(); return [...u.blocks.flatMap(b => b.ex || []), ...Object.values(w).filter(c => c.unit === 'u01').map(c => c.ex)].find(e => e.it === it && e.jp.replace(/[。？]/g, '').split(' ').length > 4).jp; }, it);
      for (const w of jp.replace(/[。？?！!]/g, '').split(' ').filter(Boolean)) await page.locator('#game .tiles:not(.slot) button').filter({ hasText: new RegExp(`^${w}$`) }).first().click();
      await expect(page.locator('#game')).toContainText('Giusta!');
      if (n < 2) await page.locator('#game [data-do=game]').click();
    }
  };
  await expect(page.locator('#ustate')).toContainText('in corso');
  await expect(page.locator('#ustate')).toContainText('0 di 3. Parole a germoglio: 5 di 5');
  await compose();
  await expect(page.locator('#ustate')).toContainText('in corso');
  await page.clock.setSystemTime(new Date('2027-03-11T10:00:00'));
  await page.evaluate(() => { location.hash = 'percorsi'; });
  await expect(page.locator('#percorsi')).toBeVisible();
  await page.evaluate(() => { location.hash = 'unita-u01'; });
  await compose();
  await expect(page.locator('#ustate')).toContainText('completata');
  expect((await db(page))['lingue/ja/unita/u01']).toMatchObject({ state: 'completata', date: '2027-03-11' });
  await page.evaluate(() => { location.hash = 'percorsi-particelle'; });
  await expect(page.locator('a.st')).toHaveCount(3);
});
