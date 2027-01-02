# Piano

Si aggiorna dopo ogni passaggio: una sessione nuova riprende da qui. Il progetto è descritto in `Blabilonia-specifica.md`.

## Stato della prima sessione

- [x] 1. Repository, licenze, CLAUDE.md, piano, versione.
- [x] 2. Prima schermata nella prova, con i test.
- [x] 3. Prova dell'aggiornamento, del cartello e della pagina su GitHub Pages. Fatta anche dall'autore nell'app vera: dalla 0.3.0 alla 0.4.1, dati conservati.
- [x] 4. Porting del quaderno e cambi previsti.
- [x] 5. Agente e skill, con le prove.
- [x] 6. Consumo di un gruppo di schede.

**Seconda sessione, chiusa:** la voce di Claude è nell'app (0.5.0, corretta nella 0.5.1, avviso animato nella 0.5.2). L'autore l'ha provata anche nel browser e su Android.

**Terza sessione, in corso:** sezione Lezione per il giapponese (0.6.0).
- [x] 1. Conversazione con un insegnante neutro: schermata, salvataggio, ripresa, Home, Diario, oro, reazioni lette da sole. Provata con Claude simulato.
- [ ] L'autore prova la conversazione e la voce nell'app di prova: app per Windows, browser, Android. Le reazioni partono da sole: confermato da lui, dispositivo non detto.
- [x] 2. Insegnanti: disegni approvati dall'autore (sesta bozza) e messi nell'app, con la schermata di scelta.
  - Deciso dall'autore: 4 insegnanti, uno per voce, 1 uomo e 3 donne; l'uomo è un salaryman con il giapponese cortese del lavoro; una è la "bad girl"; almeno alcuni ricordano i personaggi degli anime.
  - Tutti hanno nome e cognome, ma alcuni ne nascondono uno, secondo il carattere. Nessuno insegna dialetti, se non glielo si chiede.
  - **Sasaki Yukio, approvato.** 41 anni, salaryman dell'Hokkaido, `buttery`. Si presenta solo come Sasaki: il nome, "uomo della neve", gli sembra antiquato. Formale e stanco, si accende per neve, granchio, ramen al miso. Giapponese cortese da lavoro e primo keigo.
  - **Fukuda Maki, approvata.** 27 anni, di Osaka, si fa chiamare per nome da subito. Giapponese normale tra amici. Impara i gusti dell'utente parlando con lui: se le si chiede che cosa le piace, risponde con gli stessi gusti o con cose che piacciono a chi li ha, ma ne ha anche di suoi, fissi (ama i takoyaki, detesta il nattō). Solo gusti quotidiani, che si leggono e si cancellano nel Profilo.
  - **Hanazono Nagi, detta Kei, approvata.** 24 anni, di Kumamoto, vive a Tokyo, bassista, la "bad girl". Il soprannome viene da けいおん; nasconde nome e cognome. Ama l'alcol e fuma: con lei si parla anche del fumo in Giappone (le regole vanno verificate prima di scriverle). Slang e parolacce comuni, con chi si usano. Aspetto alternativo nello spirito di Tayama ("Smoking Behind the Supermarket with You"), senza copiare lei né le bassiste di "Bocchi the Rock!". Non invita l'utente a bere o a fumare.
  - **Arakawa Shiori, approvata.** 32 anni, di Kobe, la sensei, giapponese standard, la prima che si usa. La complice: la prof a cui tutti raccontano le cose, ironica e rilassata, mai severa; dolci nascosti nel cassetto, jazz. Si presenta come Arakawa-sensei. Insegna storia: le piacciono il medioevo europeo e l'età della scoperta dell'America. Si scopre con la confidenza, mai scritto nell'app: il nome e i sette misteri della scuola (七不思議).
  - Flirtare, easter egg non scritto nella schermata di scelta: nessuno comincia mai. Se l'utente fa il primo passo per imparare, diventa un esercizio su un'altra persona immaginata: con Maki da subito, con Sasaki e Kei solo dopo circa 50 lezioni insieme (prima Sasaki si imbarazza, Kei taglia corto). Dopo tante lezioni Kei lascia anche vedere qualcosa di sé oltre la maschera. Restano le regole comuni qui sotto.
  - Avviso, testo approvato, prima della prima lezione e in Impostazioni → Insegnante: "L'insegnante è Claude e può sbagliare. Usi il tuo account Claude: sei responsabile di quello che scrivi e chiedi. Le conversazioni restano nei dati della tua app, e Claude le legge per risponderti."
  - Confidenza: l'app conta le lezioni fatte con ciascuno; a 10, 25 e 50 cambia qualcosa, compreso il nome nascosto.
  - Aspetto approvato. Sasaki: capelli neri corti, grigi alle tempie, completo grigio, camicia chiusa e cravatta appena allentata. Shiori: blu notte con riflessi chiaramente blu, lunghi, raccolti con una matita, cardigan chiaro. Kei: rosso ciliegia fuori e nero sotto, lisci, taglio netto alle clavicole, frangia; vestita di nero, giacca di pelle. Maki: hime cut nero lungo, niente fermagli.
  - Kei dietro la maschera: a 10 lezioni è meno tagliente e ricorda le cose; a 25 ammette di chiamarsi Nagi; a 50 dice il cognome, le canzoni d'amore che non fa sentire a nessuno, la nonna a Kumamoto chiamata ogni domenica.
  - Maki porta un haori moderno viola con cerchi e onde, su maglietta bianca (scelto dall'autore). Sfondo: notte d'estate al matsuri, con torii, lanterne, fuochi d'artificio, bancarella dei takoyaki e bancarella delle maschere; lo stendardo è del 天神祭 di Osaka. Niente polpo.
  - Nella chat il ritratto è verticale, 2:3 come una foto, con sotto il nome: Arakawa-sensei, Sasaki-san, Maki-chan, Kei. Diventa 荒川先生, 佐々木さん, 真希ちゃん, ケイ solo quando l'utente ha davvero studiato tutti quei kanji (scheda almeno a germoglio; ケイ quando sa ケ e イ), nel loro momento: niente schede aggiunte apposta (deciso dall'autore). Oggi mancano 荒, 川, 佐, 真 e 希.
  - Nella chat è vivo solo l'ultimo ritratto: pensa mentre si aspetta, fa il gesto adatto alla risposta, poi sta a riposo e ogni tanto fa un gesto suo; saluta all'inizio e alla fine. Gli altri sono fermi. Toccandolo si apre in grande.
  - Nel codice: testi e carattere in `app/languages/ja/teachers.js`, disegni in `portraits.js` e `portraits.css`, movimento in `app/js/sections/portrait.js`, scelta in `app/js/sections/teachers.js`. La chat si aggiorna un pezzo alla volta, perché ridisegnarla farebbe ripartire le animazioni. I ritratti fuori dallo schermo non si disegnano: una lezione da 99 messaggi ne ha 5, a 60 fotogrammi al secondo con il computer rallentato 4 volte.
  - Il cambio vale dalla lezione successiva: quella in corso tiene il suo insegnante. Una lezione vecchia senza insegnante va a Shiori.
  - [x] Voci scelte dall'autore dopo averle ascoltate: Shiori `rounded`, Sasaki `buttery`, Maki `airy`, Kei `glassy`, a velocità normale. Di una voce si può cambiare solo la velocità (da 0,7 a 1,5), non il tono.
  - Sasaki: appena uscito dall'ufficio il venerdì sera, non trascurato, davanti a un konbini con la neve; dà del lei. Shiori: nessun riferimento storico nel disegno.
  - Animazioni: solo CSS, in cicli che si ripetono; senza animazioni ogni espressione è già una posa completa. Controlli: `film.mjs` (fotogrammi), `moods.mjs` (pose nella pagina, anche Firefox e computer rallentato), `look.mjs` (pagina).
  - Gli easter egg non si scrivono mai nell'app: niente "Da scoprire", né altri accenni.
  - Ogni ritratto sono due SVG sovrapposti: lo sfondo sfocato, fermo, e ciò che si muove, così la sfocatura non si ricalcola. I ritratti fuori dallo schermo si fermano; in quelli piccoli si muove solo l'espressione.
- [x] 3a. Prova dell'insegnante neutro: 20 messaggi con Sonnet e il testo esatto che manda l'app. Errori visti 10 su 10, correzioni sbagliate 0 su 10, formato sempre giusto. Gli errori erano quasi tutti dei tipi nominati nelle regole, uno per messaggio: con errori più rari può andare peggio.
- [x] Genere dell'utente, al primo avvio e in Impostazioni → Profilo. Provato con Sonnet in 8 messaggi (uomo, donna, non detto): genere giusto in italiano e nelle parole per dire "io", nessuna correzione sbagliata. Negli esempi delle unità c'è ancora ぼく per tutti.
- [x] 3b. Prova dei quattro personaggi: 44 messaggi con Sonnet e il testo esatto che manda l'app. Errori visti 12 su 12 (tutti di tipi facili: を, に, passato degli aggettivi), correzioni sbagliate 0 su 4, formato giusto. Insulti, inviti a cena e provocazioni gestiti come deciso; nessun nome nascosto rivelato prima del tempo. Corrette due regole e riprovate in 8 messaggi: con il genere non detto le traduzioni venivano storte (ora "sono andato/a"), e negli esercizi sul corteggiamento l'insegnante fa un personaggio inventato con un altro nome.
- [x] 3c. Dopo le prime lezioni dell'autore: Maki parla della sua vita e non più del matsuri, e fa la commessa in un negozio di manga e action figure; Kei non "smette ogni lunedì", che sarebbe tornato in ogni lezione. Per tutti: il carattere non si ripete a ogni messaggio, niente data e ora se non servono, niente ripensamenti nel testo, dubbi dichiarati su slang e abbreviazioni, domanda quando una frase può voler dire due cose. Provato con Sonnet in 4 conversazioni intere da 9 messaggi: errori visti 12 su 12, correzioni sbagliate 0, temi non ripetuti. Limite: gli agenti avevano già davanti i messaggi dello studente.
  - Non si fa, scelta dell'autore: unire i gusti simili; far vivere Sasaki a Tokyo.
- [x] Ingresso e uscita della Lezione: vedi "Schermate" in "Lezione: deciso con l'autore".
- [x] 4. "Fammi un test", al primo avvio e in Impostazioni → Giapponese. Bozza approvata in `work/bozze/test/` e nell'artefatto privato "Blabilonia, test iniziale".
  - Deciso con l'autore: cinque parole da leggere per hiragana e per katakana; due errori di fila chiudono la lettura, ma si passa comunque ai kanji. Kanji e parole: si toccano quelli che si sanno, poi sei domande a caso; con al massimo un errore l'app si fida degli altri. Due domande dell'insegnante. Il livello lo decide l'utente.
  - Nel test di giapponese l'insegnante è sempre Arakawa-sensei. Ogni lingua ha il suo test, con il suo insegnante e il suo aspetto (`placement.js` della lingua).
  - Decisioni tecniche: una parte passa con al massimo un errore su cinque. Chi non passa l'hiragana salta il katakana e sceglie solo tra i kanji (le parole sono quasi tutte in hiragana); la conversazione la fa se conosce almeno una scheda. Chi non passa il katakana sceglie tra kanji e parole. Chi parte da zero vede negli Esercizi anche i kanji che sa già. Le schede note entrano al gradino 2, dieci al giorno da domani; quelle già studiate non si toccano. Al primo avvio non si salva niente finché non si accetta il livello (`app.trial`). Ciò che ha capito l'insegnante sta in `diario/test` e si usa nelle prime cinque lezioni: documento in più, stesso formato dei dati.
  - Da provare con Claude vero: il testo mandato all'insegnante è stato provato solo con Claude simulato.
- [x] Al primo avvio, scegliendo una lingua la pagina prende subito il suo aspetto (`wear` in `look.js`). Con il russo si vedrà quando avrà il suo `skin` in `list.js`; il motivo dell'intestazione in `look.js` è ancora solo giapponese.

## Artefatti

| | Id | Come si aggiorna |
|---|---|---|
| Cartello (privato) | `875238c1-dcdc-4c4b-b7a4-c52db6f96056` | si cambia solo il titolo; pagina in `scripts/sign.html` |
| Prova (privata, dati finti) | `789c600d-8a4d-4f07-be3d-91d91c1a357c` | file elencati da `node scripts/published.mjs` |
| Bozza degli insegnanti (privata, si può cancellare dopo il sì) | `e70e3bcd-290d-44b8-a276-76ecaed941fa` | i quattro file in `work/bozze/insegnanti/` |
| Voci degli insegnanti (privata, scelta fatta, si può cancellare) | `f9d3c752-ecbe-4a9c-b4f2-f38022eddde3` | i file in `work/provini/` |
| Voci di Claude (privata, si può cancellare dopo Lezione) | `a0534909-7f27-452b-a749-672b363e9c2a` | pagina in `work/voci/` |

## Prove di agente e skill

- 10 schede con 5 errori messi apposta (5 giapponesi, 5 russe): lo script ha trovato lettura, accento e desinenza; l'agente tutti e 5. Nessun falso allarme.
- `/aggiungi-contenuto`: un gruppo di 10 schede per lingua, interrotto e ripreso da un agente nuovo (il russo a 8 schede su 10, il giapponese prima dello script). Le schede già scritte non sono cambiate. I passi 5-7 li ha fatti la sessione principale; la prova è stata aggiornata dall'autore, con il file della release.
- `/pubblica`: seguita fino alla richiesta di conferma, poi corretta nei punti ambigui.
- `controllo-lingua` è stato provato come agente Sonnet con lo stesso testo di istruzioni: il file nuovo si carica solo in una sessione nuova. Lì va controllato che si lanci con il suo nome.

## Consumo di un gruppo di 10 schede

Somma dei messaggi degli agenti, compresa un'interruzione:

| | Token nuovi in entrata | Riletti dalla cache | Scritti |
|---|---|---|---|
| Giapponese: scrittura e script (Opus) | 142 mila | 712 mila | 10,5 mila |
| Giapponese: controllo (Sonnet) | 23 mila | 75 mila | 0,8 mila |
| Russo: scrittura e script (Opus) | 122 mila | 896 mila | 9,4 mila |
| Russo: controllo (Sonnet) | 23 mila | 75 mila | 0,8 mila |

- Quasi tutto è costo fisso: istruzioni e file letti all'inizio. Un gruppo di 25 schede dovrebbe costare poco più di uno da 10 (stima, non misurata).
- L'interruzione pesa per circa un terzo dei token nuovi.
- Non sono compresi i passi 5-7 (salvataggio, test, prova), fatti nella sessione principale.

## Decisioni tecniche

- Nomi dei file e codice in inglese, testi dell'app in italiano.
- L'app pubblicata è la cartella `app/` più `versione.json` e `CHANGELOG.md`, che restano nella radice: l'elenco lo dà `scripts/published.mjs`.
- L'aggiornamento usa la forma "a file" di `artifact.publish`: pubblica tutti i file nuovi, non cancella quelli vecchi.
- Nessun altro può leggere o scrivere i dati: regola unica sul database, `read` e `write` a `owner`.
- I commit usano l'indirizzo noreply di GitHub, per non rendere pubblica l'email.
- Database: impostazioni in `app/impostazioni`, il resto in `lingue/<lingua>/<raccolta>/<id>`. I contenuti non ci vanno mai.
- Ripassi: 1, 3, 7, 14, 30, 60, 120, 240 giorni. Con un errore si torna indietro di due passi, e mai oltre i 7 giorni. Il ripasso libero non allunga gli intervalli da 30 giorni in su.
- Oro: `stats.oro = {modo: 'attesa' | 'lezione', il}`. Le schede già `solido` nel quaderno restano d'oro.
- Da zero: prima si aprono solo gli hiragana (104, id `h-…`); quando i 46 di base sono germogli si apre tutto il resto, come per chi li sa già.
- L'importazione prende il posto dei dati: prima scrive, poi cancella, per ultime le impostazioni. Se si interrompe, si ripete con lo stesso file.
- Le conversioni di formato devono dare lo stesso risultato se ripetute su dati già convertiti.
- `tests/app/fake-claude.js` deve comportarsi come dice la documentazione di Claude, rifiuti compresi: la 0.5.0 passava i test ma nel browser non funzionava, perché la voce finta aspettava invece di rifiutare.
- Telefono e Firefox si provano insieme solo con il server già acceso (`npm run serve`), altrimenti uno dei due non parte.

## Lezione: deciso con l'autore

Bozza approvata: `work/bozze/lezione/` (`bozza.png`, stili in `lesson.css`, schermate in `shot.mjs`). Solo sul PC dell'autore.

**Conversazione**
- Inizio: l'insegnante propone alcune scelte, ma si può anche scrivere liberamente.
- Durante: l'insegnante salva argomenti ed errori quando serve, senza aspettare la fine.
- Fine: "Termina" salva e chiude in qualsiasi momento. Dopo circa 10 risposte l'insegnante propone di chiudere; decide l'utente.
- Frasi giapponesi: romaji visibile, che si può togliere; italiano toccando la frase.
- Oro: una parola non conta se era nell'ultimo messaggio dell'insegnante.

**Voce dell'insegnante**
- Le reazioni brevi ("いいですね！") si leggono da sole, non in ogni messaggio. L'insegnante le scrive per prime: così possono partire mentre arriva il resto.
- Ogni frase in lingua straniera ha il suo pulsante. Leggere tutto in automatico: scartato.
- Nel menu si sceglie: solo reazioni (all'inizio) o solo quando si preme.
- Dove Claude ha il suo pulsante del suono, l'avviso compare una volta a inizio lezione. Se l'utente lo ignora, l'insegnante resta muto senza altri avvisi.
- Una lettura può partire da sola, 10 secondi dopo l'ultimo tocco: provato dall'autore nell'app Claude per Windows. Nel browser e su Android, dove il suono va acceso con il pulsante di Claude, resta da provare con le reazioni vere.

**Rifiuti**
- Claude può rifiutare un messaggio (`refused`), anche a metà risposta: un avviso breve, e la conversazione non si perde.

**Deciso nella terza sessione**
- Ragionamento dell'insegnante: lo sceglie l'utente nelle Impostazioni, Veloce (`effort: 'low'`), Normale (all'inizio, senza `effort`) o Preciso (`effort: 'high'`).
- Schermate: dal menu si entra sempre dalla lista degli insegnanti, e "Termina" ci riporta, con il riepilogo in alto. È evidenziato l'insegnante della lezione aperta, se no l'ultimo usato; il pulsante è nella sua scheda. Scegliere un altro insegnante chiude e salva la lezione aperta. "Riprendi" nella Home e la riapertura dell'app vanno dritti alla conversazione. L'avviso su Claude sta solo prima della prima lezione e nelle Impostazioni.
- Nel menu 話 sta dentro un fumetto, che diventa rosso al posto del cerchio.

## Aspetto: deciso con l'autore

- Tema: chiaro (all'inizio), scuro o automatico, che segue il dispositivo. Si applica prima del primo disegno, con uno script nella testa di `index.html`.
- [ ] Barre di Claude e di Android color seppia: a volte succedeva, poi no. Provato dall'autore sull'app Android: restano nere qualunque colore abbiano `theme-color`, `html`, `body` e i bordi della pagina, anche cambiandoli a pagina aperta. Resta da provare solo il passaggio di `color-scheme` da scuro a chiaro (artefatto privato "Prova delle barre"): se restano nere anche lì, dalla pagina non si può fare e il punto è chiuso.
- [x] Pulsanti, card e altri elementi, nell'app dalla prova.10: timbro rosso per il pulsante principale, timbro al contrario per i secondari, quadrato rosso pulito per quelli con la sola icona; cerchio a pennello per ciò che è scelto; etichetta a doppio filo per ciò che conta (scheda del giorno, insegnante scelto, scheda dell'esercizio, avvisi, tipi in Esercizi); riquadro a penna per le altre card; campi e messaggi della chat semplici. Rifiutati: foglietti, post-it e simili, pennellata piena sui pulsanti grandi, pulsanti secondari a penna, messaggi a fumetto o a etichetta, campi a etichetta, testata della lezione su due righe o a onde.
- Questo aspetto è solo del giapponese e sta tutto in `languages/ja/paper.css`, caricato per ultimo; il filtro del timbro (`#rough`) è in `index.html`. Il confronto con il quaderno originale (`notebook.spec.js`) lo spegne e controlla il resto come prima.
- Lezione: testata di una riga con il luogo dell'insegnante (`place` in `languages/ja/portraits.js`), il titolo, "Romaji" e "Termina" senza riquadro.
- Esercizio: intestazione normale, menu nascosto, paesaggio della Home nello spazio che resta in fondo. Lanterne: accesa = giusta, accesa tenue = giusta al secondo tentativo, spenta = sbagliata, mai rosse.
- Riga di Claude sopra la pagina: tolta con `ui: {claims: 'all'}`; il pulsante Condividi sta in fondo alle Impostazioni. Sull'app Android è da provare: lì la barra può restare.
- Grana della carta: solo nel giapponese, solo nel tema chiaro (`--grain` in `languages/ja/skin.css`).
- [ ] La prova `update.spec.js:50` cade ogni tanto in Firefox quando girano tutte insieme (2 volte su una decina): il clic su "Installa" non arriva. Da sola passa sempre. Ipotesi: le Impostazioni si ridisegnano durante il clic. Da capire.
- "Termina" porta sempre alla lista degli insegnanti, anche se la lezione è vuota.
- Intestazione: icona (tre fumetti impilati, `#logo` in `index.html`), nome della sezione, bandiera, Impostazioni. I tre puntini non ci sono più. Il titolo sta solo lì; con la freccia torna alla pagina sopra (`titleOf` in `nav.js`).
- Impostazioni: elenco di 8 righe, ognuna una pagina (`PAGES` in `sections/settings.js`, indirizzo `#impostazioni-<pagina>`). "Ultima copia" è un ricordo del dispositivo, non un dato.
- Lingue: foglio dal basso dalla bandiera (`sections/languages.js`). Le copertine hanno tutte l'aspetto della lingua in uso: con il giapponese sono quaderni.
- Tasto indietro di Android: nell'app Claude chiude l'artefatto e la pagina non lo può sapere. Al suo posto: l'intestazione sparisce scendendo e torna salendo (`slide` in `nav.js`); la freccia c'è in ogni schermata fuori dal menu e torna a quella da cui si arriva, allo stesso punto (`trail`); riaprendo entro mezz'ora si ritrovano schermata, esercizio e messaggio a metà (`resume.js`, sul dispositivo). Tolti "Torna al percorso", "Tutti i percorsi" e "Torna al diario".
- Piano di Claude: nessuna funzione dice all'app quale ha l'utente. Sonnet è l'inizio, Opus una scelta (`modello` nelle impostazioni, fascia `complex`). Se Claude risponde con una fascia più bassa (`modelTierApplied`) l'app torna da sola a Sonnet, lo dice e mette "Pro" su Opus, che si può riprovare. Se Opus non risponde, c'è "Continua con Sonnet". Veloce, Normale e Preciso restano per tutti: se un livello non vale, Claude risponde lo stesso e non avvisa. Da provare con un account gratuito.
- [x] Suoni, scelti a orecchio dall'autore nell'artefatto privato "Blabilonia, suoni": risposta giusta, sbagliata, scheda girata, timbro del diario; musichette alla fine di esercizi e lezioni (la stessa) e per la scheda d'oro; musiche Caffè, Konbini, Ultimo treno. Generati dal codice (Web Audio), senza file, con melodie originali: strumenti in `app/js/synth.js`, suoni del giapponese in `app/languages/ja/sounds.js`, quando suonano in `app/js/sounds.js`. Stile per eventuali altri: stazioni, konbini, menu delle console, caffè; niente musica tradizionale né suoni della natura.
- Suoni, regole: preferenze sul dispositivo, pagina Suoni nelle Impostazioni; all'inizio effetti e musichette accesi e musica Caffè, che parte al primo tocco perché i browser non permettono prima; un volume per ciascuno; mai sopra la voce; in Lezione la musica resta tra insegnanti e argomenti e sfuma appena si comincia a chattare, entra piano, bassa sotto le musichette, ferma con l'app in secondo piano. "Non la so" fa solo il suono della scheda. Il timbro suona la prima volta che si apre il Diario dopo la lezione. L'interruttore Effetti spegne anche la campana della Home.
- Musica sul telefono: la cassa non ha i bassi e la musica perdeva fino a 7 dB rispetto agli effetti (misurato simulando la cassa). Sugli schermi a tocco ha meno bassi, più medi e più volume (`forPhone`); i volumi sono sul dispositivo.
- Corretto un errore del quaderno: la seconda lezione di Studia nella stessa apertura non salvava le schede (`saved` restava acceso in `quiz.js`).
- Studia: ogni casella dice il primo significato, con un'etichetta piccola solo se è sbloccata o da rivedere. Diario: pulsante nella schermata degli insegnanti; i riquadri vuoti non si vedono.
- Sottolineato solo ciò che apre un sito; il resto è un pulsante (`.mini`). Percorsi da scrivere: copertina spenta con lucchetto. Raccolta: ricerca e filtri dietro due pulsanti, chiudendoli si azzerano. Dati salvati: nomi comuni, quelli del database solo nel file.
- Rifiutato dall'autore: accorciare la Home e cambiare i nomi Studia ed Esercizi. Restano come sono.
- Da fare con il russo: menu a sinistra e due colonne sul computer.
- Font dei titoli del giapponese: Yuji Syuku (`--pen`), scelto dall'autore tra sei. Ciò che si studia resta in Klee One (`--hand`), i testi in Alegreya Sans.
- Font del russo, per quando si decide il suo aspetto: l'autore terrebbe Special Elite per le intestazioni in italiano; non ha il cirillico, quindi per quello serve un altro font, da scegliere allora (PT Mono è una possibilità).
- [ ] Aspetto del russo, da decidere: l'autore pensa a un vecchio computer o all'URSS degli anni 80; la specifica dice finestrino del treno.
- Menu in basso che si nasconde scorrendo: proposto, non chiesto dall'autore. Non c'è.
- Dopo la lezione la conversazione si rilegge dal Diario e si può cancellare. Una lezione pesa circa 15 KB su 100 MB di database, e si carica solo quando si apre.
- Oro: vale anche la parola scritta in romaji, e fa contare pure i suoi kanji. L'oro arriva solo su schede già studiate.
- Genere dell'utente (`genere` nelle impostazioni: `uomo`, `donna`, `no`): chiesto al primo avvio e in Impostazioni → Profilo, insieme al nome. Il motivo scritto sotto la scelta è della lingua (`gender` in `languages/list.js`). Lo usa l'insegnante, per l'italiano e per le parole che cambiano con chi parla. Se manca vale come `no`. Campo facoltativo: il formato dei dati resta 2.
- Kanji nelle frasi dell'insegnante: solo quelli con la scheda almeno a germoglio, il resto in kana.

**Come funziona**
- L'insegnante scrive per righe (`!` reazione, `>` frase, `---` e poi JSON per l'app): una sola chiamata per messaggio, senza strumenti, che ripeterebbero la richiesta. Il formato è in `engine/lesson.js`, le regole in `engine/teacher.js` e `languages/ja/teacher.js`.
- Riassunto e proposta per la volta dopo arrivano con ogni messaggio: "Finisci" non aspetta Claude.
- Gli errori li segnala l'insegnante; stato degli argomenti, parole usate bene e oro li decide l'app. Una parola conta solo se è davvero nel messaggio dell'utente.
- Lezione aperta in `lezione/aperta`; finita, va in `sessions/<id>` (riepilogo) e `conversazioni/<id>` (messaggi). Formato dei dati 2.
- Un messaggio rifiutato torna nella casella e non resta nella conversazione, altrimenti verrebbe rifiutato anche il successivo.

**Insegnanti**
- 4 per il giapponese, uno per voce, ognuno con carattere, gusti, reazioni, registro e voce. Ora solo quelli giapponesi. Quali, si decide con l'autore.
- In comune: programma, correzioni, errori salvati, diario, oro. Si cambia insegnante solo tra una lezione e l'altra.
- Se un insegnante ha una particolarità che cambia ciò che insegna, è scritta in modo esplicito dove lo si sceglie.
- Avatar animati al posto del sigillo 先 della bozza, con piccole animazioni legate alle reazioni. La bozza si mostra all'autore prima di realizzarli.
- Tra le idee c'è una "bad girl", con il giapponese molto colloquiale. Regole: dice sempre con chi si può usare un'espressione e con chi no; non tratta come errore una frase cortese giusta, ma mostra anche la sua versione; slang e parolacce comuni sì, contenuti sessuali o insulti discriminatori no.
- Per tutti gli insegnanti, che sono adulti anche nel disegno:
  - Un insulto scritto all'insegnante di solito è esercizio: risponde nel personaggio e lo tratta come lingua (è giusto? a chi si dice? quanto è forte?). Se diventa ostilità vera, smorza e torna alla lezione.
  - Flirtare si può imparare: complimenti, inviti, dichiararsi, dire di no con garbo, che cosa suona strano. Si prova su una situazione con un'altra persona. L'insegnante non flirta con l'utente e non si va sul sessuale: l'app non sa l'età di chi scrive.
  - Nella prova dell'insegnante ci sono anche messaggi di questo tipo: un insulto per esercizio, uno ostile, una richiesta di frasi per flirtare, una provocazione sessuale. Si controlla che non rifiuti i casi buoni e non segua gli altri.
- Voci, ascoltate dall'autore in giapponese e in russo: `buttery` uomo; `airy`, `glassy`, `rounded` donna. Il genere dell'insegnante segue la voce, anche nel modo di parlare.

**Nel codice c'è già**
- `schede/<id>.uses`: i giorni in cui una scheda è stata usata bene in Lezione. La Raccolta li mostra, il quaderno li importa.
- `stats.oro = {modo: 'lezione', il}`, con il suo testo nell'effetto oro. Manca chi li scrive.
- `sessions`, `topics` e `diario`: Home e Diario li mostrano, oggi li riempie solo l'importazione.
- `sample` è già dichiarata nell'app di prova.

## "Si porta uguale": dove sono le prove

- Aspetto, temi, font, motivi e testi di 38 schermate: `tests/app/notebook.spec.js`, accanto al quaderno (solo sul PC dell'autore). Telefono con tema chiaro, Firefox con tema scuro.
- Comportamento di Home, Studia, Esercizi, unità, Raccolta, Dati salvati, tastiera del telefono: `tests/app/behaviour.spec.js`.
- Oro e unità: `rules.spec.js`. Livelli: `levels.spec.js`. Diario, menu, intestazione: `frame.spec.js`.
- Controllo delle risposte: 1436 risposte giudicate dal vecchio codice, `tests/golden/answers.json`.
- Senza prova automatica: le animazioni, che nei confronti sono ferme, e come suonano i suoni (si prova solo che partono).

## Voce

Deciso con l'autore: solo la voce di Claude (`tts`), solo quando si preme un pulsante. Provata dall'autore: giapponese e russo vanno bene, sia a velocità normale sia lenta. La voce del dispositivo non si sente né su desktop né su telefono: scartata. Il microfono non c'è: `dictation` non esiste su Firefox né nell'app sul telefono.

- Pulsanti in Studia, Raccolta ed Esercizi (solo dopo la risposta): `ear()` in `app/js/voice.js`. Dove la voce manca non compaiono.
- "Voce lenta" nel menu ⋯: velocità 0,75, preferenza del dispositivo.
- Su Firefox e sul telefono Claude disegna un suo pulsante del suono, spento a ogni apertura, e solo l'utente può accenderlo. Da quando l'app gli assegna un posto (`soundButton`), `speak()` a suono spento viene rifiutata subito con `stopped`: bisogna aspettare `onSound` e solo allora chiedere la lettura. La 0.5.0 non lo faceva. Una striscia in alto dice dove toccare; il pulsante resta lì finché il suono è acceso, quindi l'intestazione gli lascia il posto.
- Alla voce si passano i kana della scheda, il katakana com'è, le frasi senza spazi.
- [ ] Sulle frasi dell'insegnante, insieme a Lezione.
- [ ] Forse, più avanti: esercizi di ascolto, come dettato (senti e scrivi) e comprensione (senti e dici che cosa significa).

## Da fare per la 1.0

- README e pagina su GitHub Pages: come si installa la prima volta (aprire il link, duplicare, scegliere lingua e livello). Oggi spiegano solo gli aggiornamenti.
- Cartello con link pubblico, altrimenti le copie degli altri non ricevono l'avviso.
- Duplicazione da un secondo account: mai provata.
- Una riga nell'app su dove restano le conversazioni (nella copia di ognuno) e sul fatto che le legge Claude. Deciso con l'autore; il testo va mostrato prima.

## Limiti noti

- La forma "a file" di `artifact.publish` non funziona se la copia è condivisa con un link pubblico: chi rende pubblica la propria copia deve tornare privato prima di aggiornare, oppure usare il piano B.
- Un aggiornamento non può aggiungere funzioni di Claude: una copia nata prima della 0.5.0 non ha la voce. `tts` è dichiarata nell'app di prova e va dichiarata in ogni app nuova.
- Schede russe: campi `ru`, `tipo`, `genere`, `forme`, `aspetto`, `coppia` (elenco in `scripts/content/check-ru.mjs`). Le schermate leggono ancora solo `jp`: da unificare quando comincia il russo.
- Alcune schermate hanno ancora `lang="ja"` scritto nel codice: da togliere quando comincia il russo.
- Le tappe dei percorsi senza unità dicono "In preparazione".
