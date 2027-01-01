/** Write blabilonia-aggiornamento.json from the files on disk: node scripts/make-update.mjs <output folder> */
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { notesOf } from '../app/js/engine/version.js';
import { UPDATE_TYPE } from '../app/js/engine/update.js';
import { ROOT, published } from './published.mjs';

/** @param {Record<string, string>} [change] files to use in place of those on disk */
export function makeUpdate(change = {}) {
  const file = {};
  for (const [as, path] of Object.entries(published())) {
    const testo = change[as] ?? readFileSync(path, 'utf8');
    file[as] = { sha256: createHash('sha256').update(testo).digest('hex'), testo };
  }
  const { app, dati } = JSON.parse(file['versione.json'].testo);
  return { tipo: UPDATE_TYPE, versione: { app, dati }, novita: notesOf(file['CHANGELOG.md'].testo, app), quanti: Object.keys(file).length, file };
}
if (process.argv[1]?.endsWith('make-update.mjs')) {
  const dir = process.argv[2] || join(ROOT, 'work', 'release'), u = makeUpdate();
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'blabilonia-aggiornamento.json'), JSON.stringify(u));
  console.log(`${u.versione.app}: ${u.quanti} files -> ${join(dir, 'blabilonia-aggiornamento.json')}`);
}
