---
name: pubblica
description: Pubblica una versione di Blabilonia per tutti - app pubblica, copia dell'autore, release e cartello.
disable-model-invocation: true
---

# Pubblicare una versione

Gli id sono in `PIANO.md`, tabella "Artefatti". Se manca l'app pubblica o la copia dell'autore, prepara lo stesso la proposta e chiedi, nella stessa domanda, se crearle: nascono private, con le stesse funzioni dichiarate dalla prova, e vanno aggiunte a `PIANO.md`. Solo l'autore può condividere un link, e il primo è quello della `1.0.0`. Prima della 1.0 si fanno solo pre-release: se l'autore vuole altro, lo deve dire.

## 1. Proposta

Senza cambiare niente:
- leggi `versione.json`, l'ultimo tag (`git describe --tags --abbrev=0`) e le release (`gh release list`), pre-release comprese;
- `git log <ultimo tag>..HEAD --oneline` e la voce nuova di `CHANGELOG.md`;
- proponi il numero: terza cifra per correzioni, seconda per contenuti o funzioni, prima per cambi grandi. Dev'essere più alto di tutte le release e i tag. Se `versione.json` ha già un numero più alto, è quello.
- guarda se tra i commit c'è qualcosa che l'utente vede e che manca nel changelog, e proponi la riga;
- guarda chi può leggere il cartello (`get_artifact`): finché è privato l'avviso arriva solo all'autore, dillo.

Mostra: numero, righe del changelog, che cosa verrà toccato (app pubblica, copia dell'autore, release, cartello). Poi chiedi conferma e **fermati**. Vai avanti solo con un sì scritto dall'autore dopo questa domanda.

## 2. Riprendere

Lo stato si legge da fuori, non dalla memoria. Per il numero scelto guarda, in quest'ordine, che cosa è già fatto: commit con il numero in `versione.json`, tag, app pubblica, copia dell'autore, release, cartello. Riparti dal primo che manca. Se il tag c'è già, si pubblica esattamente quel commit: se HEAD è andato avanti, usa una copia di lavoro del tag (`git worktree add work/release/v<numero> v<numero>`). In una ripresa il controllo "più alto dell'ultima release" non vale per il numero che stai finendo.

## 3. Controlli prima

Se uno non passa, fermati:
- `git status` pulito, `main` uguale a `origin/main`;
- numero più alto dell'ultima release, voce nel changelog;
- `npm run check`;
- `npx playwright test --project=phone` e `npx playwright test --project=firefox`, insieme;
- niente in `da-controllare/` che sia anche nei file pubblicati. Se la cartella non c'è, va bene.

## 4. Pubblicare

1. Numero in `versione.json`, se non c'è già, e commit. Push. Tag `v<numero>` su HEAD, cioè sul commit controllato al punto 3, e push del tag.
2. `node scripts/make-update.mjs`, che scrive `work/release/blabilonia-aggiornamento.json`.
3. App pubblica: `publish_files` con tutti i file di `node scripts/published.mjs`, `base_version` appena letta e, se è condivisa, `shared_live` e `artifact_title` come li riporta `get_artifact`. File tolti dall'app: elencali in `remove`. Il campo `prova` di `versione.json` resta com'è: l'app non lo mostra.
4. Copia dell'autore: gli stessi file. Mai il suo database.
5. Release definitiva con `gh release create v<numero> --verify-tag`, titolo `Blabilonia <numero>`, le righe del changelog e il file di aggiornamento. Una release non si modifica e non si rifà: se è sbagliata, ne esce un'altra.
6. Per ultimo il cartello: si cambia solo il titolo in `Blabilonia, versione <numero>`, con `publish_files`: `title` nuovo e, come unico file, `index.html` da `scripts/sign.html`.

## 5. Controlli dopo

Numero uguale in: app pubblica, copia dell'autore (`read_file` di `versione.json`), tag, release, cartello. Scarica il file da `releases/latest/download/blabilonia-aggiornamento.json` e confronta lo sha256 con quello locale. Apri `https://davenar.github.io/blabilonia/?v=<numero precedente>`: deve proporre la nuova.

Aggiorna `PIANO.md` e di' all'autore che cosa è fatto, in poche righe.
