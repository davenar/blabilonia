/** Home. */
import { D } from '../store.js';
import { day } from '../engine/dates.js';
import { SG, SGP, all, dueL, fragile, stage, stt, toStudy } from '../engine/cards.js';
import { flower, plant } from '../drawings.js';
import { L } from '../language.js';
import { $, esc, fit } from '../util.js';
import { culHome, level } from './culture.js';
import { cov, paths } from './paths.js';
import { go } from '../nav.js';
import { openLesson } from './lesson.js';
import { exercise } from './quiz.js';
import { noticeBox } from './settings.js';
import { chooseKind } from './study.js';
import { vivo } from './home-picture.js';
export function nextUp() {
  const d = dueL(Object.keys(L.KIND)),
    dk = d.filter(c => !L.reading(c)).length,
    s = L.nextKinds().find(k => toStudy(k).length) || '';
  if (dk >= 5 || (d.length && (!s || fragile().length > 10)))
    return { t: 'Esercizi', s: d.length === 1 ? '1 scheda da ripassare' : `${d.length > 10 ? 'Più di 10' : d.length} schede da ripassare`, a: 'es' };
  if (s) return { t: L.TEXT[s].many, s: `${toStudy(s).length} da studiare`, a: 'st-' + s };
  if (d.length) return { t: 'Katakana', s: 'Qualche parola da leggere', a: 'es' };
  return { t: 'Ripasso libero', s: 'Le schede di oggi sono finite', a: 'free' };
}
export const leg = a =>
  `<div class="leg">${[1, 2, 3, 4, 5].map(g => `<span>${plant(g, 17)} ${a.filter(c => stage(c) === g).length} ${SGP[g].toLowerCase()}</span>`).join('')}</div>`;
export const hm = () => {
  const h = D.meta?.home;
  return h && (!h.fino || h.fino >= day()) ? h : {};
};
const pic = () => '<div class="scene live"></div>';
export function home() {
  const H = hm();
  const g = H.saluto?.jp ? [H.saluto.jp, H.saluto.ro, H.saluto.it] : L.greet(),
    n = nextUp(),
    a = all('cards').filter(c => !L.reading(c)),
    kn_ = a.filter(c => stage(c) > 0),
    dd = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5),
    day_ = (kn_.length ? kn_ : a).sort((x, y) => (x.id < y.id ? -1 : 1)),
    c = H.card && D.cards[H.card] ? { ...D.cards[H.card], id: H.card } : day_[(dd * 7) % (day_.length || 1)];
  const gd = [...kn_].sort((x, y) => stage(y) - stage(x) || (stt(y)?.last || '').localeCompare(stt(x)?.last || '')).slice(0, innerWidth < 640 ? 33 : 46),
    ps = paths(),
    cp = ps.find(p => p.open && !p.done) || ps[0],
    ss = all('sessions')
      .sort((x, y) => x.id.localeCompare(y.id))
      .slice(-5),
    ol = openLesson();
  $('home').innerHTML =
    `${noticeBox()}<div class="hero">${pic()}<div class="in"><div><div class="gr" lang="ja">${esc(g[0])}</div><span class="ro">${esc(g[1])}</span> <span class="soft">${esc(g[2])}</span></div><button type="button" class="pri go" data-up="${n.a}">${n.t}<small>${n.s}</small><i aria-hidden="true">→</i></button></div></div>
  <div class="home">${c ? `<div class="sheet wid w half k-${c.kind}"><h2>${L.TEXT[c.kind].today}</h2><button type="button" class="today" data-c="${esc(c.id)}"><span class="j" lang="ja" ${[...c.jp].length > 2 ? `style="font-size:${[...c.jp].length > 4 ? 26 : 34}px"` : ''}>${esc(c.jp)}</span><span><b>${esc(c.it)}</b><br><span class="ro">${esc(c.ro)}</span></span></button><p class="small">${esc(c.hint || c.note || (c.ex && `${c.ex.jp} ${c.ex.it}`) || '')}</p></div>` : ''}
  ${cp ? `<div class="sheet wid w half"><h2>Grammatica</h2><a class="today" style="text-decoration:none;color:inherit;border:1.5px solid var(--line);border-radius:10px;background:var(--bg)" href="#percorsi-${esc(cp.id)}"><span class="hanko" lang="ja" style="font-size:26px!important;background:${cov(cp.n)}">${esc([...(cp.now?.jp || cp.jp)][0])}</span><span><b>${esc(cp.now?.title || cp.title)}</b><br><span class="soft">${esc(cp.title)}, tappa ${cp.at} di ${cp.steps.length}</span></span></a></div>` : ''}
  ${H.nota?.testo ? `<div class="sheet wid w"><h2>${esc(H.nota.titolo)}</h2>${H.nota.jp ? `<div><span lang="ja" style="font-size:30px">${esc(H.nota.jp)}</span> <span class="ro">${esc(H.nota.ro)}</span></div>` : ''}<p>${esc(H.nota.testo)}</p></div>` : ''}
  ${culHome()}
  <div class="sheet wid w"><h2>Giardino</h2><div class="garden sway">${gd.map((x, i) => `<button type="button" data-c="${esc(x.id)}" aria-label="${esc(x.jp + ', ' + SG[stage(x)])}">${plant(stage(x), 29, i)}</button>`).join('') || '<p class="soft" style="padding:10px">Ancora vuoto.</p>'}</div>${leg(a)}</div>
  <div class="sheet wid w half"><h2>${L.progressTitle()}</h2>${L.progressTable()}</div>
  ${ss.length || ol ? `<div class="sheet wid w half"><h2>Lezioni</h2>${ol ? `<button type="button" class="pri" data-go="lezione">Riprendi: ${L.jaIn(ol.titolo)}</button>` : ''}${ss.length ? `<div class="stamps" style="padding:4px">${Array.from({ length: 5 }, (_, i) => (ss[i] ? `<div class="y">${flower(ss[i].date, i)}</div>` : '<div></div>')).join('')}</div><button type="button" data-go="diario">Apri il diario</button>` : ''}</div>` : ''}</div>`;
  fit($('home'));
  level();
  vivo();
}
/** @returns {boolean} true when the click was for the Home */
export function homeClick(d) {
  if (!d.up) return false;
  const u = d.up;
  if (u === 'es') exercise();
  else if (u === 'free') exercise(true);
  else {
    chooseKind(u.slice(3));
    go('studia');
  }
  return true;
}
