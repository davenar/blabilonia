/** Checks of a Japanese card against JMdict and KANJIDIC. */
globalThis.document ??= /** @type {any} */ ({ documentElement: {} });
const { canon, toKana } = await import('../../app/languages/ja/kana.js');

export const KINDS = {
  kanji: { must: ['jp', 'it', 'ro', 'n', 'tema', 'words', 'ex', 'hint'], may: ['kun', 'kunro', 'on', 'onro', 'sim', 'note', 'alt'] },
  word: { must: ['jp', 'kana', 'it', 'ro', 'n', 'tema', 'ex'], may: ['note', 'alt', 'needs', 'unit'] },
  katakana: { must: ['jp', 'it', 'ro', 'n', 'tema'], may: ['kana', 'note', 'alt', 'ex'] },
  hiragana: { must: ['jp', 'kana', 'it', 'ro', 'n', 'tema'], may: ['note'] },
};
const KANJI = /[一-龯々]/, kana = s => canon(toKana(String(s)) ?? '?' + s), same = (ro, k) => kana(ro) === canon(k);
const split = s => String(s || '').split(/[、,・/]/).map(x => x.trim()).filter(Boolean);
const PART = { は: 'wa', へ: 'e', を: 'o' };

/** 日よう日 for 日曜日: some kanji written in kana, as in schoolbooks. */
const mixed = (jp, k, dict) => (dict.spelled[k] || []).some(w => [...jp].filter(x => KANJI.test(x)).every(x => w.includes(x)) && KANJI.test(jp));
/** @param {any} c @param {any} dict @returns {string[]} */
export function check(c, dict) {
  const out = [], pair = (jp, k, where) => {
    const r = dict.words[jp];
    if (!r && !mixed(jp, k, dict)) out.push(`${where}: ${jp} non è in JMdict`);
    else if (!r) return;
    else if (!r.some(x => canon(x) === canon(k))) out.push(`${where}: ${jp} si legge ${r.join(' o ')}, non ${k}`);
  };
  if (c.kind === 'kanji') {
    const d = dict.kanji[c.jp];
    if (!d) return [`jp: ${c.jp} non è in KANJIDIC`];
    const norm = x => canon(x.replace(/[-().]/g, '')), known = { on: d.on.map(norm), kun: d.kun.flatMap(x => [norm(x), canon(x.replace(/-/g, '').split('.')[0])]) };
    for (const t of ['kun', 'on']) {
      const l = split(c[t]), ro = split(c[t + 'ro']);
      if (l.length !== ro.length) out.push(`${t}ro: non corrisponde a ${t}`);
      l.forEach((x, i) => {
        if (!known[t].includes(norm(x))) out.push(`${t}: ${x} non è tra le letture ${t} (${d[t].join(', ')})`);
        if (ro[i] && !same(ro[i].replace(/[()]/g, ''), x.replace(/[()]/g, ''))) out.push(`${t}ro: ${ro[i]} non è ${x}`);
      });
    }
    for (const w of c.words || []) { pair(w.jp, w.kana || w.jp, 'words'); if (!w.jp.includes(c.jp)) out.push(`words: ${w.jp} non contiene ${c.jp}`); if (!same(w.ro, w.kana || w.jp)) out.push(`words: ${w.ro} non è ${w.kana || w.jp}`); }
    for (const s of c.sim || []) {
      const k = dict.kanji[s.jp], r = k && [...k.on, ...k.kun].map(norm);
      if (!KANJI.test(s.jp)) continue;
      if (!k) out.push(`sim: ${s.jp} non è in KANJIDIC`);
      else for (const x of split(s.ro)) if (!r.includes(kana(x.replace(/[()]/g, '')))) out.push(`sim: ${s.jp} non si legge ${x}`);
    }
  } else if (c.kind !== 'hiragana') {
    pair(c.jp, c.kana || c.jp, 'kana');
    if (!same(c.ro, c.kana || c.jp)) out.push(`ro: ${c.ro} non è ${c.kana || c.jp}`);
  }
  if (c.ex) {
    const a = c.ex.jp.replace(/[。、？！?!「」]/g, '').split(/\s+/).filter(Boolean), b = c.ex.ro.replace(/[.,?!]/g, '').split(/\s+/).filter(Boolean);
    // 女の人 is one word in Japanese and three in romaji.
    for (let i = 0; i < a.length; i++) { const m = dict.words[a[i]]; for (let n = 2; n < 5 && m && b.length > a.length; n++) if (m.some(x => same(b.slice(i, i + n).join(''), x))) b.splice(i, n, b.slice(i, i + n).join('')); }
    if (a.length !== b.length) out.push(`ex: ${a.length} parole in giapponese, ${b.length} in romaji`);
    else a.forEach((w, i) => {
      const r = kana(b[i]);
      if (!KANJI.test(w)) { if (PART[w] ? b[i] !== PART[w] : r !== canon(w)) out.push(`ex: ${b[i]} non è ${w}`); return; }
      const tail = canon(/[^一-龯々]*$/.exec(w)[0]), read = dict.words[w];
      if (tail && !r.endsWith(tail)) out.push(`ex: ${b[i]} non è ${w}`);
      else if (read && !read.some(x => canon(x) === r)) out.push(`ex: ${w} si legge ${read.join(' o ')}, non ${b[i]}`);
    });
    const stem = (c.kana && c.kind === 'word' ? [c.jp, c.kana] : [c.jp]).map(x => (/[うくぐすつぬぶむるい]$/.test(x) && x.length > 1 ? x.slice(0, -1) : x));
    if (!stem.some(x => c.ex.jp.includes(x))) out.push(`ex: non contiene ${c.jp}`);
  }
  return out;
}

/** What is still missing, most frequent first. */
export function missing(cards, dict, n) {
  const have = new Set(cards.flatMap(c => [c.jp, c.kana].filter(Boolean)));
  return {
    kanji: Object.entries(dict.kanji).filter(([k, d]) => d.jlpt === 4 && !have.has(k)).sort((a, b) => a[1].freq - b[1].freq).slice(0, n).map(([k, d]) => `${k} ${d.it.slice(0, 3).join(', ')}`),
    parole: Object.entries(dict.info).filter(([k, d]) => { const [w, r] = k.split('|'); return d.common && [...w].every(x => !KANJI.test(x) || dict.kanji[x]?.jlpt === 4) && !have.has(w) && !have.has(r) && !(d.kana && w !== r) && /^[一-龯々ぁ-ん]+$/.test(w) && (KANJI.test(w) || d.kana || !/n/.test(d.pos)); }).sort((a, b) => a[1].nf - b[1].nf).slice(0, n).map(([k, d]) => `${k} ${d.gloss.split('; ').slice(0, 3).join(', ')}`),
  };
}
