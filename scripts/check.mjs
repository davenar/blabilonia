/** Quick checks before every commit: version number, changelog, ids, conversions, text files, private folder. */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { notesOf, parse } from '../app/js/engine/version.js';
import { CONVERSIONS } from '../app/js/engine/formats.js';
import { ROOT, published } from './published.mjs';

const problems = [], git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
const v = JSON.parse(readFileSync(join(ROOT, 'versione.json'), 'utf8'));
if (!parse(v.app)) problems.push('versione.json: app non valida');
if (!Number.isInteger(v.dati) || v.dati < 1) problems.push('versione.json: dati non validi');
if (!/^\d+\.\d+\.\d+-prova\.\d+$/.test(v.prova)) problems.push('versione.json: prova non valida');
if (!notesOf(readFileSync(join(ROOT, 'CHANGELOG.md'), 'utf8'), v.app).length) problems.push(`CHANGELOG.md: manca la voce ${v.app}`);

// Ids are for ever: whatever the last commit has must still be there, in the same language.
/** @param {(path: string) => string} read @param {string[]} paths */
function ids(read, paths) {
  const out = new Set();
  for (const p of paths) {
    const m = /^app\/languages\/([a-z]{2})\/content\/.*?([\w-]+)\.json$/.exec(p);
    if (!m) continue;
    for (const [id, d] of Object.entries(JSON.parse(read(p)))) { out.add(`${m[1]} ${id}`); for (const s of d.steps || []) if (s.unit) out.add(`${m[1]} ${id}/${s.unit}`); }
  }
  return out;
}
const lines = t => t.split('\n').filter(Boolean);
const before = ids(p => git('show', 'HEAD:' + p), lines(git('ls-tree', '-r', '--name-only', 'HEAD', 'app/languages')));
const now = ids(p => readFileSync(join(ROOT, p), 'utf8'), Object.keys(published()).filter(p => p.startsWith('languages/')).map(p => 'app/' + p));
for (const id of before) if (!now.has(id)) problems.push(`id sparito: ${id} (una scheda tolta resta con "ritirata": true)`);
for (let n = 1; n < v.dati; n++) if (!CONVERSIONS[n]) problems.push(`formats.js: manca la conversione dal formato ${n}`);

const files = git('ls-files', '--cached', '--others', '--exclude-standard').split('\n').filter(Boolean);
for (const f of files) {
  if (f.startsWith('work/') || /(^|\/)\.env/.test(f)) problems.push(`${f}: non va pubblicato`);
  if (/\.(png|ico)$/.test(f)) continue;
  let b;
  try { b = readFileSync(join(ROOT, f)); } catch { continue; }
  if (b[0] === 0xef && b[1] === 0xbb) problems.push(`${f}: ha il BOM`);
  if (b.includes('\r\n')) problems.push(`${f}: a capo CRLF`);
  if (b.includes('\uFFFD')) problems.push(`${f}: caratteri rovinati`);
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
