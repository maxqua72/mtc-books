# @mtc/desktop

App desktop di MTC Books (Electron). Carica l'editor di `@mtc/app` e aggiunge ciò che il browser non può fare:
file `.mtcbook` su disco con salvataggio automatico, esportazione PDF locale, motore di analisi UCI,
controllo ortografico con lingue a scelta, aggiornamenti automatici.

## Comandi

| Comando | Effetto |
|---|---|
| `pnpm --filter @mtc/desktop dev` | Avvia Electron sul server di sviluppo dell'app (`pnpm dev:app` deve essere attivo) |
| `pnpm --filter @mtc/desktop start` | Build dell'app e avvio con la build compilata (`--dist`) |
| `pnpm --filter @mtc/desktop test` | Test `src/**/*.test.ts` (`node:test` con `tsx`) |
| `pnpm --filter @mtc/desktop render:payload <payload.json> <chapter\|book> <out.pdf>` | Genera un PDF da una richiesta salvata, senza interfaccia |
| `pnpm --filter @mtc/desktop probe` | Prova un motore UCI da riga di comando |
| `pnpm --filter @mtc/desktop dist` | Installer Windows senza pubblicarlo |
| `pnpm --filter @mtc/desktop icons` | Rigenera `build/icon.png` e `build/icon.ico` da `build/icon.svg` |

`scripts/copy-assets.mjs` copia font e pdf.js in `resources/` prima di ogni build.

## Struttura

| Percorso | Contenuto |
|---|---|
| `src/main/index.ts` | Avvio dell'app |
| `src/preload/index.ts` | Il ponte `window.mtcDesktop`, unica API visibile alla pagina |
| `src/main/files.ts` | Aprire e salvare i libri |
| `src/main/pdf/` | Esportazione PDF con il Chromium di Electron e `@mtc/pdf-core` |
| `src/main/engine/` | Motore UCI |
| `src/main/updater.ts` | Aggiornamenti |

Descrizione completa: [docs/architettura.md](../../docs/architettura.md#lapp-desktop-packagesdesktopsrc).
