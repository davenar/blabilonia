/** How the notebook behaves, one test for each thing the app must keep. The looks are in notebook.spec.js. */
import { expect, started, test } from './helpers.js';

const TODAY = '2027-03-10T10:00:00';
const db = page => page.evaluate(() => /** @type {any} */ (window).fake.db());
const stat = async (page, id) => (await db(page))['lingue/ja/stats/' + id];
const go = (page, hash) => page.evaluate(h => { location.hash = h; }, hash);
/** The card turns for a moment before it can go on. */
const next = async page => { await expect(page.locator('#ok')).toHaveText('Avanti'); await page.locator('#ok').click(); };
const answer = async (page, v) => { await page.locator('#ans').fill(v); await page.locator('#ok').click(); };
/** A card already studied, due today. The last question decides the next one. */
const due = (more = {}) => ({ ok: 2, ko: 0, box: 2, due: '2027-03-09', last: '2027-03-06T09:00:00.000Z', log: [], ...more });
const cards = (ids, more) => started(Object.fromEntries(ids.map(i => ['lingue/ja/stats/' + i, due(more)])));
/** Katakana cards are due for everybody who can read hiragana: leave them out. */
const noKatakana = page => page.locator('[data-ek=katakana]').click();
const session = async (page, open, ids, { more = {}, click = [] } = {}) => {
  await open({ today: TODAY, hash: 'esercizi', seed: cards(ids, more) });
  await noKatakana(page);
  for (const c of click) await page.locator(c).click();
  await page.locator('[data-do=ex]').click();
};

test.describe('Home', () => {
  test('the drawing moves and sounds when touched', async ({ page, open }) => {
    await page.addInitScript(() => { const A = /** @type {any} */ (window).AudioContext; /** @type {any} */ (window).notes = 0; const f = A.prototype.createOscillator; A.prototype.createOscillator = function () { /** @type {any} */ (window).notes++; return f.call(this); }; });
    await open({ today: '2026-12-31T10:00:00', seed: started() });
    const rope = page.locator('#home .live [data-tira]').first(), b = await rope.boundingBox();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await page.mouse.down();
    await page.mouse.move(b.x + b.width / 2 - 60, b.y + b.height / 2, { steps: 6 });
    await page.mouse.move(b.x + b.width / 2 + 60, b.y + b.height / 2, { steps: 6 });
    await page.mouse.move(b.x + b.width / 2 - 60, b.y + b.height / 2, { steps: 6 });
    await page.mouse.up();
    await page.clock.runFor(3000);
    expect(await page.evaluate(() => /** @type {any} */ (window).notes)).toBeGreaterThan(0);
  });
  test('the next thing to do: new cards, then reviews, then free practice', async ({ page, open }) => {
    await open({ today: TODAY, seed: started() });
    await expect(page.locator('#home .go')).toContainText('Kanji nuovi');
    await page.locator('#home .go').click();
    await expect(page.locator('#studia [data-sk=kanji]')).toHaveAttribute('aria-pressed', 'true');
  });
  test('five cards due come before the new ones', async ({ page, open }) => {
    await open({ today: TODAY, seed: cards(['w-ie', 'w-soba', 'w-neru', 'w-matsu', 'k-iku']) });
    await expect(page.locator('#home .go')).toContainText('schede da ripassare');
    await page.locator('#home .go').click();
    await expect(page.locator('#quiz')).toBeVisible();
  });
  test('card of the day, garden and links open', async ({ page, open }) => {
    await open({ today: TODAY, seed: cards(['w-ie']) });
    await page.locator('#home .today[data-c]').click();
    await expect(page.locator('#det')).toContainText('casa');
    await page.locator('#det [data-do=close]').click();
    await page.locator('#home .garden button').first().click();
    await expect(page.locator('#det')).toContainText('germoglio', { ignoreCase: true });
    await page.keyboard.press('Escape');
    await page.locator('#home [data-k=ア]').click();
    await expect(page.locator('#toast')).toContainText('ア si legge あ. 0 su 3.');
    for (const h of ['ricette', 'cultura']) { await go(page, 'home'); await page.locator(`#home a[href^="#${h}"]`).first().click(); await expect(page.locator('#' + h)).toBeVisible(); }
  });
});

test.describe('Studia', () => {
  test('two lessons in a row are both saved', async ({ page, open }) => {
    await open({ today: TODAY, hash: 'studia', seed: started() });
    await page.locator('[data-sk=word]').click();
    for (const n of [1, 2]) {
      while (await page.locator('.pick[aria-pressed=true]').count() > 1) await page.locator('.pick[aria-pressed=true]').last().click();
      await page.locator('[data-do=learn]').click();
      await page.locator('[data-do=lnext]').click();
      // Two questions, each marked as right.
      for (let i = 0; i < 2; i++) { await page.locator('#alt').click(); await expect(page.locator('#alt')).toHaveText('Era giusta'); await page.locator('#alt').click(); await next(page); }
      await expect(page.locator('#card')).toContainText('Un seme piantato');
      await expect.poll(async () => Object.keys(await db(page)).filter(k => k.includes('/stats/')).length).toBe(n);
      await page.getByRole('button', { name: 'Studia altro' }).click();
      await expect(page.locator('#studia')).toBeVisible();
    }
  });
  test('up to five cards, lesson, quiz, mistakes again, seeds', async ({ page, open }) => {
    await open({ today: TODAY, hash: 'studia', seed: started() });
    await page.locator('[data-sk=word]').click();
    for (let n = 3; n < 5; n++) await page.locator('.pick[aria-pressed=false]').first().click();
    await page.locator('.pick[aria-pressed=false]').first().click();
    await expect(page.locator('#toast')).toHaveText('Al massimo 5 alla volta.');
    await expect(page.locator('.pick[aria-pressed=true]')).toHaveCount(5);
    while (await page.locator('.pick[aria-pressed=true]').count() > 1) await page.locator('.pick[aria-pressed=true]').last().click();
    await page.locator('[data-do=learn]').click();
    await expect(page.locator('#card')).toContainText('soba');
    await page.locator('[data-do=lnext]').click();
    await answer(page, 'boh');
    await next(page);
    await answer(page, 'soba');
    await next(page);
    await expect(page.locator('#fase')).toHaveText('Errori da rifare');
    await answer(page, 'soba');
    await next(page);
    await expect(page.locator('#card')).toContainText('Un seme piantato');
    expect(await stat(page, 'w-soba')).toMatchObject({ box: 1, imp: '2027-03-10', due: '2027-03-11' });
  });
  test('words with kanji stay closed until their kanji are sprouts', async ({ page, open }) => {
    await open({ today: TODAY, hash: 'esercizi', seed: started({ 'lingue/ja/stats/k-hi': due(), 'lingue/ja/stats/k-hon': due({ box: 1, log: [{ t: '', ok: true, chiesto: 'lettura' }] }) }) });
    await go(page, 'studia');
    await page.locator('[data-sk=word]').click();
    await expect(page.locator('#studia')).toContainText('Da sbloccare');
    await expect(page.locator('[data-p=c-nihon]')).toHaveCount(0);
    await go(page, 'esercizi');
    await noKatakana(page);
    await page.locator('[data-do=ex]').click();
    for (let i = 0; i < 2; i++) {
      const hon = (await page.locator('#card .cells').innerText()).includes('本'), mean = (await page.locator('#card').innerText()).includes('vuol dire');
      await answer(page, hon ? (mean ? 'libro' : 'hon') : (mean ? 'giorno' : 'hi'));
      await next(page);
    }
    await expect(page.locator('#card')).toContainText('Hai sbloccato una parola');
    await expect(page.locator('#card')).toContainText('日本');
  });
  test('with more than ten fragile cards it stops, and can be overruled', async ({ page, open }) => {
    await open({ today: TODAY, hash: 'studia', seed: cards(['w-soba', 'w-kotatsu', 'w-jinja', 'w-kazoku', 'w-ie', 'w-densha', 'w-kantan', 'w-kimeru', 'w-ryokou', 'w-kasu', 'w-kariru'], { box: 1 }) });
    await expect(page.locator('#studia')).toContainText('Hai 11 schede nuove');
    await page.locator('[data-do=anyway]').click();
    await expect(page.locator('.pick').first()).toBeVisible();
    await page.reload();
    await page.locator('[data-weak]').click();
    await expect(page.locator('#quiz')).toBeVisible();
  });
});

test.describe('Esercizi', () => {
  test('ten cards a round, and the rest after', async ({ page, open }) => {
    await open({ today: TODAY, hash: 'esercizi', seed: started() });
    await expect(page.locator('[data-do=ex]')).toHaveText('Inizia: 10 schede');
    await page.locator('[data-do=ex]').click();
    await expect(page.locator('#lant')).toHaveAttribute('aria-label', /su 10/);
  });
  test('"Quasi" gives a second chance', async ({ page, open }) => {
    await session(page, open, ['w-ryokou'], { click: ['[data-dir=it]'] });
    await answer(page, 'ryoko');
    await expect(page.locator('#say')).toContainText('Quasi');
    expect((await stat(page, 'w-ryokou')).ok).toBe(2);
    await answer(page, 'ryokou');
    await expect(page.locator('#say')).toContainText(/Giusta|Esatto|Perfetto/);
    expect(await stat(page, 'w-ryokou')).toMatchObject({ ok: 3, box: 3, due: '2027-03-17' });
  });
  test('a second "quasi" is a mistake', async ({ page, open }) => {
    await session(page, open, ['w-ryokou'], { click: ['[data-dir=it]'] });
    await answer(page, 'ryoko');
    await answer(page, 'ryoko');
    await expect(page.locator('#say')).toContainText('Quasi: si dice ryokou');
    expect(await stat(page, 'w-ryokou')).toMatchObject({ ko: 1, box: 0 });
  });
  test('the right answer to the other question is not a mistake', async ({ page, open }) => {
    await session(page, open, ['k-iku'], { more: { log: [{ t: '', ok: true, chiesto: 'significato' }] } });
    await expect(page.locator('#card')).toContainText('Come si legge?');
    await answer(page, 'andare');
    await expect(page.locator('#say')).toContainText('Il significato è giusto. E la lettura?');
    expect((await stat(page, 'k-iku')).ko).toBe(0);
    await answer(page, 'iku');
    expect((await stat(page, 'k-iku')).ok).toBe(3);
  });
  test('a wrong answer that is another card says which', async ({ page, open }) => {
    await session(page, open, ['w-ie']);
    await answer(page, 'famiglia');
    await expect(page.locator('#say')).toContainText('かぞく');
  });
  test('"Era giusta" and undo put the numbers back', async ({ page, open }) => {
    await session(page, open, ['w-ie']);
    await answer(page, 'dimora');
    expect(await stat(page, 'w-ie')).toMatchObject({ ko: 1, box: 0 });
    await page.getByRole('button', { name: 'Era giusta' }).click();
    await expect(page.locator('#say')).toContainText('Segnata giusta.');
    expect(await stat(page, 'w-ie')).toMatchObject({ ok: 3, ko: 0, box: 3 });
    await next(page);
    await expect(page.locator('#card')).toContainText('Tutte giuste!');
  });
  test('undo after an answer', async ({ page, open }) => {
    await session(page, open, ['w-ie', 'w-soba']);
    await page.locator('#alt').click();
    await next(page);
    await page.locator('#undo').click();
    const d = await db(page);
    for (const id of ['w-ie', 'w-soba']) expect(d['lingue/ja/stats/' + id]).toMatchObject({ ok: 2, ko: 0, box: 2 });
    await expect(page.locator('#lant')).toHaveAttribute('aria-label', /^0 risposte/);
  });
  test('mistakes come back at the end and count once', async ({ page, open }) => {
    await session(page, open, ['w-ie']);
    await page.locator('#alt').click();
    await next(page);
    await expect(page.locator('#fase')).toHaveText('Errori da rifare');
    await answer(page, 'casa');
    await next(page);
    await expect(page.locator('#card')).toContainText('0 su 1');
    expect(await stat(page, 'w-ie')).toMatchObject({ ok: 2, ko: 1 });
  });
  test('turning the card, with buttons and with the keyboard', async ({ page, open }) => {
    await session(page, open, ['w-ie', 'w-soba'], { click: ['[data-m=gira]'] });
    await page.locator('[data-do=flip]').click();
    await page.locator('[data-a="1"]').click();
    await page.evaluate(() => /** @type {any} */ (document.activeElement)?.blur());
    await page.keyboard.press(' ');
    await expect(page.locator('[data-a="1"]')).toBeVisible();
    await page.keyboard.press('2');
    await expect(page.locator('#card')).toContainText('2 su 2');
  });
  test('the kana table is written down, and the card comes back tomorrow', async ({ page, open }) => {
    await open({ today: TODAY, hash: 'esercizi', seed: started() });
    await page.locator('[data-do=ex]').click();
    await page.locator('#tabb').click();
    await expect(page.locator('#tab')).toContainText('Katakana');
    await page.locator('[data-do=tabx]').click();
    const jp = (await page.locator('#card .cells').innerText()).replace(/\s/g, '');
    await answer(page, jp);
    await expect(page.locator('#say')).toContainText('Giusta, con la tabella.');
    const s = Object.entries(await db(page)).filter(([k]) => k.includes('/stats/'));
    expect(s).toHaveLength(1);
    expect(s[0][1]).toMatchObject({ tabella: 1, box: 1, due: '2027-03-11' });
  });
  test('a katakana counts once a day', async ({ page, open }) => {
    await open({ today: TODAY, hash: 'esercizi', seed: started() });
    await page.locator('[data-do=ex]').click();
    const jp = (await page.locator('#card .cells').innerText()).replace(/\s/g, '');
    await answer(page, jp);
    const c = (await db(page))['lingue/ja/kana/katakana'].c;
    expect(Object.keys(c).sort()).toEqual([...new Set(jp)].sort());
    for (const k of Object.values(c)) expect(k).toMatchObject({ n: 1, d: '2027-03-10' });
  });
  test('with the phone keyboard open the card gets smaller', async ({ page, open }, info) => {
    test.skip(info.project.name !== 'phone', 'only on a phone');
    await session(page, open, ['w-ie']);
    await page.setViewportSize({ width: 412, height: 420 });
    await page.locator('#ans').click();
    await page.clock.runFor(500);
    await expect(page.locator('body')).toHaveClass(/kb/);
    await expect(page.locator('#head')).toBeHidden();
    await expect(page.locator('#ok')).toBeInViewport();
  });
  test('leaving and coming back keeps the session', async ({ page, open }) => {
    await session(page, open, ['w-ie', 'w-soba']);
    await go(page, 'home');
    await expect(page.locator('#home')).toBeVisible();
    await go(page, 'esercizi');
    await expect(page.locator('#quiz')).toBeVisible();
    // The exercise takes the place of the menu, not of the header.
    await expect(page.locator('#head')).toBeVisible();
    await expect(page.locator('#tabs')).toBeHidden();
    await page.locator('[data-do=exit]').first().click();
    await expect(page.locator('#esercizi')).toBeVisible();
    await expect(page.locator('#tabs')).toBeVisible();
  });
});

test.describe('the other sections', () => {
  test('a unit: words to study and the sentence game can be corrected', async ({ page, open }) => {
    await open({ today: TODAY, hash: 'percorsi', seed: started() });
    await page.locator('a[href="#percorsi-particelle"]').click();
    await page.locator('a.st').first().click();
    await expect(page.locator('#unita h1')).toBeVisible();
    for (const n of [1, 2]) { await page.locator('#game .tiles:not(.slot) button').first().click(); await expect(page.locator('#game .slot button')).toHaveCount(n); }
    await page.locator('#game .slot button').first().click();
    await expect(page.locator('#game .slot button')).toHaveCount(1);
    await page.locator('[data-u]').click();
    await expect(page.locator('#card')).toContainText('Nuova parola');
  });
  test('the cards to study say what they mean', async ({ page, open }) => {
    await open({ today: TODAY, hash: 'studia', seed: started() });
    await page.locator('[data-sk=word]').click();
    const soba = page.locator('#studia [data-p=w-soba]');
    await expect(soba.locator('small')).toHaveText('soba');
    // A label only for what is not simply new.
    await expect(soba.locator('.bdg')).toHaveCount(0);
  });
  test('the collection: search in romaji, filters, arrows', async ({ page, open }) => {
    await open({ today: TODAY, hash: 'raccolta', seed: cards(['k-hito']) });
    await page.locator('#bcerca').click();
    await page.locator('#cerca').fill('zzz');
    await expect(page.locator('#grid')).toContainText('Nessun risultato.');
    await page.locator('#cerca').fill('hito');
    await expect(page.locator('#grid [data-c=k-hito]')).toBeVisible();
    await page.locator('#cerca').fill('');
    await page.locator('#bleg').click();
    await page.locator('[data-sf="2"]').click();
    await expect(page.locator('#grid .it')).toHaveCount(1);
    await page.locator('[data-sf="2"]').click();
    await page.locator('#grid .it').first().click();
    const first = await page.locator('#det .cells').innerText();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#det .cells')).not.toHaveText(first);
    await page.keyboard.press('Escape');
    await expect(page.locator('#det')).toBeHidden();
  });
  test('saved data: search, download, copy', async ({ page, open }) => {
    await open({ today: TODAY, hash: 'dati', seed: cards(['w-ie']) });
    await page.locator('#dcerca').fill('w-ie');
    await expect(page.locator('#dump [data-k="stats/w-ie"]')).toBeVisible();
    await page.locator('#dati [data-do=save]').click();
    await expect.poll(() => page.evaluate(() => /** @type {any} */ (window).fake.downloads.length)).toBe(1);
    await page.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: async t => { /** @type {any} */ (window).copied = t; } } }); });
    await page.locator('[data-do=copy]').click();
    await expect.poll(() => page.evaluate(() => JSON.parse(/** @type {any} */ (window).copied || '{}').tipo)).toBe('blabilonia-dati');
  });
});
