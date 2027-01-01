/** Fonti: where the contents come from, and their licences. */
import { $ } from '../util.js';
const link = (u, t) => `<a class="link" href="${u}" target="_blank" rel="noopener">${t} ↗</a>`;
export function sources() {
  $('fonti').innerHTML = `<h1>Fonti</h1>
  <div class="sheet pan"><h2>Giapponese</h2><p>Parole e kanji sono controllati con ${link('https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project', 'JMdict')} e ${link('https://www.edrdg.org/wiki/index.php/KANJIDIC_Project', 'KANJIDIC')}, dell’Electronic Dictionary Research and Development Group, usati secondo la ${link('https://www.edrdg.org/edrdg/licence.html', 'loro licenza')}.</p><p>I livelli sono una stima: dal 2010 non ci sono liste ufficiali.</p></div>
  <div class="sheet pan"><h2>Licenze</h2><p>Contenuti: ${link('https://creativecommons.org/licenses/by-sa/4.0/deed.it', 'CC BY-SA 4.0')}</p><p>Codice: ${link('https://github.com/davenar/blabilonia', 'MIT, su GitHub')}</p></div>`;
}
