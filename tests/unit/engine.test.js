import assert from 'node:assert/strict';
import { test } from 'node:test';
import { compare, fromTitle, notesOf, parse } from '../../app/js/engine/version.js';
import { convert } from '../../app/js/engine/formats.js';

test('versions compare as numbers', () => {
  assert.ok(compare('0.10.0', '0.9.9') > 0);
  assert.equal(compare('1.2.3', '1.2.3'), 0);
  assert.equal(parse('1.2'), null);
});
test('only a clean title gives a number', () => {
  assert.equal(fromTitle('Blabilonia, versione 1.4.0'), '1.4.0');
  for (const t of ['', undefined, 'Blabilonia', 'Blabilonia, versione x', 'Altro, versione 1.4.0', 'Blabilonia, versione 1.4.0 <b>']) assert.equal(fromTitle(t), '');
});
test('the changelog gives the lines of one version', () => {
  assert.deepEqual(notesOf('# N\n\n## 0.2.0\n\n- Due\n- Tre\n\n## 0.1.0\n\n- Uno\n', '0.2.0'), ['Due', 'Tre']);
  assert.deepEqual(notesOf('# N', '0.2.0'), []);
});
test('conversions run one after the other and never go back', () => {
  const b = /** @type {any} */ ({ formato: 1, lingue: {} }), steps = { 1: x => ({ ...x, a: 1 }), 2: x => ({ ...x, b: x.a + 1 }) };
  assert.deepEqual(convert(b, 3, steps), { formato: 3, lingue: {}, a: 1, b: 2 });
  assert.equal(b.formato, 1);
  assert.throws(() => convert({ ...b, formato: 4 }, 3, steps), /newer/);
  assert.throws(() => convert(b, 2, {}), /no conversion/);
});
