# Blabilonia: specifica

App per studiare lingue, per madrelingua italiani. Si comincia con giapponese e russo.
È un artefatto Claude con l'insegnante AI integrato. Codice su GitHub, pubblico da subito; ogni utente duplica l'app e ha i propri dati su Claude.

Cartella: `S:\code\blabilonia`. Resta un progetto piccolo: se una cosa si può fare con un file in meno, si fa così.

## App

**Primo avvio:** lingua, nome (preso dall'account Claude, modificabile), genere (uomo, donna, preferisco non dirlo; sotto è scritto perché lo si chiede), livello, scelto o trovato con "Fammi un test". Scelta la lingua, la pagina ne prende l'aspetto. Ogni lingua ha il suo test, con il suo insegnante. Poi si riapre l'ultima lingua usata; lingua, nome e genere si cambiano dalle impostazioni.

**Sezioni:** Home, Lezione, Studia, Esercizi, Percorsi, Raccolta. Stessa disposizione in tutte le lingue. L'intestazione ha icona, nome della sezione, bandiera della lingua e Impostazioni; sparisce scendendo e torna salendo, con una freccia per tornare indietro; in Lezione al suo posto c'è quella con il titolo della lezione.

**Motore comune:** ripassi a intervalli crescenti (anche oltre 30 giorni), lezione, percorsi, "oro" assegnato dall'app, esportazione e importazione dei dati con numero di versione.

**Ogni lingua definisce:** tipi di scheda, esercizi, regole dell'insegnante, percorso, skin, widget.

| | Giapponese | Russo |
|---|---|---|
| Schede | kana, kanji, parole | lettere, parole, coppie di verbi |
| Esercizi propri | lettura e significato | completa la desinenza, scegli il verbo della coppia, leggi la parola |
| Trascrizione | romaji, regolabile | solo nei primi giorni; accento sempre segnato |
| Skin | quella del quaderno: carta, toni seppia, paesaggio di stagione | finestrino del treno, bianco e blu cobalto |
| Percorso | tappe attuali | Transiberiana, una stazione per tappa |
| Widget proprio | un kanji da riconoscere | "Chi è Saša?", diminutivi dei nomi |

Widget comuni: ricette, musica, cultura, feste. Tema scuro con nero pieno. Le bozze di skin e widget si mostrano all'autore prima di realizzarle.

**Metodo per il russo**
1. Cirillico a gruppi, subito dentro parole vere: А Е К М О Т; poi В Н Р С У Х; poi Б Г Д Ё З И Й Л П Ф Ц Ч Ш Э Ю Я; infine Ж Щ Ы Ъ Ь. Il corsivo solo da riconoscere.
2. Un caso alla volta, partendo da una situazione. La tabella si apre dalla scheda.
3. Verbi sempre a coppie, imperfettivo e perfettivo.
4. Verbi di moto con un disegno.

**Insegnante:** famiglia Sonnet, ultima versione, usando il livello `default` e mai il nome di un modello. Chi vuole sceglie Opus (livello `complex`); se il suo piano non lo ha, l'app torna a Sonnet. Conversa dicendo anche qualcosa di suo, varia le reazioni, corregge in breve dentro la risposta, non commenta quando è tutto giusto, non aggiunge esercizi non richiesti, non presenta come assolute regole che hanno eccezioni.

**Testi:** italiano naturale e corto. Se basta un'etichetta, solo quella. Niente slogan o incoraggiamenti.

## Porting del quaderno

Il giapponese parte dal quaderno, l'app che l'autore usa già e che gli piace com'è. Non si ridisegna: si porta tutto ciò che si può, poi si cambia solo quanto scritto qui.

**Materiale in `work/quaderno/`, mai nel repository**
- `quaderno.html`: il codice completo.
- `contenuti.json`: 131 schede, 2 unità, 4 percorsi, 30 pezzi di cultura, 4 ricette e un disegno, senza dati personali. `formati` spiega i campi.

I contenuti diventano i primi file del giapponese. **Gli id restano identici**: i progressi sono legati a quelli.

**Si porta uguale**
- Aspetto: colori, temi chiaro e scuro, font, motivi, animazioni, compattamento con la tastiera aperta.
- Home: disegno interattivo con suoni, saluto, prossima attività, scheda del giorno, grammatica, nota, ricetta, stagione, cultura, giardino, tabella katakana.
- Studia: scelta fino a 5 schede, lezione, mini quiz, parole che si sbloccano con i kanji, stop quando troppe schede sono fragili.
- Esercizi: scrivi o gira, due direzioni, giri da 10, "Quasi", risposta giusta alla domanda sbagliata, "Era giusta", annulla, errori da rifare, tabella dei kana con registrazione di quando si apre.
- Percorsi, unità con "Componi la frase", Raccolta con ricerca e filtri, Ricettario, Cultura, Diario, Dati salvati, effetto oro.
- Controllo delle risposte: romaji, kana, vocali lunghe, sinonimi e piccoli errori in italiano.

**Si cambia**

| Nel quaderno | In Blabilonia |
|---|---|
| Contenuti nel database, caricati tutti | Nei file, per livello; nel database solo ciò che è dell'utente |
| "Oro" e unità completate decisi dalla chat | Decisi dall'app, con le regole qui sotto |
| Ripassi fino a 30 giorni | Intervalli più lunghi dopo i 30 |
| Solo esportazione | Anche importazione |
| Saluto del disegno inserito come HTML | Inserito come testo |
| Intestazione fissa | Sparisce scendendo e torna salendo; carattere e tema nelle Impostazioni |
| Suoni | Effetti, musichette e musica di sottofondo nello stile della lingua, da spegnere nelle Impostazioni; mai sopra la voce, niente musica mentre si parla con l'insegnante |
| Hiragana solo nella tabella | Anche da studiare, per chi parte da zero |
| "Lezioni in chat" e Diario riempiti da Claude | Riempiti dalla sezione Lezione; finché non c'è, nascosti se vuoti |

**Regole decise dall'autore**
- Oro, in due modi: scheda usata bene in Lezione in 3 giorni diversi, oppure giusta dopo un'attesa di 30 giorni. Finché Lezione non c'è, vale solo il secondo. L'oro non si perde: con un errore la scheda torna solo prima nei ripassi. Il testo dell'effetto oro cambia secondo il modo.
- Unità completata: tutte le frasi di "Componi la frase" giuste in due giorni diversi e tutte le parole dell'unità almeno a germoglio. Un'unità non completata non blocca le tappe successive.
- Livelli iniziali del giapponese: "Parto da zero", "So l'hiragana", "So hiragana e katakana". N5, N4 e gli altri si aggiungono quando ci sono i contenuti.
- Prima schermata: due copertine, ognuna con i colori della sua lingua.

**Come si lavora:** prima si sposta il codice nei moduli tenendo funzioni e CSS, poi si fanno i cambi, in commit separati.

**Il porting è riuscito se**
- le funzioni che controllano le risposte danno gli stessi risultati del quaderno su almeno 300 risposte, giuste, quasi giuste e sbagliate. Le risposte attese si ricavano dal vecchio codice;
- le schermate di quaderno e app, con gli stessi dati finti e la stessa misura, coincidono a parte i cambi elencati;
- ogni voce di "Si porta uguale" ha un test, oppure è segnata in `PIANO.md` come mancante con il motivo.

**Progressi dell'autore:** l'importazione accetta anche il file "Scarica tutto" del quaderno (`stats`, `kana`, `sessions`, `topics`, diario, stato delle schede). Una scheda che non è nei file diventa personale. I test usano un file finto con lo stesso formato.

## Tecnica

L'app la mantiene solo Claude, per anni. Conta che una sessione nuova capisca e modifichi una parte senza leggere il resto.

- HTML, CSS e moduli JavaScript pubblicati così come sono: nessun framework, nessuna libreria, nessuna compilazione.
- File piccoli, uno per compito: motore comune, una cartella per lingua, un file per sezione.
- Tutto ciò che dipende da Claude (insegnante, database, pubblicazione) passa da un solo file.
- Ogni schermata si ridisegna da capo a partire dai dati, senza modifiche sparse alla pagina.
- Tipi scritti nei commenti (JSDoc) e controllati prima di ogni commit.
- I testi che arrivano da database o insegnante si inseriscono come testo, mai come HTML.
- I dati salvati hanno un numero di versione. Ogni cambio di formato ha la sua conversione, con un test che parte da dati vecchi.
- Node, Playwright e controllo dei tipi servono solo sul PC.

## Versioni

Tre numeri distinti, tutti in `versione.json`:

| Numero | Esempio | Cambia quando |
|---|---|---|
| App | `0.3.1` | a ogni pubblicazione |
| Formato dei dati | `2` | cambia il modo in cui si salvano i progressi |
| Prova | `0.4.0-prova.7` | a ogni aggiornamento dell'app di prova |

- Versione dell'app: il terzo numero per le correzioni, il secondo per contenuti o funzioni nuove, il primo per cambi grandi. `1.0.0` è la prima versione con il link pubblico.
- `versione.json` è l'unico posto in cui il numero si scrive. App, file di aggiornamento, tag Git, release e cartello lo prendono da lì.
- Il tag è sul commit esatto pubblicato. Una release non si modifica e non si rifà: se è sbagliata, ne esce un'altra con il numero successivo.
- `CHANGELOG.md` in italiano, scritto per chi usa l'app. Le stesse righe vanno nella release e nell'app dopo l'aggiornamento.
- Ogni esportazione contiene versione dell'app e formato dei dati. Un file vecchio viene convertito, uno più recente dell'app viene rifiutato con un messaggio. L'app non torna mai a una versione precedente.
- Id di schede, unità e tappe: mai rinominati né riusati. Una scheda tolta resta segnata come ritirata.

**Controlli automatici.** Prima di ogni commit: numero valido, id non cambiati, conversione dei dati provata da ogni formato passato. Prima di `/pubblica`: nessuna modifica in sospeso, test superati, numero più alto dell'ultima release, voce nel changelog. Dopo: numero uguale in app pubblica, copia dell'autore, tag, release e cartello.

## Aggiornamenti

La copia di un utente non riceve le modifiche fatte all'originale. L'app si aggiorna da sola, senza npm:

1. Ogni versione pubblica è una release su GitHub: numero (`v1.4.0`), due righe sulle novità e un unico file di aggiornamento allegato, `blabilonia-aggiornamento.json`, con codice e contenuti. Il nome del file non cambia mai, così il link all'ultima versione resta sempre lo stesso. Le versioni di prova sono pre-release.
2. L'app mostra un avviso quando c'è una versione nuova (vedi sotto). In Impostazioni ci sono sempre la versione installata e "Controlla aggiornamenti".
3. L'utente scarica il file e lo sceglie nell'app. L'app controlla che sia di Blabilonia, integro e più recente, propone un backup, poi pubblica la nuova versione di se stessa con la funzione `artifact`. Il database resta dov'è.
4. Se non riesce, non cambia nulla e lo dice.

**Come si accorge di una versione nuova**
- **Cartello:** un piccolo artefatto pubblico dell'autore, con il numero nel titolo ("Blabilonia, versione 1.4.0"). All'apertura l'app ne legge il titolo con `artifact.metadata()` e lo confronta con la propria versione. Del titolo si usa solo il numero; se manca o non è valido, nessun avviso e nessun errore.
- **Riserva:** se il cartello non si legge e l'ultima versione installata ha più di 30 giorni, l'app propone "Controlla aggiornamenti". Il link apre la pagina del progetto su GitHub Pages con la versione installata nell'indirizzo (`?v=1.3.0`), e la pagina dice se ce n'è una più recente. Nell'indirizzo non va nessun altro dato.
- L'app non installa mai nulla senza che l'utente lo chieda.

Le funzioni di Claude che servono si dichiarano tutte fin dall'inizio, perché un aggiornamento fatto così non può aggiungerne. Piano B: esportare i dati, duplicare di nuovo, importare.

## Dati e contenuti

- Nel database dell'utente: impostazioni, progressi, messaggi, schede personali.
- Nel repository: tutti i contenuti di base, come file `.json` divisi per lingua e livello, pubblicati accanto all'app. L'app carica solo quelli che servono.
- Traguardi: N2 e B2. Ordine: N5, russo A1, N4, russo A2, e così via.
- Fonti: JMdict e KANJIDIC, OpenRussian. Tutte CC BY-SA, da citare nella pagina "Fonti". Codice MIT, contenuti CC BY-SA. Le liste per livello del giapponese sono stime: dal 2010 non ce ne sono di ufficiali.
- Il russo resta segnato come "beta" finché non lo rilegge chi lo parla.
- **Mai nel repository:** progressi, conversazioni o esportazioni dell'autore. Il quaderno attuale e il suo database non si toccano.

## Ambienti

| | Prova | Pubblica |
|---|---|---|
| Chi la vede | solo l'autore | tutti |
| Dati | finti | nessuno |
| Aggiornamento | automatico, se i test passano | solo con `/pubblica` |

La copia personale dell'autore si aggiorna solo con `/pubblica`, senza toccare i dati.

## Verifiche

**App, con Playwright e Claude simulato.** Chromium in formato telefono e Firefox su schermo grande: primo avvio, cambio lingua, studio, esercizi, lezione, esportazione e importazione, tema scuro. Nessun errore in console. Claude Code guarda anche le schermate.

**Contenuti, in due passaggi**
1. Script: campi mancanti, doppioni, letture e kanji confrontati con i dizionari, accenti e desinenze russe confrontati con OpenRussian.
2. Agente `controllo-lingua` (Sonnet, sola lettura): significati italiani, esempi, spiegazioni. Riceve solo le schede, senza il ragionamento di chi le ha scritte.

Le schede dubbie vanno in `da-controllare` e non si pubblicano. Non si cambia mai un valore atteso per far passare un test.

**Insegnante:** 20 messaggi di prova per lingua, metà con un errore noto e metà corretti, dati a un agente Sonnet con le stesse regole dell'app. Si contano errori non visti e correzioni sbagliate. Si ripete quando cambiano le regole.

**Solo l'autore può verificare:** l'app Claude sul telefono, la chat con il vero Claude, l'aspetto.

## Skill e agenti

- **`/aggiungi-contenuto [lingua] [gruppi]`:** trova che cosa manca nel livello in corso, prepara 20-30 schede per gruppo, passa le due verifiche, lancia i test, salva con un commit per gruppo e aggiorna la prova. Senza numero fa un solo gruppo. Se si interrompe, riparte dai file. Le unità di grammatica si fanno una per volta.
- **`/pubblica`:** propone il nuovo numero, mostra che cosa cambia e chiede conferma. Poi fa i controlli di "Versioni", aggiorna l'app pubblica e la copia dell'autore, crea la release con il file di aggiornamento e, per ultimo, cambia il numero sul cartello. Se si interrompe, riparte dal passaggio mancante. Con `disable-model-invocation: true`.
- **Agente `controllo-lingua`:** descritto sopra.

Nient'altro, finché non serve davvero.

**Prova delle skill**
- Dare a script e agente 10 schede con 5 errori messi apposta (lettura, significato, accento, desinenza, esempio). Devono trovarli tutti, senza segnalare quelle giuste. Altrimenti si correggono le istruzioni e si riprova con errori diversi.
- Lanciare `/aggiungi-contenuto` su un gruppo vero di 10 schede per lingua, interromperlo una volta e farlo ripartire.
- Provare `/pubblica` solo fino alla richiesta di conferma.

## Regole di lavoro

- Italiano con l'autore; codice, commenti e commit in inglese.
- Decisioni tecniche: prenderle e annotarle in una riga in `PIANO.md`. Gusto, grafica e testi: chiedere.
- File di testo in UTF-8 senza BOM, a capo LF, scritti con gli strumenti per i file e mai con redirezioni della shell: cirillico e kana si rovinano.
- Test prima di ogni commit. Commit piccoli, direttamente su `main`.
- Permessi: la modalità auto la sceglie l'autore nell'app; in `.claude/settings.json` solo i divieti. Vietati il push forzato e la lettura di `.env`. Chiedere per le cancellazioni in blocco.
- Il repository è pubblico: tutto ciò che si salva, cronologia compresa, lo vedono tutti. Licenze dal primo commit. Nel README, finché non c'è la 1.0, una riga che dice che l'app è in costruzione.
- Nessun segreto nei file. Cartella `work/` ignorata da Git per bozze ed esportazioni.
- Se un risultato è diverso dal previsto, fermarsi e dirlo.

## Prima sessione

1. Repository, `.gitignore` con `work/` già nel primo commit, `CLAUDE.md` di una pagina, `PIANO.md`, `versione.json`, `CHANGELOG.md`.
2. Prima schermata con la scelta della lingua, pubblicata nella prova, con i test.
3. Prova dell'aggiornamento, prima di scrivere contenuti: versione 0.1.0 con qualche dato salvato, file della 0.2.0, aggiornamento dall'app. I dati devono restare. Il file si allega a una pre-release e si scarica da lì. Provare anche il cartello, per ora privato, e la pagina su GitHub Pages con `?v=0.1.0`. L'autore ripete l'aggiornamento sul telefono e su Firefox.
4. Porting del quaderno, pubblicato nella prova un pezzo alla volta: esercizi e Studia, Home, Percorsi, Raccolta, il resto.
5. Agente e skill, con le prove descritte sopra.
6. Annotare in `PIANO.md` quanto consuma un gruppo di schede.

**Finita quando:** la prova si apre sul telefono, l'app si aggiorna senza perdere dati, il giapponese fa ciò che fa il quaderno e le skill hanno superato le prove. Se i limiti interrompono il lavoro, si riprende da `PIANO.md`, senza aggiungere altri strumenti.

## Dopo

1. Sezione Lezione, poi importazione dei progressi dell'autore nella sua copia. Con Lezione arriva anche "Fammi un test" tra i livelli iniziali: circa 5 minuti, si può saltare o rifare. L'app controlla kana, kanji e parole, l'insegnante frasi e conversazione; si ferma quando diventa troppo difficile. Alla fine propone da dove partire e decide l'utente. Le schede già sapute vanno direttamente negli Esercizi, gli errori del test non contano nei ripassi.
2. Russo in piccolo: primi due gruppi di lettere, una lezione, skin.
3. Contenuti con `/aggiungi-contenuto`.
4. Prova con un secondo account gratuito, con app e cartello raggiungibili da un link pubblico non ancora diffuso: copia, lezione, salvataggio, avviso, aggiornamento.
5. Versione 1.0: link all'app nel README.
