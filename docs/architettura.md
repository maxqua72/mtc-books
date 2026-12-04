# Architettura di MTC Books

Questo documento descrive come è fatto il codice: pacchetti, dati, percorso del PDF, app desktop.
Per il formato del file vedi [formato-mtcbook.md](./formato-mtcbook.md); per installare, provare e
rilasciare vedi il [README](../README.md).

## Pacchetti

Monorepo pnpm (`pnpm-workspace.yaml`), tutto in TypeScript.

| Pacchetto | Ruolo | Gira in |
|---|---|---|
| `packages/app` (`@mtc/app`) | L'editor: Vue 3, Pinia, Tiptap. È la stessa app nel browser e nel desktop | Browser / finestra Electron |
| `packages/desktop` (`@mtc/desktop`) | Guscio Electron: file su disco, PDF locale, motore UCI, aggiornamenti | Processo principale di Electron |
| `packages/pdf-core` (`@mtc/pdf-core`) | Dall'HTML del libro al PDF: documento completo, numeri di pagina, indice | Node, con un «renderer» Chromium fornito da chi lo usa |
| `packages/server` (`@mtc/server`) | Servizio HTTP che genera il PDF con Playwright (usato dalla versione web quando è attivo) | Node |
| `packages/shared` (`@mtc/shared`) | Tipi e costanti comuni: IPC, PDF, motore, formati di pagina, versione del formato, testi tradotti (`i18n/`) | Ovunque |
| `packages/manual` (`@mtc/manual`) | Manuale utente (VitePress), screenshot e libro di esempio | Build statica |

### Regole di dipendenza

`scripts/check-boundaries.mjs` (comando `pnpm check:boundaries`) controlla gli import:

- `app` non importa Node, Electron, Playwright, Express, `pdf-core` né `server`: deve funzionare in un browser;
- `shared` non importa nulla di specifico (niente Node, Vue, Pinia o altri pacchetti `@mtc/`);
- `pdf-core` non conosce Electron, Playwright, il file system né l'app: riceve dall'esterno il renderer;
- `server` non usa Electron né l'app; `desktop` non usa l'app né il server.

`app` comunica con il desktop solo attraverso il ponte del preload (`window.mtcDesktop`), i cui tipi
stanno in `shared/src/ipc.ts`.

## L'app (`packages/app/src`)

| Cartella | Contenuto |
|---|---|
| `components/` | Componenti Vue: editor, barra degli strumenti, scacchiera e console, finestre |
| `i18n/` | Lingua dell'interfaccia e del libro, `t()` e `bt()`, pacchetti lingua importati |
| `extensions/` | Estensioni Tiptap: nodi del documento (diagrammi, alberi, tabelle, riferimenti) e plugin |
| `stores/` | Store Pinia; `stores/book/` contiene i moduli dello store del libro |
| `composables/` | Logica riusabile dei componenti (editor, esportazione, import PGN, salvataggio) |
| `utils/` | Funzioni pure, quasi tutte con test in `packages/app/tests` |
| `platform/` | Differenze tra web e desktop (file, PDF, sessione, ortografia, motore) |
| `db/` | Copia locale del libro in IndexedDB (Dexie) e impostazioni dell'app |
| `assets/` | Font, temi e fogli di stile condivisi tra editor e PDF |

### Il libro in memoria

`stores/chessBookStore.ts` è il centro. Un libro è:

- `metadata` (`BookMetadata`, in `stores/book/types.ts`): titolo, autore, formato, margini, spaziature, stile dei diagrammi;
- `sectionIndex`: l'elenco ordinato delle sezioni (`cover`, `index`, `chapter`, `text`, `symbols`, `games`, `players`, `backcover`);
- `zippedSectionsCache`: per ogni sezione, il JSON grezzo `{ id, html, trees, cover? }`, analizzato solo quando serve;
- la **sezione attiva**: il suo HTML sta in `activeSectionHtml` (e nell'editor), i suoi alberi in `chessTreeStore`.

`changeActiveSection` «congela» la sezione in uscita nella cache (`syncActiveSectionToCache`, che scarta gli
alberi non più usati) e carica quella nuova: editor e `chessTreeStore` contengono sempre una sola sezione.

Lo store del libro delega a moduli in `stores/book/`:

| Modulo | Compito |
|---|---|
| `mtcbookIO.ts` | Leggere e scrivere lo zip `.mtcbook` (funzioni pure) |
| `types.ts` | Tipi, valori predefiniti, `normalizeMetadata` per i file di versioni precedenti |
| `sectionScan.ts` | Analisi dell'HTML di un capitolo: diagrammi, riferimenti, titoli, alberi. Con cache per sorgente |
| `useDiagramIndex.ts` | Numeri dei diagrammi (`utils/diagramNumbering.ts`) e riferimenti non risolti |
| `useGeneratedToc.ts` | HTML dell'indice generale |
| `useGeneratedSections.ts` | Legenda dei simboli, indici delle partite e dei giocatori |
| `useCover.ts` | Copertina e quarta di copertina: modello, immagine, HTML per il PDF |
| `useFileState.ts` | Sola lettura e confronto con l'ultima copia salvata su file |

`chessTreeStore.ts` tiene gli alberi di mosse della sezione aperta: nodi, varianti, commenti, simboli (NAG),
frecce, divisione e unione dei blocchi (`utils/treeOps.ts`). Un albero diviso in più blocchi è una «famiglia»
di alberi collegati da `parentTreeId`.

Gli altri store: `engineStore` (analisi del motore), `pdfStore` (stato dell'esportazione), `pgnImportStore`,
`spellcheckStore`, `themeStore`, `noticeStore` (avviso in basso con azione facoltativa).

### Copia locale e salvataggio

Ogni modifica viene scritta in IndexedDB (`db/index.ts`, `saveFullStateToIndexedDB`): alla riapertura il lavoro
non va perso anche senza aver salvato il file. Il file `.mtcbook` si salva con **Salva Lavoro**: nel desktop sul
file associato (anche in automatico, `composables/useFileAutosave.ts`), nel web come download.
`useFileState` sa se il lavoro è più recente dell'ultimo file salvato.

### Editor

`composables/useBookEditor.ts` crea l'editor Tiptap con le estensioni di `extensions/`:

| Estensione | Nodo / funzione |
|---|---|
| `ChessDiagram.ts` | Diagramma con didascalia, id stabile (plugin `chessDiagramUniqueId`), stile proprio |
| `ChessTreeBlock.ts` | Blocco di un albero di mosse (il contenuto sta in `chessTreeStore`, nel testo c'è solo l'id) |
| `BookTable.ts`, `CellDiagram.ts` | Tabelle e diagrammi di cella |
| `DiagramRef.ts` | Riferimento a un diagramma («4.1»), calcolato da `diagramLabels` |
| `CustomHeading.ts` | Titoli 1-3 (`h2`-`h4`) con `data-toc-level` per indice e numerazione |
| `Figurines.ts` | Mosse scritte nel testo mostrate con le figurine (decorazioni, il testo resta in lettere) |
| `Indent.ts`, `FloatAwareHighlight.ts`, `ProtectChessNodes.ts`, `PgnInsertMarker.ts` | Rientri, evidenziazione accanto ai diagrammi a margine, protezione dei blocchi, segnaposto dell'import PGN |
| `SearchHighlight.ts` | Testo trovato da «Cerca» (decorazioni, tolte anche dall'HTML catturato per il PDF) |

I componenti dei nodi (`ChessDiagramNode.vue`, `ChessTreeBlockView.vue`, `DiagramRefNode.vue`…) disegnano
nell'editor esattamente l'HTML che finisce nel PDF: le regole di aspetto comuni stanno in
`assets/styles/book-typography.css`, quelle del solo PDF in `assets/styles/pdf-print.css`.

### Cerca e sostituisci

- `utils/bookSearch.ts` (puro, con test): espressione di ricerca, occorrenze in un documento ProseMirror (paragrafi,
  titoli, didascalie, celle) e nei commenti delle mosse degli alberi, nell'ordine di lettura; sostituzione nel testo
  con una sola transazione e nei commenti (HTML con poca formattazione, i riferimenti ai diagrammi non si toccano).
- `composables/useBookSearch.ts`: stato della barra (`components/SearchBar.vue`), scorciatoie `Ctrl+F`/`Ctrl+H`.
  La sezione aperta si legge dall'editor e da `chessTreeStore`; le sezioni chiuse dalla cache, trasformando l'HTML
  con lo schema dell'editor (`createDocument`) e riscrivendolo con `getHTMLFromFragment`, così nodi e formattazione
  restano intatti. «Sostituisci in tutto il libro» lavora sulla cache, ricarica la sezione aperta e tiene le copie
  precedenti per «Annulla».
- I commenti delle mosse si disegnano una volta sola (`v-once`): dopo una sostituzione `chessTreeStore.touchComments()`
  li fa ridisegnare. Nei commenti il testo trovato si evidenzia con le evidenziazioni CSS del browser (`CSS.highlights`).

### Piattaforma web e desktop

`platform/index.ts` sceglie l'implementazione: desktop se esiste `window.mtcDesktop`, altrimenti web.
L'interfaccia `Platform` (`platform/types.ts`) raccoglie file, PDF, sessione, ortografia e motore;
`capabilities` (`shared/src/capabilities.ts`) dice all'interfaccia cosa mostrare (per esempio il motore solo nel desktop).

### Lingue

I testi non stanno nei componenti ma nei cataloghi di `shared/src/i18n/` (italiano e inglese), usati da app e desktop.
`i18n/index.ts` espone `t()` per l'interfaccia e `bt()` per i testi stampati, che seguono la **lingua del libro**
(`metadata.language`, sincronizzata da `chessBookStore` in `bookLanguage`) e non quella dell'interfaccia.
I pacchetti lingua importati dall'utente si validano con `validatePack`. Dettagli in [pacchetti-lingua.md](./pacchetti-lingua.md).

## Il percorso del PDF

1. **App** (`composables/usePdfExport.ts`): per ogni sezione apre il capitolo nell'editor, cattura l'HTML reale
   del DOM (`captureEditorHtml`, che toglie i comandi dell'editor e le didascalie vuote) e prepara il CSS
   (`buildCss`: variabili di pagina, `book-typography.css`, `pdf-print.css`, rilegatura).
   Copertina, indice e sezioni generate hanno un HTML proprio.
2. **Desktop o server** ricevono la richiesta (`ChapterPdfRequest` / `BookPdfRequest`, `shared/src/pdf.ts`),
   la validano e chiamano `pdf-core` con il proprio renderer:
   - desktop: `main/pdf/electronRenderer.ts`, una finestra nascosta e `printToPDF`; documento e font serviti dal
     protocollo `mtc-render://` (`main/pdf/renderProtocol.ts`);
   - server: `adapters/playwright/playwrightRenderer.ts`, un Chromium headless; i font in base64.
3. **pdf-core** (`render.ts`, `renderPdf`):
   - `documentHtml.ts` costruisce il documento completo con i numeri di pagina: romani per le pagine iniziali,
     arabi dal primo capitolo, sul lato esterno con il fronte/retro;
   - per il libro intero fa **due passate**: la prima genera il PDF, `toc.ts` lo legge con pdf.js e trova in che
     pagina cade ogni titolo e ogni partita (marcatori invisibili), la seconda scrive i numeri nell'indice e negli
     indici delle partite e dei giocatori;
   - con il fronte/retro inserisce, se serve, una pagina bianca perché il primo capitolo cada a destra.

Numeri dei diagrammi e riferimenti non li calcola il PDF: sono testo già scritto dall'app
(`utils/diagramNumbering.ts`), così editor, riferimenti e PDF coincidono sempre.

## L'app desktop (`packages/desktop/src`)

| File | Compito |
|---|---|
| `main/index.ts` | Avvio: protocolli, finestra, IPC, motore, aggiornamenti, comandi da riga di comando |
| `main/window.ts` | Finestra principale, chiusura con salvataggio, link esterni |
| `main/appProtocol.ts`, `main/schemes.ts`, `main/csp.ts` | L'app è servita da `app://mtc` con una Content Security Policy stretta |
| `preload/index.ts` | Il ponte `window.mtcDesktop`: l'unica API che la pagina vede |
| `main/files.ts`, `main/fsUtil.ts`, `main/lastBook.ts` | Aprire e salvare i `.mtcbook` (scrittura atomica), ultimo libro aperto |
| `main/pdf/` | Esportazione PDF con il Chromium di Electron |
| `main/engine/` | Motore UCI: ricerca degli eseguibili, profili, processo e protocollo UCI |
| `main/spellcheck.ts`, `main/spellcheckStore.ts` | Lingue del controllo ortografico, menu contestuale con i suggerimenti |
| `main/manualWindow.ts` | Il manuale in una finestra separata |
| `main/i18nText.ts`, `main/i18n.ts` | Testi di menu e finestre di dialogo in italiano o inglese, secondo la lingua scelta nella pagina |
| `main/updater.ts` | Aggiornamenti automatici (electron-updater, dal repository dei rilasci) |
| `main/cli.ts` | Comandi senza interfaccia: generare un PDF da un payload salvato, provare un motore |

Ogni canale IPC ha il nome in `shared/src/ipc.ts`; il processo principale accetta le chiamate solo dalla pagina
dell'app (`isTrusted` in `main/files.ts`). I dati dell'utente che non appartengono al libro (profili del motore,
lingue, ultimo file) stanno nella cartella dati di Electron, mai nel `.mtcbook`.

## Manuale, screenshot e libro di esempio

- `packages/manual`: sito VitePress, compilato dentro `packages/app/dist/manual` da `pnpm --filter @mtc/app build`.
- `packages/manual/scripts/capture.mjs`: apre la vera app desktop con Playwright, crea un libro e fotografa le schermate.
- `packages/manual/scripts/libro-esempio.mjs`: apre una copia di `esempi/dall-apertura-al-finale.mtcbook`
  ed esporta i tre PDF di prova in `esempi/pdf`.
- `regression/` (ignorata da git): libri e PDF di riferimento per confronti manuali.

## Test, CI e rilascio

- Test: `pnpm test`, con `node:test` eseguito da `tsx` (app: `packages/app/tests/*.test.ts`; desktop: file `*.test.ts` accanto al codice).
- `.github/workflows/ci.yml`: a ogni push confini, tipi e build.
- `.github/workflows/release.yml`: con un tag `v*` verifica, compila l'installer e lo pubblica nel repository dei rilasci.
- `.github/workflows/manual-screenshots.yml`: rigenera gli screenshot su richiesta.
