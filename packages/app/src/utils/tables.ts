// Tabelle del libro: stile delle celle, diagrammi di cella, punto di inserimento nella cella
import type { ResolvedPos } from '@tiptap/pm/model'
import type { UiKey } from '../i18n'

// --- Stile delle celle ---

export type CellBorderWidth = 'none' | 'thin' | 'medium' | 'thick'

/** Spessori del bordo: valori CSS uguali in editor e PDF */
export const BORDER_WIDTHS: Record<Exclude<CellBorderWidth, 'none'>, string> = {
  thin: '0.5pt',
  medium: '1pt',
  thick: '2pt',
}

/** Colore del bordo quando la cella non ne ha uno suo */
export const DEFAULT_BORDER_COLOR = '#000000'

export const CELL_BACKGROUNDS: { value: string; label: UiKey }[] = [
  { value: '#f5f5f5', label: 'colour.lightGrey' },
  { value: '#e5e5e5', label: 'colour.grey' },
  { value: '#fef9c3', label: 'colour.yellow' },
  { value: '#dcfce7', label: 'colour.green' },
  { value: '#dbeafe', label: 'colour.lightBlue' },
  { value: '#fee2e2', label: 'colour.pink' },
]

export const CELL_BORDER_COLORS: { value: string; label: UiKey }[] = [
  { value: '#000000', label: 'colour.black' },
  { value: '#737373', label: 'colour.darkGrey' },
  { value: '#d4d4d4', label: 'colour.lightGrey' },
  { value: '#1d4ed8', label: 'colour.blue' },
  { value: '#b91c1c', label: 'colour.red' },
]

const HEX_COLOR = /^#[0-9a-f]{6}$/i

/** Colore valido (#rrggbb) o null */
export const cleanColor = (value: unknown): string | null =>
  typeof value === 'string' && HEX_COLOR.test(value.trim()) ? value.trim().toLowerCase() : null

/** Spessore valido o null (null = bordo predefinito della tabella) */
export const cleanBorderWidth = (value: unknown): CellBorderWidth | null =>
  value === 'none' || value === 'thin' || value === 'medium' || value === 'thick' ? value : null

/** Dichiarazioni CSS del bordo di una cella; stringa vuota se la cella usa il bordo predefinito */
export const cellBorderCss = (width: CellBorderWidth | null, color: string | null): string => {
  if (width === 'none') return 'border: none;'
  if (!width && !color) return ''
  const w = BORDER_WIDTHS[width ?? 'thin']
  return `border: ${w} solid ${color ?? DEFAULT_BORDER_COLOR};`
}

// --- Inserimento nella cella ---

const CELL_ROLES = ['cell', 'header_cell']

/** Profondità della cella di tabella, o del riquadro, che contiene la posizione; null altrove */
export const cellDepth = ($pos: ResolvedPos): number | null => {
  for (let d = $pos.depth; d > 0; d--) {
    const type = $pos.node(d).type
    if (type.name === 'textBox' || CELL_ROLES.includes(type.spec.tableRole as string)) return d
  }
  return null
}

/**
 * Dove va un diagramma inserito con il cursore in `$pos`, se il cursore è in una cella o in un riquadro: al posto del paragrafo
 * vuoto del cursore (che resta sotto per scrivere), altrimenti dopo il blocco che contiene il cursore.
 * null se il cursore non è in una tabella né in un riquadro.
 */
export const cellInsertPos = ($pos: ResolvedPos): number | null => {
  const d = cellDepth($pos)
  if (d === null) return null
  if ($pos.depth === d) return $pos.pos           // tra due blocchi della cella (es. diagramma selezionato)
  const block = $pos.node(d + 1)
  const empty = block.type.name === 'paragraph' && block.content.size === 0
  return empty ? $pos.before(d + 1) : $pos.after(d + 1)
}
