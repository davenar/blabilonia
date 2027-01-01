/**
 * The files for the test app while something is on trial there: the published ones, with a page that also loads the trial.
 * node scripts/trial/page.mjs writes work/prova/index.html and prints the list for publish_files.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, published } from '../published.mjs';

const dir = join(ROOT, 'work', 'prova'), page = join(dir, 'index.html'), files = published();
const END = '<script type="module" src="js/app.js"></script>';
const html = readFileSync(files['index.html'], 'utf8');
if (!html.includes(END)) throw new Error('index.html: app script not found');
mkdirSync(dir, { recursive: true });
writeFileSync(page, html.replace(END, END + '\n<script type="module" src="js/trial-voice.js"></script>'));
console.log(JSON.stringify(Object.entries({ ...files, 'index.html': page, 'js/trial-voice.js': join(ROOT, 'scripts', 'trial', 'voice.js') }).map(([as, path]) => ({ as, path })), null, 1));
