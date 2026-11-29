// Tabelle del libro: stile delle celle, diagrammi di cella, punto di inserimento nella cella
import type { ResolvedPos } from '@tiptap/pm/model'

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

export const CELL_BACKGROUNDS: { value: string; label: string }[] = [
  { value: '#f5f5f5', label: 'Grigio chiaro' },
  { value: '#e5e5e5', label: 'Grigio' },
  { value: '#fef9c3', label: 'Giallo' },
  { value: '#dcfce7', label: 'Verde' },
  { value: '#dbeafe', label: 'Azzurro' },
  { value: '#fee2e2', label: 'Rosa' },
]

export const CELL_BORDER_COLORS: { value: string; label: string }[] = [
  { value: '#000000', label: 'Nero' },
  { value: '#737373', label: 'Grigio scuro' },
  { value: '#d4d4d4', label: 'Grigio chiaro' },
  { value: '#1d4ed8', label: 'Blu' },
  { value: '#b91c1c', label: 'Rosso' },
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

// --- Diagrammi di cella ---

/** Cambia chi ha il tratto: scambia Bianco e Nero e toglie l'en passant, che non varrebbe più */
export const toggleTurn = (fen: string): string => {
  const parts = fen.trim().split(/\s+/)
  if (parts.length < 2) return fen
  parts[1] = parts[1] === 'b' ? 'w' : 'b'
  if (parts.length >= 4) parts[3] = '-'
  return parts.join(' ')
}

// --- Inserimento nella cella ---

const CELL_ROLES = ['cell', 'header_cell']

/** Profondità della cella di tabella che contiene la posizione, o null */
export const cellDepth = ($pos: ResolvedPos): number | null => {
  for (let d = $pos.depth; d > 0; d--) {
    if (CELL_ROLES.includes($pos.node(d).type.spec.tableRole as string)) return d
  }
  return null
}

/**
 * Dove va un diagramma inserito con il cursore in `$pos`, se il cursore è in una cella: al posto del paragrafo
 * vuoto del cursore (che resta sotto per scrivere), altrimenti dopo il blocco della cella che contiene il cursore.
 * null se il cursore non è in una tabella.
 */
export const cellInsertPos = ($pos: ResolvedPos): number | null => {
  const d = cellDepth($pos)
  if (d === null) return null
  if ($pos.depth === d) return $pos.pos           // tra due blocchi della cella (es. diagramma selezionato)
  const block = $pos.node(d + 1)
  const empty = block.type.name === 'paragraph' && block.content.size === 0
  return empty ? $pos.before(d + 1) : $pos.after(d + 1)
}
