/** Version numbers: reading, comparing, and the number on the sign. */

/** @typedef {{app: string, dati: number, prova?: string}} Version */

/** @param {string} s @returns {number[]|null} */
export const parse = s => { const m = /^(\d+)\.(\d+)\.(\d+)$/.exec(String(s ?? '')); return m ? m.slice(1).map(Number) : null; };

/** Negative if a is older than b, 0 if equal, positive if newer. */
export function compare(a, b) {
  const x = parse(a), y = parse(b);
  if (!x || !y) throw new Error('not a version: ' + a + ', ' + b);
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
}

/** The number in the sign's title, '' when it is missing or not valid. */
export const fromTitle = t => /^Blabilonia, versione (\d+\.\d+\.\d+)$/.exec(String(t ?? '').trim())?.[1] || '';

/** The lines of CHANGELOG.md about one version. @returns {string[]} */
export function notesOf(changelog, version) {
  const part = String(changelog).split(/^## /m).find(p => p.split('\n')[0].trim() === version);
  return part ? part.split('\n').filter(l => l.startsWith('- ')).map(l => l.slice(2).trim()) : [];
}
