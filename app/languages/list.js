/** The languages of the app. `ready: false` shows the cover without opening it. */
/** @typedef {{id: string, name: string, sign: string, ready: boolean, levels: [string, string][], skin: string}} LanguageInfo */
/** @type {LanguageInfo[]} */
export const LANGUAGES = [
  { id: 'ja', name: 'Giapponese', sign: '語', ready: true, skin: 'languages/ja/skin.css', levels: [['zero', 'Parto da zero'], ['hira', 'So l’hiragana'], ['kana', 'So hiragana e katakana']] },
  { id: 'ru', name: 'Russo', sign: 'Я', ready: false, skin: '', levels: [] },
];
