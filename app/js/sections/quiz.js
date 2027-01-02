/** The session: lesson, short quiz, exercises. S is its whole state. */
import { D, put } from '../store.js';
import { day } from '../engine/dates.js';
import { review } from '../engine/repetition.js';
import { checkUnits } from '../engine/units.js';
import { SG, isGold, all, bx, dueL, inEs, open_, stage, stt } from '../engine/cards.js';
import { plant } from '../drawings.js';
import { L } from '../language.js';
import { go, leave } from '../nav.js';
import { isMean } from '../engine/italian.js';
import { back, cells, hint, made, rowc, sent, simB } from '../pieces.js';
import { play } from '../sounds.js';
import { $, arr, calm, esc, fit, mem, shuf } from '../util.js';
/** Which kinds the exercises use. */
export const EK = { hiragana: 1, kanji: 1, word: 1, katakana: 1 };
export let S = { on: '', les: null, p: 0, ids: [], lk: [], dir: 'jp', m: 'scrivi', q: [], i: 0, ph: 'ask', res: {}, near: 0 },
  last = null;
export const say = (t, c = '') => {
  $('say').className = c;
  $('say').innerHTML = t;
};
const qs = c => L.questions(c);
const ask = id => {
  const c = D.cards[id],
    l = arr(D.stats?.[id]?.log).at(-1)?.chiesto,
    q = qs(c);
  return {
    id,
    q:
      S.dir === 'it' && L.canWrite(c)
        ? 'write'
        : q.length > 1
          ? l === 'lettura'
            ? 'mean'
            : l === 'significato'
              ? 'read'
              : q[(Math.random() * 2) | 0]
          : q[0],
  };
};
export function begin(on, o) {
  last = null;
  S = {
    ...S,
    on,
    les: null,
    p: 0,
    q: [],
    i: 0,
    ph: 'ask',
    res: {},
    near: 0,
    saved: 0,
    rung: 0,
    free: false,
    lk: all('cards')
      .filter(c => !open_(c))
      .map(c => c.id),
    ...o,
  };
  $('ans').value = '';
  say('');
  go(on);
  $('main').scrollTop = 0;
}
export const lesson = ids => begin('studia', { les: ids, ids });
function toQuiz() {
  const a = S.les.map(id => L.lessonQuestions(D.cards[id]));
  S.q = [...shuf(S.les.map((id, i) => ({ id, q: a[i][0] }))), ...shuf(S.les.map((id, i) => ({ id, q: a[i][1] })))];
  S.les = null;
  S.i = 0;
  S.ph = 'ask';
  S.res = {};
}
export function exercise(free, ids) {
  const ks = Object.keys(L.KIND).filter(k => EK[k]);
  let l = ids ? ids.map(id => ({ ...D.cards[id], id })) : free ? all('cards').filter(c => ks.includes(c.kind) && inEs(c)) : dueL(ks);
  const weak = L.weakest,
    old = c => stt(c)?.last || '';
  l = shuf(l);
  const ka = l.filter(L.reading).sort((a, b) => weak(a) - weak(b) || old(a).localeCompare(old(b))),
    o = l.filter(c => !L.reading(c)).sort((a, b) => (free ? old(a).localeCompare(old(b)) : bx(a) - bx(b)));
  const nk = o.length ? Math.max(4, 10 - o.length) : 10,
    q = [...ka.slice(0, nk)];
  q.push(...o.slice(0, 10 - q.length));
  if (!q.length) return;
  begin('esercizi', { free, q: shuf(q).map(c => ask(c.id)) });
}
function lant() {
  const l = S.q.map((x, i) => [x, i]).filter(([x]) => !x.rip),
    n = l.length || 1,
    r = Math.min(12, 150 / n);
  let o = '<path d="M0 3Q180 30 360 3" fill="none" stroke="var(--soft)" stroke-width="1.5"/>';
  l.forEach(([, i], j) => {
    const x = (360 * (j + 0.5)) / n,
      t = x / 360,
      y = 3 + 27 * 2 * t * (1 - t),
      v = S.res[i],
      on = v === true,
      fx = v === 'fix',
      ko = v === false,
      // Lit when right, softly when right at the second try, out when wrong. Never red: it would look like a mistake.
      f = on ? '#ffc24a' : fx ? '#f2dca4' : ko ? 'light-dark(#8d8069,#4a4234)' : 'var(--sheet)',
      s = on || fx ? '#b8660a' : ko ? 'light-dark(#5f5443,#8d8069)' : 'var(--soft)';
    o += `<g class="${i === S.i ? 'cur' : ''}${on ? ' lit' : ''}"><path d="M${x} ${y}v${r * 0.4}" stroke="var(--soft)"/><ellipse cx="${x}" cy="${y + r * 1.5}" rx="${r}" ry="${r * 1.12}" fill="${f}" stroke="${s}" stroke-width="${i === S.i ? 2.4 : 1.4}"/><path d="M${x - r * 0.93} ${y + r * 1.2}h${r * 1.86}M${x - r * 0.93} ${y + r * 1.8}h${r * 1.86}" stroke="${s}" stroke-width=".8" opacity=".6"/><path d="M${x - r * 0.4} ${y + r * 0.4}h${r * 0.8}M${x - r * 0.4} ${y + r * 2.62}h${r * 0.8}" stroke="var(--ink)" stroke-width="2.4"/></g>`;
  });
  $('lant').innerHTML = o;
  const k = l.map(([, i]) => S.res[i]).filter(x => x !== undefined);
  $('lant').setAttribute('aria-label', `${k.length} risposte su ${n}, ${k.filter(x => x === true).length} giuste`);
}
const tape = t => `<span class="tape">${t}</span>`,
  ASK = { read: 'Come si legge?', mean: 'Che cosa vuol dire?', write: 'Come si dice in giapponese?' };
function face() {
  const x = S.q[S.i],
    c = { ...D.cards[x.id], id: x.id },
    k = L.isSign(c),
    g = isGold(c),
    e = $('card');
  e.className = `sheet card fresh k-${c.kind} ${S.ph}`;
  e.style.transform = '';
  const mk = g ? '<span class="hanko nt" lang="ja" style="position:absolute;left:12px;top:14px">覚</span>' : '';
  e.innerHTML =
    S.ph === 'ask'
      ? tape(L.ONE[c.kind]) +
        mk +
        (x.q === 'write' ? `<div class="q">${esc(c.it)}</div>` : cells(c.jp, k ? 180 : 84, g)) +
        `<p><b>${
          S.m === 'gira' && S.on === 'esercizi' && x.q !== 'write'
            ? qs(c)
                .map(q => ASK[q])
                .join(' ')
            : ASK[x.q]
        }</b></p>`
      : tape(L.ONE[c.kind]) + mk + cells(c.jp, k ? 120 : 72, g) + back(c) + (S.res[S.i] === true || x.good ? L.hana() : '');
  fit(e);
}
export function quiz() {
  const A = $('act'),
    F = $('form'),
    e = $('card');
  $('undo').hidden = !last || S.ph === 'done';
  $('lant').hidden = !!S.les;
  $('lh').hidden = !S.les;
  $('fase').hidden = true;
  if (!$('land').firstChild) $('land').innerHTML = L.scene();
  if (S.les) {
    const id = S.les[S.p],
      c = { ...D.cards[id], id };
    F.hidden = true;
    $('lh').innerHTML = S.les.map((y, i) => `<i lang="ja" class="${i === S.p ? 'now' : i < S.p ? 'was' : ''}">${esc([...D.cards[y].jp][0])}</i>`).join('');
    e.className = 'sheet card fresh k-' + c.kind;
    e.innerHTML =
      tape(arr(c.needs).length ? 'Parola sbloccata' : L.TEXT[c.kind].fresh) +
      cells(c.jp, 150) +
      back(c, 3) +
      made(c) +
      hint(c) +
      sent(c) +
      (arr(c.sim).length ? simB(c) : '');
    fit(e);
    A.innerHTML = `${S.p ? '<button type="button" data-do="prev">Indietro</button>' : ''}<button type="button" class="pri ${S.p ? '' : 'full'}" data-do="lnext">${S.p < S.les.length - 1 ? 'Avanti' : 'Inizia il quiz'}</button>`;
    return;
  }
  lant();
  if (S.i >= S.q.length) return finish();
  const x = S.q[S.i],
    c = D.cards[x.id],
    w = S.m === 'scrivi' || S.on === 'studia',
    d = S.ph === 'done';
  if (x.rip || S.on === 'studia') {
    $('fase').hidden = false;
    $('fase').textContent = x.rip ? 'Errori da rifare' : 'Quiz';
  }
  face();
  F.hidden = !w;
  if (w) {
    const ok = S.res[S.i] === true || x.good;
    A.innerHTML = '';
    $('ans').placeholder = x.q === 'mean' ? 'in italiano' : 'in romaji o in kana';
    $('ans').className = d ? (ok ? 'ok' : 'ko') : '';
    $('ok').textContent = d ? 'Avanti' : 'Controlla';
    $('alt').textContent = d ? 'Era giusta' : 'Non la so';
    $('alt').hidden = d && (ok || !last);
    $('tabb').hidden = d || !L.hasTable(x, c);
    if (!d && matchMedia('(pointer:fine)').matches && !document.querySelector('dialog[open]')) $('ans').focus({ preventScroll: true });
  } else
    A.innerHTML = d
      ? '<button type="button" data-a="0">Non la so</button><button type="button" data-a="1" class="pri">La so</button>'
      : (L.hasTable(x, c) ? '<button type="button" class="full" data-do="tab">Tabella</button>' : '') +
        '<button type="button" class="full pri" data-do="flip">Gira la scheda</button>';
}
function finish() {
  const A = $('act'),
    e = $('card');
  $('form').hidden = true;
  $('fase').hidden = true;
  $('undo').hidden = true;
  // This page may be drawn again.
  if (!S.rung) { S.rung = 1; play('done'); }
  if (S.on === 'studia') {
    if (!S.saved) {
      S.saved = 1;
      for (const id of S.ids)
        put('stats/' + id, {
          ...(D.stats[id] || {}),
          ok: D.stats[id]?.ok || 0,
          ko: D.stats[id]?.ko || 0,
          box: 1,
          imp: day(),
          due: day(1),
          last: new Date().toISOString(),
          log: arr(D.stats[id]?.log),
        });
    }
    e.className = 'sheet card fresh';
    e.innerHTML = `<div class="grow up">${S.ids.map((_, i) => plant(1, 54, i)).join('')}</div><div class="q">${S.ids.length === 1 ? 'Un seme piantato' : S.ids.length + ' semi piantati'}</div><p class="soft">Da domani sono negli Esercizi.</p>${S.ids.map(id => rowc(D.cards[id])).join('')}`;
    A.innerHTML = '<button type="button" data-do="exit">Studia altro</button><button type="button" class="pri" data-go2="home">Alla home</button>';
    return;
  }
  checkUnits();
  const l = S.q.map((x, i) => [x, i]).filter(([x]) => !x.rip),
    y = l.filter(([, i]) => S.res[i] === true).length,
    miss = l.filter(([, i]) => S.res[i] !== true).map(([x]) => x.id),
    un = all('cards').filter(c => S.lk.includes(c.id) && open_(c));
  e.className = 'sheet card fresh';
  e.innerHTML =
    L.scene() +
    `<div class="q">${miss.length ? 'Giro finito' : 'Tutte giuste!'}</div><p>${y} su ${l.length}</p>${S.q.some(x => L.hasTable(x, D.cards[x.id])) ? (t => `<p class="soft">${t.length ? `Tabella aperta per ${t.map(id => `<span lang="ja" style="white-space:nowrap">${esc(D.cards[id].jp)}</span>`).join(', ')}` : 'Tabella mai aperta'}</p>`)([...new Set(S.q.filter(x => x.tab).map(x => x.id))]) : ''}${un.length ? `<div class="box" style="text-align:center"><h3 class="sp">Hai sbloccato ${un.length === 1 ? 'una parola' : un.length + ' parole'}</h3>${un.slice(0, 6).map(rowc).join('')}<p class="soft small">Sono in Studia.</p></div>` : ''}${miss.length ? `<p class="soft">Sbagliate:</p>${miss.map(id => rowc(D.cards[id])).join('')}` : L.hana().replace('class="hana"', 'class="hana" style="position:static;width:74px;height:74px"')}`;
  A.innerHTML = '<button type="button" data-do="exit">Fine</button><button type="button" class="pri" data-do="more">Altro giro</button>';
}
function record(ok, txt) {
  const x = S.q[S.i],
    c = { ...D.cards[x.id], id: x.id },
    o = D.stats[x.id],
    p = o || {},
    b0 = bx(c),
    g0 = stage(c),
    now = new Date().toISOString();
  let bad = [];
  last = { S: JSON.parse(JSON.stringify(S)), id: x.id, prev: o || null, kana: L.readingRecord(c), wrote: 0 };
  if (S.on === 'esercizi' && !x.rip) {
    const tb = !!x.tab,
      r = review({ ...p, box: b0 }, { ok, table: tb, today: day() });
    last.wrote = 1;
    put('stats/' + x.id, {
      ...p,
      ok: (p.ok || 0) + (ok ? 1 : 0),
      ko: (p.ko || 0) + (ok ? 0 : 1),
      ...r,
      last: now,
      log: [
        ...arr(p.log),
        {
          t: now,
          ok,
          chiesto: x.q === 'write' ? 'giapponese' : x.q === 'mean' ? 'significato' : 'lettura',
          modo: S.m,
          ...(tb ? { tabella: true } : {}),
          ...(txt ? { scritto: txt.slice(0, 60) } : {}),
        },
      ].slice(-20),
    });
    if (L.reading(c) && x.q !== 'write') bad = L.mark(c, ok, txt, tb);
  }
  if (x.rip) {
    x.good = ok;
    if (ok && S.res[x.o] === false) S.res[x.o] = 'fix';
  } else S.res[S.i] = ok;
  if (!ok) {
    const r = S.q.filter(y => y.id === x.id && y.q === x.q && y.rip).length;
    if (S.on === 'studia' || r < 2) S.q.push({ id: x.id, q: x.q, rip: 1, o: x.rip ? x.o : S.i });
  }
  return { bad, up: stage(c) > g0 ? stage(c) : 0 };
}
function undo() {
  if (!last) return;
  if (last.wrote) {
    put('stats/' + last.id, last.prev);
    if (L.reading(D.cards[last.id])) L.readingRestore(last.kana);
  }
  S = { ...last.S, ph: 'ask', near: 0 };
  last = null;
}
const next = () => {
  S.i++;
  S.ph = 'ask';
  S.near = 0;
  $('ans').value = '';
  say('');
  quiz();
  $('main').scrollTop = 0;
};
export let turning = false;
const turn = f => {
  const e = $('card');
  $('main').scrollTop = 0;
  if (calm() || !e.animate) return f();
  turning = true;
  e.animate([{ transform: 'perspective(900px) rotateY(0)' }, { transform: 'perspective(900px) rotateY(88deg)' }], { duration: 130, easing: 'ease-in' }).onfinish = () => {
    turning = false;
    f();
    e.animate([{ transform: 'perspective(900px) rotateY(-88deg)' }, { transform: 'none' }], { duration: 190, easing: 'ease-out' });
  };
};
const who = (x, v) => all('cards').find(c => c.id !== x.id && (x.q === 'mean' ? isMean(c, v) : v && L.readsAs(c, v, D.cards[x.id])));
const upT = g => (g ? ` <span class="grow up">${plant(g, 24)} ${SG[g][0].toUpperCase() + SG[g].slice(1)}!</span>` : '');
$('form').addEventListener('submit', e => {
  e.preventDefault();
  if (turning) return;
  if (S.ph === 'done') return next();
  const v = $('ans').value.trim(),
    x = S.q[S.i],
    c = { ...D.cards[x.id], id: x.id };
  if (!v) {
    say('Scrivi una risposta.', 'soft');
    return;
  }
  const r = L.check(c, x.q, v),
    shake = () => {
      $('ans').classList.remove('shake');
      void $('ans').offsetWidth;
      $('ans').classList.add('shake');
    };
  if (r === 'near' && !S.near) {
    S.near = 1;
    say('Quasi. Controlla vocali lunghe e doppie.', 't-near');
    return shake();
  }
  if (r === 'other') {
    say(x.q === 'mean' ? 'La lettura è giusta. E il significato?' : 'Il significato è giusto. E la lettura?', 't-near');
    $('ans').select();
    return shake();
  }
  const ok = r === 'ok',
    w = ok ? null : who(x, v),
    q = record(ok, v);
  play(ok ? 'right' : 'wrong');
  say(
    ok
      ? (x.tab ? 'Giusta, con la tabella.' : ['Giusta!', 'Esatto!', 'Perfetto!'][(Math.random() * 3) | 0]) + upT(q.up)
      : r === 'near'
        ? `Quasi: si dice <span class="ro">${esc(c.ro)}</span>.`
        : w
          ? `“${esc(v)}” è <span lang="ja">${esc(w.jp)}</span>, ${esc(w.it.split(',')[0])}. La risposta era:`
          : q.bad.length
            ? `Hai sbagliato ${q.bad.map(b => `<span lang="ja">${b}</span>`).join(' e ')}.`
            : 'Sbagliata.',
    ok ? 't-ok' : 't-ko',
  );
  S.ph = 'done';
  turn(quiz);
});
$('alt').onclick = () => {
  if (turning) return;
  if (S.ph === 'done') {
    const v = $('ans').value.trim();
    undo();
    const q = record(true, v);
    play('right');
    S.ph = 'done';
    say('Segnata giusta.' + upT(q.up), 't-ok');
    quiz();
  } else {
    record(false, '');
    play('turn');
    say('Eccola.', 't-ko');
    S.ph = 'done';
    turn(quiz);
  }
};
{
  const e = $('card');
  let x0 = null,
    dx = 0;
  const on = () => S.on === 'esercizi' && S.m === 'gira' && !S.les && S.i < S.q.length;
  e.addEventListener('pointerdown', v => {
    if (on() && S.ph === 'done') {
      x0 = v.clientX;
      dx = 0;
    }
  });
  addEventListener('pointermove', v => {
    if (x0 === null) return;
    dx = v.clientX - x0;
    e.style.transform = `translateX(${dx}px) rotate(${dx / 22}deg)`;
    e.style.borderColor = dx > 50 ? 'var(--ma)' : dx < -50 ? 'var(--shu)' : '';
  });
  const end = () => {
    if (x0 === null) return;
    x0 = null;
    e.style.borderColor = '';
    if (Math.abs(dx) > 90) answer(dx > 0);
    else e.style.transform = '';
  };
  addEventListener('pointerup', end);
  addEventListener('pointercancel', () => {
    dx = 0;
    end();
  });
  e.addEventListener('click', ev => {
    if (on() && S.ph === 'ask' && !ev.target.closest('button')) flip();
  });
}
const flip = () => {
    if (turning) return;
    play('turn');
    S.ph = 'done';
    turn(quiz);
  },
  answer = ok => {
    record(ok);
    if (ok) play('right');
    next();
  };
/* tastiera aperta: la scheda si compatta */
const boxes = [$('ans'), $('lans'), $('tans'), $('tlans')];
let low = 0,
  shut = false;
const vh = () => (visualViewport ? visualViewport.height : innerHeight),
  kb = () => {
    const f = boxes.includes(document.activeElement),
      h = vh();
    if (!f) {
      low = 0;
      shut = false;
    } else {
      low = low ? Math.min(low, h) : h;
      if (h > low + 120) shut = true;
      else if (h <= low + 40) shut = false;
    }
    document.body.classList.toggle('kb', f && !shut && (h < 560 || innerWidth < 760));
  };
for (const e of boxes) {
  e.addEventListener('focus', () => setTimeout(kb, 60));
  e.addEventListener('click', () => {
    if (shut) {
      shut = false;
      low = 0;
      setTimeout(kb, 300);
    }
  });
  e.addEventListener('blur', () => setTimeout(kb, 120));
}
(window.visualViewport || window).addEventListener('resize', kb);
/** Back to the start of the section, without a session. */
export function stop() {
  S.on = '';
  S.les = null;
  S.q = [];
  last = null;
}
/** @returns {boolean} true when the click was for the session */
export function quizClick(d) {
  if (d.a) answer(d.a === '1');
  else if (d.do === 'flip') flip();
  else if (d.do === 'undo') {
    undo();
    say('');
    $('ans').value = '';
    quiz();
  } else if (d.do === 'lnext') {
    play('turn');
    if (S.p < S.les.length - 1) S.p++;
    else toQuiz();
    quiz();
    $('main').scrollTop = 0;
  } else if (d.do === 'prev') {
    play('turn');
    S.p--;
    quiz();
    $('main').scrollTop = 0;
  } else if (d.do === 'ex') exercise();
  else if (d.do === 'free') exercise(true);
  else if (d.do === 'exit') leave();
  else if (d.do === 'more') {
    const f = S.free || !dueL(Object.keys(L.KIND).filter(k => EK[k])).length;
    exercise(f);
  } else if (d.do === 'tab') L.openTable();
  else if (d.go2) {
    leave();
    go(d.go2);
  } else return false;
  return true;
}
/** Preferences of this device, or the session that was open before a new version arrived. */
export function restore(h) {
  if (h?.q) S = { ...S, ...h };
  else {
    S.dir = mem.get('dir') === 'it' ? 'it' : 'jp';
    S.m = mem.get('m') === 'gira' ? 'gira' : 'scrivi';
  }
  const ek = mem.get('ek');
  if (ek !== null) Object.keys(EK).forEach(k => (EK[k] = ek.split(',').includes(k) ? 1 : 0));
}
addEventListener('keydown', e => {
  if ($('quiz').hidden || document.querySelector('dialog[open]') || /INPUT|BUTTON|A/.test(/** @type {any} */ (e.target).tagName) || e.metaKey || e.ctrlKey) return;
  const x = S.q[S.i];
  if (e.repeat) return;
  if (e.key === ' ' || e.key === 'Enter') {
    const b = $('act').querySelector('.pri');
    if (b && !(S.m === 'gira' && S.on === 'esercizi' && S.ph === 'done' && S.i < S.q.length)) {
      e.preventDefault();
      b.click();
    }
  } else if (S.m === 'gira' && S.ph === 'done' && x && /^(1|2|ArrowLeft|ArrowRight)$/.test(e.key)) answer(e.key === '2' || e.key === 'ArrowRight');
});
addEventListener(
  'keydown',
  e => {
    if (e.key === 'Enter' && e.repeat && e.target === $('ans')) e.preventDefault();
  },
  true,
);
