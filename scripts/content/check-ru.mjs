/** Checks of a Russian card against OpenRussian: stress, endings, gender, aspect. */
import { plain, stress } from './dictionaries.mjs';

export const KINDS = { word: { must: ['ru', 'it', 'tipo', 'n', 'tema', 'ex'], may: ['genere', 'aspetto', 'coppia', 'forme', 'note', 'alt', 'ro'] } };
const TYPE = { nome: 'nouns', verbo: 'verbs', aggettivo: 'adjectives', altro: 'others' };
/** Name of a form on the card -> column of the dictionary. */
export const FORMS = {
  nome: { gen: 'sg_gen', dat: 'sg_dat', acc: 'sg_acc', str: 'sg_inst', pre: 'sg_prep', pl: 'pl_nom', 'pl gen': 'pl_gen' },
  verbo: { io: 'presfut_sg1', tu: 'presfut_sg2', lui: 'presfut_sg3', noi: 'presfut_pl1', voi: 'presfut_pl2', loro: 'presfut_pl3', 'passato m': 'past_m', 'passato f': 'past_f', 'passato pl': 'past_pl' },
  aggettivo: { f: 'decl_f_nom', n: 'decl_n_nom', pl: 'decl_pl_nom' },
  altro: {},
};
const ACUTE = '\u0301', vowels = s => (s.match(/[аеёиоуыэюя]/gi) || []).length;
const tokens = s => s.normalize('NFC').split(/[^а-яёА-ЯЁa-zA-Z\u0301-]+/).filter(Boolean);

/** @param {any} c @param {any} dict @returns {string[]} */
export function check(c, dict) {
  const out = [], written = (w, where) => {
    if (/[a-z]/i.test(w)) out.push(`${where}: lettere latine in ${w}`);
    if (vowels(w) > 1 && !/ё/i.test(w) && !w.includes(ACUTE)) out.push(`${where}: manca l’accento in ${w}`);
  };
  const low = s => stress(s.toLowerCase());
  written(c.ru, 'ru');
  const rows = (dict.lemma[plain(c.ru)] || dict.lemma[low(c.ru).replaceAll(ACUTE, '')] || []).filter(r => r.tipo === TYPE[c.tipo]);
  if (!TYPE[c.tipo]) out.push(`tipo: ${c.tipo} non esiste`);
  else if (!rows.length) out.push(`ru: ${c.ru} non è tra i ${TYPE[c.tipo]} di OpenRussian`);
  else {
    const same = rows.filter(r => !r.accented || r.accented.includes(low(c.ru)));
    if (!same.length) out.push(`ru: l’accento è ${rows.flatMap(r => r.accented || []).join(' o ')}, non ${c.ru}`);
    for (const r of [same[0] || rows[0]]) {
      if (c.tipo === 'nome' && r.gender && c.genere !== r.gender) out.push(`genere: è ${r.gender}, non ${c.genere}`);
      if (c.tipo === 'verbo') {
        const a = { imperfective: 'imperfettivo', perfective: 'perfettivo' }[r.aspect];
        if (a && c.aspetto !== a) out.push(`aspetto: è ${a}, non ${c.aspetto}`);
        if (c.coppia && !(dict.forms[plain(c.coppia)] || []).includes(low(c.coppia))) out.push(`coppia: ${c.coppia} non è in OpenRussian con questo accento`);
        else if (c.coppia && r.partner && !r.partner.split(/[;,]/).some(p => plain(p.trim()) === plain(c.coppia))) out.push(`coppia: OpenRussian dà ${r.partner}, non ${c.coppia}`);
      }
      for (const [k, v] of Object.entries(c.forme || {})) {
        written(v, 'forme ' + k);
        const col = FORMS[c.tipo][k];
        if (!col) out.push(`forme: ${k} non esiste`);
        else if (!r[col]) out.push(`forme ${k}: OpenRussian non la riporta`);
        else if (!r[col].includes(low(v))) out.push(`forme ${k}: è ${r[col].join(' o ')}, non ${v}`);
      }
    }
  }
  if (c.ex?.ru) {
    const t = tokens(c.ex.ru);
    for (const w of t) {
      written(w, 'ex');
      const f = dict.forms[plain(w)];
      if (!f) out.push(`ex: ${w} non è in OpenRussian`);
      else if (!f.includes(low(w))) out.push(`ex: l’accento è ${f.join(' o ')}, non ${w}`);
    }
    const mine = new Set([c.ru, c.coppia, ...Object.values(c.forme || {})].filter(Boolean).map(plain));
    for (const r of rows) for (const v of Object.values(r)) if (Array.isArray(v)) v.forEach(x => mine.add(plain(x)));
    if (!t.some(w => mine.has(plain(w)))) out.push(`ex: non contiene ${c.ru}`);
  }
  return out;
}

export function missing(cards, dict, n) {
  const have = new Set(cards.flatMap(c => [c.ru, c.coppia].filter(Boolean).map(plain)));
  return Object.fromEntries(Object.entries(TYPE).map(([name, f]) => [name, Object.entries(dict.lemma).flatMap(([w, l]) => l.filter(r => r.tipo === f && !have.has(w)).map(r => [w, r])).sort((a, b) => a[1].rank - b[1].rank).slice(0, n).map(([w, r]) => `${r.accented?.[0] || w} ${(r.translations_en || '').split(/[;,]/)[0]}`)]));
}
