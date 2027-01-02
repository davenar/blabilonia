/** When each sound is heard. How they sound was chosen by ear. */
import { expect, started, test } from './helpers.js';

const today = '2027-03-10T10:00:00';
const due = { ok: 1, ko: 0, box: 1, due: '2027-03-10', last: '2027-03-09T09:00:00.000Z', log: [] };
const go = (page, hash) => page.evaluate(h => { location.hash = h; }, hash);
/** Write down what is played, and how loud the music is asked to be. */
const listen = page => page.evaluate(async () => {
  const w = /** @type {any} */ (window), { L } = await import(new URL('js/language.js', location.href).href);
  w.heard = []; w.loud = [];
  for (const k of Object.keys(L.sounds)) { const f = L.sounds[k]; L.sounds[k] = (...a) => { w.heard.push(k); f(...a); }; }
  for (const s of L.music) { const f = s.bar; s.bar = (...a) => { if (w.heard.at(-1) !== s.id) w.heard.push(s.id); f(...a); }; }
  const set = AudioParam.prototype.setTargetAtTime;
  AudioParam.prototype.setTargetAtTime = function (v, ...a) { w.loud.push(v); return set.call(this, v, ...a); };
});
const heard = page => page.evaluate(() => { const w = /** @type {any} */ (window), l = w.heard; w.heard = []; return l; });
const loud = page => page.evaluate(() => /** @type {any} */ (window).loud.at(-1));
const shown = (page, id) => expect(page.locator('#' + id)).toBeVisible();

test('an exercise: right, wrong, turned, finished', async ({ page, open }) => {
  await open({ today, hash: 'esercizi', seed: started({ 'lingue/ja/stats/w-densha': due }) });
  await shown(page, 'esercizi');
  await listen(page);
  await page.locator('[data-ek=katakana]').click();
  await page.locator('[data-do=ex]').click();
  await page.locator('#ans').fill('boh');
  await page.locator('#ok').click();
  expect(await heard(page)).toEqual(['wrong']);
  await expect(page.locator('#ok')).toHaveText('Avanti');
  await page.locator('#ok').click();
  await page.locator('#alt').click();
  expect(await heard(page)).toEqual(['turn']);
  await expect(page.locator('#ok')).toHaveText('Avanti');
  await page.locator('#ok').click();
  await page.locator('#ans').fill('treno');
  await page.locator('#ok').click();
  await expect(page.locator('#ok')).toHaveText('Avanti');
  await page.locator('#ok').click();
  await expect(page.locator('#card')).toContainText('Giro finito');
  // Drawn again, the last page stays silent.
  await go(page, 'home');
  await go(page, 'esercizi');
  await expect(page.locator('#card')).toContainText('Giro finito');
  expect(await heard(page)).toEqual(['right', 'done']);
});
test('a lesson ends with its jingle, and the new stamp sounds once in the diary', async ({ page, open }) => {
  const l = { id: 's-2027-03-10-100000', titolo: 'Cibo', tema: { kind: 'libera' }, insegnante: 'shiori', dal: `${today}.000Z`, messaggi: [{ da: 'tu', testo: 'ciao' }, { da: 'ins', testo: 'Ciao!' }], usate: [], errori: [], fatto: '', prossima: '' };
  await open({ today, hash: 'lezione', teacher: [], seed: started({ 'lingue/ja/lezione/aperta': l }) });
  await expect(page.locator('#ltalk')).toContainText('Ciao!');
  await listen(page);
  await page.locator('#lend').click();
  await expect(page.locator('#ltalk')).toContainText('Lezione finita');
  expect(await heard(page)).toEqual(['done']);
  await go(page, 'diario');
  await shown(page, 'diario');
  await go(page, 'home');
  await shown(page, 'home');
  await go(page, 'diario');
  await shown(page, 'diario');
  expect(await heard(page)).toEqual(['stamp']);
});
test('a golden card has its jingle', async ({ page, open }) => {
  await open({ today, hash: 'impostazioni', seed: started({ 'lingue/ja/stats/w-densha': { ...due, box: 6, oro: { modo: 'lezione', il: '2027-03-10' } } }) });
  // Before the first touch the page cannot sound.
  await expect(page.locator('#oro')).toBeVisible();
  await listen(page);
  await page.locator('#oro [data-do=gold]').click();
  await expect(page.locator('#oro')).toBeHidden();
  expect(await heard(page)).toEqual([]);
  await page.evaluate(async () => { const { put } = await import(new URL('js/store.js', location.href).href); put('stats/w-ie', { ok: 1, ko: 0, box: 6, due: '2027-04-10', last: '2027-03-09T09:00:00.000Z', log: [], oro: { modo: 'lezione', il: '2027-03-10' } }); });
  await expect(page.locator('#oro')).toBeVisible();
  expect(await heard(page)).toEqual(['gold']);
});
test('effects and jingles are turned off apart, on this device', async ({ page, open }) => {
  const url = await open({ today, hash: 'impostazioni-suoni', seed: started({ 'lingue/ja/stats/w-densha': due }) });
  await page.getByRole('switch', { name: 'Effetti' }).waitFor();
  await listen(page);
  await page.getByRole('switch', { name: 'Effetti' }).click();
  await page.getByRole('switch', { name: 'Musichette' }).click();
  expect(await heard(page)).toEqual([]);
  await page.getByRole('switch', { name: 'Musichette' }).click();
  // Turned on again, one hears what it is.
  expect(await heard(page)).toEqual(['done']);
  await page.goto(url + '#impostazioni');
  await page.reload();
  await expect(page.locator('#r-suoni')).toContainText('Musichette');
  await expect(page.locator('#r-suoni')).not.toContainText('Effetti');
  await listen(page);
  await go(page, 'esercizi');
  await page.locator('[data-ek=katakana]').click();
  await page.locator('[data-do=ex]').click();
  await page.locator('#ans').fill('treno');
  await page.locator('#ok').click();
  await expect(page.locator('#ok')).toHaveText('Avanti');
  await page.locator('#ok').click();
  await expect(page.locator('#card')).toContainText('Tutte giuste!');
  expect(await heard(page)).toEqual(['done']);
});
test('music: none at first, never in Lezione, silent under the voice', async ({ page, open }) => {
  const url = await open({ today, hash: 'impostazioni-suoni', voice: 'own', seed: started() });
  // The speaker of a phone needs more.
  const middle = await page.evaluate(() => matchMedia('(hover:none) and (pointer:coarse)').matches) ? 0.45 : 0.3;
  const song = name => page.getByRole('button', { name, exact: true });
  await expect(song('Nessuna')).toHaveAttribute('aria-pressed', 'true');
  await listen(page);
  await song('Caffè').click();
  await expect(song('Caffè')).toHaveAttribute('aria-pressed', 'true');
  await song('Konbini').click();
  expect(await heard(page)).toEqual(['caffe', 'konbini']);
  expect(await loud(page)).toBeCloseTo(middle);
  // Every speaker is different: the volume is heard at once, and kept.
  await page.getByRole('slider', { name: 'Volume' }).fill('80');
  expect(await loud(page)).toBeGreaterThan(middle * 1.5);
  await go(page, 'home');
  await go(page, 'impostazioni-suoni');
  await expect(page.getByRole('slider', { name: 'Volume' })).toHaveValue('80');
  await page.getByRole('slider', { name: 'Volume' }).fill('50');
  expect(await loud(page)).toBeCloseTo(middle);
  await go(page, 'lezione');
  await shown(page, 'lezione');
  await page.clock.runFor(5000);
  expect(await heard(page)).toEqual([]);
  expect(await loud(page)).toBe(0);
  await go(page, 'raccolta');
  await shown(page, 'raccolta');
  await expect.poll(() => heard(page)).toEqual(['konbini']);
  await page.locator('#bcerca').click();
  await page.locator('#cerca').fill('scrivere');
  await page.locator('#grid [data-c=k-kaku]').click();
  await page.locator('#det .ear').first().click();
  await expect.poll(() => loud(page)).toBe(0);
  await page.evaluate(() => /** @type {any} */ (window).fake.voice.finish());
  await expect.poll(() => loud(page)).toBeCloseTo(middle);
  // Opened again, it starts at the first touch.
  await page.goto(url + 'versione.json');
  await page.goto(url + '#raccolta');
  await shown(page, 'raccolta');
  await listen(page);
  expect(await heard(page)).toEqual([]);
  await page.locator('#bcerca').click();
  await expect.poll(() => heard(page)).toEqual(['konbini']);
  await go(page, 'impostazioni-suoni');
  await song('Nessuna').click();
  await page.clock.runFor(5000);
  expect(await loud(page)).toBe(0);
});
