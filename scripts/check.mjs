/** Quick checks before every commit: version number, changelog, text files, private folder. */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { notesOf, parse } from '../app/js/engine/version.js';
import { ROOT } from './published.mjs';

const problems = [], git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
const v = JSON.parse(readFileSync(join(ROOT, 'versione.json'), 'utf8'));
if (!parse(v.app)) problems.push('versione.json: app non valida');
if (!Number.isInteger(v.dati) || v.dati < 1) problems.push('versione.json: dati non validi');
if (!/^\d+\.\d+\.\d+-prova\.\d+$/.test(v.prova)) problems.push('versione.json: prova non valida');
if (!notesOf(readFileSync(join(ROOT, 'CHANGELOG.md'), 'utf8'), v.app).length) problems.push(`CHANGELOG.md: manca la voce ${v.app}`);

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
