# Il formato `.mtcbook`

Un libro di MTC Books è un archivio ZIP con estensione `.mtcbook`. Lo leggono e lo scrivono
`parseMtcBook` e `buildMtcBook` in `packages/app/src/stores/book/mtcbookIO.ts`.

```
libro.mtcbook
├── book.json              metadati e indice delle sezioni
├── sections/
│   └── <id sezione>.json  una sezione: HTML, alberi di mosse, copertina
└── assets/
    └── <id>.<png|jpg|webp> immagini della copertina e della quarta di copertina
```

Nell'archivio entrano solo le sezioni elencate in `sectionIndex`. All'apertura le sezioni restano stringhe JSON
e si analizzano solo quando servono (vedi [architettura.md](./architettura.md#il-libro-in-memoria)).

## `book.json`

È `BookMetadata` (`stores/book/types.ts`) più due campi:

| Campo | Tipo | Note |
|---|---|---|
| `formatVersion` | intero | Vedi [Versioni del formato](#versioni-del-formato) |
| `sectionIndex` | array | Elenco ordinato delle sezioni |
| `bookId` | stringa `[\w-]{1,80}` | Identità stabile del libro: serve a riconoscere copie divergenti dello stesso libro |
| `revision` | intero ≥ 0 | Quante volte è stato salvato su file |
| `savedAt`, `savedBy` | stringa ISO, `web`/`desktop` | Ultimo salvataggio su file |
| `version`, `createdAt`, `updatedAt` | stringhe | |
| `title`, `author` | stringhe | |
| `language` | facoltativo, codice `xx` o `xx-YY` | Lingua del libro: testi stampati e mosse dettate ([pacchetti-lingua.md](./pacchetti-lingua.md)); assente = italiano, così i libri esistenti non cambiano |
| `pageFormat` | `a4` · `crown-quarto` · `b-format` | Misure in `shared/src/pageFormats.ts` |
| `isTwoColumns`, `showNumbering` | booleani | Due colonne; numerazione automatica dei titoli |
| `pageMarginTop/Right/Bottom/Left` | mm | |
| `binding` | `none` · `left` · `duplex` | Rilegatura (`utils/binding.ts`) |
| `paragraphSpacing`, `diagramSpacing`, `variationSpacing` | mm | |
| `diagramDefaultSize`, `diagramDefaultAlign` | facoltativi | Nuovi diagrammi; assenti = media e al centro |
| `diagramStyle` | facoltativo | Stile dei diagrammi del libro, solo le opzioni diverse dal predefinito (`utils/diagramStyle.ts`) |

`normalizeMetadata` completa con i valori predefiniti i campi mancanti, quindi i file delle versioni precedenti
si aprono senza conversioni.

Ogni voce di `sectionIndex` (`SectionIndexItem`):

| Campo | Note |
|---|---|
| `id` | Nome del file in `sections/` |
| `type` | `cover`, `index`, `chapter`, `text` (sezione senza numero), `symbols`, `games`, `players` (sezioni generate), `backcover` |
| `title` | Nome nell'elenco delle sezioni |
| `syncTitle` | Facoltativo; `false` = il nome non segue il primo Titolo 1 |
| `diagramStyle` | Facoltativo; stile dei diagrammi del capitolo |

## Le sezioni (`sections/<id>.json`)

```json
{ "id": "sec-…", "html": "<h2 …>…</h2><p>…</p>…", "trees": [ … ], "cover": { … } }
```

- `html`: il testo della sezione, come lo produce Tiptap (`editor.getHTML()`). Vuoto per copertina e quarta di
  copertina; indice e sezioni generate non hanno contenuto salvato (si ricalcolano).
- `trees`: gli alberi di mosse usati nel testo (`ChessTree` in `stores/chessTreeStore.ts`). Al salvataggio
  restano solo quelli citati dall'HTML.
- `cover`: solo per `cover` e `backcover`, il modello `BookCover` di `utils/cover.ts` (testi posizionati in
  percentuale della pagina e immagine di sfondo, che rimanda a un file in `assets/` con `assetId`).

### Nodi dell'HTML

| Elemento | HTML | Attributi |
|---|---|---|
| Titolo 1, 2, 3 | `h2`, `h3`, `h4` | `data-toc-level` = `1`, `2`, `3`; `data-heading-id` (id stabile, citato dai riferimenti) |
| Diagramma | `div[data-type="chess-diagram"]` | `data-id` (id stabile), `fen`, `size`, `data-align` (`center`/`left`/`right`), `data-flipped`, `data-shapes` (JSON di frecce e caselle), `data-diagram-style` (JSON dello stile proprio). La didascalia è il contenuto di `.diagram-caption` |
| Blocco di mosse | `div[data-type="chess-tree-block"]` | `data-tree-id`: l'albero sta in `trees` |
| Tabella | `table` | Celle con `data-background`, `data-border-color`, `data-border-width` |
| Diagramma di cella | `div[data-type="cell-diagram"]` | `fen`, `data-flipped`, `data-turn` (`show`/`hide`), `data-shapes`; nei riquadri `data-size` (`small`, `medium`, `large`) |
| Riferimento a un diagramma | `span[data-type="diagram-ref"]` | `data-target-id` = `data-id` del diagramma; il testo è il numero al momento del salvataggio |
| Riferimento a un titolo (versione 3) | `span[data-type="section-ref"]` | `data-target-id` = `data-heading-id` del titolo; `data-format="full"` per numero e titolo (assente = solo numero); il testo è quello al momento del salvataggio |
| «Soluzione di…» (versione 3) | `span[data-type="solution-ref"]` | `data-target-id` = `data-id` del diagramma dell'esercizio; il testo è «Soluzione 4.1» nella lingua del libro |
| Riquadro (versione 4) | `div[data-type="text-box"]` | `data-look` (`frame`, `bar`, `double`, `plain`), `data-color` (`grey`, `sand`, `sage`, `terracotta`, `white`). Dentro: titolo facoltativo `p[data-type="text-box-title"]`, poi paragrafi, elenchi, alberi di mosse e diagrammi di cella |
| Rientro | qualunque blocco | `data-indent` |

L'HTML della scacchiera dentro il diagramma è rigenerato a ogni apertura dal FEN: non serve leggerlo.

### Alberi di mosse (`trees`)

| Campo | Note |
|---|---|
| `id`, `title`, `startingFen` | |
| `rootNodes` | Nodi delle mosse: `id`, `san`, `fen`, `moveNumber`, `color`, `parentId`, `comment` (HTML ridotto), `nags`, `shapes`, `children` |
| `header`, `showHeader` | Tag PGN della partita importata e se mostrarli nel documento |
| `parentTreeId`, `splitAtNodeId`, `endNodeId`, `depthStart`, `closeParens`, `openCount` | Albero diviso in più blocchi (vedi `utils/treeOps.ts`) |
| `asVariation` | Stampato come variante |
| `activeNodeId` | Mossa selezionata all'ultima apertura |

I commenti ammettono solo `b`, `strong`, `i`, `em`, `u`, `sub`, `sup`, `br` e gli `span` dei riferimenti a diagrammi
e titoli, nella forma `class`, `data-type`, `data-target-id`, `contenteditable`, `data-format` (in quest'ordine:
l'analisi dei capitoli li cerca così).

## Pulizia all'apertura

Il file può arrivare da chiunque: all'apertura i dati passano da `utils/sanitize.ts`.

- `sanitizeSectionIndex`: tipi di sezione noti, id sicuri, stile dei diagrammi ripulito.
- `sanitizeTrees`: SAN e FEN validi, mosse ricontrollate con chess.js, limiti su numero di alberi (500), nodi
  (50.000) e profondità; commenti filtrati con DOMPurify (`sanitizeCommentHtml`).
- L'HTML delle sezioni passa dallo schema di Tiptap: elementi e attributi sconosciuti si perdono.
- `assets/`: solo nomi `[\w-]{1,64}` con estensione `png`, `jpg`, `jpeg`, `webp`.
- I titoli senza `data-heading-id` (libri precedenti) ricevono un id nuovo (`withHeadingIds`).

## Versioni del formato

`shared/src/book.ts`:

- `BOOK_FORMAT_VERSION` è la versione più recente che l'app sa leggere (oggi 4).
- `formatVersionFor` scrive nel file la versione **minima** necessaria: 4 se il libro contiene riquadri, 3 se il libro contiene riferimenti a titoli
  o «Soluzione di…» (anche nei commenti delle mosse), 2 se contiene tabelle o diagrammi con stile proprio,
  altrimenti 1. L'id dei titoli da solo non alza la versione: senza riferimenti una versione precedente può
  perderlo senza danni. Così i libri che non usano le novità restano apribili con le versioni precedenti dell'app.
- Un file con `formatVersion` più alto di quello supportato non si apre (`isBookTooNew`): salvandolo si
  perderebbero i dati che l'app non conosce. L'utente vede `BOOK_TOO_NEW_MESSAGE`.

Regola per le modifiche future:

| Modifica | Versione |
|---|---|
| Campo facoltativo nuovo in `book.json` o in `sectionIndex`, che una versione precedente ignora senza danni | Non cambia |
| Nodo o attributo nuovo nell'HTML, o dato che una versione precedente perderebbe salvando | Si aumenta `BOOK_FORMAT_VERSION` e `formatVersionFor` scrive la nuova versione solo se il libro la usa |

Ogni cambiamento del formato si annota in questo documento.
