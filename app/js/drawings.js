/** Small drawings shared by every language. */
import { dt, itDate } from './engine/dates.js';
export const petal = (x, y, r, c) =>
  [0, 72, 144, 216, 288]
    .map(a => `<path transform="translate(${x} ${y}) rotate(${a}) scale(${r / 20})" d="M0 0C-11-6-10-17-3-20L0-16L3-20C10-17 11-6 0 0Z" fill="${c}"/>`)
    .join('');
export const plant = (g, w = 26, i = 0) => {
  const c = ['var(--line)', 'var(--g1)', 'var(--g2)', 'var(--g3)', 'var(--g4)', 'var(--g5)'][g],
    st = '#6f8a2c';
  let o = '<ellipse cx="20" cy="46" rx="9" ry="2.6" fill="#7a5a34" opacity=".55"/>';
  if (g === 0) o += '<circle cx="20" cy="38" r="7" fill="none" stroke="var(--soft)" stroke-width="1.6" stroke-dasharray="3 3"/>';
  if (g === 1) o += `<path d="M20 45C13 45 13 35 20 32C27 35 27 45 20 45Z" fill="${c}"/><path d="M20 34v8" stroke="#fff" opacity=".45" stroke-width="1.4"/>`;
  if (g > 1) {
    const h = [0, 0, 30, 20, 17, 15][g];
    o += `<path d="M20 46V${h}" stroke="${st}" stroke-width="2.6" stroke-linecap="round"/><path d="M20 ${h + 14}C10 ${h + 13} 8 ${h + 6} 8 ${h + 4}C16 ${h + 4} 20 ${h + 9} 20 ${h + 14}ZM20 ${h + 10}C30 ${h + 9} 32 ${h + 2} 32 ${h}C24 ${h} 20 ${h + 5} 20 ${h + 10}Z" fill="${g === 2 ? c : st}"/>`;
    if (g === 3)
      o += `<path d="M20 22C13 18 14 9 20 5C26 9 27 18 20 22Z" fill="${c}"/><path d="M20 22C16 20 15 16 15 14C18 15 20 18 20 22C20 18 22 15 25 14C25 16 24 20 20 22Z" fill="${st}"/>`;
    if (g > 3) o += petal(20, 15, 14, c) + `<circle cx="20" cy="15" r="3.6" fill="${g === 5 ? '#a8321c' : '#f3d27a'}"/>`;
  }
  return `<svg class="plant" width="${w}" height="${w * 1.25}" viewBox="0 0 40 50" style="--i:${i}" aria-hidden="true">${o}</svg>`;
};
export const flower = (d, i) => {
  const c = ['var(--shuF)', 'var(--kinF)', 'var(--maF)', 'var(--muF)', 'var(--aiF)'][i % 5];
  return `<svg viewBox="0 0 100 100" style="--i:${i}" role="img" aria-label="${itDate(d)}"><g transform="rotate(${[-6, 5, -3, 8][i % 4]} 50 50)">${petal(50, 52, 48, c)}<circle cx="50" cy="51" r="25" fill="${c}"/><text x="50" y="55" text-anchor="middle" fill="#f7ecd4" style="font:800 25px var(--txt)">${dt(d, { day: 'numeric' })}</text><text x="50" y="70" text-anchor="middle" fill="#f7ecd4" style="font:700 16px var(--txt)">${dt(d, { month: 'short' })}</text></g></svg>`;
};
export const disco = c => {
  const f = /^#[0-9a-f]{6}$/i.test(c || '') ? c : '#a8321c';
  return `<svg width="74" height="74" viewBox="0 0 74 74" aria-hidden="true"><circle cx="37" cy="37" r="36" fill="#1d1712" stroke="var(--line)"/><g fill="none" stroke="#4a3f33"><circle cx="37" cy="37" r="31"/><circle cx="37" cy="37" r="26"/><circle cx="37" cy="37" r="21"/></g><circle cx="37" cy="37" r="14" fill="${f}" stroke="#f7ecd4" stroke-width="1.5"/><circle cx="37" cy="37" r="2.6" fill="#f7ecd4"/><path d="M12 24A28 28 0 0 1 26 11" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/></svg>`;
};
