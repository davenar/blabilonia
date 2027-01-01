/**
 * Public dictionaries used to check the contents, kept in work/dizionari (never in the repository).
 * JMdict and KANJIDIC: EDRDG, CC BY-SA 4.0. OpenRussian: CC BY-SA 4.0.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { ROOT } from '../published.mjs';

const DIR = join(ROOT, 'work', 'dizionari');
const OR = 'https://raw.githubusercontent.com/Badestrand/russian-dictionary/master/';
const SOURCES = {
  ja: { 'kanjidic2.xml.gz': 'https://www.edrdg.org/kanjidic/kanjidic2.xml.gz', 'JMdict_e.gz': 'http://ftp.edrdg.org/pub/Nihongo/JMdict_e.gz' },
  ru: Object.fromEntries(['nouns.csv', 'verbs.csv', 'adjectives.csv', 'others.csv'].map(f => [f, OR + f])),
};
async function fetchMissing(lang) {
  mkdirSync(DIR, { recursive: true });
  await Promise.all(Object.entries(SOURCES[lang]).filter(([f]) => !existsSync(join(DIR, f))).map(async ([f, u]) => {
    const r = await fetch(u);
    if (!r.ok) throw new Error(`${u}: ${r.status}`);
    writeFileSync(join(DIR, f), Buffer.from(await r.arrayBuffer()));
  }));
}
const all = (s, re) => [...s.matchAll(re)].map(m => m[1]);

/** kanji: readings and old JLPT level; words: readings of each spelling; gloss and frequency of each pair. */
function japanese() {
  const kanji = {}, words = {}, info = {}, spelled = {};
  for (const c of all(gunzipSync(readFileSync(join(DIR, 'kanjidic2.xml.gz'))).toString('utf8'), /<character>([\s\S]*?)<\/character>/g)) {
    const [k] = all(c, /<literal>(.)<\/literal>/gu);
    if (k) kanji[k] = { on: all(c, /r_type="ja_on">([^<]+)/g), kun: all(c, /r_type="ja_kun">([^<]+)/g), it: all(c, /<meaning>([^<]+)/g), jlpt: +all(c, /<jlpt>(\d)/g)[0] || 0, freq: +all(c, /<freq>(\d+)/g)[0] || 9999 };
  }
  for (const e of all(gunzipSync(readFileSync(join(DIR, 'JMdict_e.gz'))).toString('utf8'), /<entry>([\s\S]*?)<\/entry>/g)) {
    const kebs = all(e, /<keb>([^<]+)/g), nf = Math.min(99, ...all(e, /_pri>nf(\d\d)/g).map(Number)), common = /_pri>(ichi1|news1|spec1)/.test(e), kana = /&uk;/.test(e), gloss = all(e, /<gloss>([^<]+)/g).slice(0, 6).join('; '), pos = all(e, /<pos>&([^;]+);/g).join();
    for (const r of all(e, /<r_ele>([\s\S]*?)<\/r_ele>/g)) {
      const reb = all(r, /<reb>([^<]+)/g)[0], only = all(r, /<re_restr>([^<]+)/g), noKanji = r.includes('<re_nokanji');
      for (const w of [reb, ...(noKanji ? [] : only.length ? only : kebs)]) {
        (words[w] ??= []).includes(reb) || words[w].push(reb);
        if (w !== reb) (spelled[reb] ??= []).push(w);
        const k = w + '|' + reb;
        if (!info[k] || (common && !info[k].common)) info[k] = { gloss, nf, common, kana, pos };
      }
    }
  }
  return { kanji, words, info, spelled };
}

const ACUTE = '\u0301', VOWEL = /[аеёиоуыэюя]/gi;
/** One way to write stress: an acute mark, none when there is a single vowel or ё. */
export const stress = s => { const t = s.normalize('NFD').replace(/е\u0308/g, 'ё').replace(/Е\u0308/g, 'Ё').replace(/и\u0306/g, 'й').replace(/И\u0306/g, 'Й').replace(/['’]/g, ACUTE); return (t.match(VOWEL) || []).length < 2 || /ё/i.test(t) ? t.replaceAll(ACUTE, '') : t; };
export const plain = s => stress(s).replaceAll(ACUTE, '').toLowerCase();

/** lemma: rows by dictionary form; forms: every stressed form of each plain form. */
function russian() {
  const lemma = {}, forms = {};
  for (const f of ['nouns', 'verbs', 'adjectives', 'others']) {
    const [head, ...rows] = readFileSync(join(DIR, f + '.csv'), 'utf8').split(/\r?\n/).filter(Boolean).map(l => l.split('\t'));
    rows.forEach((r, rank) => {
      const o = { tipo: f, rank }, put = v => { const s = stress(v.toLowerCase()), p = plain(v); (forms[p] ??= []).includes(s) || forms[p].push(s); return s; };
      head.forEach((h, i) => {
        const v = (r[i] || '').trim();
        if (!v) return;
        if (/^(bare|translations|gender|partner|animate|indeclinable|sg_only|pl_only|aspect)/.test(h)) o[h] = v;
        else o[h] = v.split(/[,;]|\/\//).map(x => x.trim()).filter(x => /[а-яё]/i.test(x)).map(put);
      });
      (lemma[r[0]] ??= []).push(o);
    });
  }
  return { lemma, forms };
}

/** @param {'ja'|'ru'} lang @returns {Promise<any>} */
export async function dictionary(lang) {
  const cache = join(DIR, `indice-${lang}.json`);
  if (existsSync(cache)) return JSON.parse(readFileSync(cache, 'utf8'));
  await fetchMissing(lang);
  const d = lang === 'ja' ? japanese() : russian();
  writeFileSync(cache, JSON.stringify(d));
  return d;
}
