# Blabilonia

App per studiare lingue, per madrelingua italiani. È un artefatto Claude: HTML, CSS e moduli JavaScript pubblicati così come sono. Il progetto è in `Blabilonia-specifica.md`, lo stato dei lavori in `PIANO.md`: leggili prima di cominciare.

## Dove sta che cosa

- `app/js/claude.js`: unico file che parla con Claude (database, pubblicazione, file, account).
- `app/js/store.js`: dati dell'utente in memoria (`D`) e scrittura (`put`).
- `app/js/voice.js`: pulsanti che leggono ad alta voce.
- `app/js/sounds.js`: quando suonano effetti, musichette e musiche; `app/js/synth.js` gli strumenti, `app/languages/<lingua>/sounds.js` i suoni.
- `app/js/content.js`: carica i file della lingua e li unisce a ciò che l'utente ha salvato.
- `app/js/language.js`: `L`, la lingua in uso, e l'elenco di ciò che ogni lingua deve fornire. Mai chiamare `L` una variabile locale.
- `app/js/engine/`: regole comuni: date, versioni, formati dei dati, importazione, aggiornamento, crescita delle schede, ripassi, unità.
- `app/js/sections/`: un file per schermata. Ogni schermata si ridisegna da capo a partire dai dati.
- Lezione: `app/js/sections/lesson.js` (schermata), `app/js/engine/lesson.js` (formato delle risposte), `app/js/engine/teacher.js` e `app/languages/<lingua>/teacher.js` (regole dell'insegnante).
- "Fammi un test": `app/js/sections/placement.js` (schermata), `app/js/engine/placement.js` (regole), `app/languages/<lingua>/placement.js` (parole, insegnante, livelli).
- `app/js/app.js`: avvio. `app/js/nav.js`: schermate, menu e clic.
- `app/languages/<lingua>/`: tutto ciò che è di una lingua: regole, aspetto, contenuti.
- `scripts/`: controlli, server locale, file di aggiornamento; `scripts/check-content.mjs` confronta le schede con i dizionari. `tests/`: prove.
- `.claude/`: skill `/aggiungi-contenuto` e `/pubblica`, agente `controllo-lingua`.
- `work/`: bozze ed esportazioni, mai nel repository.

## Comandi

- `npm run check`: controlli veloci, tipi e test delle regole. Parte da solo prima di ogni commit (`git config core.hooksPath .githooks`).
- `npx playwright test`: l'app nel browser, con Claude simulato. Prima di pubblicare.
- `npm run serve`: app su http://localhost:4173.
- `node scripts/check-content.mjs ja` o `ru`: schede contro i dizionari (la prima volta li scarica in `work/dizionari`).

## Regole

- Italiano con l'autore; codice, commenti e commit in inglese.
- Decisioni tecniche: prendile e scrivile in una riga in `PIANO.md`. Gusto, grafica e testi: chiedi.
- Testi dell'app: italiano naturale e corto. Se basta un'etichetta, solo quella. Niente slogan o incoraggiamenti.
- Testi che arrivano da database, file dell'utente o insegnante: sempre con `esc()` o `textContent`, mai come HTML.
- Niente framework, librerie o compilazione. Tipi nei commenti (JSDoc).
- File in UTF-8 senza BOM, a capo LF, mai scritti con le redirezioni di PowerShell.
- Id di schede, unità e percorsi: mai rinominati né riusati. Una scheda tolta resta con `ritirata: true`.
- Un cambio nel formato dei dati richiede un numero nuovo in `versione.json` e la sua conversione in `app/js/engine/formats.js`, con un test.
- Non cambiare mai un risultato atteso per far passare un test.
- Il numero di versione si scrive solo in `versione.json`.
- Il repository è pubblico: niente progressi, conversazioni, email o segreti. Il quaderno originale e il suo database non si toccano.
- Commit piccoli su `main`, test prima di ogni commit. Mai push forzato.
- Prima di rendere pubblico un artefatto o creare una release definitiva serve il sì dell'autore.
