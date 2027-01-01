/** When a card comes back, and when it turns gold. No page here: only numbers and dates. */
import { daysBetween } from './dates.js';

/** Days before the next review, by box. */
export const GAP = [0, 1, 3, 7, 14, 30, 60, 120, 240];
const MONTH = 5, TOP = GAP.length - 1;
const plus = (day, n) => { const [y, m, d] = day.split('-').map(Number), x = new Date(Date.UTC(y, m - 1, d + n)); return x.toISOString().slice(0, 10); };

/**
 * The new box and date after an answer.
 * - wrong: two boxes back; from a month or more, back to 7 days;
 * - right with the table open: it comes back tomorrow;
 * - right before its time, from the month on: nothing moves, so free practice cannot push a card months away;
 * - right after waiting 30 days: gold, for good.
 * @param {{box: number, due?: string, last?: string, oro?: any}} was
 * @param {{ok: boolean, table?: boolean, today: string}} answer
 * @returns {{box: number, due: string, oro?: {modo: 'attesa'|'lezione', il: string}}}
 */
export function review(was, { ok, table, today }) {
  const b = was.box, gold = was.oro ? { oro: was.oro } : {};
  if (!ok) { const box = Math.max(0, Math.min(b, MONTH) - 2); return { box, due: plus(today, GAP[box]), ...gold }; }
  if (table) return { box: Math.max(1, b), due: plus(today, 1), ...gold };
  if (b >= MONTH && was.due > today) return { box: b, due: was.due, ...gold };
  const box = Math.min(TOP, b + 1), waited = b >= MONTH && !!was.last && daysBetween(was.last, today) >= GAP[MONTH];
  return { box, due: plus(today, GAP[box]), ...gold, ...(waited && !was.oro ? { oro: { modo: /** @type {const} */ ('attesa'), il: today } } : {}) };
}
