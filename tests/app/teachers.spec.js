import { SETTINGS, expect, started, test } from './helpers.js';

const db = page => page.evaluate(() => /** @type {any} */ (window).fake.db());
const asked = page => page.evaluate(() => /** @type {any} */ (window).fake.teacher.asked);
const write = async (page, t) => { await page.locator('#lans').fill(t); await page.locator('#lsend').click(); };
const last = page => page.locator('#ltalk .face').last();
const day = { today: '2027-03-10T10:00:00', hash: 'lezione' };
const HI = 'Ciao.\n> なに を たべた？ | nani o tabeta? | Che cosa hai mangiato?\n---\n{"fatto":"Hai salutato."}';
const LIKE = '! いいね！ | ii ne! | Bello!\nAnch’io.\n---\n{"fatto":"Hai parlato di cibo.","gusti":["ama il ramen","<b>x</b>"]}';
const FIX = 'Con で:\n> いえ で たべた。 | ie de tabeta | Ho mangiato a casa.\n---\n{"errori":[{"id":"de-ni","nome":"で o に","errore":"に al posto di で"}],"fatto":"Hai parlato di cibo."}';
const as = (id, more = {}) => started({ 'app/impostazioni': { ...SETTINGS, insegnanti: { ja: id } }, ...more });
const done = (id, n) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`lingue/ja/sessions/s-2027-01-${String(i).padStart(3, '0')}-${id}`, { date: '2027-01-10', done: 'Hai parlato del numero ' + i, result: '', insegnante: id, messaggi: 2 }]));

test('the teacher is chosen before the first lesson, and can change between two lessons', async ({ page, open }) => {
  const { insegnanti, ...first } = SETTINGS;
  await open({ ...day, teacher: [HI, HI], seed: { 'app/impostazioni': first } });
  await expect(page.locator('#lezione h1').filter({ visible: true })).toHaveText('Con chi fai lezione?');
  await expect(page.locator('#lform')).toBeHidden();
  await expect(page.locator('#ltalk')).toContainText('sei responsabile di quello che scrivi e chiedi');
  await expect(page.locator('#ltalk [data-teacher]')).toHaveCount(4);
  await expect(page.locator('.cast [aria-pressed=true]')).toContainText('Arakawa-sensei');
  await page.locator('[data-teacher=sasaki]').click();
  await expect(page.locator('.cast [aria-pressed=true]')).toContainText('keigo');
  expect((await db(page))['app/impostazioni'].insegnanti).toBeUndefined();
  await page.getByRole('button', { name: 'Fai lezione con Sasaki-san' }).click();
  await expect.poll(async () => (await db(page))['app/impostazioni'].insegnanti).toEqual({ ja: 'sasaki' });
  await write(page, 'こんにちは');
  await expect(page.locator('#ltalk .says')).toHaveCount(1);
  let rules = (await asked(page))[0][0].content;
  expect(rules).toContain('Nelle lezioni sei Sasaki');
  expect(rules).toContain('prima lezione insieme');
  expect(rules).not.toContain('Yukio');
  expect(rules).not.toContain('- gusti:');
  // In the settings: the lesson in progress keeps its teacher.
  await page.evaluate(() => { location.hash = 'impostazioni'; });
  await page.locator('#impostazioni [data-teacher=kei]').click();
  await expect(page.locator('#tnote')).toContainText('resta con Sasaki-san');
  await page.evaluate(() => { location.hash = 'lezione'; });
  await expect(page.locator('#ltalk .side small').last()).toHaveText('Sasaki-san');
  await page.locator('#lend').click();
  await expect(page.locator('#ltalk .cast [aria-pressed=true]')).toContainText('Kei');
  await page.getByRole('button', { name: 'Continua con Kei' }).click();
  await expect(page.locator('#ltalk .side small')).toHaveText('Kei');
  await page.getByRole('button', { name: 'Cambia insegnante' }).click();
  await expect(page.locator('#ltalk .cast [aria-pressed=true]')).toContainText('Kei');
});
test('only the last portrait is alive: it thinks, makes its gesture, then rests and does something else', async ({ page, open }) => {
  await open({ ...day, teacher: [HI, FIX, LIKE], hold: true, seed: as('maki') });
  const go = () => page.evaluate(() => /** @type {any} */ (window).fake.teacher.go());
  await page.locator('[data-way]').last().click();
  await expect(last(page).locator('.av')).toHaveAttribute('data-mood', 'think');
  await go();
  await expect(last(page)).toHaveAttribute('data-mood', 'hello');
  await write(page, 'いえ に たべた');
  await expect(page.locator('#ltalk .face[data-live]')).toHaveCount(1);
  await expect(page.locator('#ltalk .face').first()).toHaveClass(/still/);
  await last(page).evaluate(e => { /** @type {any} */ (e).same = true; });
  await go();
  await expect(last(page).locator('.av')).toHaveAttribute('data-mood', 'fix');
  await page.clock.runFor(6000);
  await expect(last(page).locator('.av')).toHaveAttribute('data-mood', 'calm');
  await page.clock.runFor(30500);
  await expect(last(page).locator('.av')).toHaveAttribute('data-mood', 'extra');
  // From thinking to the end it was never drawn again.
  expect(await last(page).evaluate(e => /** @type {any} */ (e).same)).toBe(true);
  await expect(page.locator('#ltalk .face').first().locator('.av')).toHaveAttribute('data-mood', 'hello');
  await page.locator('#ltalk .side').last().click();
  await expect(page.locator('#foto')).toContainText('Maki-chan');
  await page.getByRole('button', { name: 'Chiudi' }).click();
  await expect(page.locator('#foto')).toBeHidden();
});
test('Maki remembers tastes, which can be read and deleted in the profile', async ({ page, open }) => {
  await open({ ...day, teacher: [LIKE, HI], seed: as('maki') });
  await write(page, 'ラーメン が すき');
  await expect.poll(async () => (await db(page))['lingue/ja/diario/gusti']).toEqual({ lista: ['ama il ramen', '<b>x</b>'] });
  expect((await asked(page))[0][0].content).toContain('- gusti:');
  await write(page, 'まき は？');
  await expect.poll(async () => (await asked(page)).length).toBe(2);
  expect((await asked(page))[1][0].content).toContain('che ricordi: ama il ramen; <b>x</b>.');
  await page.evaluate(() => { location.hash = 'impostazioni'; });
  await expect(page.locator('.tastes li')).toHaveText(['ama il ramen✕', '<b>x</b>✕']);
  await page.getByRole('button', { name: 'Cancella: ama il ramen' }).click();
  await expect(page.locator('.tastes li')).toHaveCount(1);
  await expect.poll(async () => (await db(page))['lingue/ja/diario/gusti'].lista).toEqual(['<b>x</b>']);
});
test('with the lessons the teachers open up', async ({ page, open }) => {
  await open({ ...day, teacher: [HI], seed: as('kei', { ...done('kei', 25), ...done('maki', 1) }) });
  await write(page, 'なまえ は？');
  await expect.poll(async () => (await asked(page)).length).toBe(1);
  const rules = (await asked(page))[0][0].content;
  expect(rules).toContain('25 lezioni insieme');
  expect(rules).toContain('Nagi');
  expect(rules).not.toContain('Hanazono');
  expect(rules).toContain('Hai parlato del numero 24');
});
for (const [all, name] of /** @type {[boolean, string][]} */ ([[false, 'Arakawa-sensei'], [true, '荒川先生']])) test(`the name turns into kanji only when all of its kanji have been studied: ${name}`, async ({ page, open }) => {
  const card = jp => ({ kind: 'kanji', jp, kana: 'x', ro: 'x', it: 'x', n: 900, tema: 'Prova', ex: { jp, ro: 'x', it: 'x' } }), known = { ok: 3, ko: 0, box: 2, due: '2027-04-01', last: '2027-03-01T09:00:00.000Z', log: [] };
  await open({ ...day, teacher: [HI], seed: as('shiori', { 'lingue/ja/personali/k-ara': card('荒'), 'lingue/ja/personali/k-kawa': card('川'), 'lingue/ja/stats/k-ara': known, 'lingue/ja/stats/k-kawa': known, 'lingue/ja/stats/k-saki': known, ...(all ? { 'lingue/ja/stats/k-sei': known } : {}) }) });
  await expect(page.locator('#ltalk .side small')).toHaveText(name);
});
test('the portraits also stand for the past lessons', async ({ page, open }) => {
  await open({ ...day, hash: 'diario-s-1', teacher: [HI], seed: as('kei', { 'lingue/ja/sessions/s-1': { date: '2027-03-01', title: 'Prova', done: 'x', result: '', messaggi: 2, insegnante: 'sasaki' }, 'lingue/ja/conversazioni/s-1': { titolo: 'Prova', insegnante: 'sasaki', messaggi: [{ da: 'tu', testo: 'ciao' }, { da: 'ins', testo: FIX }] } }) });
  await expect(page.locator('#diario .side small')).toHaveText('Sasaki-san');
  await expect(page.locator('#diario .face.still .av.sasaki')).toHaveAttribute('data-mood', 'fix');
});
test('every teacher speaks in their own voice, one thing at a time, and only if the user wants', async ({ page, open }) => {
  const read = () => page.evaluate(() => /** @type {any} */ (window).fake.voice.read);
  await open({ ...day, teacher: [LIKE, LIKE, LIKE], voice: 'own', seed: as('sasaki') });
  await write(page, 'ciao');
  await expect.poll(read).toEqual([{ text: 'いいね！', language: 'ja', rate: 1, voice: 'buttery' }]);
  await write(page, 'ancora');
  await expect(page.locator('#ltalk .says')).toHaveCount(2);
  expect(await read()).toHaveLength(1);
  await page.evaluate(() => { /** @type {any} */ (window).fake.voice.finish(); });
  await page.locator('#ltalk .ear').last().click();
  await expect.poll(async () => (await read()).length).toBe(2);
  expect((await read())[1].voice).toBe('buttery');
  await page.evaluate(() => { /** @type {any} */ (window).fake.voice.finish(); location.hash = 'home'; });
  await page.getByRole('button', { name: 'Altro', exact: true }).click();
  await page.getByRole('switch', { name: 'Reazioni ad alta voce' }).click();
  await page.locator('nav a[href="#lezione"]').click();
  await page.getByRole('button', { name: 'Riprendi la lezione' }).click();
  await write(page, 'di nuovo');
  await expect(page.locator('#ltalk .says')).toHaveCount(3);
  expect(await read()).toHaveLength(2);
});
test('a teacher chosen in the settings is not asked again in the lesson', async ({ page, open }) => {
  const { insegnanti, ...first } = SETTINGS;
  await open({ ...day, teacher: [HI], seed: { 'app/impostazioni': first } });
  await expect(page.locator('#ltalk .cast')).toBeVisible();
  await page.evaluate(() => { location.hash = 'impostazioni'; });
  await page.locator('#impostazioni [data-teacher=kei]').click();
  await page.evaluate(() => { location.hash = 'lezione'; });
  await expect(page.locator('#ltalk .side small')).toHaveText('Kei');
});
test('from the menu Lezione begins with the teachers: the last one goes on, another closes the lesson', async ({ page, open }) => {
  const menu = () => page.locator('nav a[href="#lezione"]').click(), picked = page.locator('#ltalk .cast [aria-pressed=true]');
  await open({ today: day.today, hash: 'home', teacher: [HI, HI, HI], seed: as('maki') });
  await menu();
  await expect(picked).toContainText('Maki-chan');
  await expect(page.locator('#ltalk')).not.toContainText('sei responsabile');
  await expect(page.locator('#lform')).toBeHidden();
  await page.getByRole('button', { name: 'Continua con Maki-chan' }).click();
  await write(page, 'ciao');
  await expect(page.locator('#ltalk .says')).toHaveCount(1);
  // With the keyboard open the phone hides the menu.
  await page.locator('#lans').blur();
  // A tap on the section while in it goes back to the teachers, and the lesson waits.
  await menu();
  await expect(page.locator('#lbar')).toBeHidden();
  await page.getByRole('button', { name: 'Riprendi la lezione' }).click();
  await expect(page.locator('#ltalk .stu')).toHaveText('ciao');
  // From the home it opens at once.
  await menu();
  await page.locator('nav a[href="#home"]').click();
  await page.locator('#home [data-go=lezione]').click();
  await expect(page.locator('#ltalk .stu')).toHaveText('ciao');
  await menu();
  await page.locator('#ltalk [data-teacher=kei]').click();
  await expect(page.locator('#ltalk')).toContainText('La lezione con Maki-chan si chiude e resta nel diario.');
  await page.getByRole('button', { name: 'Fai lezione con Kei' }).click();
  await expect(page.locator('#ltalk')).toContainText('Di che cosa parliamo?');
  const d = await db(page), saved = Object.entries(d).filter(([k]) => k.includes('/sessions/'));
  expect(saved.map(([, s]) => s.insegnante)).toEqual(['maki']);
  expect(d['lingue/ja/lezione/aperta']).toBeUndefined();
});
test('a lesson ends on the teachers, with its summary above', async ({ page, open }) => {
  await open({ ...day, teacher: [FIX], seed: as('maki') });
  await write(page, 'いえ に たべた');
  await expect(page.locator('#ltalk .says')).toHaveCount(1);
  await page.locator('#lbar').getByRole('button', { name: 'Termina la lezione' }).click();
  await expect(page.locator('#ltalk .lsum')).toContainText('Hai parlato di cibo.');
  await expect(page.getByText('に al posto di で')).toBeHidden();
  await page.getByText('Riepilogo').click();
  await expect(page.getByText('に al posto di で')).toBeVisible();
  await page.getByRole('button', { name: 'Continua con Maki-chan' }).click();
  await expect(page.locator('#ltalk')).toContainText('Di che cosa parliamo?');
});
test('a precise teacher thinks longer', async ({ page, open }) => {
  await open({ ...day, hash: 'impostazioni', teacher: [HI], seed: as('kei') });
  await expect(page.locator('[data-think][aria-pressed=true]')).toHaveText('Normale');
  await page.getByRole('button', { name: 'Preciso' }).click();
  await page.evaluate(() => { location.hash = 'lezione'; });
  await write(page, 'ciao');
  await expect.poll(() => page.evaluate(() => /** @type {any} */ (window).fake.teacher.how)).toEqual([{ modelTier: 'default', effort: 'high', cache: false }]);
});
