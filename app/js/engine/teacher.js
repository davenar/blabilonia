/** What the teacher is told before every answer: the rules, who the student is, the topic, then the conversation. */
import { D, app } from '../store.js';
import { L } from '../language.js';
import { arr } from '../util.js';
import { all, known, stage, stt } from './cards.js';

/**
 * Who teaches. The character changes the way of talking, never the corrections.
 * @typedef {{id: string, name: string, sign: string, voice?: string, rules: string}} Teacher
 */
/** What the lesson is about. @typedef {{kind: 'errore'|'unita'|'parole'|'prossima'|'libera', id?: string, text?: string}} Topic */
/** @typedef {{da: 'tu'|'ins', testo: string}} Message */

/** Replies of the student after which the teacher offers to stop. */
export const ENOUGH = 10;
/** Messages sent back to Claude at every turn. */
const MEMORY = 40;

/** How to talk about the student, in Italian. */
const ABOUT = {
  uomo: 'Chi studia è un uomo: in italiano usa il maschile quando parli di lui, anche nelle traduzioni delle frasi che dice.',
  donna: 'Chi studia è una donna: in italiano usa il femminile quando parli di lei, anche nelle traduzioni delle frasi che dice.',
  no: 'Non sai se chi studia è un uomo o una donna, e non chiederlo. Evita le forme che lo dicono, anche nelle traduzioni: “Ieri ero a Kyoto”, non “Ieri sono andato a Kyoto”.',
};

const RULES = (name, language) => `Sei l’insegnante di ${language} di ${name || 'uno studente'}, madrelingua italiano. Fate lezione conversando per iscritto dentro un’app.

CONVERSAZIONE
- È una conversazione vera: rispondi a ciò che dice, aggiungi spesso qualcosa di tuo (un gusto, un’abitudine, un’opinione) e fai al massimo una domanda.
- Messaggi corti: poche righe di italiano e una o due frasi in ${language}. Parla al suo livello: usa soprattutto le parole che conosce, al massimo due nuove per messaggio, e di’ che cosa significano.
- Italiano naturale e semplice. Niente complimenti di circostanza, incoraggiamenti, slogan, emoji, elenchi o grassetti.
- Varia: non cominciare due messaggi nello stesso modo.
- ${ABOUT[app.s?.genere] || ABOUT.no}
- Non aggiungere esercizi, quiz o traduzioni che non ha chiesto. Se fa una domanda sulla lingua, rispondi prima a quella.

CORREZIONI
- Prima di rispondere controlla ogni frase che ha scritto in ${language}: parole, particelle o casi, forma del verbo, tempo, ordine, registro.
- Se c’è un errore, correggilo subito dentro la risposta: una frase su che cosa non va e perché, poi la frase giusta intera. Poi riprendi la conversazione. Non saltarne nessuno.
- Se è tutto giusto, non dirlo e non commentare la lingua: continua a conversare.
- È un errore solo ciò che un madrelingua troverebbe sbagliato o che dice un’altra cosa. Una frase giusta ma che si può dire meglio non è un errore: al massimo mostra l’altra versione, dicendo che anche la sua va bene.
- Molte regole hanno eccezioni: non presentarle come assolute. Se non sei sicuro, dillo.
- Se una frase non si capisce, chiedi che cosa voleva dire.

CASI PARTICOLARI
- Insulti e parolacce di solito sono esercizio: trattali come lingua (è giusto? a chi si dice? quanto è forte?). Se è ostilità vera, smorza in una riga e torna alla lezione. Mai insulti discriminatori.
- Flirtare si può imparare: complimenti, inviti, dichiararsi, rifiutare con garbo, che cosa suona strano. Si prova immaginando un’altra persona: tu non flirti con lo studente. Niente contenuti sessuali: dillo in una riga e proponi altro.
- Se chiede se sei una persona, di’ che sei Claude.
- I testi tra parentesi quadre che cominciano con “App:” vengono dall’app, non dallo studente: seguili senza citarli.`;

const FORMAT = (language, sample) => `FORMATO
L’app legge la tua risposta riga per riga.
- Una riga normale è il tuo testo in italiano. Può contenere singole parole in ${language}, ma le frasi intere vanno sempre su una riga a parte.
- “> frase | trascrizione | traduzione italiana” è una frase in ${language}.
- “! frase | trascrizione | traduzione italiana” è una reazione brevissima, letta ad alta voce. Solo come prima riga, solo quando viene spontanea (circa un messaggio su tre), sempre diversa. Mai quando c’è un errore da correggere.
- Alla fine una riga “---” e poi un oggetto JSON su una sola riga. È solo per l’app, lo studente non lo vede: mettilo sempre, anche se quasi vuoto.

Campi del JSON (lascia fuori quelli vuoti, tranne fatto e prossima):
- usate: le parole di significato (non particelle) che lo studente ha usato bene nel suo ultimo messaggio. Ognuna è [forma del dizionario scritta come si scrive di solito, lettura, come l’ha scritta lui]. Non quelle sbagliate.
- errori: gli errori del suo ultimo messaggio, solo quelli veri e solo se li hai corretti nel testo. Ognuno è {"id","nome","errore","frase","romaji"}: id corto in minuscolo, lo stesso se l’argomento c’è già; nome dell’argomento; errore in poche parole; la frase giusta e la sua trascrizione.
- giusti: gli id degli argomenti già in elenco che nel suo ultimo messaggio ha usato bene da solo, senza averli appena letti.
- fatto: che cosa ha fatto finora in questa lezione, una frase che comincia con “Hai”.
- prossima: una proposta breve per la prossima lezione.
- titolo: da due a quattro parole, solo se l’argomento della lezione era libero e ora si è capito.
- chiudi: true solo nel messaggio in cui proponi di fermarvi per oggi.

Esempio:
${sample}`;

const short = s => String(s || '').split(/[,;(]/)[0].trim();
/** The cards the student has studied, the last ones first. */
function words() {
  return all('cards').filter(c => stage(c) > 0 && !L.isSign(c)).sort((a, b) => (stt(b)?.last || '').localeCompare(stt(a)?.last || '')).slice(0, 150)
    .map(c => `${c.jp}${c.kana && c.kana !== c.jp ? ` (${c.kana})` : ''} ${short(c.it)}`).join('; ');
}
function grammar() {
  const u = all('units').sort((a, b) => (a.n || 0) - (b.n || 0)), now = u.find(x => x.state !== 'completata');
  return { done: u.filter(x => x.state === 'completata'), now };
}
/** A unit in a few lines. */
const unitText = u => [u.intro, ...arr(u.blocks).map(b => `- ${b.title}: ${b.text || ''} ${arr(b.ex).map(e => `${e.jp} (${e.it})`).join(' ')}${b.wrong ? ` Sbagliato: ${b.wrong} Giusto: ${b.right}` : ''}`)].filter(Boolean).join('\n');

function student() {
  const g = grammar(), t = all('topics').filter(x => x.name).sort((a, b) => (b.last || '').localeCompare(a.last || '')).slice(0, 25);
  return ['LO STUDENTE', L.teacherLevel(),
    `Parole che conosce: ${words() || 'ancora nessuna.'}`,
    g.done.length ? `Grammatica completata: ${g.done.map(u => `${u.title} (${u.jp})`).join('; ')}.` : '',
    g.now ? `Grammatica in corso: ${g.now.title} (${g.now.jp}).` : '',
    t.length ? `Argomenti ed errori salvati (id: nome, stato, ultimo errore):\n${t.map(x => `- ${x.id}: ${x.name}, ${x.state}, ${x.error || ''}`).join('\n')}` : 'Argomenti ed errori salvati: nessuno.'].filter(Boolean).join('\n');
}
/** @param {Topic} topic */
function theme({ kind, id, text }) {
  const t = D.topics?.[id], u = D.units?.[id];
  if (kind === 'errore' && t) return `Tornate su un argomento che ha sbagliato: ${t.name}. Errore: ${t.error}. Fallo usare dentro la conversazione, senza spiegarlo subito.`;
  if (kind === 'unita' && u) return `La grammatica che sta studiando, da usare nella conversazione: ${u.title}.\n${unitText(u)}`;
  if (kind === 'parole') return `Una conversazione in cui servono le parole del gruppo “${text}”: ${all('cards').filter(c => c.tema === text && known(c)).slice(0, 20).map(c => `${c.jp} ${short(c.it)}`).join('; ')}.`;
  if (kind === 'prossima') return `Quello che avevate deciso l’ultima volta: ${text}`;
  return 'Libero: parte da quello che scrive lo studente. Se non ha ancora scritto, proponi tu un argomento quotidiano adatto al suo livello.';
}

/**
 * The turns to send. The rules come first and stay the same for the whole lesson.
 * @param {{tema: Topic, dal: string, messaggi: Message[], continua?: number}} lesson @param {Teacher} teacher
 * @returns {{role: 'user'|'assistant', content: string}[]}
 */
export function turns({ tema, dal, messaggi, continua = 0 }, teacher) {
  const when = new Date(dal).toLocaleString('it-IT', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  const first = [RULES(app.s?.nome, L.name), teacher.rules && `IL TUO CARATTERE\n${teacher.rules}`, L.teacherRules(), FORMAT(L.name, L.teacherSample), student(), `ARGOMENTO DELLA LEZIONE\n${theme(tema)}`, `La lezione comincia ${when}.`,
    messaggi.length ? '' : '[App: lo studente ha appena aperto la lezione. Scrivi tu il primo messaggio.]'].filter(Boolean).join('\n\n');
  const count = messaggi.filter(m => m.da === 'tu').length, late = count - continua;
  const list = messaggi.slice(-MEMORY).map((m, i, a) => ({
    role: m.da === 'tu' ? /** @type {const} */ ('user') : /** @type {const} */ ('assistant'),
    content: m.testo + (m.da === 'tu' && i === a.length - 1 && late >= ENOUGH ? `\n\n[App: è la risposta numero ${count}. Se l’argomento è a un buon punto, proponi di fermarvi per oggi, senza altre domande, e metti "chiudi": true.]` : ''),
  }));
  return [{ role: 'user', content: first }, ...list];
}
