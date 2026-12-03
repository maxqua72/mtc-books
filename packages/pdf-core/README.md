# @mtc/pdf-core

Trasforma l'HTML del libro preparato dall'app in un PDF: documento completo con font e numeri di pagina,
indice con i numeri delle pagine reali, pagina bianca per il fronte/retro.

Non dipende da un browser preciso: chi lo usa fornisce un `PdfRenderer` (`src/types.ts`) che apre una pagina
Chromium. Il desktop usa Electron (`packages/desktop/src/main/pdf/electronRenderer.ts`), il server Playwright
(`packages/server/src/adapters/playwright/playwrightRenderer.ts`).

## File

| File | Contenuto |
|---|---|
| `src/api.ts` | `createPdfEngine`: esportazione di un capitolo o del libro intero |
| `src/render.ts` | `renderPdf`, unico percorso di rendering; due passate per il libro intero |
| `src/documentHtml.ts` | Documento HTML completo e regole `@page` dei numeri di pagina |
| `src/toc.ts` | Ricerca delle pagine dei titoli e delle partite nel PDF della prima passata, numeri nell'indice |
| `src/fonts.ts` | `@font-face` dei font del libro |
| `src/pageFormats.ts` | Opzioni di pagina per Chromium |

Il funzionamento è descritto in [docs/architettura.md](../../docs/architettura.md#il-percorso-del-pdf).
Regole di dipendenza: niente Electron, Playwright, file system o app (`pnpm check:boundaries`).
