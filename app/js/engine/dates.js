/** Dates are local days written as YYYY-MM-DD. */
export const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
/** Today, or n days from today. */
export const day = (n = 0) => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d); };
/** The local day of a day string or of a full timestamp, '' if it is not a date. */
export const localDay = t => { if (/^\d{4}-\d\d-\d\d$/.test(t || '')) return t; const d = new Date(t); return isNaN(+d) ? '' : ymd(d); };
/** Whole days between two days or timestamps. */
export const daysBetween = (a, b) => Math.round((Date.parse(localDay(b)) - Date.parse(localDay(a))) / 864e5);
const safe = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
/** A day written in Italian with the given options; the escaped text itself when it is not a day. */
export const dt = (s, o) => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString('it-IT', o) : safe(s); };
export const itDate = s => dt(s, { day: 'numeric', month: 'long', year: 'numeric' });
