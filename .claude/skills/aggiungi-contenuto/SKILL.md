---
name: aggiungi-contenuto
description: Prepara nuovi gruppi di schede di giapponese o russo per Blabilonia, li controlla con dizionari e agente, li salva e aggiorna l'app di prova. Usala quando l'autore chiede di aggiungere parole, kanji, schede o unità di grammatica.
argument-hint: "[ja|ru] [numero di gruppi]"
---

# Aggiungere contenuti

Argomenti: lingua (`ja` o `ru`) e numero di gruppi. Senza numero: un gruppo solo. Un gruppo ha 20-30 schede, salvo che l'autore dica quante. Le unità di grammatica si fanno una per volta.

Tutto lo stato è nei file, mai solo nella conversazione. Ogni gruppo ha una cartella `work/bozze/<lingua>-<livello>-<tema>/` con:
- `schede.json`: la bozza, nel formato dei file pubblicati;
- `stato.json`: `{"lingua", "file", "tema", "passo", "schede", "inizio"}`. `passo` è l'ultimo finito: `scelte`, `scritte`, `script`, `agente`, `salvate`, `prova`.

## 0. Riprendere

Guarda in `work/bozze/`. Se c'è un gruppo della lingua con `passo` diverso da `prova`, riparti da lì: leggi `schede.json` e fai solo i passi che mancano. Non riscrivere le schede già fatte. Dillo all'autore in una riga.

## 1. Scegliere

- Guarda che cosa c'è già in `app/languages/<lingua>/content/<livello>/`.
- `node scripts/check-content.mjs <lingua> --mancano 60` elenca ciò che manca, dal più frequente.
- Scegli per il livello in corso (l'ordine è nella specifica, "Dati e contenuti") parole utili a un principiante, con un tema comune. Niente doppioni.
- Giapponese: una parola con kanji va in `needs` con gli id dei suoi kanji, che devono già esistere. Altrimenti scrivila in kana, o aggiungi prima i kanji. Russo: lettere già introdotte, dove possibile; verbi a coppie.
- Crea la cartella, `stato.json` con l'elenco in `schede` (id e parola) e `passo: "scelte"`.

## 2. Scrivere

- Cinque o dieci schede alla volta, salvando `schede.json` ogni volta: è ciò che permette di riprendere. Alla fine `passo: "scritte"`.
- Copia i campi da schede pubblicate dello stesso tipo. I campi obbligatori sono in `scripts/content/check-<lingua>.mjs`. `n` continua dal più alto dello stesso tipo.
- Id nuovi, mai usati prima: `w-` parole in kana o russe, `c-` parole con kanji, `k-` kanji, `t-` katakana.
- Italiano naturale e corto. Esempi che un madrelingua direbbe, con parole già note. In `note` una cosa sola e solo se serve. Mai dire "sempre" o "mai" di una regola con eccezioni.
- Russo: accento acuto (U+0301) su ogni parola con più di una vocale, tranne con ё.
- Scrivi con gli strumenti per i file, mai con redirezioni della shell.

## 3. Script

`node scripts/check-content.mjs <lingua> work/bozze/<gruppo>/schede.json`

Correggi e ripeti finché non segnala niente. Se sei sicuro che il dizionario non basti, aggiungi l'avviso in `scripts/content/accepted.json` con il motivo. Poi `passo: "script"`.

## 4. Agente

Lancia l'agente `controllo-lingua` dandogli solo il percorso di `schede.json`. Nessuna spiegazione delle tue scelte.

- `errore`: se ha ragione correggi e rifai il passo 3. Se non ne sei certo, trattalo come dubbio.
- `dubbio`: sposta la scheda in `da-controllare/<lingua>.json`, con il campo `dubbio` e il motivo. Non si pubblica.
- Schede corrette dopo l'agente: ripassagliele una volta, solo quelle. Poi `passo: "agente"`.

## 5. Salvare

- Aggiungi le schede al file pubblicato, in fondo, senza toccare le altre.
- `npm run check`, poi i test del browser: `npx playwright test --project=phone` e `npx playwright test --project=firefox` insieme.
- Un test che confronta il numero di schede può cambiare solo se il numero nuovo è quello giusto. Mai cambiare una risposta attesa.
- Una riga in `CHANGELOG.md`, sotto la versione che non è ancora uscita, e se non c'è creala alzando `app` in `versione.json`.
- Un commit per gruppo e push. Poi `passo: "salvate"`.

## 6. Prova

- Alza il numero di `prova` in `versione.json`, nello stesso commit del punto 5.
- Aggiorna l'artefatto di prova (id in `PIANO.md`) con `publish_files`: i file cambiati tra quelli di `node scripts/published.mjs`, con `base_version` appena letta. Mai toccare il suo database.
- Guarda l'app con uno screenshot. Poi `passo: "prova"`.

## 7. Dire all'autore

In tre o quattro righe: quante schede e quali, quante in `da-controllare` e perché, che cosa ha trovato l'agente. Annota i consumi in `PIANO.md` se l'autore li chiede.
