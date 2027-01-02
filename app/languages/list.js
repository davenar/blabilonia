/** The languages of the app. `ready: false` shows the cover without opening it. `gender`: why the app asks whether the user is a man or a woman. */
/** @typedef {{id: string, name: string, sign: string, flag: string, ready: boolean, gender: string, levels: [string, string][], skin: string}} LanguageInfo */
/** @type {LanguageInfo[]} */
export const LANGUAGES = [
  { id: 'ja', name: 'Giapponese', sign: '語', flag: '<svg viewBox="0 0 30 20" aria-hidden="true"><path fill="#fff" d="M0 0h30v20H0z"/><circle cx="15" cy="10" r="6" fill="#bc002d"/></svg>', ready: true, skin: 'languages/ja/skin.css', gender: 'In giapponese alcune parole e frasi cambiano se parla un uomo o una donna. L’insegnante ne tiene conto.', levels: [['zero', 'Parto da zero'], ['hira', 'So l’hiragana'], ['kana', 'So hiragana e katakana']] },
  { id: 'ru', name: 'Russo', sign: 'Я', flag: '<svg viewBox="0 0 30 20" aria-hidden="true"><path fill="#fff" d="M0 0h30v20H0z"/><path fill="#1c57a7" d="M0 6.7h30v6.6H0z"/><path fill="#d52b1e" d="M0 13.3h30V20H0z"/></svg>', ready: false, skin: '', gender: '', levels: [] },
];
