// Stile dei diagrammi del testo (chessDiagram): numerazione, segno del tratto, coordinate.
// Si risolve a cascata: diagramma → capitolo (o sezione senza numero) → libro. Vedi docs/requisiti-stile-diagrammi.md
// I diagrammi di cella delle tabelle (cellDiagram) non lo usano.
import { bt, type UiKey } from '../i18n'

export type NumberPosition = 'left' | 'top' | 'right'
export type NumberLook = 'inverse' | 'plain'
export type TurnShape = 'circle' | 'square'
export type TurnSide = 'left' | 'right'
export type TurnHeight = 'top' | 'bottom' | 'mover'
export type NumberFormat = 'chapter' | 'continuous'

/** Opzioni che valgono a ogni livello (libro, capitolo, diagramma) */
export interface DiagramStyle {
  numbered: boolean
  numberPosition: NumberPosition
  numberLook: NumberLook
  numberPrefix: string
  turnShow: boolean
  turnShape: TurnShape
  turnSide: TurnSide
  turnHeight: TurnHeight
  coordinates: boolean
}

/** Stile del libro: in più il formato del numero, che si sceglie solo per tutto il libro */
export interface BookDiagramStyle extends DiagramStyle {
  numberFormat: NumberFormat
}

/** Valori impostati a un livello: le opzioni assenti si ereditano dal livello sopra */
export type DiagramStyleOverrides = Partial<DiagramStyle>
export type BookDiagramStyleOverrides = Partial<BookDiagramStyle>

export const NUMBER_PREFIX_MAX = 30
/** Testi pronti prima del numero, nella lingua del libro (il primo è il predefinito); se ne può scrivere un altro */
export const prefixPresets = (): string[] => [bt('book.prefix.diagram'), bt('book.prefix.exercise'), bt('book.prefix.position')]

/**
 * Valori predefiniti: l'aspetto dei diagrammi prima di questa funzione. `numberPrefix` vale per i libri in italiano:
 * il testo predefinito effettivo segue la lingua del libro (defaultDiagramStyle).
 */
export const DEFAULT_DIAGRAM_STYLE: BookDiagramStyle = {
  numbered: true,
  numberPosition: 'left',
  numberLook: 'inverse',
  numberPrefix: 'Diagramma',
  turnShow: true,
  turnShape: 'circle',
  turnSide: 'left',
  turnHeight: 'top',
  coordinates: true,
  numberFormat: 'chapter',
}

/** Valori predefiniti con il testo prima del numero nella lingua del libro («Diagramma», «Diagram»…) */
export const defaultDiagramStyle = (): BookDiagramStyle => ({ ...DEFAULT_DIAGRAM_STYLE, numberPrefix: bt('book.prefix.diagram') })

const CHOICES: Record<string, readonly string[]> = {
  numberPosition: ['left', 'top', 'right'],
  numberLook: ['inverse', 'plain'],
  turnShape: ['circle', 'square'],
  turnSide: ['left', 'right'],
  turnHeight: ['top', 'bottom', 'mover'],
  numberFormat: ['chapter', 'continuous'],
}
const BOOLEANS = ['numbered', 'turnShow', 'coordinates']

/** Testo prima del numero: una riga di testo semplice, al massimo 30 caratteri */
export const cleanPrefix = (value: string): string =>
  value.replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, NUMBER_PREFIX_MAX)

/**
 * Valori validi letti dal file o dall'HTML: le opzioni sconosciute o con valori non ammessi vengono scartate.
 * `withFormat`: accetta anche il formato del numero (solo per il libro). Restituisce un oggetto vuoto se non c'è niente.
 */
export function cleanDiagramStyle(raw: unknown, withFormat = false): BookDiagramStyleOverrides {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {}
  const src = raw as Record<string, unknown>
  const out: Record<string, unknown> = {}
  for (const key of BOOLEANS) if (typeof src[key] === 'boolean') out[key] = src[key]
  for (const [key, values] of Object.entries(CHOICES)) {
    if (key === 'numberFormat' && !withFormat) continue
    if (typeof src[key] === 'string' && values.includes(src[key] as string)) out[key] = src[key]
  }
  if (typeof src.numberPrefix === 'string') out.numberPrefix = cleanPrefix(src.numberPrefix)
  return out as BookDiagramStyleOverrides
}

/** Stile di un diagramma dall'attributo data-diagram-style (JSON); null se assente, non valido o vuoto */
export function parseStyleAttr(value: string | null | undefined): DiagramStyleOverrides | null {
  if (!value) return null
  try {
    const style = cleanDiagramStyle(JSON.parse(value))
    return isEmptyStyle(style) ? null : style
  } catch {
    return null
  }
}

/** Oggetto senza chiavi, oppure null: serve a salvare «niente impostato» come assenza */
export const isEmptyStyle = (style: object | null | undefined): boolean => !style || Object.keys(style).length === 0

/** Stile effettivo di un diagramma: il primo valore impostato fra diagramma, capitolo e libro */
export function resolveDiagramStyle(
  book: BookDiagramStyleOverrides | null | undefined,
  chapter?: DiagramStyleOverrides | null,
  diagram?: DiagramStyleOverrides | null,
): BookDiagramStyle {
  const { numberFormat: _ignoredChapter, ...chapterStyle } = (chapter ?? {}) as BookDiagramStyleOverrides
  const { numberFormat: _ignoredDiagram, ...diagramStyle } = (diagram ?? {}) as BookDiagramStyleOverrides
  return { ...defaultDiagramStyle(), ...(book ?? {}), ...chapterStyle, ...diagramStyle }
}

/**
 * Il segno del tratto va in alto? Con «dal lato di chi muove» segue l'orientamento della scacchiera:
 * di solito il Nero è in alto; con il diagramma invertito il Nero è in basso.
 */
export const turnAtTop = (height: TurnHeight, turn: 'white' | 'black', flipped: boolean): boolean => {
  if (height === 'top') return true
  if (height === 'bottom') return false
  return (turn === 'black') !== flipped
}

/** Classi del contenitore del diagramma (book-typography.css): uguali nell'editor e nel PDF */
export function diagramStyleClasses(style: DiagramStyle, turn: 'white' | 'black', flipped: boolean): string[] {
  const sameSide = style.numbered && style.numberPosition === style.turnSide
  return [
    `num-${style.numberPosition}`,
    ...(style.numberLook === 'plain' ? ['num-plain'] : []),
    `turn-${style.turnSide}`,
    ...(style.turnShape === 'square' ? ['turn-square'] : []),
    turnAtTop(style.turnHeight, turn, flipped) ? (sameSide ? 'turn-under-number' : 'turn-top') : 'turn-bottom',
    ...(style.coordinates ? [] : ['no-coords']),
  ]
}

/** Etichette dell'interfaccia (chiavi di traduzione), condivise da libro, capitolo e diagramma */
export const STYLE_LABELS = {
  numberPosition: { left: 'style.pos.left', top: 'style.pos.top', right: 'style.pos.right' },
  numberLook: { inverse: 'style.look.inverse', plain: 'style.look.plain' },
  turnShape: { circle: 'style.shape.circle', square: 'style.shape.square' },
  turnSide: { left: 'style.pos.left', right: 'style.pos.right' },
  turnHeight: { top: 'style.height.top', bottom: 'style.height.bottom', mover: 'style.height.mover' },
  numberFormat: { chapter: 'style.format.chapter', continuous: 'style.format.continuous' },
  numberPrefixNone: 'style.prefixNone',
} as const satisfies Record<string, UiKey | Record<string, UiKey>>
