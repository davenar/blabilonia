import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GAP, review } from '../../app/js/engine/repetition.js';

const today = '2027-03-10', ok = { ok: true, today }, ko = { ok: false, today };
test('up to 30 days the intervals are those of the notebook', () => {
  for (const [box, days] of [[0, '2027-03-11'], [1, '2027-03-13'], [2, '2027-03-17'], [3, '2027-03-24'], [4, '2027-04-09']]) assert.deepEqual(review({ box: +box, due: today }, ok), { box: +box + 1, due: days });
  assert.deepEqual(review({ box: 4, due: today }, ko), { box: 2, due: '2027-03-13' });
  assert.deepEqual(review({ box: 1, due: today }, ko), { box: 0, due: today });
});
test('after 30 days they grow to 60, 120, 240 and stop there', () => {
  assert.deepEqual(GAP.slice(5), [30, 60, 120, 240]);
  assert.equal(review({ box: 5, due: today, last: '2027-02-08T10:00:00Z' }, ok).due, '2027-05-09');
  assert.equal(review({ box: 8, due: today, last: '2026-07-01T10:00:00Z' }, ok).box, 8);
});
test('a mistake on a long interval brings the card back in a week', () => {
  for (const box of [5, 6, 8]) assert.deepEqual(review({ box, due: today }, ko), { box: 3, due: '2027-03-17' });
});
test('free practice does not push a long interval', () => {
  assert.deepEqual(review({ box: 6, due: '2027-04-20', last: '2027-02-20T10:00:00Z' }, ok), { box: 6, due: '2027-04-20' });
});
test('gold: right after a 30-day wait, never lost', () => {
  const r = review({ box: 5, due: today, last: '2027-02-08T10:00:00Z' }, ok);
  assert.deepEqual(r.oro, { modo: 'attesa', il: today });
  assert.equal(review({ box: 5, due: today, last: '2027-02-20T10:00:00Z' }, ok).oro, undefined);
  assert.equal(review({ box: 4, due: today, last: '2026-12-01T10:00:00Z' }, ok).oro, undefined);
  assert.deepEqual(review({ ...r, last: today }, { ok: false, today: '2027-05-10' }).oro, r.oro);
});
test('with the table a card comes back tomorrow and gets no gold', () => {
  assert.deepEqual(review({ box: 0, due: today }, { ok: true, table: true, today }), { box: 1, due: '2027-03-11' });
  assert.equal(review({ box: 5, due: today, last: '2027-01-01T10:00:00Z' }, { ok: true, table: true, today }).oro, undefined);
});
