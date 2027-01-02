/** Settings: profile, language, level, version and updates. */
import { LANGUAGES } from '../../languages/list.js';
import { download, publishSelf } from '../claude.js';
import { day } from '../engine/dates.js';
import { readUpdate } from '../engine/update.js';
import { checkUrl, closeNotice, notes, notice, version } from '../installed.js';
import { D, SAVED, app, backup, put, replaceAll, setSettings } from '../store.js';
import { chosen, tastes, teacherOf } from '../engine/teacher.js';
import { L } from '../language.js';
import { known } from '../content.js';
import { readBackup } from '../engine/imports.js';
import { itDate } from '../engine/dates.js';
import { $, esc, toast } from '../util.js';
import { wake } from './portrait.js';
import { NOTICE, choose, pick, teacherList } from './teachers.js';
import { GENDERS, cover, genderChips, levelChips } from './welcome.js';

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

/** @type {{backup?: import('../engine/formats.js').Backup, error?: string, step?: string, saved?: boolean}} */
let im = {};
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
function importBox() {
  const b = im.backup;
  if (!b) return `<button type="button" data-do="save">Salva una copia</button><label class="file"><span>Importa da un file</span><input id="imfile" type="file" accept=".json,application/json"></label>${im.error ? `<p class="t-ko" role="alert">${esc(im.error)}</p>` : ''}`;
  const l = Object.values(b.lingue), count = c => l.reduce((s, x) => s + Object.keys(x[c]).length, 0), when = itDate(b.esportato);
  return `<h3>Copia del ${when || 'file scelto'}</h3><p>${plural(count('stats'), 'scheda ripassata', 'schede ripassate')}, ${plural(count('personali'), 'scheda personale', 'schede personali')}, ${plural(count('sessions'), 'lezione', 'lezioni')}.</p><p><b>Prende il posto dei dati che hai ora.</b></p><button type="button" data-do="imsave">${im.saved ? 'Copia dei dati salvata' : 'Salva prima una copia dei dati'}</button><div class="chips"><button type="button" data-do="imno" ${im.step ? 'disabled' : ''}>Annulla</button><button type="button" class="pri" data-do="import" ${im.step ? 'disabled' : ''}>${im.step || 'Importa'}</button></div>`;
}
/** The settings in the file, if they make sense here; otherwise those of now. The version stays the one installed. */
function importedSettings(b) {
  const s = b.impostazioni, l = LANGUAGES.find(x => x.ready && x.id === s?.lingua);
  const ok = l && typeof s.nome === 'string' && s.livelli && l.levels.some(([k]) => k === s.livelli[l.id]);
  return { ...(ok ? { ...app.s, nome: s.nome.slice(0, 40), ...(GENDERS.some(([k]) => k === s.genere) ? { genere: s.genere } : {}), ...(s.insegnanti && typeof s.insegnanti === 'object' ? { insegnanti: s.insegnanti } : {}), lingua: s.lingua, livelli: { ...app.s.livelli, ...s.livelli } } : app.s), formato: version.dati };
}
async function runImport(changed) {
  im.step = 'Importo…';
  settings();
  try {
    await replaceAll(im.backup, importedSettings(im.backup), (n, all) => { im.step = `Importo… ${Math.round(100 * n / all)}%`; const b = $('impostazioni').querySelector('[data-do=import]'); if (b) b.textContent = im.step; });
    im = {};
    toast('Dati importati.');
  } catch {
    im = { error: 'Importazione interrotta: alcuni dati mancano. Scegli di nuovo lo stesso file per finirla.' };
  }
  changed();
}

/** What a teacher remembers about the user: read here, and deleted one by one. */
function tasteBox() {
  const l = tastes(), t = L.teachers.find(x => x.tastes);
  return l.length && t ? `<div class="field"><span>Gusti che ricorda ${esc(t.name)}</span><ul class="tastes">${l.map((g, i) => `<li><span>${esc(g)}</span><button type="button" data-taste="${i}" aria-label="Cancella: ${esc(g)}">✕</button></li>`).join('')}</ul></div>` : '';
}
/** A lesson in progress keeps its teacher. */
function openNote() {
  const o = D.lezione?.aperta;
  return o && teacherOf(o.insegnante) !== teacherOf(chosen()?.id) ? `<p class="soft small">La lezione in corso resta con ${esc(teacherOf(o.insegnante).name)}.</p>` : '';
}
export function settings() {
  const s = app.s,
    l = LANGUAGES.find(x => x.id === s.lingua);
  $('impostazioni').innerHTML = `<div class="row1"><h1>Impostazioni</h1><claude-share></claude-share></div>
  <div class="sheet pan"><h2>Profilo</h2><label class="field"><span>Nome</span><input id="sname" type="text" maxlength="40" value="${esc(s.nome)}"></label><div class="field"><span>Genere</span>${genderChips(l, s.genere, 'setgender')}</div>${tasteBox()}</div>
  <div class="sheet pan"><h2>Lingua</h2><div class="covers small">${LANGUAGES.map(x => cover(x, x.id === s.lingua)).join('')}</div></div>
  <div class="sheet pan"><h2>Livello</h2><div class="chips" role="group" aria-label="Livello">${levelChips(l, s.livelli[l.id], 'setlevel')}</div></div>
  <div class="sheet pan"><h2>Insegnante</h2>${teacherList(teacherOf(chosen()?.id).id)}<div id="tnote">${openNote()}</div><div class="seg" style="justify-self:start" role="group" aria-label="Come risponde">${[['veloce', 'Veloce'], ['', 'Normale'], ['preciso', 'Preciso']].map(([k, t]) => `<button type="button" data-think="${k}" aria-pressed="${(s.ragionamento || '') === k}">${t}</button>`).join('')}</div><p class="soft small">Veloce risponde prima e consuma meno, ma può non vedere qualche errore. Preciso ci pensa di più: risponde dopo e consuma di più.</p><p class="soft small">${NOTICE}</p></div>
  <div class="sheet pan" id="dataio"><h2>Dati</h2>${importBox()}</div>
  <div class="sheet pan" id="update"><h2>Versione ${esc(version.app)}</h2>${updateBox()}</div>`;
  wake($('impostazioni'));
  $('sname').addEventListener('change', e => {
    const n = e.target.value.trim();
    if (n) setSettings({ nome: n });
    else e.target.value = app.s.nome;
  });
  $('imfile')?.addEventListener('change', async e => {
    const f = e.target.files[0];
    if (!f) return;
    im = readBackup(await f.text(), { formato: version.dati, collections: SAVED, known });
    settings();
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
  const r = await download(`blabilonia-dati-${day()}.json`, JSON.stringify(await backup(version), null, 2));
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
  if (d.setgender) {
    setSettings({ genere: d.setgender });
    settings();
    return true;
  }
  if (d.teacher) {
    choose(d.teacher);
    const note = $('tnote');
    note.innerHTML = openNote();
    pick($('impostazioni'), d.teacher);
    return true;
  }
  if (d.taste) {
    put('diario/gusti', { lista: tastes().filter((_, i) => i !== +d.taste) });
    settings();
    return true;
  }
  if (d.think !== undefined) {
    setSettings({ ragionamento: d.think === 'veloce' || d.think === 'preciso' ? d.think : '' });
    settings();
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
  if (d.do === 'imno') {
    im = {};
    settings();
    return true;
  }
  if (d.do === 'imsave') {
    saveBackup().then(ok => {
      if (ok && im.backup && !im.step) {
        im.saved = true;
        settings();
      }
    });
    return true;
  }
  if (d.do === 'import') {
    runImport(changed);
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
