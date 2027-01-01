/**
 * Voice trial, only in the test app: Claude's voice and the device's voice on the same words.
 * Not one of the published files: scripts/trial/page.mjs adds it to the page. It goes away once the author has chosen.
 */
const WORDS = [
  ['ja', 'じんじゃ', 'じんじゃ', 'santuario'],
  ['ja', 'りょこう', 'りょこう', 'viaggio'],
  ['ja', '今日', 'きょう', 'oggi'],
  ['ja', '大学', 'だいがく', 'università'],
  ['ja', 'ともだち に ほん を かす。', 'ともだちにほんをかす。', 'presto un libro a un amico (in kana)'],
  ['ja', '友達に本を貸す。', '友達に本を貸す。', 'la stessa frase, in kanji'],
  ['ja', 'わたし は 先生 と 話す。', 'わたしはせんせいとはなす。', 'parlo con l’insegnante: は si legge wa'],
  ['ru', 'вода́', 'вода́', 'acqua: accento in fondo'],
  ['ru', 'во́ду', 'во́ду', 'acqua, accusativo: accento all’inizio'],
  ['ru', 'за́мок', 'за́мок', 'castello: accento all’inizio'],
  ['ru', 'замо́к', 'замо́к', 'lucchetto: accento in fondo'],
  ['ru', 'Мой друг чита́ет кни́гу.', 'Мой друг чита́ет кни́гу.', 'il mio amico legge un libro'],
];
const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const css = document.createElement('style');
css.textContent = `#vopen{position:fixed;right:12px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:20}
#vbox{width:min(560px,calc(100vw - 16px));max-height:86vh;overflow:auto;background:var(--bg);color:var(--ink);border:1.5px solid var(--line);border-radius:14px;padding:14px}
#vbox .vr{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:4px 8px;align-items:center;padding:8px 0;border-top:1.5px dashed var(--line)}
#vbox .vr b{font-size:22px;font-weight:500;line-height:1.3}#vbox .vr small{grid-column:1/-1;color:var(--soft)}
#vbox .vh{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px}#vbox .vt{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px}
#vlog{white-space:pre-wrap;overflow-wrap:anywhere;font-size:14px;border:1.5px solid var(--line);border-radius:10px;padding:8px;margin:8px 0;min-height:60px;user-select:text;-webkit-user-select:text}`;
document.head.append(css);

const lines = [], logBox = make('div', { id: 'vlog' });
const log = t => { lines.push(t); logBox.textContent = lines.join('\n'); };
const synth = window.speechSynthesis;
let slow = false, tts = null, spoken = [];

/** Claude's voice. The platform may show its own button first (Firefox, phone): then it waits for a tap. */
async function claudeSays(lang, text) {
  if (!tts) return log('Claude: non disponibile qui');
  synth?.cancel();
  const t = Date.now();
  try {
    const r = await tts.speak(text, { rate: slow ? 0.75 : 1, ...(spoken.includes(lang) ? { language: lang } : {}) });
    log(`Claude, ${text}: letto (${r.playedMs} ms, finito dopo ${Date.now() - t} ms)`);
  } catch (e) { log(`Claude, ${text}: errore ${e?.code || e}${e?.reason ? ', ' + e.reason : ''}`); }
}
const voiceOf = lang => synth?.getVoices().find(v => v.lang.toLowerCase().replace('_', '-').startsWith(lang));
function deviceSays(lang, text) {
  if (!synth) return log('Dispositivo: non disponibile qui');
  tts?.stop().catch(() => {});
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text), v = voiceOf(lang);
  u.lang = { ja: 'ja-JP', ru: 'ru-RU' }[lang];
  if (v) u.voice = v;
  u.rate = slow ? 0.75 : 1;
  let started = false;
  u.onstart = () => { started = true; };
  u.onend = () => log(`Dispositivo, ${text}: ${started ? 'letto' : 'finito senza partire'} (${v ? v.name : 'nessuna voce ' + lang})`);
  u.onerror = e => log(`Dispositivo, ${text}: errore ${e.error}`);
  synth.speak(u);
  setTimeout(() => { if (!started) log(`Dispositivo, ${text}: non è partito dopo 4 secondi (${v ? v.name : 'nessuna voce ' + lang})`); }, 4000);
}

const row = ([lang, shown, text, it]) => make('div', { className: 'vr' }, make('b', { lang, textContent: shown }),
  make('button', { type: 'button', textContent: 'Claude', onclick: () => claudeSays(lang, text) }),
  make('button', { type: 'button', textContent: 'Dispositivo', onclick: () => deviceSays(lang, text) }),
  make('small', { textContent: it }));
const box = make('dialog', { id: 'vbox' });
box.setAttribute('aria-label', 'Prova della voce');
const pace = make('button', { type: 'button', textContent: 'Più lenta', onclick: () => { slow = !slow; pace.setAttribute('aria-pressed', String(slow)); pace.textContent = slow ? 'Lenta: sì' : 'Più lenta'; } });
const copy = make('button', { type: 'button', textContent: 'Copia il risultato', onclick: () => navigator.clipboard.writeText(lines.join('\n')).then(() => { copy.textContent = 'Copiato'; }, () => { copy.textContent = 'Non riesco: seleziona il testo'; }) });
box.append(make('div', { className: 'vh' }, make('h2', { textContent: 'Prova della voce' }), make('button', { type: 'button', textContent: 'Chiudi', onclick: () => box.close() })),
  make('div', { className: 'vt' }, pace, make('button', { type: 'button', textContent: 'Ferma', onclick: () => { synth?.cancel(); tts?.stop().catch(() => {}); } })),
  ...WORDS.map(row), logBox, copy);
document.body.append(box, make('button', { type: 'button', id: 'vopen', className: 'pri', textContent: 'Prova voce', onclick: () => box.showModal() }));

log(navigator.userAgent);
const voices = () => log(synth ? `Dispositivo: ${synth.getVoices().length} voci, giapponese ${voiceOf('ja')?.name || 'no'}, russo ${voiceOf('ru')?.name || 'no'}` : 'Dispositivo: speechSynthesis manca');
if (synth?.getVoices().length || !synth) voices();
else { const late = setTimeout(voices, 3000); synth.addEventListener?.('voiceschanged', () => { clearTimeout(late); voices(); }, { once: true }); }
const use = /** @type {any} */ (window).claude?.use;
tts = use ? await Promise.resolve(use('tts')).catch(() => null) : null;
spoken = await Promise.resolve(tts?.languages?.()).catch(() => undefined) || [];
log(tts ? `Claude: c’è. Lingue: ${spoken.join(', ') || 'non le dice'}` : 'Claude: la funzione tts non c’è');
tts?.onState(({ state, reason }) => { if (state !== 'speaking') log(`Claude: ${state}${reason ? ' (' + reason + ')' : ''}`); });
tts?.onSound?.(({ drawn, on }) => log(`Claude, pulsante del suono: ${drawn ? 'mostrato' : 'non mostrato'}, ${on ? 'acceso' : 'spento'}`));
