# Istruzioni per il progetto

- Il manuale utente è in `packages/manual` (Markdown, VitePress), in italiano e in inglese (`packages/manual/en`, stessi nomi di pagina). Quando una modifica cambia ciò che l'utente vede o fa, aggiorna la pagina del manuale in entrambe le lingue nello stesso commit, usando le etichette esatte dell'interfaccia.
- I testi dell'interfaccia non si scrivono nei componenti: vanno in `packages/shared/src/i18n/it.ts` e `en.ts` (`t()` per l'interfaccia, `bt()` per i testi stampati nel libro). Vedi `docs/pacchetti-lingua.md`.
- Se una modifica cambia l'aspetto di una schermata, aggiorna `packages/manual/scripts/capture.mjs` se serve e segnala di rigenerare gli screenshot.
- Nel manuale non descrivere dettagli tecnici e segnala con un riquadro `::: info` le funzioni solo desktop.
- Prima del commit esegui i comandi elencati nel README, sezione «Verifica prima del commit».
- La documentazione tecnica è in `docs/` (indice in `docs/README.md`). Se una modifica cambia la struttura del codice aggiorna `docs/architettura.md`; se cambia il file `.mtcbook` aggiorna `docs/formato-mtcbook.md`, nello stesso commit.
- Ogni file nuovo comincia con un commento che ne dice lo scopo; nel codice spiega il perché delle scelte non ovvie. Le funzioni esportate di `desktop`, `pdf-core`, `server` e `shared` hanno un JSDoc.
