/* ---- immagine della Home che si tocca ----
   Il disegno dice solo che cosa si muove, con questi attributi sui <g>:
   data-tira="x,y" si trascina fino a lì e torna indietro · data-contatto="n" quanto va oltre la posizione di riposo · data-urta="id" il pezzo che colpisce
   data-tocca si muove al tocco · data-mossa dondola, salta, trema, gira, scoppia, brilla · data-perno="x,y" · data-suono campana, campanella, tamburo, legno, goccia, botto · data-nome per chi non vede
   dentro un gruppo che si tira, <line data-segue> tiene fermo il primo capo e muove il secondo (corde, fili). */
import { L } from '../language.js';
import { effects, share } from '../sounds.js';
import { $, calm } from '../util.js';
import { hm } from './home.js';
let ac = null;
const SUONI = {
  campana: [
    [148, 0.7, 5.5],
    [150.5, 0.5, 5.5],
    [296, 0.5, 3.6],
    [352, 0.32, 2.8],
    [445, 0.28, 2.2],
    [742, 0.16, 1.2],
    [1190, 0.08, 0.5],
  ],
  campanella: [
    [1318, 0.5, 1.8],
    [2637, 0.22, 0.9],
    [3951, 0.08, 0.4],
  ],
  legno: [
    [620, 0.6, 0.09],
    [1240, 0.3, 0.05],
  ],
  tamburo: [
    [92, 0.9, 0.5, 48],
    [184, 0.3, 0.16, 90],
  ],
  goccia: [[760, 0.5, 0.13, 1500]],
  botto: [[110, 0.7, 0.4, 40]],
};
function suona(n, k = 1) {
  const v = SUONI[n];
  if (!v || !effects()) return;
  try {
    ac = ac || new (window.AudioContext || /** @type {any} */ (window).webkitAudioContext)();
    ac.resume?.();
    const t = ac.currentTime + 0.005,
      out = ac.createGain();
    out.gain.value = 0.3 * Math.max(0.15, k) * share('effetti');
    out.connect(ac.destination);
    for (const [f, g, d, f2] of v) {
      const o = ac.createOscillator(),
        a = ac.createGain();
      o.frequency.setValueAtTime(f, t);
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
      a.gain.setValueAtTime(0, t);
      a.gain.linearRampToValueAtTime(g, t + 0.006);
      a.gain.exponentialRampToValueAtTime(0.0008, t + d);
      o.connect(a);
      a.connect(out);
      o.start(t);
      o.stop(t + d + 0.05);
    }
    if (n === 'botto') {
      const d = 0.5,
        b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate),
        q = b.getChannelData(0);
      for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * (1 - i / q.length) ** 3;
      const z = ac.createBufferSource(),
        l = ac.createBiquadFilter();
      l.type = 'lowpass';
      l.frequency.value = 1400;
      z.buffer = b;
      z.connect(l);
      l.connect(out);
      z.start(t);
    }
  } catch {}
}
const onda = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));
const MOSSE = {
  dondola: k => [onda(60, t => ({ transform: `rotate(${(17 * k * Math.exp(-3.4 * t) * Math.sin(31.4 * t)).toFixed(2)}deg)` })), 4200],
  salta: k => [onda(30, t => ({ transform: `translateY(${(-20 * k * Math.abs(Math.sin(9.42 * t)) * (1 - t) ** 1.5).toFixed(2)}px)` })), 1100],
  trema: k => [onda(30, t => ({ transform: `translateX(${(4 * k * (1 - t) * Math.sin(44 * t)).toFixed(2)}px)` })), 700],
  gira: () => [[{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], 900],
  scoppia: () => [
    [
      { transform: 'scale(0)', opacity: 1 },
      { transform: 'scale(1.25)', opacity: 1, offset: 0.45 },
      { transform: 'scale(1.4)', opacity: 0, offset: 0.8 },
      { transform: 'scale(1)', opacity: 0, offset: 0.81 },
      { transform: 'scale(1)', opacity: 1 },
    ],
    1600,
  ],
  brilla: () => [[{ opacity: 1 }, { opacity: 0.35 }, { opacity: 1 }, { opacity: 0.5 }, { opacity: 1 }], 900],
};
function mossa(e, k = 1) {
  suona(e.dataset.suono, k);
  if (calm() || !e.animate) return;
  const m = MOSSE[e.dataset.mossa],
    [x, y] = (e.dataset.perno || '180,80').split(',');
  if (!m) return;
  const [f, d] = m(k);
  e.style.transformOrigin = `${+x}px ${+y}px`;
  e.getAnimations().forEach(a => a.cancel());
  e.animate(f, { duration: d, easing: f.length > 9 ? 'linear' : 'ease-out' });
  if (/^campan/.test(e.dataset.suono || '')) {
    const b = e.getBBox(),
      v = e.ownerSVGElement;
    for (const w of [0, 260]) {
      const c = /** @type {any} */ (document.createElementNS(v.namespaceURI, 'circle'));
      c.setAttribute('cx', b.x + b.width / 2);
      c.setAttribute('cy', b.y + b.height * 0.7);
      c.setAttribute('r', b.width * 0.6);
      c.setAttribute('fill', 'none');
      c.setAttribute('stroke', '#fff');
      c.style.cssText = `transform-origin:${b.x + b.width / 2}px ${b.y + b.height * 0.7}px;opacity:0;pointer-events:none`;
      v.append(c);
      c.animate(
        [
          { transform: 'scale(1)', opacity: 0.55 * k },
          { transform: 'scale(5)', opacity: 0 },
        ],
        { duration: 1900, delay: w, easing: 'ease-out' },
      ).onfinish = () => c.remove();
    }
  }
}
/** @returns {any} the drawing without anything that could run or load */
const clean = t => {
  const d = new DOMParser().parseFromString(/xmlns=/.test(t) ? t : t.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'), 'image/svg+xml'),
    v = d.documentElement;
  if (v.nodeName !== 'svg' || d.querySelector('parsererror')) return null;
  v.querySelectorAll('script,foreignObject,iframe,image,a').forEach(e => e.remove());
  for (const e of [v, ...v.querySelectorAll('*')])
    for (const a of [...e.attributes]) if (/^on/i.test(a.name) || (/href$/i.test(a.name) && !a.value.startsWith('#'))) e.removeAttribute(a.name);
  return document.importNode(v, true);
};
/** @type {any} */
let cenno = 0,
  visto = false;
export function vivo() {
  const h = $('home').querySelector('.live');
  if (!h) return;
  const H = hm(),
    own = typeof H.svg === 'string' && /^<svg[\s>]/.test(H.svg) && H.svg.length < 6e4,
    v = (own && clean(H.svg)) || clean(L.scene());
  if (!v) return;
  v.removeAttribute('class');
  v.removeAttribute('aria-hidden');
  v.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  h.setAttribute('role', 'group');
  h.setAttribute('aria-label', own ? H.alt || '' : 'Il monte Fuji');
  const sh = h.attachShadow({ mode: 'open' }),
    st = document.createElement('style');
  st.textContent =
    'svg{display:block;width:100%;height:100%;-webkit-user-select:none;user-select:none}.pt{animation:fall var(--d) linear infinite;animation-delay:var(--w);pointer-events:none}@keyframes fall{from{transform:translate(0,-20px) rotate(0)}to{transform:translate(-46px,175px) rotate(260deg)}}[data-tira]{cursor:grab;touch-action:none}[data-tira].on{cursor:grabbing}[data-tocca]{cursor:pointer}:focus{outline:none}:focus-visible{outline:2px solid #f0c052}@media(prefers-reduced-motion:reduce){*{animation:none!important}}';
  sh.append(st, v);
  const hits = [];
  for (const e of v.querySelectorAll('[data-tira],[data-tocca]')) {
    const b = e.getBBox(),
      z = document.createElementNS(v.namespaceURI, 'rect'),
      pull = e.dataset.tira !== undefined;
    for (const [k, q] of [
      ['x', b.x - 7],
      ['y', b.y - 7],
      ['width', b.width + 14],
      ['height', b.height + 14],
      ['fill', 'transparent'],
    ])
      z.setAttribute(k, q);
    e.setAttribute('tabindex', '0');
    e.setAttribute('role', 'button');
    if (e.dataset.nome) e.setAttribute('aria-label', e.dataset.nome);
    if (!pull) {
      e.append(z);
      const go = () => mossa(e);
      e.addEventListener('click', go);
      e.addEventListener('keydown', k => {
        if (k.key === 'Enter' || k.key === ' ') {
          k.preventDefault();
          go();
        }
      });
      continue;
    }
    const [mx, my] = e.dataset.tira.split(',').map(Number),
      max = Math.hypot(mx, my) || 1,
      ux = mx / max,
      uy = my / max,
      low = -(+e.dataset.contatto || 0),
      tg = e.dataset.urta ? v.getElementById(e.dataset.urta) : null,
      W = tg ? 7.2 : 5,
      C = tg ? 2.4 : 8;
    const seg = [...e.querySelectorAll('[data-segue]')].map(/** @returns {[Element, number, number]} */ l => [l, +l.getAttribute('x2'), +l.getAttribute('y2')]),
      body = [...e.children].filter(c => c.dataset.segue === undefined);
    e.append(z);
    body.push(z);
    const base = body.map(c => c.getAttribute('transform') || '');
    let x = 0,
      vel = 0,
      run = 0,
      held = false,
      armed = true,
      quiet = false,
      x0 = 0,
      g0 = 0,
      mv = 0,
      lt = 0,
      lx = 0;
    const draw = () => {
      const a = x * ux,
        c = x * uy;
      body.forEach((q, i) => q.setAttribute('transform', `translate(${a.toFixed(2)} ${c.toFixed(2)}) ${base[i]}`));
      for (const [l, X, Y] of seg) {
        l.setAttribute('x2', String(X + a));
        l.setAttribute('y2', String(Y + c));
      }
    };
    const hit = k => {
      if (!armed) return;
      armed = false;
      if (!quiet && k > 0.12) {
        if (tg) mossa(tg, Math.min(1, k));
        else if (e.dataset.suono) suona(e.dataset.suono, k);
      }
    };
    const spring = () => {
      if (run) return;
      let t = performance.now();
      const f = n => {
        if (!e.isConnected || held) {
          run = 0;
          return;
        }
        let d = Math.min(0.05, (n - t) / 1e3);
        t = n;
        for (; d > 0; d -= 0.004) {
          const q = Math.min(0.004, d);
          vel += (-W * W * x - C * vel) * q;
          x += vel * q;
          if (x < low) {
            x = low;
            if (vel < 0) {
              hit(-vel / (max * W * 0.85));
              vel *= -0.3;
            }
          } else if (x > max) {
            x = max;
            vel = Math.min(0, vel);
          } else if (x > low + 3) armed = true;
        }
        draw();
        if (Math.abs(x) < 0.15 && Math.abs(vel) < 1) {
          x = vel = 0;
          draw();
          run = 0;
          quiet = false;
          return;
        }
        run = requestAnimationFrame(f);
      };
      run = requestAnimationFrame(f);
    };
    const kick = (k, q) => {
      quiet = !!q;
      if (calm()) {
        if (!q && tg) mossa(tg);
        return;
      }
      armed = true;
      vel = max * W * k * (tg ? 1.25 : 1.7);
      spring();
    };
    hits.push(kick);
    const at = ev => {
      const m = v.getScreenCTM(),
        o = m ? new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse()) : { x: 0, y: 0 };
      return o.x * ux + o.y * uy;
    };
    e.addEventListener('touchstart', ev => ev.preventDefault(), { passive: false });
    e.addEventListener('pointerdown', ev => {
      if (ev.button) return;
      ev.preventDefault();
      visto = true;
      held = true;
      quiet = false;
      mv = 0;
      x0 = x;
      g0 = at(ev);
      lt = ev.timeStamp;
      lx = x;
      vel = 0;
      e.classList.add('on');
      try {
        e.setPointerCapture(ev.pointerId);
      } catch {}
    });
    e.addEventListener('pointermove', ev => {
      if (!held) return;
      const n = x0 + at(ev) - g0,
        dt = (ev.timeStamp - lt) / 1e3;
      mv = Math.max(mv, Math.abs(n - x0));
      x = Math.max(low, Math.min(max, n));
      if (dt > 0) {
        vel = (x - lx) / dt;
        lt = ev.timeStamp;
      }
      if (x <= low && low < 0) hit(Math.min(1, Math.abs(lx - n) / Math.max(dt, 0.008) / (max * W)));
      if (x > low + 3) armed = true;
      lx = x;
      draw();
    });
    const up = () => {
      if (!held) return;
      held = false;
      e.classList.remove('on');
      if (mv < 2) kick(1);
      else {
        vel = 0;
        spring();
      }
    };
    e.addEventListener('pointerup', up);
    e.addEventListener('pointercancel', up);
    e.addEventListener('keydown', k => {
      if (k.key === 'Enter' || k.key === ' ') {
        k.preventDefault();
        kick(1);
      }
    });
  }
  clearTimeout(cenno);
  if (!visto && hits.length && !calm())
    cenno = setTimeout(() => {
      if (!visto && h.isConnected) {
        visto = true;
        hits[0](0.22, 1);
      }
    }, 1600);
}
