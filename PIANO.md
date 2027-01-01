# Piano

Si aggiorna dopo ogni passaggio: una sessione nuova riprende da qui. Il progetto è descritto in `Blabilonia-specifica.md`.

## Stato della prima sessione

- [x] 1. Repository, licenze, CLAUDE.md, piano, versione.
- [x] 2. Prima schermata nella prova, con i test.
- [ ] 3. Prova dell'aggiornamento, del cartello e della pagina su GitHub Pages. *(superata con Claude simulato; con il vero Claude la fa l'autore, su telefono e Firefox)*
- [x] 4. Porting del quaderno e cambi previsti.
- [ ] 5. Agente e skill, con le prove.
- [ ] 6. Consumo di un gruppo di schede.

## Artefatti

| | Id | Come si aggiorna |
|---|---|---|
| Cartello (privato) | `875238c1-dcdc-4c4b-b7a4-c52db6f96056` | si cambia solo il titolo; pagina in `scripts/sign.html` |
| Prova (privata, dati finti) | `789c600d-8a4d-4f07-be3d-91d91c1a357c` | file elencati da `node scripts/published.mjs` |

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

## "Si porta uguale": dove sono le prove

- Aspetto, temi, font, motivi e testi di 38 schermate: `tests/app/notebook.spec.js`, accanto al quaderno (solo sul PC dell'autore). Telefono con tema chiaro, Firefox con tema scuro.
- Comportamento di Home, Studia, Esercizi, unità, Raccolta, Dati salvati, tastiera del telefono: `tests/app/behaviour.spec.js`.
- Oro e unità: `rules.spec.js`. Livelli: `levels.spec.js`. Diario, menu, intestazione: `frame.spec.js`.
- Controllo delle risposte: 1436 risposte giudicate dal vecchio codice, `tests/golden/answers.json`.
- Senza prova automatica: le animazioni, che nei confronti sono ferme, e come suonano i suoni (si prova solo che partono).

## Limiti noti

- La forma "a file" di `artifact.publish` non funziona se la copia è condivisa con un link pubblico: chi rende pubblica la propria copia deve tornare privato prima di aggiornare, oppure usare il piano B.
- Un aggiornamento non può aggiungere funzioni di Claude. Voce (lettura e dettatura) non è dichiarata: se servirà a Lezione, va aggiunta prima della 1.0.
- Alcune schermate hanno ancora `lang="ja"` scritto nel codice: da togliere quando comincia il russo.
- Le tappe dei percorsi senza unità dicono "In preparazione".
