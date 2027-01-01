---
name: pubblica
description: Pubblica una versione di Blabilonia per tutti - app pubblica, copia dell'autore, release e cartello.
disable-model-invocation: true
---

# Pubblicare una versione

Gli id sono in `PIANO.md`, tabella "Artefatti". Se manca l'app pubblica o la copia dell'autore, fermati e dillo: la prima volta le crea l'autore o dà il suo sì, e solo lui può condividere un link.

## 1. Proposta

Senza cambiare niente:
- leggi `versione.json`, l'ultimo tag (`git describe --tags --abbrev=0`) e le release (`gh release list`), pre-release comprese;
- `git log <ultimo tag>..HEAD --oneline` e la voce nuova di `CHANGELOG.md`;
- proponi il numero: terza cifra per correzioni, seconda per contenuti o funzioni, prima per cambi grandi. Dev'essere più alto di tutte le release e i tag.

Mostra: numero, righe del changelog, che cosa verrà toccato (app pubblica, copia dell'autore, release, cartello). Poi chiedi conferma e **fermati**. Vai avanti solo con un sì scritto dall'autore dopo questa domanda.

## 2. Riprendere

Lo stato si legge da fuori, non dalla memoria. Per il numero scelto guarda, in quest'ordine, che cosa è già fatto: commit con il numero in `versione.json`, tag, app pubblica, copia dell'autore, release, cartello. Riparti dal primo che manca.

## 3. Controlli prima

Se uno non passa, fermati:
- `git status` pulito, `main` uguale a `origin/main`;
- numero più alto dell'ultima release, voce nel changelog;
- `npm run check`;
- `npx playwright test --project=phone` e `npx playwright test --project=firefox`, insieme;
- niente in `da-controllare/` che sia anche nei file pubblicati.

## 4. Pubblicare

1. Numero in `versione.json`, commit, push. Tag `v<numero>` su quel commit, push del tag.
2. `node scripts/make-update.mjs`, che scrive `work/release/blabilonia-aggiornamento.json`.
3. App pubblica: `publish_files` con tutti i file di `node scripts/published.mjs`, `base_version` appena letta e `shared_live` come lo riporta `get_artifact`.
4. Copia dell'autore: gli stessi file. Mai il suo database.
5. Release definitiva con `gh release create v<numero> --verify-tag`, titolo `Blabilonia <numero>`, le righe del changelog e il file di aggiornamento. Una release non si modifica e non si rifà: se è sbagliata, ne esce un'altra.
6. Per ultimo il cartello: si cambia solo il titolo in `Blabilonia, versione <numero>`.

## 5. Controlli dopo

Numero uguale in: app pubblica, copia dell'autore (`read_file` di `versione.json`), tag, release, cartello. Scarica il file da `releases/latest/download/blabilonia-aggiornamento.json` e confronta lo sha256 con quello locale. Apri `https://davenar.github.io/blabilonia/?v=<numero precedente>`: deve proporre la nuova.

Aggiorna `PIANO.md` e di' all'autore che cosa è fatto, in poche righe.
