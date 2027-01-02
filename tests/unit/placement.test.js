import assert from 'node:assert/strict';
import { test } from 'node:test';
import { verdict } from '../../app/js/engine/lesson.js';

globalThis.document ??= /** @type {any} */ ({ documentElement: {}, getElementById: () => null });
const { SAMPLE, passed, questions, sample, tooHard, trusted, wait } = await import('../../app/js/engine/placement.js');
const { check } = await import('../../app/languages/ja/answers.js');
const { PLACEMENT, wrongSigns } = await import('../../app/languages/ja/placement.js');

test('two mistakes in a row stop the test, one mistake is allowed', () => {
  assert.equal(tooHard([false]), false);
  assert.equal(tooHard([false, true, false]), false);
  assert.equal(tooHard([true, false, false]), true);
  assert.equal(passed([true, true, false, true, true], 5), true);
  assert.equal(passed([false, true, false, true, true], 5), false);
  assert.equal(passed([true, true, true], 5), false);
});
test('with one mistake at most the student is trusted for every card, otherwise only for the right ones', () => {
  const all = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  assert.deepEqual(trusted(all, { a: true, b: true, c: true, d: true, e: true, f: true }), all);
  assert.deepEqual(trusted(all, { a: true, b: false, c: true, d: true, e: true, f: true }), ['a', 'c', 'd', 'e', 'f', 'g', 'h']);
  assert.deepEqual(trusted(all, { a: true, b: false, c: false, d: true, e: true, f: true }), ['a', 'd', 'e', 'f']);
  const s = sample(all);
  assert.equal(new Set(s).size, SAMPLE);
  assert.ok(s.every(x => all.includes(x)));
  assert.deepEqual(sample(['a']), ['a']);
  assert.deepEqual([0, 9, 10, 86].map(wait), [1, 1, 2, 9]);
});
test('every word to read of Japanese is read by its romaji', () => {
  const ro = 'inu neko umi kusuri hotaru chikara megane kaban denwa kippu zasshi gakki shashin jugyou ryokou kamera toire tenisu shatsu tsuna shiitsu pasokon soosu pinpon koohii keeki nuudoru chokoreeto juusu shawaa'.split(' ');
  const words = PLACEMENT.parts.flatMap(p => p.words.flat());
  assert.equal(words.length, ro.length);
  words.forEach((w, i) => assert.equal(check({ kind: 'word', it: '', ...w }, 'read', ro[i]), 'ok', w.jp));
  for (const p of PLACEMENT.parts) assert.equal(questions(p).length, 5);
  assert.deepEqual([0, 1, 2].map(PLACEMENT.level), ['zero', 'hira', 'kana']);
});
test('the signs read wrong', () => {
  assert.deepEqual(wrongSigns('シャツ', 'シャツ', 'tsuatsu'), ['シ', 'ャ']);
  assert.deepEqual(wrongSigns('ツナ', 'ツナ', 'shina'), ['ツ']);
  assert.deepEqual(wrongSigns('ソース', 'ソース', 'noosu'), ['ソ']);
  assert.deepEqual(wrongSigns('ねこ', 'ねこ', '???'), ['ねこ']);
  assert.deepEqual(wrongSigns('ねこ', 'ねこ', 'neko desu'), ['ねこ']);
});
test('what the teacher understood, whatever its shape', () => {
  assert.deepEqual(verdict('Ciao!\n---\n{"sa":"Frasi brevi con で","nota":"Parti da に."}'), { can: 'Frasi brevi con で', note: 'Parti da に.' });
  assert.deepEqual(verdict('Ciao!\n---\n{"sa":4}'), { can: '', note: '' });
  assert.deepEqual(verdict('Ciao!'), { can: '', note: '' });
});
