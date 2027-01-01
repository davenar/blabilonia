/**
 * The format of saved data and its conversions.
 * CONVERSIONS[n] turns a backup of format n into format n + 1. Never remove one.
 */
export const BACKUP_TYPE = 'blabilonia-dati';
/** @typedef {{tipo: string, app: string, formato: number, esportato: string, impostazioni: any, lingue: Record<string, Record<string, Record<string, any>>>}} Backup */

/** @type {Record<number, (b: Backup) => Backup>} */
export const CONVERSIONS = {
  // 2: the lessons. The open one is in lezione, the messages of the others in conversazioni.
  1: b => { for (const l of Object.values(b.lingue)) { l.lezione ||= {}; l.conversazioni ||= {}; } return b; },
};

/** @param {Backup} b @param {number} target @returns {Backup} */
export function convert(b, target, conversions = CONVERSIONS) {
  let out = structuredClone(b);
  if (!Number.isInteger(out.formato) || out.formato < 1) throw new Error('bad format');
  if (out.formato > target) throw new Error('newer');
  while (out.formato < target) {
    const f = conversions[out.formato];
    if (!f) throw new Error('no conversion from ' + out.formato);
    const from = out.formato;
    out = f(out);
    out.formato = from + 1;
  }
  return out;
}
