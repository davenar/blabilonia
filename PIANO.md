# Piano

Si aggiorna dopo ogni passaggio: una sessione nuova riprende da qui. Il progetto è descritto in `Blabilonia-specifica.md`.

## Stato della prima sessione

- [x] 1. Repository, licenze, CLAUDE.md, piano, versione.
- [ ] 2. Prima schermata nella prova, con i test. *(scritta e testata, da pubblicare)*
- [ ] 3. Prova dell'aggiornamento, del cartello e della pagina su GitHub Pages.
- [ ] 4. Porting del quaderno: esercizi e Studia, Home, Percorsi, Raccolta, il resto.
- [ ] 5. Agente e skill, con le prove.
- [ ] 6. Consumo di un gruppo di schede.

## Artefatti

| | Id | Come si aggiorna |
|---|---|---|
| Cartello (privato) | `875238c1-dcdc-4c4b-b7a4-c52db6f96056` | si cambia solo il titolo; pagina in `scripts/sign.html` |
| Prova (privata) | da creare | file elencati da `node scripts/published.mjs` |

## Decisioni tecniche

- Nomi dei file e codice in inglese, testi dell'app in italiano.
- L'app pubblicata è la cartella `app/` più `versione.json` e `CHANGELOG.md`, che restano nella radice: l'elenco lo dà `scripts/published.mjs`.
- L'aggiornamento usa la forma "a file" di `artifact.publish`: pubblica tutti i file nuovi, non cancella quelli vecchi.
- Nessun altro può leggere o scrivere i dati: regola unica sul database, `read` e `write` a `owner`.
- I commit usano l'indirizzo noreply di GitHub, per non rendere pubblica l'email.

## Limiti noti

- La forma "a file" di `artifact.publish` non funziona se la copia è condivisa con un link pubblico: chi rende pubblica la propria copia deve tornare privato prima di aggiornare, oppure usare il piano B.
