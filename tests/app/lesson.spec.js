import { SETTINGS, expect, started, test } from './helpers.js';

const db = page => page.evaluate(() => /** @type {any} */ (window).fake.db());
const teacher = (page, k = 'asked') => page.evaluate(k => /** @type {any} */ (window).fake.teacher[k], k);
const voice = (page, k = 'read') => page.evaluate(k => /** @type {any} */ (window).fake.voice[k], k);
const write = async (page, t) => { await page.locator('#lans').fill(t); await page.locator('#lsend').click(); };
const studied = { ok: 1, ko: 0, box: 1, due: '2027-04-01', last: '2027-03-01T09:00:00.000Z', log: [] };
const FIRST = 'Io la soba la mangio anche a colazione.\n> どこ で そば を たべます か。 | doko de soba o tabemasu ka | Dove mangi la soba?\n---\n{"fatto":"Hai cominciato a parlare di cibo.","prossima":"La cena"}';
const FIX = 'A casa si sta bene. Mangiare però è un’azione, quindi で:\n> いえ で そば を たべます。 | ie de soba o tabemasu | Mangio la soba a casa.\nE di solito?\n> だれ と たべます か。 | dare to tabemasu ka | Con chi mangi?\n---\n{"usate":[["家","いえ","いえ"],["そば","そば","そば"],["食べる","たべる","たべます"]],"errori":[{"id":"de-ni","nome":"で o に","errore":"に al posto di で con un’azione","frase":"いえ で たべます。","romaji":"ie de tabemasu"}],"fatto":"Hai raccontato dove mangi.","prossima":"Che cosa fai la sera"}';
const REACT = '! いいですね！ | ii desu ne! | Che bello!\nCon gli amici è più buona.\n---\n{"usate":[["友達","ともだち","tomodachi"],["家","いえ","ie"]],"giusti":["de-ni"],"fatto":"Hai raccontato dove e con chi mangi.","prossima":"Che cosa fai la sera","chiudi":true}';
const day = { today: '2027-03-10T10:00:00', hash: 'lezione' };

test('a whole lesson: start, mistake, gold, end, diary, read again, delete', async ({ page, open }) => {
  await open({ ...day, teacher: [FIRST, FIX, REACT], seed: started({ 'lingue/ja/stats/w-ie': studied, 'lingue/ja/schede/w-ie': { uses: ['2027-03-01', '2027-03-05'] } }) });
  await expect(page.locator('#head')).toBeHidden();
  await expect(page.locator('#lezione .ways b')).toHaveText(['Con chi, dove, che cosa', 'Conversazione libera']);
  await page.locator('[data-way="0"]').click();
  await expect(page.locator('#ltitle')).toHaveText('Con chi, dove, che cosa');
  const q = page.locator('#ltalk .says').first();
  await expect(q).toContainText('doko de soba');
  await expect(q).not.toContainText('usate');
  await expect(q.locator('i')).toBeHidden();
  await q.click();
  await expect(q.locator('i')).toHaveText('Dove mangi la soba?');
  await page.locator('#lro').click();
  await expect(page.locator('#ltalk .ro').first()).toBeHidden();
  await page.locator('#lro').click();
  await write(page, 'いえ に そば を たべます。');
  await expect(page.locator('#ltalk .stu')).toHaveText('いえ に そば を たべます。');
  await expect(page.locator('#ltalk')).toContainText('dare to tabemasu ka');
  // The Italian that was open stays open.
  await expect(page.locator('#ltalk .says i').first()).toBeVisible();
  await expect.poll(async () => !!(await db(page))['lingue/ja/stats/w-ie'].oro).toBe(true);
  let d = await db(page);
  expect(d['lingue/ja/topics/de-ni']).toMatchObject({ name: 'で o に', state: 'incerto', last: '2027-03-10' });
  // いえ counts for the third day; そば and たべます had just been read.
  expect(d['lingue/ja/schede/w-ie'].uses).toEqual(['2027-03-01', '2027-03-05', '2027-03-10']);
  expect(d['lingue/ja/stats/w-ie'].oro).toEqual({ modo: 'lezione', il: '2027-03-10' });
  expect(d['lingue/ja/schede/w-soba']).toBeUndefined();
  await expect(page.locator('#oro')).toBeHidden();
  await write(page, 'Ie de tomodachi to tabemasu');
  await expect(page.locator('#ltalk .two2 button')).toHaveText(['Termina la lezione', 'Continua']);
  // The topic was wrong today: no step forward.
  expect((await db(page))['lingue/ja/topics/de-ni'].state).toBe('incerto');
  const asked = await teacher(page);
  expect(asked).toHaveLength(3);
  expect(asked[2].map(m => m.role)).toEqual(['user', 'assistant', 'user', 'assistant', 'user']);
  expect(asked[2][0].content).toContain('Con chi, dove, che cosa');
  expect((await teacher(page, 'how'))[0]).toEqual({ modelTier: 'default', effort: undefined, cache: false });
  await page.locator('#ltalk [data-do=lend]').click();
  await expect(page.locator('#lezione h1').filter({ visible: true })).toHaveText('Lezione finita');
  for (const t of ['Hai raccontato dove e con chi mangi.', 'に al posto di で', 'ie de tabemasu', 'Che cosa fai la sera', '3 giorni su 3']) await expect(page.locator('#ltalk')).toContainText(t);
  await expect(page.locator('#oro')).toContainText('Usata bene in 3 lezioni.');
  await page.locator('#oro [data-do=gold]').click();
  d = await db(page);
  expect(d['lingue/ja/lezione/aperta']).toBeUndefined();
  const id = Object.keys(d).find(k => k.startsWith('lingue/ja/sessions/')).split('/').at(-1);
  expect(d['lingue/ja/sessions/' + id]).toMatchObject({ date: '2027-03-10', done: 'Hai raccontato dove e con chi mangi.', messaggi: 5 });
  expect(d['lingue/ja/conversazioni/' + id].messaggi).toHaveLength(5);
  expect(d['lingue/ja/diario/diario'].next).toEqual(['Che cosa fai la sera']);
  await page.locator('[data-go=home], nav a[href="#home"]').first().click();
  await expect(page.locator('#home h2').filter({ hasText: 'Lezioni' })).toBeVisible();
  await page.locator('#home [data-go=diario]').click();
  await expect(page.locator('#diario')).toContainText('で o に');
  await page.getByRole('button', { name: 'Rileggi' }).click();
  await expect(page.locator('#diario .stu')).toHaveCount(2);
  await page.locator('#diario .says').first().click();
  await expect(page.locator('#diario .says i').first()).toBeVisible();
  await page.getByRole('button', { name: 'Cancella la lezione' }).click();
  await page.getByRole('button', { name: 'Annulla' }).click();
  await page.getByRole('button', { name: 'Cancella la lezione' }).click();
  await page.getByRole('button', { name: 'Cancella', exact: true }).click();
  await expect(page.locator('#title')).toHaveText('Diario');
  d = await db(page);
  expect(d['lingue/ja/sessions/' + id]).toBeUndefined();
  expect(d['lingue/ja/conversazioni/' + id]).toBeUndefined();
  expect(d['lingue/ja/topics/de-ni']).toBeTruthy();
});
test('an interrupted lesson is taken up again, from the Home too', async ({ page, open }) => {
  await open({ ...day, teacher: [FIRST, FIX], seed: started() });
  await write(page, 'Vorrei parlare di cibo');
  await expect(page.locator('#ltalk .says')).toHaveCount(1);
  expect((await teacher(page))[0].at(-1)).toEqual({ role: 'user', content: 'Vorrei parlare di cibo' });
  await expect.poll(async () => (await db(page))['lingue/ja/lezione/aperta'].messaggi.length).toBe(2);
  await page.reload();
  await expect(page.locator('#ltalk .stu')).toHaveText('Vorrei parlare di cibo');
  await page.locator('nav a[href="#home"]').click();
  await page.getByRole('button', { name: /^Riprendi/ }).click();
  await write(page, 'いえ に たべます');
  await expect(page.locator('#ltalk .says').first()).toBeVisible();
  expect((await teacher(page)).at(-1)).toHaveLength(4);
  // The voice may not be there: no button, and the text stays.
  await expect(page.locator('#ltalk .ear').first()).toBeHidden();
});
test('a refusal gives the message back, a failure can be asked again', async ({ page, open }) => {
  await open({ ...day, teacher: [FIRST, { code: 'refused', text: 'Metà' }, { code: 'rate_limited' }, FIX], seed: started() });
  await page.locator('[data-way]').last().click();
  await expect(page.locator('#ltalk .says')).toHaveCount(1);
  await write(page, 'rifiutami');
  await expect(page.locator('#ltalk [role=alert]')).toContainText('Claude non risponde a questo messaggio');
  await expect(page.locator('#lans')).toHaveValue('rifiutami');
  await expect(page.locator('#ltalk .stu')).toHaveCount(0);
  await expect(page.locator('#ltalk')).not.toContainText('Metà');
  await write(page, 'いえ に たべます');
  await expect(page.locator('#ltalk [role=alert]')).toContainText('limite di Claude');
  await expect(page.locator('#ltalk .stu')).toHaveCount(1);
  await page.getByRole('button', { name: 'Chiedi la risposta' }).click();
  await expect(page.locator('#ltalk')).toContainText('dare to tabemasu ka');
  expect((await teacher(page)).at(-1).map(m => m.content)).not.toContain('rifiutami');
});
test('the answer can be stopped, and closing an empty lesson leaves nothing', async ({ page, open }) => {
  await open({ ...day, teacher: [FIRST, FIRST], hold: true, seed: started() });
  await page.locator('[data-way]').last().click();
  await expect(page.locator('#ltalk .dots')).toBeVisible();
  await page.getByRole('button', { name: 'Ferma' }).click();
  await expect(page.locator('#ltalk')).toContainText('Di che cosa parliamo?');
  await write(page, 'ciao');
  await expect(page.locator('#ltalk .dots')).toBeVisible();
  await page.locator('#lend').click();
  await expect(page.locator('#ltalk')).toContainText('Con chi fai lezione?');
  await expect.poll(async () => Object.keys(await db(page)).filter(k => /sessions|conversazioni|lezione/.test(k))).toEqual([]);
});
test('without Claude the lesson says so', async ({ page, open }) => {
  await open({ ...day, seed: started() });
  await expect(page.locator('#ltalk .msg')).toContainText('deve poter usare Claude');
  await expect(page.locator('#lform')).toBeHidden();
});
test('a permission denied is not asked again', async ({ page, open }) => {
  await open({ ...day, teacher: [{ code: 'not_granted' }], seed: started() });
  await page.locator('[data-way]').last().click();
  await expect(page.locator('#ltalk')).toContainText('dai il permesso');
  await expect(page.locator('#lform')).toBeHidden();
});
test('what the teacher and the user write is never markup', async ({ page, open }) => {
  const x = '<img src=x onerror=alert(1)>';
  await open({ ...day, teacher: [`${x}\n> ${x} | ${x} | ${x}\n---\n{"errori":[{"id":"x","nome":"${x}","errore":"${x}","frase":"${x}"}],"fatto":"${x}","prossima":"${x}","titolo":"${x}"}`], seed: started() });
  await write(page, x);
  await expect(page.locator('#ltalk .stu')).toHaveText(x);
  await expect(page.locator('#ltalk .tea p')).toHaveText(x);
  await page.locator('#lend').click();
  await expect(page.locator('#ltalk')).toContainText('Lezione finita');
  expect(await page.locator('#lezione img').count()).toBe(0);
  await page.evaluate(() => { location.hash = 'diario'; });
  await expect(page.locator('#diario')).toContainText(x);
  expect(await page.locator('#diario img').count()).toBe(0);
});
test('reactions are read by themselves, unless the user says no', async ({ page, open }) => {
  await open({ ...day, teacher: [REACT, REACT, REACT], voice: 'own', seed: started() });
  await write(page, 'ciao');
  await expect.poll(() => voice(page)).toEqual([{ text: 'いいですね！', language: 'ja', rate: 1, voice: 'rounded' }]);
  await expect(page.locator('#suono')).toBeHidden();
  // Still speaking: the next one keeps quiet.
  await write(page, 'ancora');
  await expect(page.locator('#ltalk .says')).toHaveCount(2);
  expect(await voice(page)).toHaveLength(1);
  await page.locator('#ltalk .ear').last().click();
  expect(await voice(page)).toHaveLength(1);
  await page.locator('#ltalk .ear').last().click();
  expect(await voice(page)).toHaveLength(2);
  await page.evaluate(() => { /** @type {any} */ (window).fake.voice.finish(); location.hash = 'impostazioni-voce'; });
  await page.getByRole('switch', { name: 'Reazioni ad alta voce' }).click();
  await page.locator('nav a[href="#lezione"]').click();
  await page.getByRole('button', { name: 'Riprendi la lezione' }).click();
  await write(page, 'di nuovo');
  await expect(page.locator('#ltalk .says')).toHaveCount(3);
  expect(await voice(page)).toHaveLength(2);
});
test('where the sound must be turned on, the lesson asks once and then stays silent', async ({ page, open }) => {
  await open({ ...day, teacher: [REACT, REACT, REACT], voice: 'theirs', seed: started() });
  await page.locator('[data-way]').last().click();
  await expect(page.locator('#suono')).toBeVisible();
  await expect(page.locator('#ltalk .says')).toHaveCount(1);
  expect(await voice(page)).toHaveLength(0);
  await page.clock.runFor(31000);
  await expect(page.locator('#suono')).toBeHidden();
  await write(page, 'ciao');
  await expect(page.locator('#ltalk .says')).toHaveCount(2);
  await expect(page.locator('#suono')).toBeHidden();
  await page.evaluate(() => /** @type {any} */ (window).fake.voice.sound(true));
  await write(page, 'ciao');
  await expect.poll(() => voice(page)).toHaveLength(1);
});
test('fast answers are a choice, and a backup holds the conversations', async ({ page, open }) => {
  await open({ ...day, hash: 'impostazioni-insegnante', teacher: [FIX], seed: started({ 'lingue/ja/sessions/s-1': { date: '2027-03-01', done: 'x', result: '', messaggi: 1 }, 'lingue/ja/conversazioni/s-1': { titolo: 'x', messaggi: [{ da: 'tu', testo: 'ciao' }] } }) });
  await page.getByRole('button', { name: 'Veloce' }).click();
  await page.evaluate(() => { location.hash = 'impostazioni-dati'; });
  await page.getByRole('button', { name: 'Salva una copia' }).click();
  await expect.poll(() => page.evaluate(() => /** @type {any} */ (window).fake.downloads.length)).toBe(1);
  const copy = JSON.parse(await page.evaluate(() => /** @type {any} */ (window).fake.downloads[0].data));
  expect(copy.lingue.ja.conversazioni['s-1'].messaggi).toHaveLength(1);
  await page.evaluate(() => { location.hash = 'lezione'; });
  await write(page, 'ciao');
  await expect.poll(() => teacher(page, 'how')).toEqual([{ modelTier: 'default', effort: 'low', cache: false }]);
});
test('the teacher knows whether a man or a woman is speaking, and guesses nothing without an answer', async ({ page, open }) => {
  const rules = async () => (await teacher(page)).at(-1)[0].content;
  await open({ ...day, hash: 'lezione', teacher: [FIX, FIX, FIX], seed: started() });
  await write(page, 'ciao');
  await expect.poll(() => teacher(page)).toHaveLength(1);
  expect(await rules()).toContain('Non sai se chi studia è un uomo o una donna');
  for (const [name, text, word] of [['Donna', 'Chi studia è una donna', 'quella che direbbe una donna'], ['Uomo', 'Chi studia è un uomo', 'quella che direbbe un uomo']]) {
    await page.evaluate(() => { location.hash = 'impostazioni-profilo'; });
    await page.getByRole('button', { name, exact: true }).click();
    await page.evaluate(() => { location.hash = 'lezione'; });
    await write(page, 'ciao');
    await expect.poll(rules).toContain(text);
    expect(await rules()).toContain(word);
  }
});

test('after ten answers the teacher is told that it may stop', async ({ page, open }) => {
  const messaggi = Array.from({ length: 18 }, (_, i) => ({ da: i % 2 ? 'ins' : 'tu', testo: i % 2 ? 'Sì.\n---\n{}' : 'ciao ' + i }));
  await open({ ...day, teacher: [REACT, FIRST], seed: started({ 'lingue/ja/lezione/aperta': { id: 's-1', titolo: 'Prova', tema: { kind: 'libera' }, insegnante: 'neutro', dal: '2027-03-09T10:00:00.000Z', messaggi, usate: [], errori: [], fatto: '', prossima: '' } }) });
  await write(page, 'decima');
  await expect(page.locator('#ltalk .two2')).toBeVisible();
  expect((await teacher(page))[0].at(-1).content).toContain('[App: è la risposta numero 10.');
  await page.getByRole('button', { name: 'Continua' }).click();
  await expect(page.locator('#ltalk .two2')).toBeHidden();
  await write(page, 'undicesima');
  await expect(page.locator('#ltalk .says')).toHaveCount(2);
  expect((await teacher(page))[1].at(-1).content).toBe('undicesima');
});
test('data of format 1 are converted and nothing is lost', async ({ page, open }) => {
  await open({ ...day, seed: { 'app/impostazioni': { ...SETTINGS, formato: 1 }, 'lingue/ja/stats/w-ie': studied } });
  await expect(page.locator('#lezione')).toBeVisible();
  await expect.poll(async () => (await db(page))['app/impostazioni'].formato).toBe(SETTINGS.formato);
  expect((await db(page))['lingue/ja/stats/w-ie']).toEqual(studied);
});
test('Opus is a choice; an account without it goes on with Sonnet and is told', async ({ page, open }) => {
  await open({ ...day, hash: 'impostazioni-insegnante', teacher: [FIRST, FIX], free: true, seed: started() });
  const opus = page.getByRole('button', { name: /^Opus/ });
  await expect(page.getByRole('button', { name: 'Sonnet' })).toHaveAttribute('aria-pressed', 'true');
  await opus.click();
  await expect(opus).toHaveAttribute('aria-pressed', 'true');
  await page.locator('nav a[href="#lezione"]').click();
  await page.locator('[data-do=lchose]:visible').click();
  await write(page, 'ciao');
  await expect(page.locator('#ltalk')).toContainText('doko de soba o tabemasu ka');
  await expect(page.locator('#ltalk [role=status]')).toContainText('Opus non è nel tuo piano');
  await write(page, 'いえ に たべます');
  await expect(page.locator('#ltalk')).toContainText('dare to tabemasu ka');
  await expect(page.locator('#ltalk')).not.toContainText('Opus');
  expect((await teacher(page, 'how')).map(h => h.modelTier)).toEqual(['complex', 'default']);
  await page.evaluate(() => { location.hash = 'impostazioni-insegnante'; });
  await expect(opus).toHaveText('Opus Pro');
  await expect(opus).toHaveAttribute('aria-pressed', 'false');
});
test('when Opus does not answer, Sonnet is one press away', async ({ page, open }) => {
  await open({ ...day, teacher: [{ code: 'rate_limited', reason: 'usage_limit' }, FIRST], seed: started({ 'app/impostazioni': { ...SETTINGS, modello: 'opus' } }) });
  await write(page, 'ciao');
  await expect(page.locator('#ltalk [role=alert]')).toContainText('consumo del tuo piano');
  await page.getByRole('button', { name: 'Continua con Sonnet' }).click();
  await expect(page.locator('#ltalk')).toContainText('doko de soba o tabemasu ka');
  expect((await teacher(page, 'how')).map(h => h.modelTier)).toEqual(['complex', 'default']);
  expect((await db(page))['app/impostazioni'].modello).toBe('');
});
