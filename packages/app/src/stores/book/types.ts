import { PACK_CODE } from '@mtc/shared'
import { newUuid } from '../../utils/ids'
import { normalizeBinding, type Binding } from '../../utils/binding'
import { cleanDiagramStyle, isEmptyStyle, type BookDiagramStyleOverrides, type DiagramStyleOverrides } from '../../utils/diagramStyle'
// Tipi e valori predefiniti del libro
// text: sezione senza numero (prefazione, introduzione, bibliografia...), prima o dopo i capitoli.
// symbols, games, players: sezioni senza numero generate dall'app (legenda, indice delle partite, dei giocatori).
// backcover: quarta di copertina, sempre in fondo, con lo stesso editor della copertina
export type SectionType = 'cover' | 'index' | 'chapter' | 'text' | 'symbols' | 'games' | 'players' | 'backcover'
export type PageFormat = 'a4' | 'crown-quarto' | 'b-format'
export type SaveStatus = 'saved' | 'saving' | 'unsaved'

export interface SectionIndexItem {
  id: string
  type: SectionType
  title: string
  syncTitle?: boolean   // capitoli e sezioni di testo: false = il nome non segue il primo titolo (assente = segue)
  diagramStyle?: DiagramStyleOverrides   // capitoli e sezioni di testo: stile dei diagrammi (assente = come il libro)
}

export interface BookMetadata {
  bookId: string                 // identità stabile del libro: serve a riconoscere copie divergenti
  revision: number               // quante volte il libro è stato salvato su file
  savedAt?: string               // data dell'ultimo salvataggio su file
  savedBy?: 'web' | 'desktop'
  version: string
  title: string
  author: string
  createdAt: string
  updatedAt: string
  pageFormat: PageFormat
  isTwoColumns: boolean
  showNumbering: boolean
  pageMarginTop: number
  pageMarginRight: number
  pageMarginBottom: number
  pageMarginLeft: number
  binding: Binding           // spazio per la rilegatura, in più rispetto ai margini
  paragraphSpacing: number   // mm: tra due paragrafi
  diagramSpacing: number     // mm: sopra e sotto i diagrammi
  variationSpacing: number   // mm: sopra e sotto i blocchi di partita/varianti
  // Nuovi diagrammi (facoltativi: assenti = media e al centro; le versioni precedenti li ignorano)
  diagramDefaultSize?: 'small' | 'large'
  diagramDefaultAlign?: 'left' | 'right'
  // Stile dei diagrammi del libro: solo le opzioni diverse dal predefinito (vedi utils/diagramStyle.ts)
  diagramStyle?: BookDiagramStyleOverrides
  // Lingua dei testi stampati (indice, «Diagramma», legenda…): assente = italiano, come i libri precedenti
  language?: string
}

export const defaultMetadata = (): BookMetadata => ({
  bookId: newUuid('bk'), 
  revision: 0,
  version: '1.0.0',
  title: 'Nuovo Libro di Scacchi',
  author: 'Autore',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  pageFormat: 'a4',
  isTwoColumns: false,
  showNumbering: true,
  pageMarginTop: 25,
  pageMarginRight: 20,
  pageMarginBottom: 25,
  pageMarginLeft: 20,
  binding: 'none',
  paragraphSpacing: 4.5,
  diagramSpacing: 5,
  variationSpacing: 4
})

/** Metadati scritti nel file a ogni salvataggio. Non modifica `meta`: il libro aperto si aggiorna solo a salvataggio riuscito */
export const savedMetadata = (meta: BookMetadata, by: 'web' | 'desktop', now = new Date().toISOString()): BookMetadata => ({
  ...meta,
  updatedAt: now,
  revision: (meta.revision ?? 0) + 1,
  savedAt: now,
  savedBy: by,
})

/** Metadati da un book.json (anche di versioni vecchie): i campi mancanti prendono i valori predefiniti */
export function normalizeMetadata(raw: any): BookMetadata {
  const d = defaultMetadata()
  const num = (v: unknown, def: number) => (v !== undefined ? Number(v) : def)
  return {
    bookId: typeof raw.bookId === 'string' && /^[\w-]{1,80}$/.test(raw.bookId) ? raw.bookId : newUuid('bk'),
    revision: Number.isInteger(raw.revision) && raw.revision >= 0 ? raw.revision : 0,
    savedAt: typeof raw.savedAt === 'string' ? raw.savedAt : undefined,
    savedBy: raw.savedBy === 'web' || raw.savedBy === 'desktop' ? raw.savedBy : undefined,
    version: raw.version ?? d.version,
    title: raw.title ?? d.title,
    author: raw.author ?? d.author,
    createdAt: raw.createdAt ?? d.createdAt,
    updatedAt: raw.updatedAt ?? d.updatedAt,
    pageFormat: raw.pageFormat || 'a4',
    isTwoColumns: raw.isTwoColumns || false,
    showNumbering: raw.showNumbering !== undefined ? raw.showNumbering : true,
    pageMarginTop: num(raw.pageMarginTop, d.pageMarginTop),
    pageMarginRight: num(raw.pageMarginRight, d.pageMarginRight),
    pageMarginBottom: num(raw.pageMarginBottom, d.pageMarginBottom),
    pageMarginLeft: num(raw.pageMarginLeft, d.pageMarginLeft),
    binding: normalizeBinding(raw.binding),
    paragraphSpacing: num(raw.paragraphSpacing, d.paragraphSpacing),
    diagramSpacing: num(raw.diagramSpacing, d.diagramSpacing),
    variationSpacing: num(raw.variationSpacing, d.variationSpacing),
    ...(raw.diagramDefaultSize === 'small' || raw.diagramDefaultSize === 'large'
      ? { diagramDefaultSize: raw.diagramDefaultSize } : {}),
    ...(raw.diagramDefaultAlign === 'left' || raw.diagramDefaultAlign === 'right'
      ? { diagramDefaultAlign: raw.diagramDefaultAlign } : {}),
    ...diagramStyleField(cleanDiagramStyle(raw.diagramStyle, true)),
    // Codice di lingua valido (anche di un pacchetto lingua); l'italiano non si scrive, è il valore predefinito
    ...(typeof raw.language === 'string' && PACK_CODE.test(raw.language) && raw.language !== 'it' ? { language: raw.language } : {}),
  }
}

/** Campo `diagramStyle` da aggiungere solo se contiene qualcosa */
const diagramStyleField = (style: BookDiagramStyleOverrides) => (isEmptyStyle(style) ? {} : { diagramStyle: style })
