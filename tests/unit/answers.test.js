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
