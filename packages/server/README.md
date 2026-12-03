# @mtc/server

Servizio HTTP (Express) che genera i PDF con `@mtc/pdf-core` e un Chromium headless di Playwright.
Serve alla versione web quando l'esportazione dal browser è attiva; l'app desktop genera i PDF da sola.

## Comandi

| Comando | Effetto |
|---|---|
| `pnpm dev:server` | Avvio in sviluppo sulla porta 3001 |
| `pnpm --filter @mtc/server build` | Build in `dist/server.js` |

## API

| Rotta | Corpo | Risposta |
|---|---|---|
| `POST /api/pdf/generate` | `ChapterPdfRequest` (`@mtc/shared`) | Il PDF del capitolo |
| `POST /api/pdf/generate-book` | `BookPdfRequest` | Il PDF del libro intero |

## Variabili d'ambiente

| Variabile | Effetto |
|---|---|
| `PORT` | Porta (predefinita 3001) |
| `MAX_BODY_SIZE` | Dimensione massima della richiesta (predefinita `100mb`) |
| `PDF_FONTS_DIR` | Cartella dei font (predefinita `../app/src/assets/fonts`) |
| `PDF_CAPTURE_DIR` | Se impostata, salva ogni richiesta ricevuta: serve ai test di regressione |
| `PDF_DEBUG`, `PDF_DEBUG_DIR` | Salvataggio dell'HTML inviato a Chromium (vedi `src/services/pdfEngine.ts`) |
