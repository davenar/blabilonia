# Piano

Si aggiorna dopo ogni passaggio: una sessione nuova riprende da qui. Il progetto è descritto in `Blabilonia-specifica.md`.

## Stato della prima sessione

- [x] 1. Repository, licenze, CLAUDE.md, piano, versione.
- [x] 2. Prima schermata nella prova, con i test.
- [x] 3. Prova dell'aggiornamento, del cartello e della pagina su GitHub Pages. Fatta anche dall'autore nell'app vera: dalla 0.3.0 alla 0.4.1, dati conservati.
- [x] 4. Porting del quaderno e cambi previsti.
- [x] 5. Agente e skill, con le prove.
- [x] 6. Consumo di un gruppo di schede.

**Seconda sessione, in corso:** prova della voce, poi sezione Lezione per il giapponese.

- [ ] Voce: la prova è nell'app di prova (pulsante "Prova voce"). Si aspetta che cosa sente l'autore sul telefono e su Firefox.
- [ ] Lezione: bozza grafica mostrata all'autore (`work/bozze/lezione/`), si aspetta il sì. Poi la realizzazione, le prove dell'insegnante e "Fammi un test".

## Artefatti

| | Id | Come si aggiorna |
|---|---|---|
| Cartello (privato) | `875238c1-dcdc-4c4b-b7a4-c52db6f96056` | si cambia solo il titolo; pagina in `scripts/sign.html` |
| Prova (privata, dati finti) | `789c600d-8a4d-4f07-be3d-91d91c1a357c` | file elencati da `node scripts/published.mjs` |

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

## Lezione: deciso con l'autore

- Inizio: l'insegnante propone alcune scelte, ma si può anche scrivere liberamente.
- Durante: l'insegnante salva argomenti ed errori quando serve, senza aspettare la fine.
- Fine: "Finisci" salva e chiude in qualsiasi momento. Dopo circa 10 risposte l'insegnante propone di chiudere; decide l'utente.
- Frasi giapponesi: romaji visibile, che si può togliere; italiano toccando la frase.
- Oro: una parola non conta se era nell'ultimo messaggio dell'insegnante.

## "Si porta uguale": dove sono le prove

- Aspetto, temi, font, motivi e testi di 38 schermate: `tests/app/notebook.spec.js`, accanto al quaderno (solo sul PC dell'autore). Telefono con tema chiaro, Firefox con tema scuro.
- Comportamento di Home, Studia, Esercizi, unità, Raccolta, Dati salvati, tastiera del telefono: `tests/app/behaviour.spec.js`.
- Oro e unità: `rules.spec.js`. Livelli: `levels.spec.js`. Diario, menu, intestazione: `frame.spec.js`.
- Controllo delle risposte: 1436 risposte giudicate dal vecchio codice, `tests/golden/answers.json`.
- Senza prova automatica: le animazioni, che nei confronti sono ferme, e come suonano i suoni (si prova solo che partono).

## Voce

Deciso con l'autore: l'app legge parole e frasi, solo quando si preme un pulsante. Il microfono non c'è: la funzione `dictation` non esiste su Firefox né nell'app sul telefono.

- La prova sta in `scripts/trial/` e non fa parte dei file pubblicati: la aggiunge `node scripts/trial/page.mjs`. Finché l'autore non ha scelto, la prova si aggiorna con quell'elenco di file, non con `published.mjs`. `tts` è già dichiarata nell'app di prova.
- [ ] Prova nell'app di prova, su poche schede: funzione `tts` di Claude e, per confronto, voce del dispositivo (`speechSynthesis`). L'autore ascolta sul telefono e su Firefox e decide. Da capire: se `tts` funziona lì (la documentazione si contraddice), se legge giapponese e russo, se rispetta gli accenti russi. Al giapponese si passano i kana.
- [ ] Se va bene: pulsante in Studia, Raccolta e sulle frasi dell'insegnante. Negli Esercizi compare solo dopo la risposta, altrimenti la suggerisce. Dove la voce manca, niente pulsante.
- [ ] Forse, più avanti e solo se la voce è buona: esercizi di ascolto, come dettato (senti e scrivi) e comprensione (senti e dici che cosa significa).

## Da fare per la 1.0

- README e pagina su GitHub Pages: come si installa la prima volta (aprire il link, duplicare, scegliere lingua e livello). Oggi spiegano solo gli aggiornamenti.
- Cartello con link pubblico, altrimenti le copie degli altri non ricevono l'avviso.
- Duplicazione da un secondo account: mai provata.

## Limiti noti

- La forma "a file" di `artifact.publish` non funziona se la copia è condivisa con un link pubblico: chi rende pubblica la propria copia deve tornare privato prima di aggiornare, oppure usare il piano B.
- Un aggiornamento non può aggiungere funzioni di Claude: la lettura ad alta voce (`tts`) va dichiarata prima della 1.0, se la prova va bene.
- Schede russe: campi `ru`, `tipo`, `genere`, `forme`, `aspetto`, `coppia` (elenco in `scripts/content/check-ru.mjs`). Le schermate leggono ancora solo `jp`: da unificare quando comincia il russo.
- Alcune schermate hanno ancora `lang="ja"` scritto nel codice: da togliere quando comincia il russo.
- Le tappe dei percorsi senza unità dicono "In preparazione".
