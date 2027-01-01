/**
 * Check the cards: fields, duplicates, readings, stress and endings against the dictionaries.
 *   node scripts/check-content.mjs ja              all the published cards of a language
 *   node scripts/check-content.mjs ja draft.json   a draft, together with the published ones
 *   node scripts/check-content.mjs ja --mancano 40 frequent words that are not there yet
 * Ends with 1 if something is wrong.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { dictionary } from './content/dictionaries.mjs';
import { ROOT } from './published.mjs';

const [lang, ...args] = process.argv.slice(2);
if (!['ja', 'ru'].includes(lang)) { console.error('Uso: node scripts/check-content.mjs ja|ru [bozza.json | --mancano 40]'); process.exit(2); }
const { KINDS, check, missing } = await import(`./content/check-${lang}.mjs`);
const dir = join(ROOT, 'app', 'languages', lang, 'content');
const read = f => JSON.parse(readFileSync(f, 'utf8'));
const published = (existsSync(dir) ? readdirSync(dir, { recursive: true }) : []).map(String).filter(f => f.endsWith('.json')).flatMap(f => Object.entries(read(join(dir, f))).filter(([, c]) => c?.kind).map(([id, c]) => ({ ...c, id })));
const dict = await dictionary(/** @type {"ja"|"ru"} */ (lang));

if (args[0] === '--mancano') {
  for (const [k, l] of Object.entries(missing(published, dict, +args[1] || 40))) console.log(`\n${k}\n${l.join('\n')}`);
  process.exit(0);
}
const draft = args[0] ? Object.entries(read(args[0])).map(([id, c]) => ({ ...c, id })) : null;
const cards = draft || published, everything = draft ? [...published, ...draft] : published, ids = new Set(everything.map(c => c.id));
const word = c => c.jp ?? c.ru;
/** Warnings already looked at, with the reason. */
const accepted = read(join(ROOT, 'scripts', 'content', 'accepted.json'));
let bad = 0;
for (const c of cards) {
  const out = [], k = KINDS[c.kind];
  if (!/^[a-z]+-[a-z0-9-]+$/.test(c.id)) out.push('id non valido');
  if (!k) out.push(`kind: ${c.kind} non esiste`);
  else {
    for (const f of k.must) if (c[f] === undefined || c[f] === '') out.push(`manca ${f}`);
    for (const f of Object.keys(c)) if (!['id', 'kind', 'ritirata', ...k.must, ...k.may].includes(f)) out.push(`campo sconosciuto: ${f}`);
    if (/[<>&]/.test(JSON.stringify(c))) out.push('contiene < > o &');
    if (c.ex && (!word(c.ex) || !c.ex.it || (lang === 'ja' && !c.ex.ro))) out.push('manca una parte di ex');
    for (const x of everything) if (x !== c && x.kind === c.kind) {
      if (x.id === c.id) out.push('id già usato');
      if (word(x) === word(c) && (x.id > c.id || draft)) out.push(`doppione di ${x.id}`);
      if (x.n === c.n && (x.id > c.id || draft)) out.push(`stesso n di ${x.id}`);
    }
    for (const n of c.needs || []) if (!ids.has(n)) out.push(`needs: ${n} non esiste`);
    if (!out.some(x => x.startsWith('manca'))) out.push(...check(c, dict));
  }
  const open = [...new Set(out)].filter(x => !accepted[c.id]?.some(a => x.startsWith(a.avviso)));
  if (open.length) { bad++; console.log(`${c.id} (${word(c)})\n${open.map(x => '  - ' + x).join('\n')}`); }
}
console.log(`${cards.length} schede, ${bad} da guardare`);
process.exit(bad ? 1 : 0);
