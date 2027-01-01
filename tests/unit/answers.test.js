import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { ROOT } from '../../scripts/published.mjs';

globalThis.document = /** @type {any} */ ({ documentElement: {} });
const { check } = await import('../../app/languages/ja/answers.js');
const read = f => JSON.parse(readFileSync(ROOT + f, 'utf8'));
const cards = Object.assign({}, ...['kanji', 'words', 'katakana'].map(f => read(`app/languages/ja/content/n5/${f}.json`)));

test('answers are judged as in the original notebook', () => {
  const cases = read('tests/golden/answers.json');
  assert.ok(cases.length >= 300);
  const wrong = cases.filter(([id, q, v, expected]) => check(cards[id], q, v) !== expected);
  assert.deepEqual(wrong, []);
});
test('every hiragana is read by its own romaji, and by nothing else’s', async () => {
  const cards = Object.entries(JSON.parse(readFileSync(new URL('../../app/languages/ja/content/n5/hiragana.json', import.meta.url), 'utf8')));
  assert.equal(cards.length, 104);
  for (const [id, c] of cards) for (const [other, o] of cards) assert.equal(check(c, 'read', o.ro) === 'ok', c.ro === o.ro, `${id} ${other}`);
  for (const [jp, v] of [['し', 'si'], ['つ', 'tu'], ['を', 'wo'], ['ぢ', 'di'], ['じゃ', 'jya'], ['あ', 'あ']]) assert.equal(check(cards.find(([, c]) => c.jp === jp)[1], 'read', v), 'ok', v);
});
