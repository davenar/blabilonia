/** Kana: tables, romaji to kana, and the normal forms used to compare readings. */
const KM = {};
{
  const v = 'aiueo';
  const add = (c, s) => [...s].forEach((k, i) => k !== '_' && (KM[c + v[i]] = k));
  for (const [c, s] of Object.entries({
    '': 'あいうえお',
    k: 'かきくけこ',
    s: 'さしすせそ',
    t: 'たちつてと',
    n: 'なにぬねの',
    h: 'はひふへほ',
    m: 'まみむめも',
    y: 'や_ゆ_よ',
    r: 'らりるれろ',
    w: 'わ___を',
    g: 'がぎぐげご',
    z: 'ざじずぜぞ',
    d: 'だぢづでど',
    b: 'ばびぶべぼ',
    p: 'ぱぴぷぺぽ',
    l: 'らりるれろ',
  }))
    add(c, s);
  Object.assign(KM, {
    shi: 'し',
    chi: 'ち',
    tsu: 'つ',
    fu: 'ふ',
    ji: 'じ',
    fa: 'ふぁ',
    fi: 'ふぃ',
    fe: 'ふぇ',
    fo: 'ふぉ',
    va: 'ゔぁ',
    vi: 'ゔぃ',
    vu: 'ゔ',
    ve: 'ゔぇ',
    vo: 'ゔぉ',
    wi: 'うぃ',
    we: 'うぇ',
  });
  for (const [c, k] of Object.entries({
    ky: 'き',
    sy: 'し',
    sh: 'し',
    ty: 'ち',
    ch: 'ち',
    ny: 'に',
    hy: 'ひ',
    my: 'み',
    ry: 'り',
    gy: 'ぎ',
    zy: 'じ',
    jy: 'じ',
    j: 'じ',
    by: 'び',
    py: 'ぴ',
  })) {
    KM[c + 'a'] = k + 'ゃ';
    KM[c + 'u'] = k + 'ゅ';
    KM[c + 'o'] = k + 'ょ';
    if (!KM[c + 'e']) KM[c + 'e'] = k + 'ぇ';
  }
}
export function toKana(t) {
  t = t
    .toLowerCase()
    .normalize('NFC')
    .replace(/[āâ]/g, 'aa')
    .replace(/[īî]/g, 'ii')
    .replace(/[ūû]/g, 'uu')
    .replace(/[ēê]/g, 'ee')
    .replace(/[ōô]/g, 'ou')
    .replace(/[\s.!?,。、・]/g, '');
  let o = '';
  for (let i = 0; i < t.length;) {
    const c = t[i];
    if (!/[a-z'’-]/.test(c)) {
      o += c;
      i++;
      continue;
    }
    if (c === '-') {
      o += 'ー';
      i++;
      continue;
    }
    if (c === "'" || c === '’') {
      i++;
      continue;
    }
    const k = [3, 2, 1].map(n => t.slice(i, i + n)).find(x => KM[x]);
    if (k) {
      o += KM[k];
      i += k.length;
      continue;
    }
    if (c === 'n' || (c === 'm' && /[bpm]/.test(t[i + 1] || ''))) {
      o += 'ん';
      i++;
      continue;
    }
    if (c === t[i + 1] || t.slice(i, i + 3) === 'tch') {
      o += 'っ';
      i++;
      continue;
    }
    return null;
  }
  return o;
}
const ROW = {
    a: 'あかさたなはまやらわがざだばぱぁゃ',
    i: 'いきしちにひみりぎじぢびぴぃ',
    u: 'うくすつぬふむゆるぐずづぶぷぅゅゔ',
    e: 'えけせてねへめれげぜでべぺぇ',
    o: 'おこそとのほもよろをごぞどぼぽぉょ',
  },
  VO = { a: 'あ', i: 'い', u: 'う', e: 'え', o: 'お' },
  vow = c => Object.keys(ROW).find(k => c && ROW[k].includes(c));
export const canon = k => {
  let o = '';
  for (let c of String(k || '')) {
    if (c >= 'ァ' && c <= 'ヶ') c = String.fromCharCode(c.charCodeAt(0) - 96);
    if (/[\s()（）。、・.]/.test(c)) continue;
    const p = vow(o.at(-1));
    if (c === 'ー') c = VO[p] || '';
    else if (c === 'う' && p === 'o') c = 'お';
    else if (c === 'い' && p === 'e') c = 'え';
    else c = { を: 'お', ぢ: 'じ', づ: 'ず' }[c] || c;
    o += c;
  }
  return o;
};
export const short = k => {
  let o = '';
  for (const c of k) {
    if (c === 'っ') continue;
    if (o && VO[vow(o.at(-1))] === c) continue;
    o += c;
  }
  return o;
};
/** The basic katakana, then those with marks and the small ones. */
export const KB = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン',
  KD = 'ガギグゲゴザジズゼゾダデドバビブベボパピプペポャュョッー';
export const hira = t => [...t].map(c => (c >= 'ァ' && c <= 'ヶ' ? String.fromCharCode(c.charCodeAt(0) - 96) : c)).join('');
export const GX = { し: 'shi', ち: 'chi', つ: 'tsu', ふ: 'fu', じ: 'ji', ぢ: 'ji', づ: 'zu', ん: 'n' },
  kata = t => [...t].map(c => (c >= 'ぁ' && c <= 'ゖ' ? String.fromCharCode(c.charCodeAt(0) + 96) : c)).join('');
export const G1 = [
    ['', 'あいうえお'],
    ['k', 'かきくけこ'],
    ['s', 'さしすせそ'],
    ['t', 'たちつてと'],
    ['n', 'なにぬねの'],
    ['h', 'はひふへほ'],
    ['m', 'まみむめも'],
    ['y', 'や_ゆ_よ'],
    ['r', 'らりるれろ'],
    ['w', 'わ___を'],
    ['', 'ん____'],
  ],
  G2 = [
    ['g', 'がぎぐげご'],
    ['z', 'ざじずぜぞ'],
    ['d', 'だぢづでど'],
    ['b', 'ばびぶべぼ'],
    ['p', 'ぱぴぷぺぽ'],
  ],
  G3 = [
    ['ky', 'き'],
    ['sh', 'し'],
    ['ch', 'ち'],
    ['ny', 'に'],
    ['hy', 'ひ'],
    ['my', 'み'],
    ['ry', 'り'],
    ['gy', 'ぎ'],
    ['j', 'じ'],
    ['by', 'び'],
    ['py', 'ぴ'],
  ],
  G4 = 'ファ fa,フィ fi,フェ fe,フォ fo,ティ ti,ディ di,ウィ wi,ウェ we,ウォ wo,シェ she,ジェ je,チェ che,ヴ vu'.split(',').map(t => t.split(' '));
