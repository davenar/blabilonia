import assert from 'node:assert/strict';
import { test } from 'node:test';
import { changes, readBackup } from '../../app/js/engine/imports.js';
import { fakeNotebook } from '../fake-data.js';

const USER = ['stats', 'kana', 'schede', 'personali', 'unita', 'sessions', 'topics', 'diario'];
const book = fakeNotebook('2027-01-12'), ids = Object.keys(book.cards).filter(k => k !== 'w-prova-mia');
const here = { formato: 1, collections: USER, known: { cards: new Set(ids), units: new Set(['u01', 'u02']) } };

test('the notebook: progress, states and personal cards, without the contents', () => {
  const ja = readBackup(JSON.stringify(book), here).backup.lingue.ja;
  assert.deepEqual(ja.stats, book.stats);
  assert.deepEqual(ja.kana, book.kana);
  assert.deepEqual(ja.sessions, book.sessions);
  assert.deepEqual(ja.topics, book.topics);
  assert.deepEqual(ja.diario.diario, book.meta.diario);
  assert.deepEqual(ja.schede['k-hito'], { state: 'solido', uses: ['2026-12-01', '2026-12-08', '2026-12-15'] });
  assert.deepEqual(ja.unita, { u01: { state: 'completata', date: '2026-12-10' }, u02: { state: 'in corso', date: '2026-12-20' } });
  assert.deepEqual(Object.keys(ja.personali), ['w-prova-mia']);
  assert.ok(Object.values(ja.schede).every(c => !('jp' in c)));
});
test('a unit we do not have is kept whole', () => {
  const r = readBackup(JSON.stringify({ ...book, units: { ...book.units, u99: { title: 'Mia', state: 'in corso' } } }), here);
  assert.deepEqual(r.backup.lingue.ja.unita.u99, { title: 'Mia', state: 'in corso' });
});
test('files that are not ours, broken or newer are refused', () => {
  const ok = { tipo: 'blabilonia-dati', app: '0.2.0', formato: 1, impostazioni: null, lingue: { ja: { stats: { a: { ok: 1 } } } } };
  assert.ok(readBackup(JSON.stringify(ok), here).backup);
  for (const [x, text] of [['ciao', 'non contiene'], ['[]', 'non contiene'], ['{"tipo":"blabilonia-aggiornamento"}', 'non contiene'], [JSON.stringify(ok).slice(0, 60), 'rovinato'], [JSON.stringify({ ...ok, lingue: {} }), 'rovinato'],
    [JSON.stringify({ ...ok, lingue: { ja: { stats: { 'a/b': {} } } } }), 'rovinato'], [JSON.stringify({ ...ok, lingue: { ja: { stats: { a: 3 } } } }), 'rovinato'], [JSON.stringify({ ...ok, formato: 2 }), 'più recente'], [JSON.stringify({ ...ok, formato: 'x' }), 'rovinato']])
    assert.match(readBackup(x, here).error, new RegExp(text), x);
});
test('only what changes is written, deletions last', () => {
  assert.deepEqual(changes({ a: 1, b: 2, c: 3 }, { b: 2, c: 4, d: 5 }), [['c', 4], ['d', 5], ['a', null]]);
});
