/** Esercizi: what, how and in which direction. */
import { all, dueL, inEs } from '../engine/cards.js';
import { L } from '../language.js';
import { $, mem } from '../util.js';
import { EK, S } from './quiz.js';
export function exer() {
  const kd = L.readingDone(),
    cnt = k => dueL([k]).length,
    ks = L.signs.map(([k]) => k).filter(k => EK[k]),
    n = dueL(ks).length,
    write = k => L.canWrite({ kind: k }),
    any = all('cards').some(c => ks.includes(c.kind) && inEs(c)),
    ka = kd && !all('cards').some(c => L.reading(c) && inEs(c));
  $('esercizi').innerHTML = `<h1>Esercizi</h1><div class="tog" role="group" aria-label="Che cosa esercitare">${L.signs
    .filter(([k]) => k !== 'katakana' || !ka)
    .map(([k, j]) => {
      const c = cnt(k);
      return `<button type="button" class="k-${k}" data-ek="${k}" aria-pressed="${!!EK[k]}"><span lang="ja" ${j.length > 1 ? 'style="font-size:25px;line-height:1.73"' : ''}>${j}</span><b>${L.KIND[k]}</b><small class="soft">${c > 10 ? '10+' : c} da fare</small></button>`;
    })
    .join('')}</div>
  <div class="sheet wid"><div class="opt"><span>Risposta</span><div class="seg" role="group" aria-label="Come rispondi"><button type="button" data-m="scrivi" aria-pressed="${S.m === 'scrivi'}">Scrivi</button><button type="button" data-m="gira" aria-pressed="${S.m === 'gira'}">Gira</button></div></div>${ks.length && !ks.some(write) ? '' : `<div class="opt"><span>Direzione${ks.some(write) && !ks.every(write) && L.readingOpen() ? ' <small class="soft">kanji e parole</small>' : ''}</span><div class="seg" role="group" aria-label="Direzione"><button type="button" data-dir="jp" aria-pressed="${S.dir === 'jp'}"><span lang="ja">あ</span> → it</button><button type="button" data-dir="it" aria-pressed="${S.dir === 'it'}">it → <span lang="ja">あ</span></button></div></div>`}</div>
  ${n ? `<div class="act" style="position:static;margin:0;padding:0"><button type="button" class="full pri" data-do="ex">Inizia: ${Math.min(10, n)} ${Math.min(10, n) === 1 ? 'scheda' : 'schede'}</button></div>` : any ? '<div class="warn"><h2>Per oggi basta così</h2><button type="button" class="pri" data-do="free">Ripasso libero</button></div>' : `<div class="warn"><h2>Nessuna scheda</h2><p>${ks.length ? 'Prima devi studiarne qualcuna.' : 'Scegli cosa ripassare.'}</p><button type="button" class="pri" data-go="studia">Vai a Studia</button></div>`}
  ${EK.katakana && !kd && L.readingOpen() ? `<div class="sheet wid"><h2>Katakana</h2>${L.progressTable(1)}<p class="small soft">Tre giorni di letture giuste per riempirne uno.</p></div>` : ''}`;
}
/** @returns {boolean} true when the click was for Esercizi */
export function exerClick(d) {
  if (d.ek) {
    EK[d.ek] = EK[d.ek] ? 0 : 1;
    mem.set(
      'ek',
      Object.keys(EK)
        .filter(k => EK[k])
        .join(),
    );
    exer();
  } else if (d.m) {
    S.m = d.m;
    mem.set('m', S.m);
    exer();
  } else if (d.dir) {
    S.dir = d.dir;
    mem.set('dir', S.dir);
    exer();
  } else return false;
  return true;
}
