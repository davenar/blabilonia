/** The languages of the app. `ready: false` shows the cover without opening it. `gender`: why the app asks whether the user is a man or a woman. */
/** @typedef {{id: string, name: string, sign: string, ready: boolean, gender: string, levels: [string, string][], skin: string}} LanguageInfo */
/** @type {LanguageInfo[]} */
export const LANGUAGES = [
  { id: 'ja', name: 'Giapponese', sign: '語', ready: true, skin: 'languages/ja/skin.css', gender: 'In giapponese alcune parole e frasi cambiano se parla un uomo o una donna. L’insegnante ne tiene conto.', levels: [['zero', 'Parto da zero'], ['hira', 'So l’hiragana'], ['kana', 'So hiragana e katakana']] },
  { id: 'ru', name: 'Russo', sign: 'Я', ready: false, skin: '', gender: '', levels: [] },
];
