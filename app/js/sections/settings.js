/** Settings: a list of pages, each with one subject. */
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
import { mode, print, setFont, setMode } from '../look.js';
import { effects, jingles, play, setSong, setVolume, song, toggleEffects, toggleJingles, volume } from '../sounds.js';
import { aloud, slowly, toggleAloud, toggleVoice } from '../voice.js';
import { $, esc, mem, toast } from '../util.js';
import { wake } from './portrait.js';
import { NOTICE, choose, pick, teacherList } from './teachers.js';
import { GENDERS, genderChips, levelChips, testOffer } from './welcome.js';

/** @type {{phase: ''|'ready'|'busy'|'done', update?: import('../engine/update.js').Update, error?: string, saved?: boolean}} */
let up = { phase: '' };
const list = l => (l.length ? `<ul>${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '');

function updateBox() {
  if (up.phase === 'done')
    return `<p class="t-ok"><b>Installata la versione ${esc(up.update.app)}.</b></p><p>Chiudi e riapri l’app.</p><button type="button" class="pri" data-do="reload">Riapri</button>`;
  if (up.phase)
    return `<h3>Versione ${esc(up.update.app)}</h3>${list(up.update.novita)}<button type="button" data-do="upsave">${up.saved ? 'Copia dei dati salvata' : 'Salva prima una copia dei dati'}</button><button type="button" class="pri" data-do="install" ${up.phase === 'busy' ? 'disabled' : ''}>${up.phase === 'busy' ? 'Installo…' : 'Installa'}</button>`;
  return `<p><a class="link" href="${checkUrl()}" target="_blank" rel="noopener">Controlla aggiornamenti ↗</a></p><label class="file">Installa da un file<input id="upfile" type="file" accept=".json,application/json"></label>${up.error ? `<p class="t-ko" role="alert">${esc(up.error)}</p>` : ''}`;
}

/** @type {{backup?: import('../engine/formats.js').Backup, error?: string, step?: string, saved?: boolean}} */
let im = {};
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
function importBox() {
  const b = im.backup;
  if (!b) return `<button type="button" data-do="save">Salva una copia</button><label class="file">Importa da un file<input id="imfile" type="file" accept=".json,application/json"></label>${im.error ? `<p class="t-ko" role="alert">${esc(im.error)}</p>` : ''}`;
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
/** The families of models, never an exact version: it is Claude that keeps them up to date. */
const MODEL = [['', 'Sonnet'], ['opus', 'Opus']];
const THINK = [['veloce', 'Veloce'], ['', 'Normale'], ['preciso', 'Preciso']];
const MODES = [['light', 'Chiaro'], ['dark', 'Scuro'], ['auto', 'Auto']];
const nameOf = (l, k) => l.find(x => x[0] === (k || ''))?.[1] || '';
const info = () => LANGUAGES.find(x => x.id === app.s.lingua);
const sw = (what, label, on, no, yes) => `<div class="set"><b>${label}</b><button class="sw" type="button" role="switch" data-do="${what}" aria-checked="${on}" aria-label="${label}"><span>${no}</span><span>${yes}</span></button></div>`;
const vol = (kind, of) => `<label class="set loud"><span>Volume</span><input type="range" data-vol="${kind}" min="0" max="100" step="5" value="${volume(kind)}" aria-label="Volume ${of}"></label>`;
const tiles = (label, attr, now, l) => `<div class="looks" role="group" aria-label="${label}">${l.map(([k, t, pic]) => `<button type="button" data-${attr}="${k}" aria-pressed="${k === now}">${pic}${t}</button>`).join('')}</div>`;
const pen = (v, t) => `<span lang="ja" style="font-family:var(--${v})">${t}</span>`;
/** The pages: sign, colour, title, what the row says, contents. @type {Record<string, [string, string, () => string, () => string, () => string]>} */
const PAGES = {
  profilo: ['名', '--kinF', () => 'Profilo', () => [esc(app.s.nome), app.s.genere && app.s.genere !== 'no' ? nameOf(GENDERS, app.s.genere).toLowerCase() : ''].filter(Boolean).join(', '),
    () => `<div class="sheet pan"><label class="field"><span>Nome</span><input id="sname" type="text" maxlength="40" value="${esc(app.s.nome)}"></label><div class="field"><span>Genere</span>${genderChips(info(), app.s.genere, 'setgender')}</div>${tasteBox()}</div>`],
  lingua: ['語', '--shuF', () => info().name, () => nameOf(info().levels, app.s.livelli[info().id]),
    () => `<div class="sheet pan"><h2>Livello</h2><div class="chips" role="group" aria-label="Livello">${levelChips(info(), app.s.livelli[info().id], 'setlevel')}</div>${testOffer()}</div><button type="button" class="mini" data-do="langs">Cambia lingua</button>`],
  insegnante: ['師', '--aiF', () => 'Insegnante', () => chosen() ? `${esc(teacherOf(chosen().id).name)}, ${nameOf(MODEL, app.s.modello)}, ragionamento ${nameOf(THINK, app.s.ragionamento).toLowerCase()}` : 'Da scegliere',
    () => `<div class="sheet pan">${teacherList(teacherOf(chosen()?.id).id)}<div id="tnote">${openNote()}</div><p class="soft small">${NOTICE}</p></div><div class="sheet pan"><h2>Modello</h2><div class="seg" style="justify-self:start" role="group" aria-label="Modello">${MODEL.map(([k, t]) => `<button type="button" data-model="${k}" aria-pressed="${(app.s.modello || '') === k}">${t}${k && mem.get('opus') === 'no' ? ' <small class="pro">Pro</small>' : ''}</button>`).join('')}</div><p class="soft small">Opus coglie meglio le sfumature, ma risponde dopo e consuma di più. Serve un piano Claude a pagamento${mem.get('opus') === 'no' ? ': con il tuo ha risposto Sonnet' : ''}.</p></div><div class="sheet pan"><h2>Ragionamento</h2><div class="seg" style="justify-self:start" role="group" aria-label="Come risponde">${THINK.map(([k, t]) => `<button type="button" data-think="${k}" aria-pressed="${(app.s.ragionamento || '') === k}">${t}</button>`).join('')}</div><p class="soft small">Veloce risponde prima e consuma meno, ma può non vedere qualche errore. Preciso ci pensa di più: risponde dopo e consuma di più.</p></div>`],
  aspetto: ['色', '--maF', () => 'Aspetto', () => `Tema ${nameOf(MODES, mode()).toLowerCase()}, carattere ${print() ? 'da stampa' : 'a penna'}`,
    () => `<div class="sheet pan"><h2>Tema</h2>${tiles('Tema', 'mode', mode(), MODES.map(([k, t]) => [k, t, `<i class="m-${k}"></i>`]))}<p class="soft small">Auto segue il dispositivo.</p></div><div class="sheet pan"><h2>Scrittura giapponese</h2>${tiles('Scrittura giapponese', 'font', print() ? 'print' : 'pen', [['pen', 'A penna', pen('hand', 'あ字')], ['print', 'Da stampa', pen('print', 'あ字')]])}</div>`],
  voce: ['声', '--muF', () => 'Voce', () => `${slowly() ? 'Lenta' : 'Normale'}, reazioni ${aloud() ? 'lette' : 'mute'}`,
    () => `<div class="sheet pan">${sw('slow', 'Voce lenta', slowly(), '1×', '¾×')}${sw('aloud', 'Reazioni ad alta voce', aloud(), 'No', 'Sì')}<p class="soft small">Le reazioni sono i versi che l’insegnante fa quando risponde.</p></div>`],
  suoni: ['音', '--kinF', () => 'Suoni', () => { const l = [effects() && 'effetti', jingles() && 'musichette', song() && `musica ${song().name}`].filter(Boolean).join(', '); return l ? l[0].toUpperCase() + l.slice(1) : 'Spenti'; },
    () => `<div class="sheet pan">${sw('effects', 'Effetti', effects(), 'No', 'Sì')}${effects() ? vol('effetti', 'degli effetti') : ''}${sw('jingles', 'Musichette', jingles(), 'No', 'Sì')}${jingles() ? vol('musichette', 'delle musichette') : ''}<p class="soft small">Le musichette suonano alla fine di un esercizio o di una lezione e quando una scheda diventa d’oro.</p></div><div class="sheet pan"><h2>Musica di sottofondo</h2><div class="chips" role="group" aria-label="Musica di sottofondo">${[{ id: '', name: 'Nessuna' }, ...L.music].map(s => `<button type="button" data-song="${s.id}" aria-pressed="${s.id === (song()?.id || '')}">${s.name}</button>`).join('')}</div>${song() ? vol('musica', 'della musica') : ''}<p class="soft small">Si ferma quando cominci una lezione e quando parte la voce.</p></div>`],
  dati: ['箱', '--soft', () => 'I miei dati', () => `Ultima copia: ${mem.get('copia') ? itDate(mem.get('copia')) : 'mai'}`,
    () => `<div class="sheet pan" id="dataio">${importBox()}</div><button type="button" class="mini" data-go="dati">Guarda i dati salvati</button>`],
  versione: ['新', '--soft', () => 'Versione', () => esc(version.app),
    () => `<div class="sheet pan" id="update"><h2>Versione ${esc(version.app)}</h2>${updateBox()}</div>`],
};
const CHEVRON = '<svg width="10" height="16" viewBox="0 0 10 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m2 2 6 6-6 6"/></svg>';
/** @param {string} href @param {string} id @param {any[]} look sign and colour @param {string} title @param {string} note */
const entry = (href, id, [sign, color], title, note) => `<a href="#${href}" id="r-${id}"><span class="ic" lang="ja" aria-hidden="true" style="background:var(${color})">${sign}</span><span><b>${title}</b><small>${note}</small></span>${CHEVRON}</a>`;
const rows = ids => ids.map(k => entry('impostazioni-' + k, k, PAGES[k], PAGES[k][2](), PAGES[k][3]())).join('');
/** The title of a page, '' for the list. */
export const settingsTitle = k => PAGES[k]?.[2]() || '';
let page = '';
/** @param {string} [k] the page, when the address names it; otherwise the same is drawn again */
export function settings(k) {
  if (k !== undefined) page = PAGES[k] ? k : '';
  $('impostazioni').innerHTML = page ? PAGES[page][4]() : `<div class="sheet rows">${rows(['profilo', 'lingua', 'insegnante', 'aspetto', 'voce', 'suoni'])}</div><div class="sheet rows">${rows(['dati', 'versione'])}${entry('fonti', 'fonti', ['本', '--soft'], 'Fonti e licenze', 'Da dove vengono i contenuti')}</div><claude-share></claude-share>`;
  wake($('impostazioni'));
  $('sname')?.addEventListener('change', e => {
    const n = e.target.value.trim();
    if (n) setSettings({ nome: n });
    else e.target.value = app.s.nome;
  });
  for (const e of /** @type {NodeListOf<HTMLInputElement>} */ ($('impostazioni').querySelectorAll('[data-vol]'))) {
    const k = /** @type {import('../sounds.js').Kind} */ (e.dataset.vol);
    e.addEventListener('input', () => setVolume(k, +e.value));
    // The music is heard already; of the others, an example.
    if (k !== 'musica') e.addEventListener('change', () => play(k === 'effetti' ? 'right' : 'done'));
  }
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
  if (r === 'ok') { mem.set('copia', day()); toast('File salvato.'); }
  else if (r === 'missing') toast('Qui non posso scaricare file: usa “Copia tutto” in Dati salvati.');
  else if (r === 'failed') toast('Non sono riuscito a salvare il file: usa “Copia tutto” in Dati salvati.');
  return r === 'ok';
}

/** @returns {boolean} true when the click was for this screen */
export function settingsClick(d, changed) {
  if (d.mode || d.font) {
    d.mode ? setMode(d.mode) : setFont(d.font);
    settings();
    return true;
  }
  if (d.do === 'slow' || d.do === 'aloud') {
    d.do === 'slow' ? toggleVoice() : toggleAloud();
    settings();
    return true;
  }
  if (d.do === 'effects' || d.do === 'jingles') {
    d.do === 'effects' ? toggleEffects() : toggleJingles();
    settings();
    return true;
  }
  if (d.song !== undefined) {
    setSong(d.song);
    settings();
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
  if (d.model !== undefined) {
    setSettings({ modello: d.model === 'opus' ? 'opus' : '' });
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
    new: `<div class="warn note"><p><b>C’è la versione ${esc(notice.n)}.</b></p><p><a class="link" href="${checkUrl()}" target="_blank" rel="noopener">Scaricala ↗</a> <button type="button" class="mini" data-go="impostazioni-versione">Installa</button></p></div>`,
    old: `<div class="warn note"><p><a class="link" href="${checkUrl()}" target="_blank" rel="noopener">Controlla aggiornamenti ↗</a></p></div>`,
    done: `<div class="warn note"><p><b>Versione ${esc(version.app)}</b></p>${list(notes)}<button type="button" class="mini" data-do="noted">Chiudi</button></div>`,
  })[notice.kind];
export const noted = () => closeNotice();
