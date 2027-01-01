/** Settings: language, name, level, version and updates. */
import { LANGUAGES } from '../../languages/list.js';
import { download, publishSelf } from '../claude.js';
import { day } from '../engine/dates.js';
import { readUpdate } from '../engine/update.js';
import { checkUrl, closeNotice, notes, notice, version } from '../installed.js';
import { app, backup, setSettings } from '../store.js';
import { $, esc, toast } from '../util.js';
import { cover, levelChips } from './welcome.js';

/** @type {{phase: ''|'ready'|'busy'|'done', update?: import('../engine/update.js').Update, error?: string, saved?: boolean}} */
let up = { phase: '' };
const list = l => (l.length ? `<ul>${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '');

function updateBox() {
  if (up.phase === 'done')
    return `<p class="t-ok"><b>Installata la versione ${esc(up.update.app)}.</b></p><p>Chiudi e riapri l’app.</p><button type="button" class="pri" data-do="reload">Riapri</button>`;
  if (up.phase)
    return `<h3>Versione ${esc(up.update.app)}</h3>${list(up.update.novita)}<button type="button" data-do="upsave">${up.saved ? 'Copia dei dati salvata' : 'Salva prima una copia dei dati'}</button><button type="button" class="pri" data-do="install" ${up.phase === 'busy' ? 'disabled' : ''}>${up.phase === 'busy' ? 'Installo…' : 'Installa'}</button>`;
  return `<p><a class="link" href="${checkUrl()}" target="_blank" rel="noopener">Controlla aggiornamenti ↗</a></p><label class="file"><span>Installa da un file</span><input id="upfile" type="file" accept=".json,application/json"></label>${up.error ? `<p class="t-ko" role="alert">${esc(up.error)}</p>` : ''}`;
}

export function settings() {
  const s = app.s,
    l = LANGUAGES.find(x => x.id === s.lingua);
  $('impostazioni').innerHTML = `<h1>Impostazioni</h1>
  <div class="sheet pan"><h2>Lingua</h2><div class="covers small">${LANGUAGES.map(x => cover(x, x.id === s.lingua)).join('')}</div></div>
  <div class="sheet pan"><h2>Nome</h2><input id="sname" type="text" maxlength="40" aria-label="Nome" value="${esc(s.nome)}"></div>
  <div class="sheet pan"><h2>Livello</h2><div class="chips" role="group" aria-label="Livello">${levelChips(l, s.livelli[l.id], 'setlevel')}</div></div>
  <div class="sheet pan" id="update"><h2>Versione ${esc(version.app)}</h2>${updateBox()}</div>`;
  $('sname').addEventListener('change', e => {
    const n = e.target.value.trim();
    if (n) setSettings({ nome: n });
    else e.target.value = app.s.nome;
  });
  $('upfile')?.addEventListener('change', async e => {
    const f = e.target.files[0];
    if (!f) return;
    const r = await readUpdate(await f.text(), version);
    up = r.update ? { phase: 'ready', update: r.update } : { phase: '', error: r.error };
    settings();
  });
}

const WHY = {
  capability_disabled: 'Da qui l’app non può aggiornarsi.',
  not_writer: 'Questa copia non è tua: non puoi aggiornarla.',
  not_granted: 'Da qui l’app non può aggiornarsi.',
  missing: 'Da qui l’app non può aggiornarsi.',
  conflict: 'L’app è stata cambiata nel frattempo. Riaprila e riprova.',
};
async function install() {
  up.phase = 'busy';
  settings();
  const r = await publishSelf(up.update.files);
  up = r.ok ? { ...up, phase: 'done' } : { phase: '', error: `${WHY[r.code] || 'Aggiornamento non riuscito.'} Non è cambiato nulla.` };
  settings();
}
/** Save a backup file. @returns {Promise<boolean>} */
export async function saveBackup() {
  const r = await download(`blabilonia-dati-${day()}.json`, JSON.stringify(backup(version), null, 2));
  if (r === 'ok') toast('File salvato.');
  else if (r === 'missing') toast('Qui non posso scaricare file: usa “Copia tutto” in Dati salvati.');
  else if (r === 'failed') toast('Non sono riuscito a salvare il file: usa “Copia tutto” in Dati salvati.');
  return r === 'ok';
}

/** @returns {boolean} true when the click was for this screen */
export function settingsClick(d, changed) {
  if (d.lang) {
    if (d.lang !== app.s.lingua) {
      setSettings({ lingua: d.lang });
      changed();
    }
    return true;
  }
  if (d.setlevel) {
    setSettings({ livelli: { ...app.s.livelli, [app.s.lingua]: d.setlevel } });
    changed();
    return true;
  }
  if (d.do === 'upsave') {
    saveBackup().then(ok => {
      if (ok && up.phase === 'ready') {
        up.saved = true;
        settings();
      }
    });
    return true;
  }
  if (d.do === 'install') {
    install();
    return true;
  }
  if (d.do === 'reload') {
    location.reload();
    return true;
  }
  return false;
}

/** The notice at the top of the Home. */
export const noticeBox = () =>
  ({
    '': '',
    new: `<div class="warn note"><p><b>C’è la versione ${esc(notice.n)}.</b></p><p><a class="link" href="${checkUrl()}" target="_blank" rel="noopener">Scaricala ↗</a> <button type="button" class="link" data-go="impostazioni">Installa</button></p></div>`,
    old: `<div class="warn note"><p><a class="link" href="${checkUrl()}" target="_blank" rel="noopener">Controlla aggiornamenti ↗</a></p></div>`,
    done: `<div class="warn note"><p><b>Versione ${esc(version.app)}</b></p>${list(notes)}<button type="button" class="link" data-do="noted">Chiudi</button></div>`,
  })[notice.kind];
export const noted = () => closeNotice();
