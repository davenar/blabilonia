/** Reading an update file. Nothing here touches the page or Claude. */
import { compare, parse } from './version.js';

export const UPDATE_TYPE = 'blabilonia-aggiornamento';
/** @typedef {{app: string, dati: number, novita: string[], files: Record<string, string>}} Update */

export async function sha256(text) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}
const safe = p => /^[\w-]+(\/[\w.-]+)*\.\w+$/.test(p) && !p.includes('..');

/**
 * Check that the file is ours, whole and newer than the installed version.
 * @param {string} text @param {import('./version.js').Version} installed
 * @returns {Promise<{update?: Update, error?: string}>}
 */
export async function readUpdate(text, installed) {
  let d;
  try { d = JSON.parse(text); } catch { d = null; }
  const ours = d && typeof d === 'object' && d.tipo === UPDATE_TYPE;
  if (!ours) return { error: /blabilonia-aggiornamento/.test(String(text).slice(0, 200)) ? 'Il file è incompleto. Scaricalo di nuovo.' : 'Questo file non è un aggiornamento di Blabilonia.' };
  const broken = { error: 'Il file è rovinato. Scaricalo di nuovo.' };
  const app = d.versione?.app, dati = d.versione?.dati, entries = Object.entries(d.file || {});
  if (!parse(app) || !Number.isInteger(dati) || entries.length !== d.quanti) return broken;
  const files = {};
  for (const [path, f] of entries) {
    if (!safe(path) || typeof f?.testo !== 'string' || await sha256(f.testo) !== f.sha256) return broken;
    files[path] = f.testo;
  }
  let inside;
  try { inside = JSON.parse(files['versione.json']); } catch { return broken; }
  if (!files['index.html'] || inside.app !== app || inside.dati !== dati) return broken;
  const c = compare(app, installed.app);
  if (c === 0) return { error: `Hai già la versione ${app}.` };
  if (c < 0 || dati < installed.dati) return { error: `Il file contiene la versione ${app}, più vecchia della tua.` };
  return { update: { app, dati, novita: (Array.isArray(d.novita) ? d.novita : []).map(String), files } };
}
