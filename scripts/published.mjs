/** The files that make up the app, as path served -> path on disk. */
import { readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('..', import.meta.url));
/** @returns {Record<string, string>} */
export function published() {
  const app = join(ROOT, 'app'), out = { 'versione.json': join(ROOT, 'versione.json'), 'CHANGELOG.md': join(ROOT, 'CHANGELOG.md') };
  for (const e of readdirSync(app, { recursive: true, withFileTypes: true })) if (e.isFile()) {
    const full = join(e.parentPath, e.name);
    out[relative(app, full).split(sep).join('/')] = full;
  }
  return out;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(JSON.stringify(Object.entries(published()).map(([as, path]) => ({ as, path })), null, 1));
