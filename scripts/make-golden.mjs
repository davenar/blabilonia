/**
 * Writes tests/golden/answers.json: what the original notebook says about several hundred answers.
 * Needs work/quaderno/quaderno.html, which is not in the repository. Run it again only if the cases change, never to make a test pass.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const page = 'work/quaderno/quaderno.html';
if (!existsSync(page)) throw new Error('missing ' + page);
const lines = readFileSync(page, 'utf8').split(/\r?\n/), at = s => lines.findIndex(l => l.includes(s));
const code = lines.slice(at('romaji, kana e controllo delle risposte'), at('crescita delle schede')).join('\n');
const { check } = runInNewContext(`const arr=x=>Array.isArray(x)?x:[];${code};({check})`);
const { cards } = JSON.parse(readFileSync('work/quaderno/contenuti.json', 'utf8'));

const list = Object.entries(cards), out = [];
const add = (id, q, v) => { if (v && !out.some(x => x[0] === id && x[1] === q && x[2] === v)) out.push([id, q, v, check(cards[id], q, v)]); };
const long = s => s.replace(/ou/g, 'ō').replace(/uu/g, 'ū'), swap = s => s.length > 3 ? s.slice(0, 2) + s[3] + s[2] + s.slice(4) : s + 'a';
list.forEach(([id, c], i) => {
  const other = list[(i * 7 + 3) % list.length][1], ro = c.ro.split(',')[0].replace(/\(.*?\)/g, ''), it = c.it.split(/[,;/]/)[0], read = c.kind === 'katakana' ? 'read' : i % 2 ? 'read' : 'write';
  const reading = [c.ro, ro, c.ro.replace(/[()]/g, ''), ro.toUpperCase(), long(ro), c.jp, c.kana, c.kun, c.on, ro.replace(/(aa|ii|uu|ee|oo|ou)/, x => x[0]), ro.replace(/([kstp])\1/, '$1'), ro + ro.at(-1), swap(ro), ro.replace(/shi/g, 'si').replace(/tsu/g, 'tu').replace(/chi/g, 'ti'), ro.replace(/n(?=[bpm])/, 'm'), other.ro.split(',')[0], it, 'xyz'];
  const meaning = [c.it, it, 'il ' + it, it.toUpperCase(), swap(it), it.slice(0, -1), it + 'e', it.split(' ')[0], (c.alt || [])[0], c.it.split(',')[1]?.trim(), ro, c.kana, other.it, 'boh'];
  reading.filter((_, j) => (i + j) % 4 < 2).forEach(v => add(id, read, v));
  meaning.filter((_, j) => (i + j) % 4 < 2).forEach(v => add(id, 'mean', v));
});
mkdirSync('tests/golden', { recursive: true });
writeFileSync('tests/golden/answers.json', '[\n' + out.map(x => JSON.stringify(x)).join(',\n') + '\n]\n');
console.log(out.length, Object.entries(Object.groupBy(out, x => x[3])).map(([k, v]) => `${k}: ${v.length}`).join(', '));
