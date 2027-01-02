/** Percorsi: the shelf and the board with the steps. */
import { D } from '../store.js';
import { all, stage } from '../engine/cards.js';
import { L } from '../language.js';
import { $, arr, esc, fit } from '../util.js';
const COV = ['--aiF', '--shuF', '--maF', '--kinF', '--muF'];
export const cov = n => `var(${COV[((n || 1) - 1) % COV.length]})`;
export function paths() {
  return arr(D.meta?.percorsi?.paths).map((p, i) => {
    const steps = arr(p.steps).map(s => ({ ...s, u: s.unit && D.units?.[s.unit] ? { ...D.units[s.unit], id: s.unit } : null })),
      o = steps.filter(s => s.u),
      dn = o.filter(s => s.u.state === 'completata').length,
      now = o.find(s => s.u.state !== 'completata') || o.at(-1);
    return { ...p, n: i + 1, steps, open: o.length, dn, done: steps.length > 0 && dn === steps.length, now, at: now ? steps.indexOf(now) + 1 : 1 };
  });
}
const LOCK = '<svg class="lk" viewBox="0 0 16 18" aria-hidden="true"><path d="M4.5 8V5.5a3.5 3.5 0 0 1 7 0V8" fill="none" stroke="currentColor" stroke-width="2"/><rect x="2" y="8" width="12" height="9" rx="2" fill="currentColor"/></svg>';
export function shelf(id) {
  const el = $('percorsi'),
    ps = paths(),
    p = ps.find(x => x.id === id);
  if (p) return board(p);
  const l = [...ps].sort((a, b) => +a.done - +b.done || +(b.open > 0) - +(a.open > 0));
  el.innerHTML = `<div class="shelf">${l.map(p => `<a class="vol ${p.open || p.done ? '' : 'off'}" href="#percorsi-${esc(p.id)}" style="--c:${cov(p.n)}"><div class="lab"><b>${esc(p.title)}</b><span lang="ja" class="fit">${esc(p.jp)}</span></div><div><div class="pips" role="img" aria-label="${p.dn} tappe finite su ${p.steps.length}">${p.steps.map(s => `<i class="${s.u ? (s.u.state === 'completata' ? 'y' : 'h') : ''}"></i>`).join('')}</div><span class="small">${p.done ? 'Finito' : p.open ? 'In corso' : LOCK + 'In preparazione'}</span></div>${p.done ? '<span class="hanko" lang="ja" style="position:absolute;right:8px;bottom:10px;font-size:22px!important">済</span>' : ''}</a>`).join('') || '<p class="msg">Ancora nessun percorso.</p>'}</div>`;
  fit(el);
}
const mast = c => [0, 0.15, 0.4, 0.7, 0.95, 1][stage(c)],
  upct = id => {
    const l = all('cards').filter(c => c.unit === id);
    return l.length ? Math.round((100 * l.reduce((s, c) => s + mast(c), 0)) / l.length) : 0;
  };
function board(p) {
  const steps = p.steps,
    R = 122,
    Y0 = 66,
    X = i => (i % 2 ? 284 : 76),
    H = Y0 + steps.length * R + 178,
    cur = p.now ? steps.indexOf(p.now) : -1,
    pts = steps.map((_, i) => [X(i), Y0 + i * R]);
  pts.push([180, Y0 + steps.length * R - 4]);
  const path = n =>
    pts
      .slice(0, n)
      .map(([x, y], i) => (i ? `C${pts[i - 1][0]} ${pts[i - 1][1] + 66} ${x} ${y - 66} ${x} ${y}` : `M${x} ${y}`))
      .join('');
  $('percorsi').innerHTML =
    `<div class="chips"><button type="button" data-go="percorsi">Tutti i percorsi</button></div><div><h1>${esc(p.title)}</h1><p class="soft">${esc(p.desc)}</p></div>${p.done ? '<p class="msg">Percorso finito.</p>' : p.open ? '' : '<p class="msg">In preparazione.</p>'}<div class="board" style="aspect-ratio:360/${H}"><svg viewBox="0 0 360 ${H}" aria-hidden="true"><path class="way" d="${path(pts.length)}"/>${cur > 0 ? `<path class="done" d="${path(cur + 1)}"/>` : ''}<path class="dots" d="${path(pts.length)}"/></svg>
  ${steps.map((s, i) => {
    const r = i % 2,
      o = s.u,
      g = [...String(s.jp || '')].find(x => x.trim()) || '?',
      top = ((Y0 + i * R) / H) * 100,
      pos = `left:${X(i) / 3.6}%;top:${top}%`,
      q = o ? upct(s.unit) : 0;
    return (
      (o
        ? `<a class="st ${i === cur && !p.done ? 'now' : ''}" href="#unita-${esc(s.unit)}" style="${pos};--c:${cov(p.n)}" aria-label="Apri ${esc(s.title)}"><b lang="ja">${esc(g)}</b></a>`
        : `<button type="button" class="st next" style="${pos}" data-soon="${esc(s.title)}" aria-label="${esc(s.title)}, in preparazione"><b lang="ja">${esc(g)}</b></button>`) +
      `<div class="lb ${r ? 'r' : ''}" style="top:${top}%;${r ? 'right:36%' : 'left:36%'}"><h3 class="${o ? '' : 'soft'}">${esc(s.title)}</h3><span lang="ja" class="${o ? '' : 'soft'}">${esc(s.jp)}</span>${o ? `<div class="bar" role="img" aria-label="Parole: ${q} per cento"><i style="width:${q}%"></i></div>` : ''}</div>`
    );
  }).join('')}
  <div style="position:absolute;left:0;right:0;bottom:0;text-align:center"><div class="sheet" style="padding:6px">${L.scene()}</div><h3 style="margin-top:8px">${esc(p.goal || p.title)}</h3></div></div>`;
}
