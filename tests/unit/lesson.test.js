import assert from 'node:assert/strict';
import { test } from 'node:test';
import { convert } from '../../app/js/engine/formats.js';
import { mood, notes, parts, reaction, tastesAfter, topicsAfter, useOn, used } from '../../app/js/engine/lesson.js';

globalThis.document ??= /** @type {any} */ ({ documentElement: {}, getElementById: () => null });
const { D } = await import('../../app/js/store.js');
const { cardsOf, teacherSample, wordSaid } = await import('../../app/languages/ja/teacher.js');

const RAW = '! へえ！ | hee! | Ma dai!\nAnch’io la **mangio** spesso.\n> だれ と たべます か。 | dare to tabemasu ka | Con chi mangi?\n---\n{"usate":[["家","いえ","ie"]],"fatto":"Hai parlato di cibo.","prossima":"La cena"}';

test('a message is a reaction, text and sentences, and the notes never show', () => {
  assert.deepEqual(parts(RAW), [
    { t: 'react', text: 'へえ！', ro: 'hee!', it: 'Ma dai!' }, { t: 'text', text: 'Anch’io la mangio spesso.' },
    { t: 'say', text: 'だれ と たべます か。', ro: 'dare to tabemasu ka', it: 'Con chi mangi?' }]);
  for (let i = 0; i <= RAW.length; i++) assert.ok(!JSON.stringify(parts(RAW.slice(0, i))).match(/usate|---/), 'after ' + i);
});
test('the reaction is ready as soon as its line is complete', () => {
  assert.equal(reaction('! へえ！ | hee'), '');
  assert.equal(reaction(RAW.slice(0, 30)), 'へえ！');
  assert.equal(reaction('! へえ！ | hee', true), 'へえ！');
  assert.equal(reaction('Ciao\n! へえ！ | hee\n', true), '');
});
test('notes that are missing or broken leave the message good', () => {
  const none = { words: [], mistakes: [], right: [], done: '', next: '', title: '', close: false };
  for (const raw of ['Ciao', 'Ciao\n---\n{"usate":[', 'Ciao\n---\n[1]', 'Ciao\n---\n{"usate":"x","errori":[{"id":"A B","nome":"x","errore":"y"},{"id":"ok"}],"giusti":[3],"chiudi":"true"}']) assert.deepEqual(notes(raw), none, raw);
  const n = notes(teacherSample);
  assert.equal(n.words.length, 3);
  assert.deepEqual(n.mistakes[0], { id: 'de-ni', name: 'で o に', error: 'に al posto di で con un’azione', jp: 'いえ で そば を たべます。', ro: 'ie de soba o tabemasu' });
  assert.equal(notes('Basta così.\n---\n```json\n{"chiudi":true}\n```').close, true);
});
test('a word counts only if the student wrote it and the teacher had not just said it', () => {
  const w = [['家', 'いえ', 'ie'], ['食べる', 'たべる', 'tabemasu'], ['友達', 'ともだち', 'tomodachi']], t = s => `> ${s} | x | y`;
  const got = (student, teacher) => used(/** @type {any} */ (w), student, teacher, wordSaid).map(x => x[1]);
  assert.deepEqual(got('Ie de tabemasu.', ''), ['いえ', 'たべる']);
  assert.deepEqual(got('Ie de tabemasu.', t('どこ で たべた か。')), ['いえ']);
  assert.deepEqual(got('Ie de tabemasu.', t('いいえ、食べない。')), ['いえ']);
  assert.deepEqual(got('tomodachi', 'Chi è il tuo ともだち?'), []);
});
test('the cards of a word: in kana, in kanji, and its kanji', () => {
  D.cards = { a: { kind: 'word', jp: 'でんしゃ', kana: 'でんしゃ' }, b: { kind: 'word', jp: '電車', kana: 'でんしゃ' }, c: { kind: 'kanji', jp: '電' }, d: { kind: 'kanji', jp: '日' }, e: { kind: 'katakana', jp: 'コーヒー' }, f: { kind: 'hiragana', jp: 'で' } };
  assert.deepEqual(cardsOf(['電車', 'でんしゃ', 'densha']), ['a', 'b', 'c']);
  assert.deepEqual(cardsOf(['でんしゃ', 'でんしゃ', 'densha']), ['a', 'b']);
  assert.deepEqual(cardsOf(['コーヒー', 'コーヒー', 'koohii']), ['e']);
  assert.deepEqual(cardsOf(['火', 'ひ', 'hi']), []);
});
test('a topic comes back with a mistake and grows one step a day', () => {
  const was = { de: { n: 4, name: 'で', state: 'solido', error: 'x', last: '2027-01-01' }, wa: { n: 2, name: 'は', state: 'incerto', error: 'y', last: '2027-01-01' } };
  const m = (id, name = 'N') => ({ id, name, error: 'E', jp: '', ro: '' });
  assert.deepEqual(topicsAfter(was, { mistakes: [m('de'), m('ga')], right: ['wa', 'de', 'boh'] }, '2027-01-02'), {
    de: { n: 4, name: 'で', state: 'quasi', error: 'E', last: '2027-01-02' }, ga: { n: 5, name: 'N', state: 'incerto', error: 'E', last: '2027-01-02' }, wa: { ...was.wa, state: 'quasi', last: '2027-01-02' } });
  assert.deepEqual(topicsAfter(was, { mistakes: [], right: ['wa'] }, '2027-01-01'), {});
});
test('gold: good use on three different days, for a card already studied', () => {
  const c = { studied: true, gold: false };
  assert.deepEqual(useOn(['1'], '1', c), { uses: ['1'], gold: false });
  assert.deepEqual(useOn(['1', '2'], '3', c), { uses: ['1', '2', '3'], gold: true });
  assert.equal(useOn(['1', '2'], '3', { ...c, studied: false }).gold, false);
  assert.deepEqual(useOn(['1', '2', '3'], '4', c), { uses: ['1', '2', '3'], gold: true });
  assert.equal(useOn(['1', '2', '3'], '4', { ...c, gold: true }).gold, false);
});
test('format 1 becomes 2 without losing anything, also when repeated', () => {
  const b = /** @type {any} */ ({ tipo: 'blabilonia-dati', formato: 1, lingue: { ja: { stats: { a: { ok: 1 } }, sessions: { s: { date: '2026-12-10' } } } } });
  const two = convert(b, 2);
  assert.deepEqual(two.lingue.ja, { ...b.lingue.ja, lezione: {}, conversazioni: {} });
  assert.deepEqual(convert({ ...two, formato: 1 }, 2), two);
});
test('the face follows the message: a mistake first, then hello, then a reaction', () => {
  const wrong = '---\n{"errori":[{"id":"x","nome":"x","errore":"y"}]}', react = '! うん | un | Sì\n';
  assert.equal(mood('Ciao\n' + wrong, true), 'fix');
  assert.equal(mood(react + 'Ciao\n---\n{}', true), 'hello');
  assert.equal(mood('A domani\n---\n{"chiudi":true}', false), 'hello');
  assert.equal(mood(react + 'Ciao', false), 'happy');
  assert.equal(mood('Ciao', false), 'calm');
});
test('tastes are kept once, and the oldest make room', () => {
  const now = ['ama il ramen'];
  assert.equal(tastesAfter(now, ['Ama il ramen.']), now);
  assert.deepEqual(tastesAfter(now, ['non ama il caffè', 'non ama il caffè']), ['ama il ramen', 'non ama il caffè']);
  const many = tastesAfter(Array.from({ length: 30 }, (_, i) => 'g' + i), ['nuovo']);
  assert.equal(many.length, 30);
  assert.equal(many.at(-1), 'nuovo');
  assert.deepEqual(notes('x\n---\n{"gusti":["ama il tè",3,"","b","c","d"]}').tastes, ['ama il tè', 'b', 'c']);
});
