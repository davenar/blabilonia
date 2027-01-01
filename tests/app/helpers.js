import { test as base, expect } from '@playwright/test';
import { fakeClaude } from './fake-claude.js';

let copies = 0;
/**
 * `open(options)` starts a fresh copy of the app with a fake Claude. Any console error fails the test.
 * @type {import('@playwright/test').TestType<any, any>}
 */
export const test = base.extend(/** @type {any} */ ({
  errors: [async ({ page }, use) => {
    const errors = [];
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', e => errors.push(String(e)));
    await use(errors);
    expect(errors).toEqual([]);
  }, { auto: true }],
  open: async ({ page }, use, info) => {
    await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
    await use(async (options = {}) => {
      if (options.today) await page.clock.install({ time: new Date(options.today) });
      await page.addInitScript(fakeClaude, options);
      const url = `/c/w${info.workerIndex}-${Date.now()}-${++copies}/`;
      await page.goto(url + (options.hash ? '#' + options.hash : ''));
      return url;
    });
  },
}));
export { expect };

/** The versions in versione.json. */
export const NOW = JSON.parse((await import('node:fs')).readFileSync(new URL('../../versione.json', import.meta.url), 'utf8'));
export const SETTINGS = { formato: NOW.dati, nome: 'Prova', lingua: 'ja', livelli: { ja: 'hira' }, insegnanti: { ja: 'shiori' }, versione: { n: NOW.app, dal: '2027-01-01' } };
/** Documents of a user who has already started. */
export const started = (more = {}) => ({ 'app/impostazioni': SETTINGS, ...more });
